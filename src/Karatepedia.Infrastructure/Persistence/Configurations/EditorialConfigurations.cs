using Karatepedia.Domain.Editorial;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Karatepedia.Infrastructure.Persistence.Configurations;

internal sealed class EditorialEventConfiguration : IEntityTypeConfiguration<EditorialEvent>
{
    public void Configure(EntityTypeBuilder<EditorialEvent> builder)
    {
        builder.ToTable("EditorialEvents");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.ContentType).HasConversion<string>().HasMaxLength(20);
        builder.Property(e => e.Action).HasConversion<string>().HasMaxLength(20);
        builder.Property(e => e.ResultingStatus).HasConversion<string>().HasMaxLength(20);
        builder.Property(e => e.ContentTitle).HasMaxLength(200).IsRequired();
        builder.Property(e => e.UserName).HasMaxLength(120).IsRequired();
        builder.Property(e => e.Comment).HasMaxLength(1000);

        // O SQLite não ordena DateTimeOffset: guardamos os ticks em UTC.
        builder.Property(e => e.At).HasConversion(v => v.UtcTicks, v => new DateTimeOffset(v, TimeSpan.Zero));

        builder.HasIndex(e => e.ContentId);
        builder.HasIndex(e => e.At);
    }
}
