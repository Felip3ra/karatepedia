using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Common;
using Karatepedia.Application.Features.History;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Masters;
using Mediator;

namespace Karatepedia.Application.Features.Masters;

public sealed record MasterSummaryDto(
    string Slug,
    JapaneseTermDto Name,
    MasterEra Era,
    int Order,
    int? BirthYear,
    int? DeathYear,
    string Role,
    IReadOnlyList<PersonRefDto> Teachers,
    ReviewStatus ReviewStatus,
    PictureDto? Picture = null);

public sealed record MasterDetailsDto(
    string Slug,
    JapaneseTermDto Name,
    MasterEra Era,
    int? BirthYear,
    int? DeathYear,
    string Birthplace,
    string Role,
    string Summary,
    string? DateNote,
    IReadOnlyList<string> Highlights,
    IReadOnlyList<PersonRefDto> Teachers,
    IReadOnlyList<PersonRefDto> Students,
    IReadOnlyList<HistoryEventDto> Events,
    ReviewStatus ReviewStatus,
    IReadOnlyList<CitationDto> Citations,
    PictureDto? Picture = null);

public sealed record ListMastersQuery : IQuery<Result<IReadOnlyList<MasterSummaryDto>>>, ICacheableQuery
{
    public string CacheKey => "masters:list";
}

internal sealed class ListMastersHandler(IMasterReadRepository repository)
    : IQueryHandler<ListMastersQuery, Result<IReadOnlyList<MasterSummaryDto>>>
{
    public async ValueTask<Result<IReadOnlyList<MasterSummaryDto>>> Handle(ListMastersQuery query, CancellationToken cancellationToken) =>
        Result.Success(await repository.ListAsync(cancellationToken));
}

public sealed record GetMasterBySlugQuery(string Slug) : IQuery<Result<MasterDetailsDto>>, ICacheableQuery
{
    public string CacheKey => $"masters:detail:{Slug}";
}

internal sealed class GetMasterBySlugValidator : AbstractValidator<GetMasterBySlugQuery>
{
    public GetMasterBySlugValidator() =>
        RuleFor(q => q.Slug).NotEmpty().WithMessage("Informe o mestre.").MaximumLength(80);
}

internal sealed class GetMasterBySlugHandler(IMasterReadRepository repository)
    : IQueryHandler<GetMasterBySlugQuery, Result<MasterDetailsDto>>
{
    public async ValueTask<Result<MasterDetailsDto>> Handle(GetMasterBySlugQuery query, CancellationToken cancellationToken)
    {
        var master = await repository.GetDetailsAsync(Slug.From(query.Slug), cancellationToken);
        return master is null ? MasterErrors.NotFound(query.Slug) : master;
    }
}
