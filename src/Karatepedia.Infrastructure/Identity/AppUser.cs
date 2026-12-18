using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace Karatepedia.Infrastructure.Identity;

/// <summary>Usuário da equipe editorial.</summary>
public sealed class AppUser : IdentityUser
{
    /// <summary>Nome exibido no histórico de revisões (ex.: "Sensei Fulano, 3º dan").</summary>
    [PersonalData]
    public string DisplayName { get; set; } = string.Empty;
}

public static class KaratepediaClaims
{
    public const string DisplayName = "karatepedia:display_name";
}

/// <summary>Inclui o nome de exibição no cookie de login.</summary>
public sealed class AppUserClaimsFactory(
    UserManager<AppUser> userManager,
    RoleManager<IdentityRole> roleManager,
    IOptions<IdentityOptions> options)
    : UserClaimsPrincipalFactory<AppUser, IdentityRole>(userManager, roleManager, options)
{
    protected override async Task<ClaimsIdentity> GenerateClaimsAsync(AppUser user)
    {
        var identity = await base.GenerateClaimsAsync(user);
        identity.AddClaim(new Claim(KaratepediaClaims.DisplayName,
            string.IsNullOrWhiteSpace(user.DisplayName) ? user.UserName ?? user.Id : user.DisplayName));
        return identity;
    }
}
