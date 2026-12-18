using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Mediator;

namespace Karatepedia.Application.Features.Users;

public sealed record UserDto(string Id, string Email, string DisplayName, IReadOnlyList<string> Roles);

/// <summary>Gestão de usuários e papéis, implementada sobre o ASP.NET Core Identity.</summary>
public interface IUserDirectory
{
    Task<IReadOnlyList<UserDto>> ListAsync(CancellationToken cancellationToken);

    Task<UserDto?> FindByEmailAsync(string email, CancellationToken cancellationToken);

    Task<Result> SetRoleAsync(string userId, string role, bool enabled, CancellationToken cancellationToken);

    Task<int> CountInRoleAsync(string role, CancellationToken cancellationToken);
}

public sealed record ListUsersQuery : IQuery<Result<IReadOnlyList<UserDto>>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => [Roles.Admin];
}

internal sealed class ListUsersHandler(IUserDirectory users) : IQueryHandler<ListUsersQuery, Result<IReadOnlyList<UserDto>>>
{
    public async ValueTask<Result<IReadOnlyList<UserDto>>> Handle(ListUsersQuery query, CancellationToken cancellationToken) =>
        Result.Success(await users.ListAsync(cancellationToken));
}

public sealed record SetUserRoleCommand(string UserId, string Role, bool Enabled) : ICommand<Result>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => [Roles.Admin];
}

internal sealed class SetUserRoleValidator : AbstractValidator<SetUserRoleCommand>
{
    public SetUserRoleValidator()
    {
        RuleFor(c => c.UserId).NotEmpty();
        RuleFor(c => c.Role).Must(r => Roles.All.Contains(r)).WithMessage("Papel desconhecido.");
    }
}

internal sealed class SetUserRoleHandler(IUserDirectory users, ICurrentUser currentUser) : ICommandHandler<SetUserRoleCommand, Result>
{
    public static readonly Error CannotRemoveOwnAdmin =
        Error.Conflict("Users.CannotRemoveOwnAdmin", "Você não pode remover o seu próprio acesso de administrador.");

    public static readonly Error LastAdmin =
        Error.Conflict("Users.LastAdmin", "É preciso manter pelo menos um administrador.");

    public async ValueTask<Result> Handle(SetUserRoleCommand command, CancellationToken cancellationToken)
    {
        if (command is { Role: Roles.Admin, Enabled: false })
        {
            var me = await currentUser.GetAsync(cancellationToken);
            if (me?.Id == command.UserId)
            {
                return Result.Failure(CannotRemoveOwnAdmin);
            }

            if (await users.CountInRoleAsync(Roles.Admin, cancellationToken) <= 1)
            {
                return Result.Failure(LastAdmin);
            }
        }

        return await users.SetRoleAsync(command.UserId, command.Role, command.Enabled, cancellationToken);
    }
}
