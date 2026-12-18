using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Mediator;

namespace Karatepedia.Application.Features.Search;

public sealed record SearchResultDto(SearchKind Kind, string Title, string? Subtitle, string Url, string Snippet);

public sealed record SearchResultsDto(string Query, IReadOnlyList<SearchResultDto> Results);

/// <summary>Busca global em katas, técnicas, glossário, mestres, kihon, história e filosofia.</summary>
public sealed record SearchQuery(string Term, int Limit = 40) : IQuery<Result<SearchResultsDto>>;

internal sealed class SearchQueryValidator : AbstractValidator<SearchQuery>
{
    public SearchQueryValidator()
    {
        RuleFor(q => q.Term)
            .NotEmpty().WithMessage("Digite o que você procura.")
            .MinimumLength(2).WithMessage("Digite pelo menos 2 caracteres.")
            .MaximumLength(80).WithMessage("A busca aceita até 80 caracteres.");
        RuleFor(q => q.Limit).InclusiveBetween(1, 100);
    }
}

internal sealed class SearchQueryHandler(ISearchIndexSource index) : IQueryHandler<SearchQuery, Result<SearchResultsDto>>
{
    public async ValueTask<Result<SearchResultsDto>> Handle(SearchQuery query, CancellationToken cancellationToken)
    {
        var documents = await index.GetDocumentsAsync(cancellationToken);
        var term = query.Term.Trim();
        return new SearchResultsDto(term, SearchRanker.Rank(documents, term, query.Limit));
    }
}
