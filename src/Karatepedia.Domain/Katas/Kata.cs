using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Katas;

/// <summary>Kata de um estilo, com a sequência de movimentos e o embusen.</summary>
public sealed class Kata : CitedContent
{
    private readonly List<KataMovement> _movements = [];

    private Kata()
    {
        Slug = null!;
        Name = null!;
        Description = string.Empty;
    }

    public Kata(
        Guid id,
        Guid styleId,
        Slug slug,
        JapaneseTerm name,
        KataGroup group,
        int learningOrder,
        int movementCount,
        string description,
        string? embusenShape = null)
    {
        ArgumentNullException.ThrowIfNull(slug);
        ArgumentNullException.ThrowIfNull(name);
        ArgumentOutOfRangeException.ThrowIfNegative(movementCount);

        Id = id;
        StyleId = styleId;
        Slug = slug;
        Name = name;
        Group = group;
        LearningOrder = learningOrder;
        MovementCount = movementCount;
        Description = description;
        EmbusenShape = embusenShape;
    }

    public Guid StyleId { get; private set; }

    public Slug Slug { get; private set; }

    public JapaneseTerm Name { get; private set; }

    public KataGroup Group { get; private set; }

    public int LearningOrder { get; private set; }

    /// <summary>
    /// Número oficial de movimentos (pode existir antes do passo a passo estar cadastrado).
    /// Zero quando a contagem não é informada: em vários estilos ela muda de uma linhagem para outra.
    /// </summary>
    public int MovementCount { get; private set; }

    public bool HasMovementCount => MovementCount > 0;

    public string Description { get; private set; }

    public string? EmbusenShape { get; private set; }

    public IReadOnlyList<KataMovement> Movements => _movements.AsReadOnly();

    /// <summary>Vídeo de um canal confiável no YouTube, quando houver.</summary>
    public KataVideo? Video { get; private set; }

    /// <summary>Troca o vídeo da kata; nulo remove.</summary>
    public void ShowVideo(KataVideo? video) => Video = video;

    public bool HasStepByStep => _movements.Count > 0;

    /// <summary>Edita os dados gerais. Com passo a passo cadastrado, a contagem precisa continuar batendo com ele.</summary>
    public Result Edit(JapaneseTerm name, string description, string? embusenShape, int movementCount)
    {
        ArgumentNullException.ThrowIfNull(name);
        if (string.IsNullOrWhiteSpace(description))
        {
            return Result.Failure(KataErrors.MissingDescription);
        }

        if (movementCount < 0)
        {
            return Result.Failure(KataErrors.InvalidMovementCount);
        }

        Name = name;
        Description = description.Trim();
        EmbusenShape = string.IsNullOrWhiteSpace(embusenShape) ? null : embusenShape.Trim();
        MovementCount = movementCount;
        return Result.Success();
    }

    /// <summary>Remove o passo a passo (a kata volta a ter só a ficha).</summary>
    public void ClearMovements() => _movements.Clear();

    /// <summary>
    /// Define o passo a passo. A sequência precisa ser contínua (1..N) e bater com o número oficial de movimentos.
    /// </summary>
    public Result DefineMovements(IReadOnlyCollection<KataMovement> movements)
    {
        ArgumentNullException.ThrowIfNull(movements);

        if (movements.Count != MovementCount)
        {
            return Result.Failure(KataErrors.MovementCountMismatch(MovementCount, movements.Count));
        }

        var expected = Enumerable.Range(1, MovementCount);
        if (!movements.Select(m => m.Number).Order().SequenceEqual(expected))
        {
            return Result.Failure(KataErrors.NonSequentialMovements);
        }

        _movements.Clear();
        _movements.AddRange(movements.OrderBy(m => m.Number));
        return Result.Success();
    }
}

public static class KataErrors
{
    public static readonly Error MissingDescription =
        Error.Validation("Kata.MissingDescription", "Escreva a descrição da kata.");

    public static readonly Error InvalidMovementCount =
        Error.Validation("Kata.InvalidMovementCount", "O número de movimentos não pode ser negativo.");

    public static readonly Error NonSequentialMovements =
        Error.Validation("Kata.NonSequentialMovements", "Os movimentos precisam ser numerados em sequência, começando em 1.");

    public static Error MovementCountMismatch(int expected, int actual) =>
        Error.Validation("Kata.MovementCountMismatch", $"A kata tem {expected} movimentos, mas foram informados {actual}.");

    public static Error NotFound(string slug) =>
        Error.NotFound("Kata.NotFound", $"Kata '{slug}' não encontrada.");
}
