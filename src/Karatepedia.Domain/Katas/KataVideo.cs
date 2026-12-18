using System.Text.RegularExpressions;
using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.Katas;

/// <summary>
/// Vídeo da kata hospedado no YouTube. A Karatepedia não guarda vídeos de terceiros: incorpora o vídeo do canal de origem,
/// com o nome do canal e o link para o original. Só aceita endereços do YouTube.
/// </summary>
public sealed partial record KataVideo
{
    public KataVideo(string youTubeId, string channel, string caption, bool isVertical)
    {
        YouTubeId = youTubeId;
        Channel = channel.Trim();
        Caption = caption.Trim();
        IsVertical = isVertical;
    }

    /// <summary>Identificador de 11 caracteres do vídeo no YouTube.</summary>
    public string YouTubeId { get; init; }

    /// <summary>Canal que publicou o vídeo, mostrado como crédito.</summary>
    public string Channel { get; init; }

    /// <summary>O que o vídeo mostra: legenda e título do quadro.</summary>
    public string Caption { get; init; }

    /// <summary>Vídeo em pé (Shorts), mostrado num quadro estreito.</summary>
    public bool IsVertical { get; init; }

    public string WatchUrl => $"https://www.youtube.com/watch?v={YouTubeId}";

    /// <summary>Endereço do player sem cookies de rastreamento (youtube-nocookie).</summary>
    public string EmbedUrl => $"https://www.youtube-nocookie.com/embed/{YouTubeId}";

    public static Result<KataVideo> Create(string url, string channel, string caption, bool? isVertical = null)
    {
        var id = ParseId(url);
        if (id is null)
        {
            return Result.Failure<KataVideo>(KataVideoErrors.NotYouTube);
        }

        if (string.IsNullOrWhiteSpace(channel))
        {
            return Result.Failure<KataVideo>(KataVideoErrors.MissingChannel);
        }

        if (string.IsNullOrWhiteSpace(caption))
        {
            return Result.Failure<KataVideo>(KataVideoErrors.MissingCaption);
        }

        var vertical = isVertical ?? url.Contains("/shorts/", StringComparison.OrdinalIgnoreCase);
        return Result.Success(new KataVideo(id, channel, caption, vertical));
    }

    /// <summary>
    /// Lê o identificador de um endereço do YouTube: watch?v=, youtu.be/, /shorts/, /embed/ ou /live/.
    /// Devolve nulo para qualquer outro site.
    /// </summary>
    public static string? ParseId(string? url)
    {
        if (string.IsNullOrWhiteSpace(url) || !Uri.TryCreate(url.Trim(), UriKind.Absolute, out var uri) || uri.Scheme != Uri.UriSchemeHttps)
        {
            return null;
        }

        var host = uri.Host.StartsWith("www.", StringComparison.OrdinalIgnoreCase) ? uri.Host[4..] : uri.Host;
        string? candidate = host.ToLowerInvariant() switch
        {
            "youtu.be" => uri.AbsolutePath.Trim('/'),
            "youtube.com" or "m.youtube.com" or "youtube-nocookie.com" => FromYouTubePath(uri),
            _ => null,
        };

        return candidate is not null && VideoId().IsMatch(candidate) ? candidate : null;
    }

    private static string? FromYouTubePath(Uri uri)
    {
        if (uri.AbsolutePath == "/watch")
        {
            var query = uri.Query.TrimStart('?').Split('&');
            return query.Select(p => p.Split('=', 2)).FirstOrDefault(p => p.Length == 2 && p[0] == "v")?[1];
        }

        var parts = uri.AbsolutePath.Trim('/').Split('/');
        return parts.Length == 2 && parts[0] is "shorts" or "embed" or "live" ? parts[1] : null;
    }

    [GeneratedRegex("^[A-Za-z0-9_-]{11}$")]
    private static partial Regex VideoId();
}

public static class KataVideoErrors
{
    public static readonly Error NotYouTube =
        Error.Validation("KataVideo.NotYouTube", "Use um link de vídeo do YouTube (youtube.com/watch?v=…, youtu.be/… ou youtube.com/shorts/…).");

    public static readonly Error MissingChannel =
        Error.Validation("KataVideo.MissingChannel", "Informe o canal que publicou o vídeo: ele aparece como crédito.");

    public static readonly Error MissingCaption =
        Error.Validation("KataVideo.MissingCaption", "Descreva o que o vídeo mostra (ex.: demonstração em campeonato da JKA).");
}
