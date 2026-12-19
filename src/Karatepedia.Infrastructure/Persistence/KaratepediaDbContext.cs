using Karatepedia.Domain.Competition;
using Karatepedia.Domain.Editorial;
using Karatepedia.Domain.Glossary;
using Karatepedia.Domain.Grading;
using Karatepedia.Domain.History;
using Karatepedia.Domain.Katas;
using Karatepedia.Domain.Kihon;
using Karatepedia.Domain.Kumite;
using Karatepedia.Domain.Masters;
using Karatepedia.Domain.Philosophy;
using Karatepedia.Domain.Sources;
using Karatepedia.Domain.Styles;
using Karatepedia.Domain.Techniques;
using Karatepedia.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Persistence;

public sealed class KaratepediaDbContext(DbContextOptions<KaratepediaDbContext> options) : IdentityDbContext<AppUser>(options)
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

    public DbSet<CompetitionRule> CompetitionRules => Set<CompetitionRule>();

    public DbSet<RuleComparison> RuleComparisons => Set<RuleComparison>();

    public DbSet<KumiteForm> KumiteForms => Set<KumiteForm>();

    public DbSet<KumiteRequirement> KumiteRequirements => Set<KumiteRequirement>();

    public DbSet<EditorialEvent> EditorialEvents => Set<EditorialEvent>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        // Tabelas do ASP.NET Core Identity (usuários, papéis, logins).
        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(typeof(KaratepediaDbContext).Assembly);
    }
}
