using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Organizations;

public enum OrganizationRole
{
    /// <summary>Aluno: consulta o programa e o próprio histórico.</summary>
    Member = 1,

    /// <summary>Sensei: gerencia membros, programa de faixas e exames.</summary>
    Responsible = 2,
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
    IReadOnlyList<string> Theory);

/// <summary>
/// Organização (associação ou dojo) com membros e um programa de faixas próprio.
/// É dado privado dos membros, não conteúdo da enciclopédia: por isso não exige fonte nem revisão.
/// Agregado: membros, faixas e exames só mudam por aqui, para as regras valerem sempre.
/// </summary>
public sealed class Organization : Entity
{
    private readonly List<OrganizationMember> _members = [];
    private readonly List<OrganizationRank> _ranks = [];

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

    /// <summary>Registra um exame. Se aprovado, a faixa do exame vira a faixa atual do aluno.</summary>
    public Result RecordExam(Guid memberId, Guid rankId, DateOnly date, bool passed, string? notes, string recordedBy, DateOnly today)
    {
        var member = _members.FirstOrDefault(m => m.Id == memberId);
        if (member is null)
        {
            return Result.Failure(OrganizationErrors.MemberNotFound);
        }

        if (_ranks.All(r => r.Id != rankId))
        {
            return Result.Failure(OrganizationErrors.RankNotFound);
        }

        if (date > today)
        {
            return Result.Failure(OrganizationErrors.FutureExam);
        }

        member.AddExam(new ExamRecord(rankId, date, passed, string.IsNullOrWhiteSpace(notes) ? null : notes.Trim(), recordedBy));
        return Result.Success();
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
        CurrentRankId = _exams.Where(e => e.Passed).OrderByDescending(e => e.Date).Select(e => (Guid?)e.RankId).FirstOrDefault()
            ?? CurrentRankId;
    }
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

    internal void SetOrder(int order) => Order = order;

    internal void Update(RankData data)
    {
        Name = data.Name.Trim();
        Grade = data.Grade.Trim();
        BeltColor = IsHexColor(data.BeltColor) ? data.BeltColor.ToLowerInvariant() : "#d6d3d1";
        Requirements = Clean(data.Requirements);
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
    private ExamRecord()
    {
        RecordedBy = string.Empty;
    }

    internal ExamRecord(Guid rankId, DateOnly date, bool passed, string? notes, string recordedBy)
    {
        RankId = rankId;
        Date = date;
        Passed = passed;
        Notes = notes;
        RecordedBy = recordedBy;
    }

    public Guid RankId { get; private set; }

    public DateOnly Date { get; private set; }

    public bool Passed { get; private set; }

    public string? Notes { get; private set; }

    public string RecordedBy { get; private set; }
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
    public static readonly Error FutureExam = Error.Validation("Organization.FutureExam", "A data do exame não pode estar no futuro.");
    public static readonly Error NotFound = Error.NotFound("Organization.NotFound", "Organização não encontrada.");
    public static readonly Error SlugTaken = Error.Conflict("Organization.SlugTaken", "Já existe uma organização com esta sigla.");
    public static readonly Error OnlyResponsible = Error.Forbidden("Organization.OnlyResponsible", "Só o responsável da organização pode fazer isto.");
}
