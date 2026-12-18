using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Katas;
using Mediator;

namespace Karatepedia.Application.Features.Katas;

public sealed record GetKataBySlugQuery(string Slug) : IQuery<Result<KataDetailsDto>>, ICacheableQuery
{
    public string CacheKey => $"katas:detail:{Slug}";
}

internal sealed class GetKataBySlugValidator : AbstractValidator<GetKataBySlugQuery>
{
    public GetKataBySlugValidator() =>
        RuleFor(q => q.Slug).NotEmpty().WithMessage("Informe a kata.").MaximumLength(80);
}

internal sealed class GetKataBySlugHandler(IKataReadRepository repository)
    : IQueryHandler<GetKataBySlugQuery, Result<KataDetailsDto>>
{
    public async ValueTask<Result<KataDetailsDto>> Handle(GetKataBySlugQuery query, CancellationToken cancellationToken)
    {
        var kata = await repository.GetDetailsAsync(Slug.From(query.Slug), cancellationToken);
        return kata is null ? KataErrors.NotFound(query.Slug) : kata;
    }
}
