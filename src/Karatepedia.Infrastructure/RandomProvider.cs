using System.Security.Cryptography;
using Karatepedia.Application.Abstractions;

namespace Karatepedia.Infrastructure;

/// <summary>Aleatoriedade criptográfica: sorteio justo, sem padrão previsível.</summary>
internal sealed class RandomProvider : IRandomProvider
{
    public int Next(int maxExclusive) => RandomNumberGenerator.GetInt32(maxExclusive);
}
