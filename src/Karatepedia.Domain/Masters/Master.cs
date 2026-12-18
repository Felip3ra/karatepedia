using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Masters;

/// <summary>Período da linhagem, usado para montar a árvore de mestres.</summary>
public enum MasterEra
{
    /// <summary>Mestres de Okinawa (século XIX).</summary>
    Okinawa = 1,

    /// <summary>Fundação do Shotokan no Japão.</summary>
    Foundation,

    /// <summary>Primeira geração da JKA.</summary>
    JkaFounders,

    /// <summary>Instrutores que levaram o Shotokan ao mundo.</summary>
    International,

    /// <summary>Fundadores dos outros estilos de karatê.</summary>
    StyleFounders,
}

/// <summary>Mestre da linhagem do Shotokan.</summary>
public sealed class Master : CitedContent
{
    private readonly List<string> _teachers = [];
    private readonly List<string> _highlights = [];

    private Master()
    {
        Slug = null!;
        Name = null!;
        Role = string.Empty;
        Birthplace = string.Empty;
        Summary = string.Empty;
    }

    public Master(
        Guid id,
        Slug slug,
        JapaneseTerm name,
        MasterEra era,
        int order,
        int? birthYear,
        int? deathYear,
        string birthplace,
        string role,
        string summary,
        string? dateNote = null)
    {
        ArgumentNullException.ThrowIfNull(slug);
        ArgumentNullException.ThrowIfNull(name);
        ArgumentException.ThrowIfNullOrWhiteSpace(role);
        if (birthYear is not null && deathYear is not null && deathYear < birthYear)
        {
            throw new ArgumentException("O ano de falecimento não pode ser anterior ao de nascimento.", nameof(deathYear));
        }

        Id = id;
        Slug = slug;
        Name = name;
        Era = era;
        Order = order;
        BirthYear = birthYear;
        DeathYear = deathYear;
        Birthplace = birthplace;
        Role = role;
        Summary = summary;
        DateNote = dateNote;
    }

    public Slug Slug { get; private set; }

    public JapaneseTerm Name { get; private set; }

    public MasterEra Era { get; private set; }

    public int Order { get; private set; }

    public int? BirthYear { get; private set; }

    public int? DeathYear { get; private set; }

    public string Birthplace { get; private set; }

    /// <summary>Papel em uma linha (ex.: "Fundador do Shotokan").</summary>
    public string Role { get; private set; }

    public string Summary { get; private set; }

    /// <summary>Quando as fontes divergem sobre datas, a divergência fica registrada aqui.</summary>
    public string? DateNote { get; private set; }

    /// <summary>Professores: o slug de outro mestre do catálogo ou, se ele não tiver verbete, o nome.</summary>
    public IReadOnlyList<string> Teachers => _teachers.AsReadOnly();

    public IReadOnlyList<string> Highlights => _highlights.AsReadOnly();

    public Result Edit(
        JapaneseTerm name,
        MasterEra era,
        int order,
        int? birthYear,
        int? deathYear,
        string birthplace,
        string role,
        string summary,
        string? dateNote,
        IEnumerable<string> teachers,
        IEnumerable<string> highlights)
    {
        ArgumentNullException.ThrowIfNull(name);
        if (string.IsNullOrWhiteSpace(role) || string.IsNullOrWhiteSpace(summary))
        {
            return Result.Failure(Error.Validation("Master.MissingText", "Preencha o papel e o resumo do mestre."));
        }

        if (birthYear is not null && deathYear is not null && deathYear < birthYear)
        {
            return Result.Failure(Error.Validation("Master.InvalidYears", "O ano de falecimento não pode ser anterior ao de nascimento."));
        }

        Name = name;
        Era = era;
        Order = order;
        BirthYear = birthYear;
        DeathYear = deathYear;
        Birthplace = (birthplace ?? string.Empty).Trim();
        Role = role.Trim();
        Summary = summary.Trim();
        DateNote = string.IsNullOrWhiteSpace(dateNote) ? null : dateNote.Trim();
        _teachers.Clear();
        _highlights.Clear();
        LearnedFrom([.. (teachers ?? []).Select(t => t.Trim())]);
        WithHighlights([.. (highlights ?? []).Select(h => h.Trim())]);
        return Result.Success();
    }

    public Master LearnedFrom(params string[] teachers)
    {
        _teachers.AddRange(teachers.Where(t => !string.IsNullOrWhiteSpace(t)).Except(_teachers));
        return this;
    }

    public Master WithHighlights(params string[] highlights)
    {
        _highlights.AddRange(highlights.Where(h => !string.IsNullOrWhiteSpace(h)));
        return this;
    }
}

public static class MasterErrors
{
    public static Error NotFound(string slug) =>
        Error.NotFound("Master.NotFound", $"Mestre '{slug}' não encontrado.");
}
