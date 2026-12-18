using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Techniques;
using Mediator;

namespace Karatepedia.Application.Features.Techniques;

public sealed record ListTechniquesQuery(TechniqueCategory? Category = null)
    : IQuery<Result<IReadOnlyList<TechniqueSummaryDto>>>, ICacheableQuery
{
    public string CacheKey => $"techniques:list:{Category?.ToString() ?? "all"}";
}

internal sealed class ListTechniquesHandler(ITechniqueReadRepository repository)
    : IQueryHandler<ListTechniquesQuery, Result<IReadOnlyList<TechniqueSummaryDto>>>
{
    public async ValueTask<Result<IReadOnlyList<TechniqueSummaryDto>>> Handle(ListTechniquesQuery query, CancellationToken cancellationToken) =>
        Result.Success(await repository.ListAsync(query.Category, cancellationToken));
}

public sealed record GetTechniqueBySlugQuery(string Slug) : IQuery<Result<TechniqueDetailsDto>>, ICacheableQuery
{
    public string CacheKey => $"techniques:detail:{Slug}";
}

internal sealed class GetTechniqueBySlugValidator : AbstractValidator<GetTechniqueBySlugQuery>
{
    public GetTechniqueBySlugValidator() =>
        RuleFor(q => q.Slug).NotEmpty().WithMessage("Informe a técnica.").MaximumLength(80);
}

internal sealed class GetTechniqueBySlugHandler(ITechniqueReadRepository repository)
    : IQueryHandler<GetTechniqueBySlugQuery, Result<TechniqueDetailsDto>>
{
    public async ValueTask<Result<TechniqueDetailsDto>> Handle(GetTechniqueBySlugQuery query, CancellationToken cancellationToken)
    {
        var technique = await repository.GetDetailsAsync(Slug.From(query.Slug), cancellationToken);
        return technique is null
            ? Error.NotFound("Technique.NotFound", $"Técnica '{query.Slug}' não encontrada.")
            : technique;
    }
}
