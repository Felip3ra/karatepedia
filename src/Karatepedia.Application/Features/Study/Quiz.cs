using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Mediator;

namespace Karatepedia.Application.Features.Study;

public enum QuestionKind
{
    /// <summary>Dado o termo, qual o significado?</summary>
    TermToMeaning = 1,

    /// <summary>Dado o significado, qual o termo?</summary>
    MeaningToTerm,

    /// <summary>Dada a escrita japonesa, qual o termo?</summary>
    KanjiToTerm,
}

public sealed record QuizQuestion(
    QuestionKind Kind,
    StudyDeck Deck,
    string Prompt,
    string? Kanji,
    IReadOnlyList<string> Options,
    int CorrectIndex,
    string Explanation,
    string Url);

public sealed record GenerateQuizQuery(StudyDeck? Deck = null, int Count = 10) : IQuery<Result<IReadOnlyList<QuizQuestion>>>;

internal sealed class GenerateQuizValidator : AbstractValidator<GenerateQuizQuery>
{
    public GenerateQuizValidator() => RuleFor(q => q.Count).InclusiveBetween(1, 30).WithMessage("O quiz tem de 1 a 30 perguntas.");
}

internal sealed class GenerateQuizHandler(IMediator mediator, IRandomProvider random)
    : IQueryHandler<GenerateQuizQuery, Result<IReadOnlyList<QuizQuestion>>>
{
    public async ValueTask<Result<IReadOnlyList<QuizQuestion>>> Handle(GenerateQuizQuery query, CancellationToken cancellationToken)
    {
        var cards = await mediator.Send(new ListStudyCardsQuery(query.Deck), cancellationToken);
        return QuizGenerator.Generate(cards, query.Count, random);
    }
}

/// <summary>
/// Monta perguntas de múltipla escolha. As alternativas erradas vêm do mesmo baralho,
/// para não ficar óbvio (ex.: uma técnica não concorre com um número).
/// </summary>
public static class QuizGenerator
{
    public const int OptionCount = 4;

    public static readonly Error NotEnoughCards =
        Error.Validation("Quiz.NotEnoughCards", "Este baralho não tem cartas suficientes para montar perguntas.");

    public static Result<IReadOnlyList<QuizQuestion>> Generate(IReadOnlyList<StudyCard> cards, int count, IRandomProvider random)
    {
        var byDeck = cards.GroupBy(c => c.Deck).Where(g => g.Count() >= OptionCount).ToDictionary(g => g.Key, g => g.ToList());
        var eligible = cards.Where(c => byDeck.ContainsKey(c.Deck)).ToList();
        if (eligible.Count == 0)
        {
            return NotEnoughCards;
        }

        var questions = new List<QuizQuestion>();
        foreach (var card in Shuffle(eligible, random).Take(count))
        {
            var kind = (QuestionKind)(random.Next(3) + 1);
            var deck = byDeck[card.Deck];
            Func<StudyCard, string> answerOf = kind == QuestionKind.TermToMeaning ? c => c.Meaning : c => c.Term;

            // Alternativas distintas no texto: dois termos podem ter a mesma tradução.
            var correct = answerOf(card);
            var wrong = Shuffle(deck.Where(c => c.Id != card.Id), random)
                .Select(answerOf)
                .Where(a => !string.Equals(a, correct, StringComparison.OrdinalIgnoreCase))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .Take(OptionCount - 1)
                .ToList();
            if (wrong.Count < OptionCount - 1)
            {
                continue;
            }

            var options = Shuffle([correct, .. wrong], random);
            questions.Add(new QuizQuestion(
                kind,
                card.Deck,
                kind switch
                {
                    QuestionKind.TermToMeaning => $"O que significa \"{card.Term}\"?",
                    QuestionKind.MeaningToTerm => $"Qual é o termo para \"{card.Meaning}\"?",
                    _ => "Qual termo se escreve assim?",
                },
                kind == QuestionKind.MeaningToTerm ? null : card.Kanji,
                options,
                options.IndexOf(correct),
                $"{card.Term} ({card.Kanji}): {card.Meaning}. {card.Detail}",
                card.Url));
        }

        return questions;
    }

    private static List<T> Shuffle<T>(IEnumerable<T> items, IRandomProvider random)
    {
        var list = items.ToList();
        for (var i = list.Count - 1; i > 0; i--)
        {
            var j = random.Next(i + 1);
            (list[i], list[j]) = (list[j], list[i]);
        }

        return list;
    }
}
