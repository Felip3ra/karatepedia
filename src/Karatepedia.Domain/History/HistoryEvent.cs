using Karatepedia.Domain.Common;

namespace Karatepedia.Domain.History;

public enum HistoryEra
{
    /// <summary>O karatê em Okinawa.</summary>
    Okinawa = 1,

    /// <summary>A chegada ao Japão e o nascimento do Shotokan.</summary>
    Japan,

    /// <summary>A JKA e a expansão mundial.</summary>
    Modern,
}

/// <summary>Marco da linha do tempo do karatê: do Shotokan ou, com <see cref="StyleSlug"/>, de outro estilo.</summary>
public sealed class HistoryEvent : CitedContent
{
    private HistoryEvent()
    {
        Title = string.Empty;
        Description = string.Empty;
    }

    public HistoryEvent(Guid id, int year, HistoryEra era, string title, string description, string? dateLabel = null, string? masterSlug = null, string? note = null, string? styleSlug = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(title);
        ArgumentException.ThrowIfNullOrWhiteSpace(description);
        ArgumentOutOfRangeException.ThrowIfLessThan(year, 1500);

        Id = id;
        Year = year;
        Era = era;
        Title = title;
        Description = description;
        DateLabel = dateLabel;
        MasterSlug = masterSlug;
        Note = note;
        StyleSlug = styleSlug;
    }

    /// <summary>Ano usado para ordenar a linha do tempo.</summary>
    public int Year { get; private set; }

    /// <summary>Data exibida, quando for mais precisa ou mais vaga que o ano (ex.: "Out. 1908", "Anos 1930").</summary>
    public string? DateLabel { get; private set; }

    public HistoryEra Era { get; private set; }

    public string Title { get; private set; }

    public string Description { get; private set; }

    /// <summary>Mestre relacionado, para ligar a linha do tempo à página do mestre.</summary>
    public string? MasterSlug { get; private set; }

    /// <summary>Divergência entre fontes, quando houver.</summary>
    public string? Note { get; private set; }

    /// <summary>Estilo a que o marco pertence; nulo para a linha do tempo do Shotokan.</summary>
    public string? StyleSlug { get; private set; }
}
