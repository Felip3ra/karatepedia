using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Glossary;
using Mediator;

namespace Karatepedia.Application.Features.Glossary;

public sealed record GlossaryTermDto(
    string Slug,
    JapaneseTermDto Term,
    GlossaryCategory Category,
    int Order,
    string Definition,
    string? SeeAlso,
    ReviewStatus ReviewStatus);

public sealed record GlossaryDto(IReadOnlyList<GlossaryTermDto> Terms, IReadOnlyList<CitationDto> Citations);

public sealed record ListGlossaryQuery : IQuery<Result<GlossaryDto>>, ICacheableQuery
{
    public string CacheKey => "glossary:list";
}

internal sealed class ListGlossaryHandler(IGlossaryReadRepository repository)
    : IQueryHandler<ListGlossaryQuery, Result<GlossaryDto>>
{
    public async ValueTask<Result<GlossaryDto>> Handle(ListGlossaryQuery query, CancellationToken cancellationToken) =>
        Result.Success(await repository.ListAsync(cancellationToken));
}
