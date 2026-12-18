using Karatepedia.Application.Abstractions;
using Microsoft.Extensions.Caching.Memory;

namespace Karatepedia.Infrastructure.Editorial;

/// <summary>
/// Limpa o cache em memória (consultas públicas e índice da busca) depois de uma decisão editorial,
/// para o novo status aparecer no site na hora.
/// </summary>
internal sealed class ContentCache(IMemoryCache cache) : IContentCache
{
    public void InvalidateAll()
    {
        if (cache is MemoryCache memory)
        {
            memory.Clear();
        }
    }
}
