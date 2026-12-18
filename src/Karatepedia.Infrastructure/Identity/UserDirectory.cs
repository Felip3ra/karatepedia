using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Features.Users;
using Karatepedia.Domain.Common;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Identity;

internal sealed class UserDirectory(UserManager<AppUser> users, RoleManager<IdentityRole> roles) : IUserDirectory
{
    public async Task<IReadOnlyList<UserDto>> ListAsync(CancellationToken cancellationToken)
    {
        var all = await users.Users.AsNoTracking().OrderBy(u => u.DisplayName).ToListAsync(cancellationToken);
        var result = new List<UserDto>(all.Count);
        foreach (var u in all)
        {
            var userRoles = await users.GetRolesAsync(u);
            result.Add(new UserDto(u.Id, u.Email ?? string.Empty, u.DisplayName, [.. userRoles.Order()]));
        }

        return result;
    }

    public async Task<UserDto?> FindByEmailAsync(string email, CancellationToken cancellationToken)
    {
        var user = await users.FindByEmailAsync(email.Trim());
        return user is null ? null : new UserDto(user.Id, user.Email ?? string.Empty, user.DisplayName, [.. (await users.GetRolesAsync(user)).Order()]);
    }

    public async Task<Result> SetRoleAsync(string userId, string role, bool enabled, CancellationToken cancellationToken)
    {
        var user = await users.FindByIdAsync(userId);
        if (user is null)
        {
            return Result.Failure(Error.NotFound("Users.NotFound", "Usuário não encontrado."));
        }

        if (!await roles.RoleExistsAsync(role))
        {
            await roles.CreateAsync(new IdentityRole(role));
        }

        var has = await users.IsInRoleAsync(user, role);
        if (has == enabled)
        {
            return Result.Success();
        }

        var outcome = enabled ? await users.AddToRoleAsync(user, role) : await users.RemoveFromRoleAsync(user, role);
        if (!outcome.Succeeded)
        {
            return Result.Failure(Error.Validation("Users.RoleChangeFailed",
                string.Join(" ", outcome.Errors.Select(e => e.Description))));
        }

        // Força o usuário a receber o novo papel no próximo acesso.
        await users.UpdateSecurityStampAsync(user);
        return Result.Success();
    }

    public async Task<int> CountInRoleAsync(string role, CancellationToken cancellationToken) =>
        (await users.GetUsersInRoleAsync(role)).Count;
}

/// <summary>Cria os papéis da equipe editorial, se ainda não existirem.</summary>
public static class RoleSeeder
{
    public static async Task EnsureRolesAsync(RoleManager<IdentityRole> roles)
    {
        foreach (var role in Roles.All)
        {
            if (!await roles.RoleExistsAsync(role))
            {
                await roles.CreateAsync(new IdentityRole(role));
            }
        }
    }
}

/// <summary>
/// Primeiro acesso: sem nenhum administrador, a primeira conta criada vira Admin.
/// Só vale com "Identity:FirstUserIsAdmin" ligado (por padrão, apenas em Development).
/// </summary>
public static class AdminBootstrap
{
    public static async Task<bool> PromoteIfNoAdminAsync(UserManager<AppUser> users, RoleManager<IdentityRole> roles, AppUser user)
    {
        await RoleSeeder.EnsureRolesAsync(roles);
        if ((await users.GetUsersInRoleAsync(Roles.Admin)).Count > 0)
        {
            return false;
        }

        return (await users.AddToRolesAsync(user, [Roles.Admin, Roles.Reviewer])).Succeeded;
    }
}
