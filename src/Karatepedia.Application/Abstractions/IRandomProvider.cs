namespace Karatepedia.Application.Abstractions;

/// <summary>Abstração de aleatoriedade, para que os sorteios sejam testáveis.</summary>
public interface IRandomProvider
{
    /// <summary>Inteiro em [0, maxExclusive).</summary>
    int Next(int maxExclusive);
}
