using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Organizations;
using Mediator;

namespace Karatepedia.Application.Features.Organizations;

public sealed record OrganizationSummaryDto(string Slug, string Name, string Acronym, OrganizationRole? MyRole, int MemberCount);

public sealed record RankDto(
    Guid Id,
    int Order,
    string Name,
    string Grade,
    string BeltColor,
    string? Requirements,
    IReadOnlyList<string> Katas,
    IReadOnlyList<string> Kihon,
    string? Kumite,
    string? Emphasis,
    IReadOnlyList<string> Theory,
    int? MinMonths);

/// <summary>Convite visto pelo responsável (o código não volta: só aparece ao criar).</summary>
public sealed record InviteDto(Guid Id, DateOnly CreatedOn, DateOnly ExpiresOn, int Uses, bool Revoked, string CreatedBy);

public sealed record ExamItemDto(ExamSection Section, string Item, ExamScore Score, string? Comment);

public sealed record ExamDto(Guid Id, Guid RankId, DateOnly Date, bool Passed, string? Notes, string RecordedBy, IReadOnlyList<ExamItemDto> Items)
{
    /// <summary>Itens que pedem atenção (insuficiente ou regular), para o aluno saber o que treinar.</summary>
    public IEnumerable<ExamItemDto> ToImprove => Items.Where(i => i.Score <= ExamScore.Fair);
}

public sealed record MemberDto(
    Guid Id,
    string UserId,
    string DisplayName,
    OrganizationRole Role,
    DateOnly JoinedOn,
    Guid? CurrentRankId,
    IReadOnlyList<ExamDto> Exams,
    ExamEligibility? NextExam,
    AttendanceDto Attendance);

/// <summary>Presença desde a última graduação (ou desde a entrada): treinos em que esteve, de quantos registrados.</summary>
public sealed record AttendanceDto(DateOnly Since, int Present, int Total)
{
    public int? Percent => Total == 0 ? null : (int)Math.Round(100.0 * Present / Total);
}

/// <summary>Treino com a lista de presença (só o responsável recebe).</summary>
public sealed record TrainingDto(Guid Id, DateOnly Date, string? Notes, string RecordedBy, IReadOnlyList<Guid> Attendees);

/// <summary>
/// O que o usuário pode ver da organização. O responsável recebe todos os membros;
/// o aluno recebe só o próprio registro.
/// </summary>
public sealed record OrganizationDetailsDto(
    string Slug,
    string Name,
    string Acronym,
    string? Description,
    OrganizationRole MyRole,
    Guid MyMemberId,
    IReadOnlyList<RankDto> Ranks,
    IReadOnlyList<MemberDto> Members,
    IReadOnlyList<InviteDto> Invites,
    IReadOnlyList<TrainingDto> Trainings)
{
    public bool IsResponsible => MyRole == OrganizationRole.Responsible;

    public MemberDto Me => Members.First(m => m.Id == MyMemberId);

    public RankDto? Rank(Guid? id) => id is null ? null : Ranks.FirstOrDefault(r => r.Id == id);
}

/// <summary>Organizações do usuário. O Admin do site vê todas (para criar e acompanhar).</summary>
public sealed record ListOrganizationsQuery : IQuery<Result<IReadOnlyList<OrganizationSummaryDto>>>;

internal sealed class ListOrganizationsHandler(IOrganizationRepository organizations, ICurrentUser currentUser)
    : IQueryHandler<ListOrganizationsQuery, Result<IReadOnlyList<OrganizationSummaryDto>>>
{
    public async ValueTask<Result<IReadOnlyList<OrganizationSummaryDto>>> Handle(ListOrganizationsQuery query, CancellationToken cancellationToken)
    {
        var user = await currentUser.GetAsync(cancellationToken);
        if (user is null)
        {
            return Result.Failure<IReadOnlyList<OrganizationSummaryDto>>(OrganizationErrors.NotFound);
        }

        var isAdmin = user.Roles.Contains(Roles.Admin);
        var list = await organizations.ListAsync(isAdmin ? null : user.Id, cancellationToken);
        return Result.Success<IReadOnlyList<OrganizationSummaryDto>>(
            [.. list.OrderBy(o => o.Name).Select(o => new OrganizationSummaryDto(o.Slug.Value, o.Name, o.Acronym, o.RoleOf(user.Id), o.Members.Count))]);
    }
}

public sealed record GetOrganizationQuery(string Slug) : IQuery<Result<OrganizationDetailsDto>>;

internal sealed class GetOrganizationHandler(OrganizationAccess access)
    : IQueryHandler<GetOrganizationQuery, Result<OrganizationDetailsDto>>
{
    public async ValueTask<Result<OrganizationDetailsDto>> Handle(GetOrganizationQuery query, CancellationToken cancellationToken)
    {
        var context = await access.MemberAsync(query.Slug, cancellationToken);
        if (context.IsFailure)
        {
            return context.Error;
        }

        var (organization, _, me) = context.Value;
        var visibleMembers = me.Role == OrganizationRole.Responsible ? organization.Members : [me];

        return new OrganizationDetailsDto(
            organization.Slug.Value,
            organization.Name,
            organization.Acronym,
            organization.Description,
            me.Role,
            me.Id,
            [.. organization.Ranks.Select(ToDto)],
            [.. visibleMembers.OrderByDescending(m => m.Role).ThenBy(m => m.DisplayName, StringComparer.CurrentCulture).Select(m => ToDto(organization, m))],
            me.Role == OrganizationRole.Responsible
                ? [.. organization.Invites.Select(i => new InviteDto(i.Id, i.CreatedOn, i.ExpiresOn, i.Uses, i.Revoked, i.CreatedBy))]
                : [],
            me.Role == OrganizationRole.Responsible
                ? [.. organization.Trainings.Select(t => new TrainingDto(t.Id, t.Date, t.Notes, t.RecordedBy, t.Attendees))]
                : []);
    }

    internal static RankDto ToDto(OrganizationRank r) =>
        new(r.Id, r.Order, r.Name, r.Grade, r.BeltColor, r.Requirements, r.Katas, r.Kihon, r.Kumite, r.Emphasis, r.Theory, r.MinMonths);

    private static MemberDto ToDto(Organization organization, OrganizationMember m) =>
        new(m.Id, m.UserId, m.DisplayName, m.Role, m.JoinedOn, m.CurrentRankId,
            [.. m.Exams.Select(e => new ExamDto(e.Id, e.RankId, e.Date, e.Passed, e.Notes, e.RecordedBy,
                [.. e.Items.Select(i => new ExamItemDto(i.Section, i.Item, i.Score, i.Comment))]))],
            m.Role == OrganizationRole.Member ? organization.NextExamFor(m) : null,
            Attendance(organization, m));

    private static AttendanceDto Attendance(Organization organization, OrganizationMember m)
    {
        var since = m.Exams.Where(e => e.Passed).Select(e => (DateOnly?)e.Date).Max() ?? m.JoinedOn;
        var (present, total) = organization.AttendanceSince(m.Id, since);
        return new AttendanceDto(since, present, total);
    }
}
