namespace Karatepedia.Domain.Common;

/// <summary>Referência a uma fonte, com a localização dentro dela (página, capítulo, minuto).</summary>
public sealed class Citation
{
    private Citation()
    {
    }

    public Citation(Guid sourceId, string? locator = null)
    {
        if (sourceId == Guid.Empty)
        {
            throw new ArgumentException("A citação precisa de uma fonte.", nameof(sourceId));
        }

        SourceId = sourceId;
        Locator = string.IsNullOrWhiteSpace(locator) ? null : locator.Trim();
    }

    public Guid SourceId { get; private set; }

    public string? Locator { get; private set; }
}
