using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Application.Features.History;
using Karatepedia.Application.Features.Katas;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Styles;
using Mediator;

namespace Karatepedia.Application.Features.Styles;

public sealed record StyleSummaryDto(
    string Slug,
    JapaneseTermDto Name,
    string Founder,
    StyleLineage? Lineage,
    string? Origin,
    int KataCount,
    ReviewStatus ReviewStatus);

public sealed record StyleDetailsDto(
    string Slug,
    JapaneseTermDto Name,
    string Founder,
    PersonRefDto? FounderRef,
    string Description,
    StyleLineage? Lineage,
    string? Origin,
    string? KataNote,
    IReadOnlyList<string> Traits,
    IReadOnlyList<KataSummaryDto> Katas,
    IReadOnlyList<CitationDto> Citations,
    ReviewStatus ReviewStatus,
    IReadOnlyList<HistoryEventDto> History);

public sealed record ListStylesQuery : IQuery<Result<IReadOnlyList<StyleSummaryDto>>>, ICacheableQuery
{
    public string CacheKey => "styles:list";
}

internal sealed class ListStylesHandler(IStyleReadRepository repository)
    : IQueryHandler<ListStylesQuery, Result<IReadOnlyList<StyleSummaryDto>>>
{
    public async ValueTask<Result<IReadOnlyList<StyleSummaryDto>>> Handle(ListStylesQuery query, CancellationToken cancellationToken) =>
        Result.Success(await repository.ListAsync(cancellationToken));
}

public sealed record GetStyleBySlugQuery(string Slug) : IQuery<Result<StyleDetailsDto>>, ICacheableQuery
{
    public string CacheKey => $"styles:detail:{Slug}";
}

internal sealed class GetStyleBySlugValidator : AbstractValidator<GetStyleBySlugQuery>
{
    public GetStyleBySlugValidator() =>
        RuleFor(q => q.Slug).NotEmpty().WithMessage("Informe o estilo.").MaximumLength(80);
}

internal sealed class GetStyleBySlugHandler(IStyleReadRepository repository)
    : IQueryHandler<GetStyleBySlugQuery, Result<StyleDetailsDto>>
{
    public async ValueTask<Result<StyleDetailsDto>> Handle(GetStyleBySlugQuery query, CancellationToken cancellationToken)
    {
        var style = await repository.GetDetailsAsync(Slug.From(query.Slug), cancellationToken);
        return style is null ? StyleErrors.NotFound(query.Slug) : style;
    }
}

public static class StyleErrors
{
    public static Error NotFound(string slug) => Error.NotFound("Style.NotFound", $"Estilo '{slug}' não encontrado.");
}
