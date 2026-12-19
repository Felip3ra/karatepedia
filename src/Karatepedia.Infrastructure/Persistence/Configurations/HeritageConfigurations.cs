using Karatepedia.Domain.Competition;
using Karatepedia.Domain.Glossary;
using Karatepedia.Domain.Grading;
using Karatepedia.Domain.History;
using Karatepedia.Domain.Kumite;
using Karatepedia.Domain.Masters;
using Karatepedia.Domain.Philosophy;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Karatepedia.Infrastructure.Persistence.Configurations;

internal sealed class MasterConfiguration : IEntityTypeConfiguration<Master>
{
    public void Configure(EntityTypeBuilder<Master> builder)
    {
        builder.HasSlug(m => m.Slug);
        builder.HasJapaneseTerm(m => m.Name);
        builder.Property(m => m.Era).HasConversion<string>().HasMaxLength(20);
        builder.Property(m => m.Role).HasMaxLength(200);
        builder.Property(m => m.Birthplace).HasMaxLength(200);
        builder.Ignore(m => m.Teachers);
        builder.Ignore(m => m.Highlights);
        builder.HasStringList("_teachers", "Teachers");
        builder.HasStringList("_highlights", "Highlights");
        builder.HasCitedContent("MasterCitations");
    }
}

internal sealed class HistoryEventConfiguration : IEntityTypeConfiguration<HistoryEvent>
{
    public void Configure(EntityTypeBuilder<HistoryEvent> builder)
    {
        builder.Property(e => e.Era).HasConversion<string>().HasMaxLength(20);
        builder.Property(e => e.Title).HasMaxLength(200).IsRequired();
        builder.Property(e => e.DateLabel).HasMaxLength(40);
        builder.Property(e => e.MasterSlug).HasMaxLength(80);
        builder.Property(e => e.StyleSlug).HasMaxLength(80);
        builder.HasIndex(e => e.Year);
        builder.HasIndex(e => e.StyleSlug);
        builder.HasCitedContent("HistoryEventCitations");
    }
}

internal sealed class PreceptConfiguration : IEntityTypeConfiguration<Precept>
{
    public void Configure(EntityTypeBuilder<Precept> builder)
    {
        builder.Property(p => p.Set).HasConversion<string>().HasMaxLength(20);
        builder.HasIndex(p => new { p.Set, p.Number }).IsUnique();
        builder.HasCitedContent("PreceptCitations");
    }
}

internal sealed class GradingRankConfiguration : IEntityTypeConfiguration<GradingRank>
{
    public void Configure(EntityTypeBuilder<GradingRank> builder)
    {
        builder.Property(g => g.Organization).HasMaxLength(120).IsRequired();
        builder.Property(g => g.Rank).HasMaxLength(40).IsRequired();
        builder.HasIndex(g => new { g.Organization, g.Order }).IsUnique();
        builder.Ignore(g => g.Katas);
        builder.HasStringList("_katas", "Katas");
        builder.HasCitedContent("GradingRankCitations");
    }
}

internal sealed class GlossaryTermConfiguration : IEntityTypeConfiguration<GlossaryTerm>
{
    public void Configure(EntityTypeBuilder<GlossaryTerm> builder)
    {
        builder.HasSlug(g => g.Slug);
        builder.HasJapaneseTerm(g => g.Term);
        builder.Property(g => g.Category).HasConversion<string>().HasMaxLength(20);
        builder.Property(g => g.SeeAlso).HasMaxLength(120);
        builder.HasCitedContent("GlossaryTermCitations");
    }
}

internal sealed class CompetitionRuleConfiguration : IEntityTypeConfiguration<CompetitionRule>
{
    public void Configure(EntityTypeBuilder<CompetitionRule> builder)
    {
        builder.HasSlug(r => r.Slug);
        builder.Property(r => r.Book).HasConversion<string>().HasMaxLength(10);
        builder.Property(r => r.Topic).HasConversion<string>().HasMaxLength(20);
        builder.Property(r => r.Title).HasMaxLength(160).IsRequired();
        builder.Property(r => r.Summary).HasMaxLength(2000).IsRequired();
        builder.Property(r => r.Note).HasMaxLength(1000);
        builder.Ignore(r => r.Points);
        builder.HasStringList("_points", "Points");
        builder.HasCitedContent("CompetitionRuleCitations");
    }
}

internal sealed class RuleComparisonConfiguration : IEntityTypeConfiguration<RuleComparison>
{
    public void Configure(EntityTypeBuilder<RuleComparison> builder)
    {
        builder.Property(r => r.Aspect).HasMaxLength(120).IsRequired();
        builder.Property(r => r.Wkf).HasMaxLength(600).IsRequired();
        builder.Property(r => r.Jka).HasMaxLength(600).IsRequired();
        builder.HasCitedContent("RuleComparisonCitations");
    }
}

internal sealed class KumiteFormConfiguration : IEntityTypeConfiguration<KumiteForm>
{
    public void Configure(EntityTypeBuilder<KumiteForm> builder)
    {
        builder.HasSlug(f => f.Slug);
        builder.HasJapaneseTerm(f => f.Name);
        builder.Property(f => f.Summary).HasMaxLength(2000).IsRequired();
        builder.Property(f => f.Note).HasMaxLength(1000);
        builder.Ignore(f => f.Points);
        builder.HasStringList("_points", "Points");
        builder.HasCitedContent("KumiteFormCitations");
    }
}

internal sealed class KumiteRequirementConfiguration : IEntityTypeConfiguration<KumiteRequirement>
{
    public void Configure(EntityTypeBuilder<KumiteRequirement> builder)
    {
        builder.Property(r => r.Level).HasMaxLength(60).IsRequired();
        builder.Property(r => r.FormSlug).HasMaxLength(80).IsRequired();
        builder.Property(r => r.Note).HasMaxLength(600);
        builder.Ignore(r => r.Attacks);
        builder.HasStringList("_attacks", "Attacks");
        builder.HasCitedContent("KumiteRequirementCitations");
    }
}
