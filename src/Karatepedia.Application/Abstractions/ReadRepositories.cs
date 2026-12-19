using Karatepedia.Application.Features.Competition;
using Karatepedia.Application.Features.Glossary;
using Karatepedia.Application.Features.Grading;
using Karatepedia.Application.Features.History;
using Karatepedia.Application.Features.Katas;
using Karatepedia.Application.Features.Kihon;
using Karatepedia.Application.Features.Kumite;
using Karatepedia.Application.Features.Masters;
using Karatepedia.Application.Features.Philosophy;
using Karatepedia.Application.Features.Search;
using Karatepedia.Application.Features.Sources;
using Karatepedia.Application.Features.Techniques;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Glossary;
using Karatepedia.Domain.Katas;
using Karatepedia.Domain.Philosophy;
using Karatepedia.Domain.Techniques;

namespace Karatepedia.Application.Abstractions;

// Interfaces pequenas e segregadas (ISP): cada feature depende só do que lê.

public interface IKataReadRepository
{
    /// <param name="style">Slug do estilo; nulo traz as katas de todos os estilos.</param>
    Task<IReadOnlyList<KataSummaryDto>> ListAsync(KataGroup? group, string? style, CancellationToken cancellationToken);

    Task<KataDetailsDto?> GetDetailsAsync(Slug slug, CancellationToken cancellationToken);
}

public interface IStyleReadRepository
{
    Task<IReadOnlyList<Features.Styles.StyleSummaryDto>> ListAsync(CancellationToken cancellationToken);

    Task<Features.Styles.StyleDetailsDto?> GetDetailsAsync(Slug slug, CancellationToken cancellationToken);
}

public interface ITechniqueReadRepository
{
    Task<IReadOnlyList<TechniqueSummaryDto>> ListAsync(TechniqueCategory? category, CancellationToken cancellationToken);

    Task<TechniqueDetailsDto?> GetDetailsAsync(Slug slug, CancellationToken cancellationToken);
}

public interface IKihonReadRepository
{
    Task<IReadOnlyList<KihonDrillDto>> ListAsync(CancellationToken cancellationToken);
}

public interface ISourceReadRepository
{
    Task<IReadOnlyList<SourceDto>> ListAsync(CancellationToken cancellationToken);
}

public interface IMasterReadRepository
{
    Task<IReadOnlyList<MasterSummaryDto>> ListAsync(CancellationToken cancellationToken);

    Task<MasterDetailsDto?> GetDetailsAsync(Slug slug, CancellationToken cancellationToken);
}

public interface IHistoryReadRepository
{
    Task<IReadOnlyList<HistoryEventDto>> ListAsync(CancellationToken cancellationToken);
}

public interface IPhilosophyReadRepository
{
    Task<IReadOnlyList<PreceptSetDto>> ListAsync(PreceptSet? set, CancellationToken cancellationToken);
}

public interface IGradingReadRepository
{
    Task<IReadOnlyList<GradingSyllabusDto>> ListAsync(CancellationToken cancellationToken);
}

public interface ICompetitionReadRepository
{
    Task<CompetitionRulesDto> GetAsync(CancellationToken cancellationToken);
}

public interface IKumiteReadRepository
{
    Task<KumiteDto> GetAsync(CancellationToken cancellationToken);
}

public interface IGlossaryReadRepository
{
    Task<GlossaryDto> ListAsync(CancellationToken cancellationToken);

    /// <summary>Só os termos das categorias pedidas, com as citações apenas deles.</summary>
    Task<GlossaryDto> ListAsync(IReadOnlySet<GlossaryCategory> categories, CancellationToken cancellationToken);
}

/// <summary>Fonte dos documentos indexados pela busca global.</summary>
public interface ISearchIndexSource
{
    Task<IReadOnlyList<SearchDocument>> GetDocumentsAsync(CancellationToken cancellationToken);
}
