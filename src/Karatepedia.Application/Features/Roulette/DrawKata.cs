using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Katas;
using Mediator;

namespace Karatepedia.Application.Features.Roulette;

/// <summary>Sorteia kata(s) da roleta. O sorteio acontece no servidor; a animação só encena o resultado.</summary>
public sealed record DrawKataQuery(
    DrawMode Mode,
    IReadOnlyCollection<KataGroup> Groups,
    IReadOnlyCollection<string>? AlreadyDrawn = null,
    IReadOnlyCollection<string>? OnlySlugs = null,
    int Count = 1,
    IReadOnlyDictionary<string, int>? PracticeCounts = null) : IQuery<Result<KataDrawResultDto>>;

public sealed record KataDrawResultDto(
    IReadOnlyList<Katas.KataSummaryDto> Drawn,
    IReadOnlyList<Katas.KataSummaryDto> Pool,
    bool PoolWasReset);

internal sealed class DrawKataValidator : AbstractValidator<DrawKataQuery>
{
    public DrawKataValidator()
    {
        RuleFor(q => q.Groups).NotEmpty().WithMessage("Escolha pelo menos um grupo de katas.");
        RuleFor(q => q.Count).InclusiveBetween(1, 10).WithMessage("Sorteie entre 1 e 10 katas.");
        RuleFor(q => q.Mode).IsInEnum();
    }
}

internal sealed class DrawKataHandler(
    IKataReadRepository repository,
    IEnumerable<IKataDrawStrategy> strategies,
    IRandomProvider random)
    : IQueryHandler<DrawKataQuery, Result<KataDrawResultDto>>
{
    private const string ShotokanSlug = "shotokan";

    public async ValueTask<Result<KataDrawResultDto>> Handle(DrawKataQuery query, CancellationToken cancellationToken)
    {
        var strategy = strategies.FirstOrDefault(s => s.Mode == query.Mode);
        if (strategy is null)
        {
            return Error.Validation("Roulette.UnknownMode", "Modo de sorteio desconhecido.");
        }

        // A roleta sorteia as katas do Shotokan, as únicas com os grupos e o passo a passo usados aqui.
        var all = await repository.ListAsync(null, ShotokanSlug, cancellationToken);
        var pool = all
            .Where(k => query.Groups.Contains(k.Group))
            .Where(k => query.OnlySlugs is not { Count: > 0 } || query.OnlySlugs.Contains(k.Slug))
            .OrderBy(k => k.LearningOrder)
            .ToList();

        var context = new DrawContext(
            pool,
            new HashSet<string>(query.AlreadyDrawn ?? [], StringComparer.OrdinalIgnoreCase),
            query.Count,
            random,
            query.PracticeCounts);

        var outcome = strategy.Draw(context);
        return outcome.IsFailure
            ? outcome.Error
            : new KataDrawResultDto(outcome.Value.Drawn, pool, outcome.Value.PoolWasReset);
    }
}
