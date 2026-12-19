using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Editorial;
using Mediator;

namespace Karatepedia.Application.Features.Editorial;

/// <summary>O que um aviso "Conferir" aponta: contagem, passo a passo, regra ou divergência histórica.</summary>
public enum PendingCheckKind
{
    KataCount = 1,
    StepByStep,
    CompetitionRule,
    Kumite,
    History,
}

/// <summary>Um ponto marcado para conferência, com o aviso e onde ele aparece.</summary>
public sealed record PendingCheckDto(PendingCheckKind Kind, ContentType Type, string Title, string Detail, string PublicUrl);

/// <summary>Varre o conteúdo à procura dos avisos "Conferir" ainda abertos.</summary>
public interface IPendingCheckReader
{
    Task<IReadOnlyList<PendingCheckDto>> ListAsync(CancellationToken cancellationToken);
}

public sealed record ListPendingChecksQuery : IQuery<Result<IReadOnlyList<PendingCheckDto>>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => Roles.Staff;
}

internal sealed class ListPendingChecksHandler(IPendingCheckReader reader)
    : IQueryHandler<ListPendingChecksQuery, Result<IReadOnlyList<PendingCheckDto>>>
{
    public async ValueTask<Result<IReadOnlyList<PendingCheckDto>>> Handle(ListPendingChecksQuery query, CancellationToken cancellationToken) =>
        Result.Success(await reader.ListAsync(cancellationToken));
}
