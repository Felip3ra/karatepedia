namespace Karatepedia.Domain.Katas;

/// <summary>Um movimento da kata, na ordem de execução.</summary>
public sealed class KataMovement
{
    private KataMovement()
    {
    }

    public KataMovement(
        int number,
        Guid techniqueId,
        Guid stanceId,
        BodySide side,
        TargetLevel level,
        Direction facing,
        double x,
        double y,
        bool isKiai = false,
        string? notes = null)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(number, 1);
        if (techniqueId == Guid.Empty || stanceId == Guid.Empty)
        {
            throw new ArgumentException("Movimento precisa de técnica e base.");
        }

        Number = number;
        TechniqueId = techniqueId;
        StanceId = stanceId;
        Side = side;
        Level = level;
        Facing = facing;
        X = x;
        Y = y;
        IsKiai = isKiai;
        Notes = notes;
    }

    public int Number { get; private set; }

    public Guid TechniqueId { get; private set; }

    public Guid StanceId { get; private set; }

    public BodySide Side { get; private set; }

    public TargetLevel Level { get; private set; }

    public Direction Facing { get; private set; }

    /// <summary>Posição no embusen (unidades de passo; Y positivo = em direção à frente).</summary>
    public double X { get; private set; }

    public double Y { get; private set; }

    public bool IsKiai { get; private set; }

    public string? Notes { get; private set; }
}
