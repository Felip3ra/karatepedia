using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Common;
using Mediator;
using Microsoft.Extensions.Caching.Memory;

namespace Karatepedia.Application.Behaviors;

/// <summary>Guarda em memória as respostas de sucesso de queries marcadas com <see cref="ICacheableQuery"/>.</summary>
public sealed class CachingBehavior<TMessage, TResponse>(IMemoryCache cache)
    : IPipelineBehavior<TMessage, TResponse>
    where TMessage : notnull, IMessage
{
    public async ValueTask<TResponse> Handle(
        TMessage message,
        MessageHandlerDelegate<TMessage, TResponse> next,
        CancellationToken cancellationToken)
    {
        if (message is not ICacheableQuery cacheable)
        {
            return await next(message, cancellationToken);
        }

        if (cache.TryGetValue(cacheable.CacheKey, out TResponse? cached) && cached is not null)
        {
            return cached;
        }

        var response = await next(message, cancellationToken);
        if (response is not IResult { IsSuccess: false })
        {
            cache.Set(cacheable.CacheKey, response, cacheable.CacheDuration);
        }

        return response;
    }
}
