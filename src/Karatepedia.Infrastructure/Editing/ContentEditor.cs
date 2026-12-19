using Karatepedia.Application.Features.Editing;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Competition;
using Karatepedia.Domain.Editorial;
using Karatepedia.Domain.Glossary;
using Karatepedia.Domain.Katas;
using Karatepedia.Domain.Kumite;
using Karatepedia.Domain.Masters;
using Karatepedia.Domain.Sources;
using Karatepedia.Domain.Styles;
using Karatepedia.Domain.Techniques;
using Karatepedia.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Editing;

internal sealed class ContentEditor(IDbContextFactory<KaratepediaDbContext> factory) : IContentEditor
{
    public async Task<IContentEditSession> OpenAsync(CancellationToken cancellationToken) =>
        new ContentEditSession(await factory.CreateDbContextAsync(cancellationToken));
}

/// <summary>Um contexto só para a edição: o que for carregado com rastreamento é gravado no SaveAsync.</summary>
internal sealed class ContentEditSession(KaratepediaDbContext db) : IContentEditSession
{
    public Task<Kata?> FindKataAsync(Slug slug, CancellationToken cancellationToken) =>
        db.Katas.FirstOrDefaultAsync(k => k.Slug == slug, cancellationToken);

    public async Task<string> StyleNameAsync(Guid styleId, CancellationToken cancellationToken) =>
        (await db.Styles.AsNoTracking().FirstOrDefaultAsync(s => s.Id == styleId, cancellationToken))?.Name.Romaji ?? string.Empty;

    public Task<Technique?> FindTechniqueAsync(Slug slug, CancellationToken cancellationToken) =>
        db.Techniques.FirstOrDefaultAsync(t => t.Slug == slug, cancellationToken);

    public Task<Master?> FindMasterAsync(Slug slug, CancellationToken cancellationToken) =>
        db.Masters.FirstOrDefaultAsync(m => m.Slug == slug, cancellationToken);

    public Task<Style?> FindStyleAsync(Slug slug, CancellationToken cancellationToken) =>
        db.Styles.FirstOrDefaultAsync(s => s.Slug == slug, cancellationToken);

    public Task<Source?> FindSourceAsync(Guid id, CancellationToken cancellationToken) =>
        db.Sources.FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

    public Task<GlossaryTerm?> FindGlossaryTermAsync(Slug slug, CancellationToken cancellationToken) =>
        db.GlossaryTerms.FirstOrDefaultAsync(g => g.Slug == slug, cancellationToken);

    public Task<CompetitionRule?> FindCompetitionRuleAsync(Slug slug, CancellationToken cancellationToken) =>
        db.CompetitionRules.FirstOrDefaultAsync(r => r.Slug == slug, cancellationToken);

    public Task<KumiteForm?> FindKumiteFormAsync(Slug slug, CancellationToken cancellationToken) =>
        db.KumiteForms.FirstOrDefaultAsync(f => f.Slug == slug, cancellationToken);

    public async Task<IReadOnlyList<Technique>> TechniquesAsync(CancellationToken cancellationToken) =>
        await db.Techniques.AsNoTracking().ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Master>> MastersAsync(CancellationToken cancellationToken) =>
        await db.Masters.AsNoTracking().ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Source>> SourcesAsync(CancellationToken cancellationToken) =>
        await db.Sources.AsNoTracking().ToListAsync(cancellationToken);

    public void AddSource(Source source) => db.Sources.Add(source);

    public async Task SaveAsync(EditorialEvent? editorialEvent, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        if (editorialEvent is not null)
        {
            db.EditorialEvents.Add(editorialEvent);
        }

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }

    public ValueTask DisposeAsync() => db.DisposeAsync();
}
