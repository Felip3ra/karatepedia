using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Organizations;

public enum OrganizationRole
{
    /// <summary>Aluno: consulta o programa e o próprio histórico.</summary>
    Member = 1,

    /// <summary>Sensei: gerencia membros, programa de faixas e exames.</summary>
    Responsible = 2,
}

/// <summary>Parte do exame a que um item da ficha pertence.</summary>
public enum ExamSection
{
    Kihon = 1,
    Kata = 2,
    Kumite = 3,
    Theory = 4,
}

/// <summary>Conceito dado a um item da ficha de avaliação.</summary>
public enum ExamScore
{
    Insufficient = 1,
    Fair = 2,
    Good = 3,
    Excellent = 4,
}

/// <summary>Um item avaliado no exame (ex.: Kata · Heian Shodan · Bom), como o responsável o informa.</summary>
public sealed record ExamItemData(ExamSection Section, string Item, ExamScore Score, string? Comment = null);

/// <summary>Regra da ficha: sugere aprovação quando nenhum item ficou insuficiente.</summary>
public static class ExamEvaluation
{
    public const int MaxItems = 100;

    /// <summary>Resultado sugerido pela ficha, ou null quando nada foi avaliado. A decisão final é do responsável.</summary>
    public static bool? SuggestedResult(IEnumerable<ExamScore> scores)
    {
        var list = scores.ToList();
        return list.Count == 0 ? null : list.All(s => s != ExamScore.Insufficient);
    }
}

/// <summary>Dados de uma faixa do programa, como o responsável os informa.</summary>
public sealed record RankData(
    string Name,
    string Grade,
    string BeltColor,
    string? Requirements,
    IReadOnlyList<string> Katas,
    IReadOnlyList<string> Kihon,
    string? Kumite,
    string? Emphasis,
    IReadOnlyList<string> Theory,
    int? MinMonths = null);

/// <summary>
/// Próximo exame de um aluno: a faixa seguinte e a partir de quando ele cumpre o tempo mínimo.
/// EligibleFrom nulo = a faixa não tem tempo mínimo cadastrado.
/// </summary>
public sealed record ExamEligibility(Guid NextRankId, DateOnly Since, DateOnly? EligibleFrom)
{
    /// <summary>Cumpre o tempo mínimo na data. Sem mínimo cadastrado não há como saber: devolve false.</summary>
    public bool IsEligibleOn(DateOnly today) => EligibleFrom is { } from && from <= today;
}

/// <summary>
/// Organização (associação ou dojo) com membros e um programa de faixas próprio.
/// É dado privado dos membros, não conteúdo da enciclopédia: por isso não exige fonte nem revisão.
/// Agregado: membros, faixas e exames só mudam por aqui, para as regras valerem sempre.
/// </summary>
public sealed class Organization : Entity
{
    private readonly List<OrganizationMember> _members = [];
    private readonly List<OrganizationRank> _ranks = [];
    private readonly List<OrganizationInvite> _invites = [];
    private readonly List<TrainingSession> _trainings = [];

    private Organization()
    {
        Slug = null!;
        Name = string.Empty;
        Acronym = string.Empty;
    }

    private Organization(Guid id, Slug slug, string name, string acronym, string? description)
    {
        Id = id;
        Slug = slug;
        Name = name;
        Acronym = acronym;
        Description = description;
    }

    public Slug Slug { get; private set; }

    public string Name { get; private set; }

    public string Acronym { get; private set; }

    public string? Description { get; private set; }

    public IReadOnlyList<OrganizationMember> Members => _members.AsReadOnly();

    public IReadOnlyList<OrganizationRank> Ranks => [.. _ranks.OrderBy(r => r.Order)];

    public IReadOnlyList<OrganizationInvite> Invites => [.. _invites.OrderByDescending(i => i.CreatedOn)];

    /// <summary>Treinos com a lista de presença, do mais recente para o mais antigo.</summary>
    public IReadOnlyList<TrainingSession> Trainings => [.. _trainings.OrderByDescending(t => t.Date)];

    public static Result<Organization> Create(
        string name, string acronym, string? description, string responsibleUserId, string responsibleName, DateOnly today)
    {
        if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(acronym))
        {
            return OrganizationErrors.NameRequired;
        }

        var organization = new Organization(Guid.NewGuid(), Slug.From(acronym), name.Trim(), acronym.Trim().ToUpperInvariant(),
            string.IsNullOrWhiteSpace(description) ? null : description.Trim());
        var added = organization.AddMember(responsibleUserId, responsibleName, OrganizationRole.Responsible, today);
        return added.IsFailure ? added.Error : organization;
    }

    /// <summary>
    /// Altera nome, sigla e descrição. O slug (endereço da página) continua o mesmo,
    /// para não quebrar links já compartilhados com os alunos.
    /// </summary>
    public Result UpdateDetails(string name, string acronym, string? description)
    {
        if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(acronym))
        {
            return Result.Failure(OrganizationErrors.NameRequired);
        }

        Name = name.Trim();
        Acronym = acronym.Trim().ToUpperInvariant();
        Description = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
        return Result.Success();
    }

    /// <summary>
    /// Cria um link de convite para alunos. Só o hash do código fica guardado: o link aparece uma vez,
    /// para o responsável copiar. O mesmo link serve para vários alunos até vencer ou ser revogado.
    /// </summary>
    public Result<OrganizationInvite> CreateInvite(string tokenHash, string createdBy, DateOnly today, int validDays)
    {
        if (string.IsNullOrWhiteSpace(tokenHash) || validDays is < 1 or > OrganizationInvite.MaxValidDays)
        {
            return OrganizationErrors.InvalidInvite;
        }

        var invite = new OrganizationInvite(tokenHash, createdBy, today, today.AddDays(validDays));
        _invites.Add(invite);
        return invite;
    }

    public Result RevokeInvite(Guid inviteId)
    {
        var invite = _invites.FirstOrDefault(i => i.Id == inviteId);
        if (invite is null)
        {
            return Result.Failure(OrganizationErrors.InvalidInvite);
        }

        invite.Revoke();
        return Result.Success();
    }

    /// <summary>Entra na organização como aluno pelo link de convite.</summary>
    public Result<OrganizationMember> AcceptInvite(string tokenHash, string userId, string displayName, DateOnly today)
    {
        var invite = _invites.FirstOrDefault(i => i.TokenHash == tokenHash);
        if (invite is null || !invite.IsActiveOn(today))
        {
            return OrganizationErrors.InvalidInvite;
        }

        var added = AddMember(userId, displayName, OrganizationRole.Member, today);
        if (added.IsSuccess)
        {
            invite.CountUse();
        }

        return added;
    }

    /// <summary>
    /// Registra a presença de um treino. Um treino por dia: registrar de novo a mesma data substitui a lista.
    /// </summary>
    public Result<TrainingSession> RecordTraining(
        DateOnly date, IReadOnlyCollection<Guid> presentMemberIds, string? notes, string recordedBy, DateOnly today)
    {
        if (date > today)
        {
            return OrganizationErrors.FutureTraining;
        }

        if (presentMemberIds.Any(id => _members.All(m => m.Id != id)))
        {
            return OrganizationErrors.MemberNotFound;
        }

        var session = _trainings.FirstOrDefault(t => t.Date == date);
        if (session is null)
        {
            session = new TrainingSession(date);
            _trainings.Add(session);
        }

        session.Update(presentMemberIds, notes, recordedBy);
        return session;
    }

    public Result RemoveTraining(Guid trainingId)
    {
        var session = _trainings.FirstOrDefault(t => t.Id == trainingId);
        if (session is null)
        {
            return Result.Failure(OrganizationErrors.TrainingNotFound);
        }

        _trainings.Remove(session);
        return Result.Success();
    }

    /// <summary>Presença do aluno desde uma data: treinos em que esteve e treinos registrados no período.</summary>
    public (int Present, int Total) AttendanceSince(Guid memberId, DateOnly since)
    {
        var period = _trainings.Where(t => t.Date >= since).ToList();
        return (period.Count(t => t.Attendees.Contains(memberId)), period.Count);
    }

    public OrganizationMember? MemberFor(string userId) => _members.FirstOrDefault(m => m.UserId == userId);

    public OrganizationRole? RoleOf(string userId) => MemberFor(userId)?.Role;

    public Result<OrganizationMember> AddMember(string userId, string displayName, OrganizationRole role, DateOnly today)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            return OrganizationErrors.UserRequired;
        }

        if (MemberFor(userId) is not null)
        {
            return OrganizationErrors.AlreadyMember;
        }

        var member = new OrganizationMember(userId, displayName.Trim(), role, today);
        _members.Add(member);
        return member;
    }

    public Result RemoveMember(Guid memberId)
    {
        var member = _members.FirstOrDefault(m => m.Id == memberId);
        if (member is null)
        {
            return Result.Failure(OrganizationErrors.MemberNotFound);
        }

        if (IsLastResponsible(member))
        {
            return Result.Failure(OrganizationErrors.LastResponsible);
        }

        _members.Remove(member);
        foreach (var session in _trainings)
        {
            session.Forget(memberId);
        }

        return Result.Success();
    }

    public Result SetRole(Guid memberId, OrganizationRole role)
    {
        var member = _members.FirstOrDefault(m => m.Id == memberId);
        if (member is null)
        {
            return Result.Failure(OrganizationErrors.MemberNotFound);
        }

        if (role != OrganizationRole.Responsible && IsLastResponsible(member))
        {
            return Result.Failure(OrganizationErrors.LastResponsible);
        }

        member.ChangeRole(role);
        return Result.Success();
    }

    /// <summary>Cria (sem id) ou altera uma faixa. Faixas novas entram no fim do programa.</summary>
    public Result<OrganizationRank> SaveRank(Guid? rankId, RankData data)
    {
        if (string.IsNullOrWhiteSpace(data.Name) || string.IsNullOrWhiteSpace(data.Grade))
        {
            return OrganizationErrors.RankNameRequired;
        }

        if (rankId is null)
        {
            var rank = new OrganizationRank(_ranks.Count == 0 ? 1 : _ranks.Max(r => r.Order) + 1, data);
            _ranks.Add(rank);
            return rank;
        }

        var existing = _ranks.FirstOrDefault(r => r.Id == rankId);
        if (existing is null)
        {
            return OrganizationErrors.RankNotFound;
        }

        existing.Update(data);
        return existing;
    }

    /// <summary>Move a faixa uma posição para cima (-1) ou para baixo (+1) no programa.</summary>
    public Result MoveRank(Guid rankId, int direction)
    {
        var ordered = _ranks.OrderBy(r => r.Order).ToList();
        var index = ordered.FindIndex(r => r.Id == rankId);
        if (index < 0)
        {
            return Result.Failure(OrganizationErrors.RankNotFound);
        }

        var target = index + Math.Sign(direction);
        if (target < 0 || target >= ordered.Count)
        {
            return Result.Success();
        }

        var (a, b) = (ordered[index], ordered[target]);
        var order = a.Order;
        a.SetOrder(b.Order);
        b.SetOrder(order);
        return Result.Success();
    }

    public Result RemoveRank(Guid rankId)
    {
        var rank = _ranks.FirstOrDefault(r => r.Id == rankId);
        if (rank is null)
        {
            return Result.Failure(OrganizationErrors.RankNotFound);
        }

        if (_members.Any(m => m.CurrentRankId == rankId || m.Exams.Any(e => e.RankId == rankId)))
        {
            return Result.Failure(OrganizationErrors.RankInUse);
        }

        _ranks.Remove(rank);
        return Result.Success();
    }

    /// <summary>Substitui o programa inteiro (importação). Só é permitido enquanto nenhuma faixa estiver em uso.</summary>
    public Result ReplaceProgram(IReadOnlyList<RankData> ranks)
    {
        if (_members.Any(m => m.CurrentRankId is not null || m.Exams.Count > 0))
        {
            return Result.Failure(OrganizationErrors.ProgramInUse);
        }

        if (ranks.Any(r => string.IsNullOrWhiteSpace(r.Name) || string.IsNullOrWhiteSpace(r.Grade)))
        {
            return Result.Failure(OrganizationErrors.RankNameRequired);
        }

        _ranks.Clear();
        for (var i = 0; i < ranks.Count; i++)
        {
            _ranks.Add(new OrganizationRank(i + 1, ranks[i]));
        }

        return Result.Success();
    }

    /// <summary>
    /// Registra um exame, com a ficha de avaliação opcional. Se aprovado, a faixa do exame vira a faixa atual do aluno.
    /// </summary>
    public Result RecordExam(
        Guid memberId, Guid rankId, DateOnly date, bool passed, string? notes, string recordedBy, DateOnly today,
        IReadOnlyList<ExamItemData>? items = null)
    {
        items ??= [];
        var member = _members.FirstOrDefault(m => m.Id == memberId);
        var invalid = ValidateExam(member, rankId, date, today, items);
        if (invalid is not null)
        {
            return Result.Failure(invalid);
        }

        member!.AddExam(new ExamRecord(rankId, date, passed, string.IsNullOrWhiteSpace(notes) ? null : notes.Trim(), recordedBy, items));
        return Result.Success();
    }

    /// <summary>
    /// Corrige um exame registrado: troca faixa, data, resultado, observações e ficha.
    /// A faixa atual do aluno é recalculada como se o exame tivesse sido registrado já certo.
    /// </summary>
    public Result CorrectExam(
        Guid memberId, Guid examId, Guid rankId, DateOnly date, bool passed, string? notes, string recordedBy, DateOnly today,
        IReadOnlyList<ExamItemData>? items = null)
    {
        items ??= [];
        var member = _members.FirstOrDefault(m => m.Id == memberId);
        var exam = member?.Exams.FirstOrDefault(e => e.Id == examId);
        if (member is not null && exam is null)
        {
            return Result.Failure(OrganizationErrors.ExamNotFound);
        }

        var invalid = ValidateExam(member, rankId, date, today, items);
        if (invalid is not null)
        {
            return Result.Failure(invalid);
        }

        member!.RemoveExam(exam!);
        member.AddExam(new ExamRecord(rankId, date, passed, string.IsNullOrWhiteSpace(notes) ? null : notes.Trim(), recordedBy, items));
        return Result.Success();
    }

    /// <summary>Apaga um exame registrado por engano. A faixa atual volta a seguir o exame aprovado mais recente.</summary>
    public Result RemoveExam(Guid memberId, Guid examId)
    {
        var member = _members.FirstOrDefault(m => m.Id == memberId);
        if (member is null)
        {
            return Result.Failure(OrganizationErrors.MemberNotFound);
        }

        var exam = member.Exams.FirstOrDefault(e => e.Id == examId);
        if (exam is null)
        {
            return Result.Failure(OrganizationErrors.ExamNotFound);
        }

        member.RemoveExam(exam);
        return Result.Success();
    }

    private Error? ValidateExam(OrganizationMember? member, Guid rankId, DateOnly date, DateOnly today, IReadOnlyList<ExamItemData> items)
    {
        if (items.Count > ExamEvaluation.MaxItems
            || items.Any(i => string.IsNullOrWhiteSpace(i.Item) || !Enum.IsDefined(i.Section) || !Enum.IsDefined(i.Score)))
        {
            return OrganizationErrors.InvalidExamItem;
        }

        if (member is null)
        {
            return OrganizationErrors.MemberNotFound;
        }

        if (_ranks.All(r => r.Id != rankId))
        {
            return OrganizationErrors.RankNotFound;
        }

        return date > today ? OrganizationErrors.FutureExam : null;
    }

    /// <summary>Define a faixa atual sem exame (ex.: aluno que já chegou graduado).</summary>
    public Result SetCurrentRank(Guid memberId, Guid? rankId)
    {
        var member = _members.FirstOrDefault(m => m.Id == memberId);
        if (member is null)
        {
            return Result.Failure(OrganizationErrors.MemberNotFound);
        }

        if (rankId is not null && _ranks.All(r => r.Id != rankId))
        {
            return Result.Failure(OrganizationErrors.RankNotFound);
        }

        member.SetCurrentRank(rankId);
        return Result.Success();
    }

    /// <summary>
    /// Próximo exame do aluno. O tempo conta desde o último exame aprovado (ou da entrada na organização,
    /// para quem ainda não tem exame aprovado). Nulo quando o aluno já está na última faixa.
    /// </summary>
    public ExamEligibility? NextExamFor(OrganizationMember member)
    {
        var ordered = Ranks;
        var current = ordered.FirstOrDefault(r => r.Id == member.CurrentRankId);
        var next = current is null ? (ordered.Count > 0 ? ordered[0] : null) : ordered.FirstOrDefault(r => r.Order > current.Order);
        if (next is null)
        {
            return null;
        }

        var since = member.Exams.Where(e => e.Passed).Select(e => (DateOnly?)e.Date).Max() ?? member.JoinedOn;
        return new ExamEligibility(next.Id, since, next.MinMonths is { } months ? since.AddMonths(months) : null);
    }

    private bool IsLastResponsible(OrganizationMember member) =>
        member.Role == OrganizationRole.Responsible && _members.Count(m => m.Role == OrganizationRole.Responsible) == 1;
}

public sealed class OrganizationMember : Entity
{
    private readonly List<ExamRecord> _exams = [];

    private OrganizationMember()
    {
        UserId = string.Empty;
        DisplayName = string.Empty;
    }

    internal OrganizationMember(string userId, string displayName, OrganizationRole role, DateOnly joinedOn)
    {
        UserId = userId;
        DisplayName = displayName;
        Role = role;
        JoinedOn = joinedOn;
    }

    public string UserId { get; private set; }

    public string DisplayName { get; private set; }

    public OrganizationRole Role { get; private set; }

    public DateOnly JoinedOn { get; private set; }

    public Guid? CurrentRankId { get; private set; }

    public IReadOnlyList<ExamRecord> Exams => [.. _exams.OrderByDescending(e => e.Date)];

    internal void ChangeRole(OrganizationRole role) => Role = role;

    internal void SetCurrentRank(Guid? rankId) => CurrentRankId = rankId;

    internal void AddExam(ExamRecord exam)
    {
        _exams.Add(exam);

        // A faixa atual acompanha o exame aprovado mais recente.
        CurrentRankId = LatestPassedRank() ?? CurrentRankId;
    }

    internal void RemoveExam(ExamRecord exam)
    {
        _exams.Remove(exam);

        // Sem o exame, a faixa volta a ser a do aprovado mais recente. Se não sobrou nenhum e a faixa atual
        // tinha vindo deste exame, o aluno fica sem faixa; uma faixa definida à mão (sem exame) é mantida.
        CurrentRankId = LatestPassedRank() ?? (exam.Passed && CurrentRankId == exam.RankId ? null : CurrentRankId);
    }

    private Guid? LatestPassedRank() =>
        _exams.Where(e => e.Passed).OrderByDescending(e => e.Date).Select(e => (Guid?)e.RankId).FirstOrDefault();
}

public sealed class OrganizationRank : Entity
{
    private readonly List<string> _katas = [];
    private readonly List<string> _kihon = [];
    private readonly List<string> _theory = [];

    private OrganizationRank()
    {
        Name = string.Empty;
        Grade = string.Empty;
        BeltColor = string.Empty;
    }

    internal OrganizationRank(int order, RankData data)
        : this()
    {
        Order = order;
        Update(data);
    }

    public int Order { get; private set; }

    /// <summary>Nome da faixa (ex.: "Faixa azul").</summary>
    public string Name { get; private set; }

    /// <summary>Graduação (ex.: "7º kyu").</summary>
    public string Grade { get; private set; }

    /// <summary>Cor em hexadecimal (ex.: "#2563eb"), para o desenho da faixa.</summary>
    public string BeltColor { get; private set; }

    public string? Requirements { get; private set; }

    public IReadOnlyList<string> Katas => _katas.AsReadOnly();

    public IReadOnlyList<string> Kihon => _kihon.AsReadOnly();

    public string? Kumite { get; private set; }

    public string? Emphasis { get; private set; }

    public IReadOnlyList<string> Theory => _theory.AsReadOnly();

    /// <summary>Tempo mínimo, em meses, na faixa anterior para prestar exame para esta. Nulo = sem mínimo.</summary>
    public int? MinMonths { get; private set; }

    internal void SetOrder(int order) => Order = order;

    internal void Update(RankData data)
    {
        Name = data.Name.Trim();
        Grade = data.Grade.Trim();
        BeltColor = IsHexColor(data.BeltColor) ? data.BeltColor.ToLowerInvariant() : "#d6d3d1";
        Requirements = Clean(data.Requirements);
        MinMonths = data.MinMonths is > 0 and <= 240 ? data.MinMonths : null;
        Kumite = Clean(data.Kumite);
        Emphasis = Clean(data.Emphasis);
        Replace(_katas, data.Katas);
        Replace(_kihon, data.Kihon);
        Replace(_theory, data.Theory);
    }

    private static string? Clean(string? text) => string.IsNullOrWhiteSpace(text) ? null : text.Trim();

    private static void Replace(List<string> list, IEnumerable<string> items)
    {
        list.Clear();
        list.AddRange(items.Select(i => i.Trim()).Where(i => i.Length > 0));
    }

    private static bool IsHexColor(string? value) =>
        value is { Length: 7 } && value[0] == '#' && value[1..].All(Uri.IsHexDigit);
}

public sealed class ExamRecord : Entity
{
    private readonly List<ExamItem> _items = [];

    private ExamRecord()
    {
        RecordedBy = string.Empty;
    }

    internal ExamRecord(Guid rankId, DateOnly date, bool passed, string? notes, string recordedBy, IReadOnlyList<ExamItemData> items)
    {
        RankId = rankId;
        Date = date;
        Passed = passed;
        Notes = notes;
        RecordedBy = recordedBy;
        _items.AddRange(items.Select((item, index) => new ExamItem(index + 1, item)));
    }

    /// <summary>Ficha de avaliação, na ordem em que foi preenchida. Vazia em exames registrados sem ficha.</summary>
    public IReadOnlyList<ExamItem> Items => [.. _items.OrderBy(i => i.Order)];

    public Guid RankId { get; private set; }

    public DateOnly Date { get; private set; }

    public bool Passed { get; private set; }

    public string? Notes { get; private set; }

    public string RecordedBy { get; private set; }
}

/// <summary>Um treino do dojo, com a lista de quem esteve presente.</summary>
public sealed class TrainingSession : Entity
{
    private readonly List<string> _attendees = [];

    private TrainingSession()
    {
        RecordedBy = string.Empty;
    }

    internal TrainingSession(DateOnly date)
        : this()
    {
        Date = date;
    }

    public DateOnly Date { get; private set; }

    public string? Notes { get; private set; }

    public string RecordedBy { get; private set; }

    /// <summary>Ids dos membros presentes.</summary>
    public IReadOnlyList<Guid> Attendees => [.. _attendees.Select(Guid.Parse)];

    internal void Update(IEnumerable<Guid> attendees, string? notes, string recordedBy)
    {
        _attendees.Clear();
        _attendees.AddRange(attendees.Distinct().Select(id => id.ToString("D")));
        Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim();
        RecordedBy = recordedBy;
    }

    internal void Forget(Guid memberId) => _attendees.Remove(memberId.ToString("D"));
}

/// <summary>Link de convite para alunos entrarem na organização.</summary>
public sealed class OrganizationInvite : Entity
{
    public const int MaxValidDays = 60;

    private OrganizationInvite()
    {
        TokenHash = string.Empty;
        CreatedBy = string.Empty;
    }

    internal OrganizationInvite(string tokenHash, string createdBy, DateOnly createdOn, DateOnly expiresOn)
    {
        TokenHash = tokenHash;
        CreatedBy = createdBy;
        CreatedOn = createdOn;
        ExpiresOn = expiresOn;
    }

    /// <summary>Hash SHA-256 do código do link. O código em si não é guardado.</summary>
    public string TokenHash { get; private set; }

    public string CreatedBy { get; private set; }

    public DateOnly CreatedOn { get; private set; }

    public DateOnly ExpiresOn { get; private set; }

    public bool Revoked { get; private set; }

    /// <summary>Quantas pessoas entraram pelo link.</summary>
    public int Uses { get; private set; }

    public bool IsActiveOn(DateOnly today) => !Revoked && today <= ExpiresOn;

    internal void Revoke() => Revoked = true;

    internal void CountUse() => Uses++;
}

/// <summary>Item da ficha de avaliação de um exame.</summary>
public sealed class ExamItem : Entity
{
    private ExamItem()
    {
        Item = string.Empty;
    }

    internal ExamItem(int order, ExamItemData data)
    {
        Order = order;
        Section = data.Section;
        Item = data.Item.Trim();
        Score = data.Score;
        Comment = string.IsNullOrWhiteSpace(data.Comment) ? null : data.Comment.Trim();
    }

    public int Order { get; private set; }

    public ExamSection Section { get; private set; }

    /// <summary>O que foi avaliado (ex.: "Heian Shodan", "Gohon kumite").</summary>
    public string Item { get; private set; }

    public ExamScore Score { get; private set; }

    public string? Comment { get; private set; }
}

public static class OrganizationErrors
{
    public static readonly Error NameRequired = Error.Validation("Organization.NameRequired", "Informe o nome e a sigla da organização.");
    public static readonly Error UserRequired = Error.Validation("Organization.UserRequired", "Informe o usuário.");
    public static readonly Error AlreadyMember = Error.Conflict("Organization.AlreadyMember", "Esta pessoa já faz parte da organização.");
    public static readonly Error MemberNotFound = Error.NotFound("Organization.MemberNotFound", "Membro não encontrado.");
    public static readonly Error LastResponsible = Error.Conflict("Organization.LastResponsible", "A organização precisa de pelo menos um responsável.");
    public static readonly Error RankNameRequired = Error.Validation("Organization.RankNameRequired", "Informe o nome e a graduação da faixa.");
    public static readonly Error RankNotFound = Error.NotFound("Organization.RankNotFound", "Faixa não encontrada no programa.");
    public static readonly Error RankInUse = Error.Conflict("Organization.RankInUse", "Há alunos com esta faixa ou com exames nela: não é possível removê-la.");
    public static readonly Error ProgramInUse = Error.Conflict("Organization.ProgramInUse", "O programa já está em uso por alunos: altere as faixas uma a uma.");
    public static readonly Error FutureTraining = Error.Validation("Organization.FutureTraining", "A data do treino não pode estar no futuro.");
    public static readonly Error TrainingNotFound = Error.NotFound("Organization.TrainingNotFound", "Treino não encontrado.");
    public static readonly Error InvalidInvite = Error.NotFound("Organization.InvalidInvite", "Convite inválido, vencido ou revogado. Peça um link novo ao seu sensei.");
    public static readonly Error ExamNotFound = Error.NotFound("Organization.ExamNotFound", "Exame não encontrado.");
    public static readonly Error InvalidExamItem = Error.Validation("Organization.InvalidExamItem", "A ficha tem um item sem nome ou com conceito inválido.");
    public static readonly Error FutureExam = Error.Validation("Organization.FutureExam", "A data do exame não pode estar no futuro.");
    public static readonly Error NotFound = Error.NotFound("Organization.NotFound", "Organização não encontrada.");
    public static readonly Error SlugTaken = Error.Conflict("Organization.SlugTaken", "Já existe uma organização com esta sigla.");
    public static readonly Error OnlyResponsible = Error.Forbidden("Organization.OnlyResponsible", "Só o responsável da organização pode fazer isto.");
}
