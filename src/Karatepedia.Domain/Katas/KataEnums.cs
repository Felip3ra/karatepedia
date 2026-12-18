namespace Karatepedia.Domain.Katas;

/// <summary>Agrupamento didático das katas do Shotokan.</summary>
public enum KataGroup
{
    Heian = 1,
    Tekki = 2,
    Intermediate = 3,
    Advanced = 4,

    /// <summary>Katas básicas de outros estilos (ex.: Pinan, Gekisai, Taikyoku, Naihanchi).</summary>
    Fundamental = 5,

    /// <summary>Demais katas do currículo de outros estilos.</summary>
    Classical = 6,
}

/// <summary>Direção para onde o praticante olha. "N" é a frente (shomen) no início da kata.</summary>
public enum Direction
{
    N = 0,
    NE = 45,
    E = 90,
    SE = 135,
    S = 180,
    SW = 225,
    W = 270,
    NW = 315,
}

public enum BodySide
{
    None,
    Left,
    Right,
    Both,
}

public enum TargetLevel
{
    None,
    Jodan,
    Chudan,
    Gedan,
}
