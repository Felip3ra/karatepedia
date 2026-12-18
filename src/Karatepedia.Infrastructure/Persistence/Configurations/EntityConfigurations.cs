using Karatepedia.Domain.Katas;
using Karatepedia.Domain.Kihon;
using Karatepedia.Domain.Sources;
using Karatepedia.Domain.Styles;
using Karatepedia.Domain.Techniques;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Karatepedia.Infrastructure.Persistence.Configurations;

internal sealed class SourceConfiguration : IEntityTypeConfiguration<Source>
{
    public void Configure(EntityTypeBuilder<Source> builder)
    {
        builder.Property(s => s.Title).HasMaxLength(300).IsRequired();
        builder.Property(s => s.Author).HasMaxLength(200).IsRequired();
        builder.Property(s => s.Kind).HasConversion<string>().HasMaxLength(30);
        builder.Property(s => s.Reliability).HasConversion<int>();
    }
}

internal sealed class StyleConfiguration : IEntityTypeConfiguration<Style>
{
    public void Configure(EntityTypeBuilder<Style> builder)
    {
        builder.HasSlug(s => s.Slug);
        builder.HasJapaneseTerm(s => s.Name);
        builder.Property(s => s.Lineage).HasConversion<string>().HasMaxLength(20);
        builder.Property(s => s.Origin).HasMaxLength(200);
        builder.Property(s => s.FounderSlug).HasMaxLength(80);
        builder.Property(s => s.KataNote).HasMaxLength(500);
        builder.Ignore(s => s.Traits);
        builder.HasStringList("_traits", "Traits");
        builder.HasCitedContent("StyleCitations");
    }
}

internal sealed class TechniqueConfiguration : IEntityTypeConfiguration<Technique>
{
    public void Configure(EntityTypeBuilder<Technique> builder)
    {
        builder.HasSlug(t => t.Slug);
        builder.HasJapaneseTerm(t => t.Name);
        builder.Property(t => t.Category).HasConversion<string>().HasMaxLength(20);
        builder.Ignore(t => t.ExecutionSteps);
        builder.Ignore(t => t.CommonErrors);
        builder.HasStringList("_executionSteps", "ExecutionSteps");
        builder.HasStringList("_commonErrors", "CommonErrors");
        builder.HasCitedContent("TechniqueCitations");
    }
}

internal sealed class KataConfiguration : IEntityTypeConfiguration<Kata>
{
    public void Configure(EntityTypeBuilder<Kata> builder)
    {
        builder.HasSlug(k => k.Slug);
        builder.HasJapaneseTerm(k => k.Name);
        builder.Property(k => k.Group).HasConversion<string>().HasMaxLength(20);
        builder.HasOne<Style>().WithMany().HasForeignKey(k => k.StyleId);
        builder.OwnsMany(k => k.Movements, movement =>
        {
            movement.ToTable("KataMovements");
            movement.WithOwner().HasForeignKey("KataId");
            movement.Property<int>("Id");
            movement.HasKey("Id");
            movement.Property(m => m.Side).HasConversion<string>().HasMaxLength(10);
            movement.Property(m => m.Level).HasConversion<string>().HasMaxLength(10);
            movement.Property(m => m.Facing).HasConversion<string>().HasMaxLength(4);
        });
        builder.Navigation(k => k.Movements).UsePropertyAccessMode(PropertyAccessMode.Field);
        builder.ComplexProperty(k => k.Video, v =>
        {
            v.Property(x => x.YouTubeId).HasMaxLength(11).IsRequired();
            v.Property(x => x.Channel).HasMaxLength(120).IsRequired();
            v.Property(x => x.Caption).HasMaxLength(300).IsRequired();
        });
        builder.HasCitedContent("KataCitations");
    }
}

internal sealed class KihonDrillConfiguration : IEntityTypeConfiguration<KihonDrill>
{
    public void Configure(EntityTypeBuilder<KihonDrill> builder)
    {
        builder.HasSlug(k => k.Slug);
        builder.OwnsMany(k => k.Steps, step =>
        {
            step.ToTable("KihonSteps");
            step.WithOwner().HasForeignKey("DrillId");
            step.Property<int>("Id");
            step.HasKey("Id");
            step.Property(s => s.Movement).HasConversion<string>().HasMaxLength(20);
        });
        builder.Navigation(k => k.Steps).UsePropertyAccessMode(PropertyAccessMode.Field);
        builder.HasCitedContent("KihonCitations");
    }
}
