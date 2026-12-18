namespace Karatepedia.Application.Abstractions;

/// <summary>Queries que implementam esta interface têm o resultado de sucesso guardado em cache.</summary>
public interface ICacheableQuery
{
    string CacheKey { get; }

    TimeSpan CacheDuration => TimeSpan.FromMinutes(10);
}
