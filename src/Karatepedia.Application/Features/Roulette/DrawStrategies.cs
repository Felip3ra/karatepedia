using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Features.Katas;
using Karatepedia.Domain.Common;

namespace Karatepedia.Application.Features.Roulette;

public enum DrawMode
{
    /// <summary>Sorteio aleatório puro.</summary>
    Simple,

    /// <summary>"Saco de bolinhas": só repete depois que todas saírem.</summary>
    NoRepeat,

    /// <summary>Várias katas distintas de uma vez.</summary>
    Sequence,

    /// <summary>Rodadas de torneio: kata apresentada não pode voltar.</summary>
    Competition,

    /// <summary>Pelo diário de treino: quanto menos uma kata foi treinada, mais chance tem de sair.</summary>
    Weighted,
}

/// <summary>Contexto passado a uma estratégia de sorteio.</summary>
public sealed record DrawContext(
    IReadOnlyList<KataSummaryDto> Pool,
    IReadOnlySet<string> AlreadyDrawn,
    int Count,
    IRandomProvider Random,
    IReadOnlyDictionary<string, int>? PracticeCounts = null);

public sealed record DrawOutcome(IReadOnlyList<KataSummaryDto> Drawn, bool PoolWasReset);

/// <summary>Estratégia de sorteio (Strategy pattern). Um modo novo = uma classe nova.</summary>
public interface IKataDrawStrategy
{
    DrawMode Mode { get; }

    Result<DrawOutcome> Draw(DrawContext context);
}

internal static class DrawHelpers
{
    /// <summary>Embaralhamento de Fisher-Yates parcial: devolve <paramref name="count"/> itens distintos.</summary>
    public static List<KataSummaryDto> PickDistinct(IReadOnlyList<KataSummaryDto> pool, int count, IRandomProvider random)
    {
        var buffer = pool.ToList();
        var take = Math.Min(count, buffer.Count);
        for (var i = 0; i < take; i++)
        {
            var j = i + random.Next(buffer.Count - i);
            (buffer[i], buffer[j]) = (buffer[j], buffer[i]);
        }

        return buffer.GetRange(0, take);
    }

    public static readonly Error EmptyPool =
        Error.Validation("Roulette.EmptyPool", "Nenhuma kata corresponde aos filtros escolhidos.");
}

internal sealed class SimpleDrawStrategy : IKataDrawStrategy
{
    public DrawMode Mode => DrawMode.Simple;

    public Result<DrawOutcome> Draw(DrawContext context) =>
        context.Pool.Count == 0
            ? DrawHelpers.EmptyPool
            : new DrawOutcome([context.Pool[context.Random.Next(context.Pool.Count)]], false);
}

internal sealed class NoRepeatDrawStrategy : IKataDrawStrategy
{
    public DrawMode Mode => DrawMode.NoRepeat;

    public Result<DrawOutcome> Draw(DrawContext context)
    {
        if (context.Pool.Count == 0)
        {
            return DrawHelpers.EmptyPool;
        }

        var remaining = context.Pool.Where(k => !context.AlreadyDrawn.Contains(k.Slug)).ToList();
        var reset = remaining.Count == 0;
        var source = reset ? context.Pool : remaining;
        return new DrawOutcome([source[context.Random.Next(source.Count)]], reset);
    }
}

internal sealed class SequenceDrawStrategy : IKataDrawStrategy
{
    public DrawMode Mode => DrawMode.Sequence;

    public Result<DrawOutcome> Draw(DrawContext context) =>
        context.Pool.Count == 0
            ? DrawHelpers.EmptyPool
            : new DrawOutcome(DrawHelpers.PickDistinct(context.Pool, context.Count, context.Random), false);
}

internal sealed class CompetitionDrawStrategy : IKataDrawStrategy
{
    public static readonly Error AllPerformed =
        Error.Conflict("Roulette.AllPerformed", "Todas as katas da lista já foram apresentadas neste torneio. Reinicie as rodadas.");

    public DrawMode Mode => DrawMode.Competition;

    public Result<DrawOutcome> Draw(DrawContext context)
    {
        if (context.Pool.Count == 0)
        {
            return DrawHelpers.EmptyPool;
        }

        var remaining = context.Pool.Where(k => !context.AlreadyDrawn.Contains(k.Slug)).ToList();
        return remaining.Count == 0
            ? AllPerformed
            : new DrawOutcome([remaining[context.Random.Next(remaining.Count)]], false);
    }
}

internal sealed class WeightedDrawStrategy : IKataDrawStrategy
{
    public DrawMode Mode => DrawMode.Weighted;

    /// <summary>
    /// Peso = (mais treinada + 1) − vezes treinada. A kata nunca treinada tem o maior peso;
    /// a mais treinada ainda tem peso 1, então nunca some da roleta.
    /// </summary>
    public static IReadOnlyList<int> Weights(IReadOnlyList<KataSummaryDto> pool, IReadOnlyDictionary<string, int>? counts)
    {
        int Times(KataSummaryDto k) => counts?.GetValueOrDefault(k.Slug) ?? 0;
        var max = pool.Count == 0 ? 0 : pool.Max(Times);
        return [.. pool.Select(k => max + 1 - Times(k))];
    }

    public Result<DrawOutcome> Draw(DrawContext context)
    {
        if (context.Pool.Count == 0)
        {
            return DrawHelpers.EmptyPool;
        }

        var weights = Weights(context.Pool, context.PracticeCounts);
        var ticket = context.Random.Next(weights.Sum());
        for (var i = 0; i < weights.Count; i++)
        {
            ticket -= weights[i];
            if (ticket < 0)
            {
                return new DrawOutcome([context.Pool[i]], false);
            }
        }

        return new DrawOutcome([context.Pool[^1]], false);
    }
}
