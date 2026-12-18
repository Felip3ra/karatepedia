using System.Text.Json;
using FluentValidation;
using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Features.Users;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Organizations;
using Mediator;

namespace Karatepedia.Application.Features.Organizations;

// ---------- Criar (Admin do site) ----------

public sealed record CreateOrganizationCommand(string Name, string Acronym, string? Description, string ResponsibleEmail)
    : ICommand<Result<string>>, IRequireRole
{
    public IReadOnlyList<string> RequiredRoles => [Roles.Admin];
}

internal sealed class CreateOrganizationValidator : AbstractValidator<CreateOrganizationCommand>
{
    public CreateOrganizationValidator()
    {
        RuleFor(c => c.Name).NotEmpty().WithMessage("Informe o nome.").MaximumLength(120);
        RuleFor(c => c.Acronym).NotEmpty().WithMessage("Informe a sigla.").MaximumLength(20)
            .Matches("^[A-Za-z0-9-]+$").WithMessage("A sigla usa só letras, números e hífen.");
        RuleFor(c => c.Description).MaximumLength(500);
        RuleFor(c => c.ResponsibleEmail).NotEmpty().EmailAddress().WithMessage("Informe o e-mail de quem será o responsável.");
    }
}

internal sealed class CreateOrganizationHandler(IOrganizationRepository organizations, IUserDirectory users, TimeProvider clock)
    : ICommandHandler<CreateOrganizationCommand, Result<string>>
{
    public async ValueTask<Result<string>> Handle(CreateOrganizationCommand command, CancellationToken cancellationToken)
    {
        if (await organizations.ExistsAsync(Slug.From(command.Acronym), cancellationToken))
        {
            return OrganizationErrors.SlugTaken;
        }

        var responsible = await users.FindByEmailAsync(command.ResponsibleEmail, cancellationToken);
        if (responsible is null)
        {
            return OrganizationCommandErrors.UserNotFound(command.ResponsibleEmail);
        }

        var created = Organization.Create(command.Name, command.Acronym, command.Description, responsible.Id, responsible.DisplayName,
            DateOnly.FromDateTime(clock.GetLocalNow().DateTime));
        if (created.IsFailure)
        {
            return created.Error;
        }

        organizations.Add(created.Value);
        await organizations.SaveChangesAsync(cancellationToken);
        return created.Value.Slug.Value;
    }
}

internal static class OrganizationCommandErrors
{
    public static Error UserNotFound(string email) =>
        Error.NotFound("Organization.UserNotFound", $"Não há conta com o e-mail \"{email}\". A pessoa precisa criar a conta antes.");

    public static readonly Error InvalidImport =
        Error.Validation("Organization.InvalidImport", "Arquivo inválido: use o formato JSON de programa de faixas.");
}

/// <summary>Base dos comandos do responsável: carrega a organização, confere o papel, aplica a mudança e salva.</summary>
internal abstract class ResponsibleCommandHandler<TCommand>(OrganizationAccess access, IOrganizationRepository organizations)
    : ICommandHandler<TCommand, Result>
    where TCommand : IOrganizationCommand
{
    public async ValueTask<Result> Handle(TCommand command, CancellationToken cancellationToken)
    {
        var context = await access.ResponsibleAsync(command.Slug, cancellationToken);
        if (context.IsFailure)
        {
            return Result.Failure(context.Error);
        }

        var result = Apply(command, context.Value);
        if (result.IsSuccess)
        {
            await organizations.SaveChangesAsync(cancellationToken);
        }

        return result;
    }

    protected abstract Result Apply(TCommand command, OrganizationContext context);
}

public interface IOrganizationCommand : ICommand<Result>
{
    string Slug { get; }
}

// ---------- Dados da organização ----------

public sealed record UpdateOrganizationCommand(string Slug, string Name, string Acronym, string? Description) : IOrganizationCommand;

internal sealed class UpdateOrganizationValidator : AbstractValidator<UpdateOrganizationCommand>
{
    public UpdateOrganizationValidator()
    {
        RuleFor(c => c.Name).NotEmpty().WithMessage("Informe o nome.").MaximumLength(120);
        RuleFor(c => c.Acronym).NotEmpty().WithMessage("Informe a sigla.").MaximumLength(20)
            .Matches("^[A-Za-z0-9-]+$").WithMessage("A sigla usa só letras, números e hífen.");
        RuleFor(c => c.Description).MaximumLength(500);
    }
}

internal sealed class UpdateOrganizationHandler(OrganizationAccess access, IOrganizationRepository organizations)
    : ResponsibleCommandHandler<UpdateOrganizationCommand>(access, organizations)
{
    protected override Result Apply(UpdateOrganizationCommand command, OrganizationContext context) =>
        context.Organization.UpdateDetails(command.Name, command.Acronym, command.Description);
}

// ---------- Membros ----------

public sealed record AddMemberCommand(string Slug, string Email, OrganizationRole Role = OrganizationRole.Member) : IOrganizationCommand;

internal sealed class AddMemberValidator : AbstractValidator<AddMemberCommand>
{
    public AddMemberValidator()
    {
        RuleFor(c => c.Email).NotEmpty().EmailAddress().WithMessage("Informe um e-mail válido.");
        RuleFor(c => c.Role).IsInEnum();
    }
}

/// <summary>Adicionar membro precisa buscar a conta pelo e-mail antes, por isso não usa a base.</summary>
internal sealed class AddMemberHandler(OrganizationAccess access, IOrganizationRepository organizations, IUserDirectory users, TimeProvider clock)
    : ICommandHandler<AddMemberCommand, Result>
{
    public async ValueTask<Result> Handle(AddMemberCommand command, CancellationToken cancellationToken)
    {
        var context = await access.ResponsibleAsync(command.Slug, cancellationToken);
        if (context.IsFailure)
        {
            return Result.Failure(context.Error);
        }

        var user = await users.FindByEmailAsync(command.Email, cancellationToken);
        if (user is null)
        {
            return Result.Failure(OrganizationCommandErrors.UserNotFound(command.Email));
        }

        var added = context.Value.Organization.AddMember(user.Id, user.DisplayName, command.Role, DateOnly.FromDateTime(clock.GetLocalNow().DateTime));
        if (added.IsFailure)
        {
            return Result.Failure(added.Error);
        }

        await organizations.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}

public sealed record RemoveMemberCommand(string Slug, Guid MemberId) : IOrganizationCommand;

internal sealed class RemoveMemberHandler(OrganizationAccess access, IOrganizationRepository organizations)
    : ResponsibleCommandHandler<RemoveMemberCommand>(access, organizations)
{
    protected override Result Apply(RemoveMemberCommand command, OrganizationContext context) =>
        context.Organization.RemoveMember(command.MemberId);
}

public sealed record SetMemberRoleCommand(string Slug, Guid MemberId, OrganizationRole Role) : IOrganizationCommand;

internal sealed class SetMemberRoleHandler(OrganizationAccess access, IOrganizationRepository organizations)
    : ResponsibleCommandHandler<SetMemberRoleCommand>(access, organizations)
{
    protected override Result Apply(SetMemberRoleCommand command, OrganizationContext context) =>
        context.Organization.SetRole(command.MemberId, command.Role);
}

// ---------- Faixa e exames dos alunos ----------

/// <summary>Registra um exame. A ficha de avaliação (Items) é opcional: sem ela, vale só o resultado e as observações.</summary>
public sealed record RecordExamCommand(
    string Slug, Guid MemberId, Guid RankId, DateOnly Date, bool Passed, string? Notes = null, IReadOnlyList<ExamItemData>? Items = null)
    : IOrganizationCommand;

internal sealed class ExamItemValidator : AbstractValidator<ExamItemData>
{
    public ExamItemValidator()
    {
        RuleFor(i => i.Item).NotEmpty().WithMessage("Todo item da ficha precisa de nome.").MaximumLength(200);
        RuleFor(i => i.Comment).MaximumLength(300).WithMessage("Comentário de item com no máximo 300 caracteres.");
        RuleFor(i => i.Section).IsInEnum();
        RuleFor(i => i.Score).IsInEnum();
    }
}

internal sealed class RecordExamValidator : AbstractValidator<RecordExamCommand>
{
    public RecordExamValidator()
    {
        RuleFor(c => c.Notes).MaximumLength(500);
        RuleFor(c => c.Items!.Count).LessThanOrEqualTo(ExamEvaluation.MaxItems)
            .WithMessage("Itens demais na ficha.").When(c => c.Items is not null);
        RuleForEach(c => c.Items).SetValidator(new ExamItemValidator());
    }
}

internal sealed class RecordExamHandler(OrganizationAccess access, IOrganizationRepository organizations, TimeProvider clock)
    : ResponsibleCommandHandler<RecordExamCommand>(access, organizations)
{
    protected override Result Apply(RecordExamCommand command, OrganizationContext context) =>
        context.Organization.RecordExam(command.MemberId, command.RankId, command.Date, command.Passed, command.Notes,
            context.User.Name, DateOnly.FromDateTime(clock.GetLocalNow().DateTime), command.Items);
}

public sealed record CorrectExamCommand(
    string Slug, Guid MemberId, Guid ExamId, Guid RankId, DateOnly Date, bool Passed, string? Notes = null,
    IReadOnlyList<ExamItemData>? Items = null) : IOrganizationCommand;

internal sealed class CorrectExamValidator : AbstractValidator<CorrectExamCommand>
{
    public CorrectExamValidator()
    {
        RuleFor(c => c.Notes).MaximumLength(500);
        RuleFor(c => c.Items!.Count).LessThanOrEqualTo(ExamEvaluation.MaxItems)
            .WithMessage("Itens demais na ficha.").When(c => c.Items is not null);
        RuleForEach(c => c.Items).SetValidator(new ExamItemValidator());
    }
}

internal sealed class CorrectExamHandler(OrganizationAccess access, IOrganizationRepository organizations, TimeProvider clock)
    : ResponsibleCommandHandler<CorrectExamCommand>(access, organizations)
{
    protected override Result Apply(CorrectExamCommand command, OrganizationContext context) =>
        context.Organization.CorrectExam(command.MemberId, command.ExamId, command.RankId, command.Date, command.Passed, command.Notes,
            context.User.Name, DateOnly.FromDateTime(clock.GetLocalNow().DateTime), command.Items);
}

public sealed record RemoveExamCommand(string Slug, Guid MemberId, Guid ExamId) : IOrganizationCommand;

internal sealed class RemoveExamHandler(OrganizationAccess access, IOrganizationRepository organizations)
    : ResponsibleCommandHandler<RemoveExamCommand>(access, organizations)
{
    protected override Result Apply(RemoveExamCommand command, OrganizationContext context) =>
        context.Organization.RemoveExam(command.MemberId, command.ExamId);
}

// ---------- Presença nos treinos ----------

public sealed record RecordTrainingCommand(string Slug, DateOnly Date, IReadOnlyList<Guid> PresentMemberIds, string? Notes = null)
    : IOrganizationCommand;

internal sealed class RecordTrainingValidator : AbstractValidator<RecordTrainingCommand>
{
    public RecordTrainingValidator()
    {
        RuleFor(c => c.Notes).MaximumLength(300);
        RuleFor(c => c.PresentMemberIds.Count).LessThanOrEqualTo(1000).WithMessage("Alunos demais em um treino.");
    }
}

internal sealed class RecordTrainingHandler(OrganizationAccess access, IOrganizationRepository organizations, TimeProvider clock)
    : ResponsibleCommandHandler<RecordTrainingCommand>(access, organizations)
{
    protected override Result Apply(RecordTrainingCommand command, OrganizationContext context)
    {
        var recorded = context.Organization.RecordTraining(command.Date, command.PresentMemberIds, command.Notes, context.User.Name,
            DateOnly.FromDateTime(clock.GetLocalNow().DateTime));
        return recorded.IsSuccess ? Result.Success() : Result.Failure(recorded.Error);
    }
}

public sealed record RemoveTrainingCommand(string Slug, Guid TrainingId) : IOrganizationCommand;

internal sealed class RemoveTrainingHandler(OrganizationAccess access, IOrganizationRepository organizations)
    : ResponsibleCommandHandler<RemoveTrainingCommand>(access, organizations)
{
    protected override Result Apply(RemoveTrainingCommand command, OrganizationContext context) =>
        context.Organization.RemoveTraining(command.TrainingId);
}

public sealed record SetMemberRankCommand(string Slug, Guid MemberId, Guid? RankId) : IOrganizationCommand;

internal sealed class SetMemberRankHandler(OrganizationAccess access, IOrganizationRepository organizations)
    : ResponsibleCommandHandler<SetMemberRankCommand>(access, organizations)
{
    protected override Result Apply(SetMemberRankCommand command, OrganizationContext context) =>
        context.Organization.SetCurrentRank(command.MemberId, command.RankId);
}

// ---------- Programa de faixas ----------

public sealed record SaveRankCommand(string Slug, Guid? RankId, RankData Data) : IOrganizationCommand;

internal sealed class SaveRankValidator : AbstractValidator<SaveRankCommand>
{
    public SaveRankValidator()
    {
        RuleFor(c => c.Data.Name).NotEmpty().WithMessage("Informe o nome da faixa.").MaximumLength(60);
        RuleFor(c => c.Data.Grade).NotEmpty().WithMessage("Informe a graduação (ex.: 7º kyu).").MaximumLength(30);
        RuleFor(c => c.Data.Requirements).MaximumLength(300);
        RuleFor(c => c.Data.MinMonths).InclusiveBetween(0, 240).WithMessage("Tempo mínimo entre 0 e 240 meses.");
        RuleFor(c => c.Data.Kumite).MaximumLength(500);
        RuleFor(c => c.Data.Emphasis).MaximumLength(300);
        RuleFor(c => c.Data.Katas.Count + c.Data.Kihon.Count + c.Data.Theory.Count).LessThanOrEqualTo(200)
            .WithMessage("Itens demais em uma faixa.");
    }
}

internal sealed class SaveRankHandler(OrganizationAccess access, IOrganizationRepository organizations)
    : ResponsibleCommandHandler<SaveRankCommand>(access, organizations)
{
    protected override Result Apply(SaveRankCommand command, OrganizationContext context)
    {
        var saved = context.Organization.SaveRank(command.RankId, command.Data);
        return saved.IsSuccess ? Result.Success() : Result.Failure(saved.Error);
    }
}

public sealed record MoveRankCommand(string Slug, Guid RankId, int Direction) : IOrganizationCommand;

internal sealed class MoveRankHandler(OrganizationAccess access, IOrganizationRepository organizations)
    : ResponsibleCommandHandler<MoveRankCommand>(access, organizations)
{
    protected override Result Apply(MoveRankCommand command, OrganizationContext context) =>
        context.Organization.MoveRank(command.RankId, command.Direction);
}

public sealed record RemoveRankCommand(string Slug, Guid RankId) : IOrganizationCommand;

internal sealed class RemoveRankHandler(OrganizationAccess access, IOrganizationRepository organizations)
    : ResponsibleCommandHandler<RemoveRankCommand>(access, organizations)
{
    protected override Result Apply(RemoveRankCommand command, OrganizationContext context) =>
        context.Organization.RemoveRank(command.RankId);
}

/// <summary>Importa o programa inteiro de um JSON: {"ranks": [{"name", "grade", "beltColor", ...}]}.</summary>
public sealed record ImportProgramCommand(string Slug, string Json) : IOrganizationCommand;

internal sealed class ImportProgramValidator : AbstractValidator<ImportProgramCommand>
{
    public ImportProgramValidator() => RuleFor(c => c.Json).NotEmpty().MaximumLength(500_000).WithMessage("Arquivo vazio ou grande demais.");
}

internal sealed partial class ImportProgramHandler(OrganizationAccess access, IOrganizationRepository organizations)
    : ResponsibleCommandHandler<ImportProgramCommand>(access, organizations)
{
    private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web);

    private sealed record ProgramFile(List<RankFile>? Ranks);

    private sealed record RankFile(
        string? Name, string? Grade, string? BeltColor, string? Requirements, List<string>? Katas, List<string>? Kihon,
        string? Kumite, string? Emphasis, List<string>? Theory, int? MinMonths);

    protected override Result Apply(ImportProgramCommand command, OrganizationContext context)
    {
        ProgramFile? file;
        try
        {
            file = JsonSerializer.Deserialize<ProgramFile>(command.Json, Options);
        }
        catch (JsonException)
        {
            return Result.Failure(OrganizationCommandErrors.InvalidImport);
        }

        if (file?.Ranks is not { Count: > 0 and <= 40 } ranks)
        {
            return Result.Failure(OrganizationCommandErrors.InvalidImport);
        }

        return context.Organization.ReplaceProgram([.. ranks.Select(r => new RankData(
            r.Name ?? string.Empty, r.Grade ?? string.Empty, r.BeltColor ?? string.Empty, r.Requirements,
            r.Katas ?? [], r.Kihon ?? [], r.Kumite, r.Emphasis, r.Theory ?? [], r.MinMonths ?? MinMonthsFrom(r.Requirements)))]);
    }

    /// <summary>
    /// Arquivos antigos não têm "minMonths": aproveita o primeiro prazo escrito nos requisitos
    /// ("Mínimo de 3 meses de treino", "1 ano na faixa anterior"). O responsável pode ajustar depois.
    /// </summary>
    internal static int? MinMonthsFrom(string? requirements)
    {
        var match = MinimumTime().Match(requirements ?? string.Empty);
        if (!match.Success)
        {
            return null;
        }

        var amount = int.Parse(match.Groups[1].Value, System.Globalization.CultureInfo.InvariantCulture);
        return match.Groups[2].Value.StartsWith("ano", StringComparison.OrdinalIgnoreCase) ? amount * 12 : amount;
    }

    [System.Text.RegularExpressions.GeneratedRegex(@"(\d{1,3})\s*(m[eê]s|meses|anos?)\b", System.Text.RegularExpressions.RegexOptions.IgnoreCase)]
    private static partial System.Text.RegularExpressions.Regex MinimumTime();
}
