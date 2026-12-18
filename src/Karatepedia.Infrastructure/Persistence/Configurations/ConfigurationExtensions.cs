using System.Text.Json;
using Karatepedia.Domain.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Karatepedia.Infrastructure.Persistence.Configurations;

internal static class ConfigurationExtensions
{
    private static readonly ValueConverter<Slug, string> SlugConverter = new(s => s.Value, v => Slug.From(v));

    private static readonly ValueConverter<List<string>, string> StringListConverter = new(
        v => JsonSerializer.Serialize(v, JsonSerializerOptions.Default),
        v => JsonSerializer.Deserialize<List<string>>(v, JsonSerializerOptions.Default) ?? new List<string>());

    private static readonly ValueComparer<List<string>> StringListComparer = new(
        (a, b) => a!.SequenceEqual(b!),
        v => v.Aggregate(0, (h, s) => HashCode.Combine(h, s.GetHashCode(StringComparison.Ordinal))),
        v => v.ToList());

    public static void HasSlug<T>(this EntityTypeBuilder<T> builder, System.Linq.Expressions.Expression<Func<T, Slug>> slug)
        where T : class
    {
        builder.Property(slug).HasConversion(SlugConverter).HasMaxLength(80).IsRequired();
        builder.HasIndex("Slug").IsUnique();
    }

    public static void HasJapaneseTerm<T>(this EntityTypeBuilder<T> builder, System.Linq.Expressions.Expression<Func<T, JapaneseTerm?>> term)
        where T : class =>
        builder.ComplexProperty(term, t =>
        {
            t.Property(p => p.Kanji).HasMaxLength(40);
            t.Property(p => p.Romaji).HasMaxLength(80).IsRequired();
            t.Property(p => p.Translation).HasMaxLength(200);
        });

    public static void HasStringList<T>(this EntityTypeBuilder<T> builder, string fieldName, string columnName)
        where T : class =>
        builder.Property<List<string>>(fieldName)
            .HasColumnName(columnName)
            .HasConversion(StringListConverter, StringListComparer)
            .UsePropertyAccessMode(PropertyAccessMode.Field);

    /// <summary>Mapeia as citações e o status editorial comuns a todo conteúdo enciclopédico.</summary>
    public static void HasCitedContent<T>(this EntityTypeBuilder<T> builder, string citationTable)
        where T : CitedContent
    {
        builder.Property(c => c.ReviewStatus).HasConversion<string>().HasMaxLength(20);
        builder.Property(c => c.ReviewedBy).HasMaxLength(120);
        builder.OwnsMany(c => c.Citations, citation =>
        {
            citation.ToTable(citationTable);
            citation.WithOwner().HasForeignKey("OwnerId");
            citation.Property<int>("Id");
            citation.HasKey("Id");
            citation.Property(c => c.Locator).HasMaxLength(120);
        });
        builder.Navigation(c => c.Citations).UsePropertyAccessMode(PropertyAccessMode.Field);
        builder.ComplexProperty(c => c.Picture, p =>
        {
            p.Property(x => x.Url).HasMaxLength(500).IsRequired();
            p.Property(x => x.SourcePage).HasMaxLength(500).IsRequired();
            p.Property(x => x.Author).HasMaxLength(200).IsRequired();
            p.Property(x => x.License).HasMaxLength(60).IsRequired();
            p.Property(x => x.LicenseUrl).HasMaxLength(300);
            p.Property(x => x.Caption).HasMaxLength(300).IsRequired();
        });
    }
}
