using Karatepedia.Domain.Glossary;
using Karatepedia.Domain.Grading;
using Karatepedia.Domain.History;
using Karatepedia.Domain.Katas;
using Karatepedia.Domain.Kihon;
using Karatepedia.Domain.Masters;
using Karatepedia.Domain.Philosophy;
using Karatepedia.Domain.Sources;
using Karatepedia.Domain.Styles;
using Karatepedia.Domain.Techniques;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Persistence;

public sealed class KaratepediaDbContext(DbContextOptions<KaratepediaDbContext> options) : DbContext(options)
{
    public DbSet<Style> Styles => Set<Style>();

    public DbSet<Kata> Katas => Set<Kata>();

    public DbSet<Technique> Techniques => Set<Technique>();

    public DbSet<KihonDrill> KihonDrills => Set<KihonDrill>();

    public DbSet<Source> Sources => Set<Source>();

    public DbSet<Master> Masters => Set<Master>();

    public DbSet<HistoryEvent> HistoryEvents => Set<HistoryEvent>();

    public DbSet<Precept> Precepts => Set<Precept>();

    public DbSet<GradingRank> GradingRanks => Set<GradingRank>();

    public DbSet<GlossaryTerm> GlossaryTerms => Set<GlossaryTerm>();

    protected override void OnModelCreating(ModelBuilder modelBuilder) =>
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(KaratepediaDbContext).Assembly);
}
