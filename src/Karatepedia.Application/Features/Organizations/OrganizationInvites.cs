using System.Security.Cryptography;
using System.Text;
using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Organizations;
using Mediator;

namespace Karatepedia.Application.Features.Organizations;

/// <summary>Código dos links de convite: aleatório, só o hash vai para o banco.</summary>
internal static class InviteTokens
{
    public static string New() => Base64Url(RandomNumberGenerator.GetBytes(24));

    public static string Hash(string token) =>
        Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(token.Trim())));

    private static string Base64Url(byte[] bytes) =>
        Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');
}

// ---------- Criar e revogar (responsável) ----------

/// <summary>Cria um link de convite para alunos. Devolve o código, que só aparece desta vez.</summary>
public sealed record CreateInviteCommand(string Slug, int ValidDays = 14) : ICommand<Result<string>>;

internal sealed class CreateInviteValidator : AbstractValidator<CreateInviteCommand>
{
    public CreateInviteValidator() =>
        RuleFor(c => c.ValidDays).InclusiveBetween(1, OrganizationInvite.MaxValidDays)
            .WithMessage($"O convite vale de 1 a {OrganizationInvite.MaxValidDays} dias.");
}

internal sealed class CreateInviteHandler(OrganizationAccess access, IOrganizationRepository organizations, TimeProvider clock)
    : ICommandHandler<CreateInviteCommand, Result<string>>
{
    public async ValueTask<Result<string>> Handle(CreateInviteCommand command, CancellationToken cancellationToken)
    {
        var context = await access.ResponsibleAsync(command.Slug, cancellationToken);
        if (context.IsFailure)
        {
            return context.Error;
        }

        var token = InviteTokens.New();
        var created = context.Value.Organization.CreateInvite(InviteTokens.Hash(token), context.Value.User.Name,
            DateOnly.FromDateTime(clock.GetLocalNow().DateTime), command.ValidDays);
        if (created.IsFailure)
        {
            return created.Error;
        }

        await organizations.SaveChangesAsync(cancellationToken);
        return token;
    }
}

public sealed record RevokeInviteCommand(string Slug, Guid InviteId) : IOrganizationCommand;

internal sealed class RevokeInviteHandler(OrganizationAccess access, IOrganizationRepository organizations)
    : ResponsibleCommandHandler<RevokeInviteCommand>(access, organizations)
{
    protected override Result Apply(RevokeInviteCommand command, OrganizationContext context) =>
        context.Organization.RevokeInvite(command.InviteId);
}

// ---------- Abrir e aceitar (quem recebeu o link) ----------

/// <summary>O que a página do convite mostra antes de a pessoa aceitar.</summary>
public sealed record InvitePreviewDto(string OrganizationSlug, string OrganizationName, string Acronym, DateOnly ExpiresOn, bool AlreadyMember);

public sealed record GetInviteQuery(string Token) : IQuery<Result<InvitePreviewDto>>;

internal sealed class GetInviteHandler(IOrganizationRepository organizations, ICurrentUser currentUser, TimeProvider clock)
    : IQueryHandler<GetInviteQuery, Result<InvitePreviewDto>>
{
    public async ValueTask<Result<InvitePreviewDto>> Handle(GetInviteQuery query, CancellationToken cancellationToken)
    {
        var user = await currentUser.GetAsync(cancellationToken);
        var hash = InviteTokens.Hash(query.Token ?? string.Empty);
        var organization = user is null ? null : await organizations.FindByInviteAsync(hash, cancellationToken);
        var invite = organization?.Invites.First(i => i.TokenHash == hash);
        if (organization is null || invite is null || !invite.IsActiveOn(DateOnly.FromDateTime(clock.GetLocalNow().DateTime)))
        {
            return OrganizationErrors.InvalidInvite;
        }

        return new InvitePreviewDto(organization.Slug.Value, organization.Name, organization.Acronym, invite.ExpiresOn,
            organization.MemberFor(user!.Id) is not null);
    }
}

/// <summary>Entra na organização como aluno. Devolve o slug, para a página levar a pessoa até lá.</summary>
public sealed record AcceptInviteCommand(string Token) : ICommand<Result<string>>;

internal sealed class AcceptInviteHandler(IOrganizationRepository organizations, ICurrentUser currentUser, TimeProvider clock)
    : ICommandHandler<AcceptInviteCommand, Result<string>>
{
    public async ValueTask<Result<string>> Handle(AcceptInviteCommand command, CancellationToken cancellationToken)
    {
        var user = await currentUser.GetAsync(cancellationToken);
        var hash = InviteTokens.Hash(command.Token ?? string.Empty);
        var organization = user is null ? null : await organizations.FindByInviteAsync(hash, cancellationToken);
        if (organization is null)
        {
            return OrganizationErrors.InvalidInvite;
        }

        if (organization.MemberFor(user!.Id) is not null)
        {
            return organization.Slug.Value;
        }

        var accepted = organization.AcceptInvite(hash, user.Id, user.Name, DateOnly.FromDateTime(clock.GetLocalNow().DateTime));
        if (accepted.IsFailure)
        {
            return accepted.Error;
        }

        await organizations.SaveChangesAsync(cancellationToken);
        return organization.Slug.Value;
    }
}
