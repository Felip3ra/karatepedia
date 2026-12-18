using System.Security.Claims;
using Karatepedia.Application.Abstractions;
using Karatepedia.Infrastructure.Identity;
using Microsoft.AspNetCore.Components.Authorization;

namespace Karatepedia.Web.Security;

/// <summary>Lê o usuário logado do estado de autenticação do Blazor (funciona no SSR e no modo interativo).</summary>
internal sealed class CurrentUser(AuthenticationStateProvider authentication) : ICurrentUser
{
    public async Task<CurrentUserInfo?> GetAsync(CancellationToken cancellationToken)
    {
        var principal = (await authentication.GetAuthenticationStateAsync()).User;
        if (principal.Identity?.IsAuthenticated != true)
        {
            return null;
        }

        var id = principal.FindFirstValue(ClaimTypes.NameIdentifier);
        if (id is null)
        {
            return null;
        }

        var name = principal.FindFirstValue(KaratepediaClaims.DisplayName) ?? principal.Identity.Name ?? id;
        var roles = principal.FindAll(ClaimTypes.Role).Select(c => c.Value).ToHashSet(StringComparer.Ordinal);
        return new CurrentUserInfo(id, name, roles);
    }
}
