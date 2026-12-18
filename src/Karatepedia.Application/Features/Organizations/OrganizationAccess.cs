using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Organizations;

namespace Karatepedia.Application.Features.Organizations;

/// <summary>Persistência do agregado Organização (uma unidade de trabalho por requisição).</summary>
public interface IOrganizationRepository
{
    Task<IReadOnlyList<Organization>> ListAsync(string? memberUserId, CancellationToken cancellationToken);

    /// <summary>Carrega a organização completa (membros, exames e faixas), pronta para alteração.</summary>
    Task<Organization?> FindAsync(Slug slug, CancellationToken cancellationToken);

    Task<bool> ExistsAsync(Slug slug, CancellationToken cancellationToken);

    /// <summary>Carrega a organização dona do convite (pelo hash do código), pronta para alteração.</summary>
    Task<Organization?> FindByInviteAsync(string tokenHash, CancellationToken cancellationToken);

    void Add(Organization organization);

    Task SaveChangesAsync(CancellationToken cancellationToken);
}

/// <summary>Usuário atual dentro de uma organização.</summary>
internal sealed record OrganizationContext(Organization Organization, CurrentUserInfo User, OrganizationMember Member);

/// <summary>
/// Regra de acesso das organizações: só membros enxergam a organização (para os outros ela "não existe"),
/// e só o responsável altera membros, programa e exames.
/// </summary>
internal sealed class OrganizationAccess(IOrganizationRepository organizations, ICurrentUser currentUser)
{
    public async Task<Result<OrganizationContext>> MemberAsync(string slug, CancellationToken cancellationToken)
    {
        var user = await currentUser.GetAsync(cancellationToken);
        if (user is null || string.IsNullOrWhiteSpace(slug))
        {
            return OrganizationErrors.NotFound;
        }

        var organization = await organizations.FindAsync(Slug.From(slug), cancellationToken);
        var member = organization?.MemberFor(user.Id);
        return organization is null || member is null
            ? OrganizationErrors.NotFound
            : new OrganizationContext(organization, user, member);
    }

    public async Task<Result<OrganizationContext>> ResponsibleAsync(string slug, CancellationToken cancellationToken)
    {
        var context = await MemberAsync(slug, cancellationToken);
        if (context.IsFailure)
        {
            return context;
        }

        return context.Value.Member.Role == OrganizationRole.Responsible ? context : OrganizationErrors.OnlyResponsible;
    }
}
