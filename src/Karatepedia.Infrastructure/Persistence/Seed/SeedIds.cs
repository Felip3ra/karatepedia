using System.Security.Cryptography;
using System.Text;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>Ids determinísticos para o conteúdo inicial (o mesmo texto gera sempre o mesmo Guid).</summary>
internal static class SeedIds
{
    public static Guid For(string key)
    {
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes("karatepedia:" + key));
        return new Guid(hash.AsSpan(0, 16));
    }

    public static Guid Technique(string slug) => For("technique:" + slug);

    public static Guid Source(string key) => For("source:" + key);
}
