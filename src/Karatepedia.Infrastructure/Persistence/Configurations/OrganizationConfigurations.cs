using Karatepedia.Domain.Organizations;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Karatepedia.Infrastructure.Persistence.Configurations;

internal sealed class OrganizationConfiguration : IEntityTypeConfiguration<Organization>
{
    public void Configure(EntityTypeBuilder<Organization> builder)
    {
        builder.ToTable("Organizations");
        builder.Property(o => o.Id).ValueGeneratedNever();
        builder.HasSlug(o => o.Slug);
        builder.Property(o => o.Name).HasMaxLength(120).IsRequired();
        builder.Property(o => o.Acronym).HasMaxLength(20).IsRequired();
        builder.Property(o => o.Description).HasMaxLength(500);

        builder.HasMany(o => o.Members).WithOne().HasForeignKey("OrganizationId").IsRequired().OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(o => o.Members).UsePropertyAccessMode(PropertyAccessMode.Field);
        builder.HasMany(o => o.Ranks).WithOne().HasForeignKey("OrganizationId").IsRequired().OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(o => o.Ranks).UsePropertyAccessMode(PropertyAccessMode.Field);
        builder.HasMany(o => o.Invites).WithOne().HasForeignKey("OrganizationId").IsRequired().OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(o => o.Invites).UsePropertyAccessMode(PropertyAccessMode.Field);
        builder.HasMany(o => o.Trainings).WithOne().HasForeignKey("OrganizationId").IsRequired().OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(o => o.Trainings).UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}

internal sealed class TrainingSessionConfiguration : IEntityTypeConfiguration<TrainingSession>
{
    public void Configure(EntityTypeBuilder<TrainingSession> builder)
    {
        builder.ToTable("OrganizationTrainings");
        builder.Property(t => t.Id).ValueGeneratedNever();
        builder.Property(t => t.Notes).HasMaxLength(300);
        builder.Property(t => t.RecordedBy).HasMaxLength(120).IsRequired();
        builder.Ignore(t => t.Attendees);
        builder.HasStringList("_attendees", "Attendees");
        builder.HasIndex("OrganizationId", nameof(TrainingSession.Date)).IsUnique();
    }
}

internal sealed class OrganizationInviteConfiguration : IEntityTypeConfiguration<OrganizationInvite>
{
    public void Configure(EntityTypeBuilder<OrganizationInvite> builder)
    {
        builder.ToTable("OrganizationInvites");
        builder.Property(i => i.Id).ValueGeneratedNever();
        builder.Property(i => i.TokenHash).HasMaxLength(64).IsRequired();
        builder.HasIndex(i => i.TokenHash).IsUnique();
        builder.Property(i => i.CreatedBy).HasMaxLength(120).IsRequired();
    }
}

internal sealed class OrganizationMemberConfiguration : IEntityTypeConfiguration<OrganizationMember>
{
    public void Configure(EntityTypeBuilder<OrganizationMember> builder)
    {
        builder.ToTable("OrganizationMembers");
        builder.Property(m => m.Id).ValueGeneratedNever();
        builder.Property(m => m.UserId).HasMaxLength(450).IsRequired();
        builder.Property(m => m.DisplayName).HasMaxLength(120).IsRequired();
        builder.Property(m => m.Role).HasConversion<string>().HasMaxLength(20);
        builder.HasIndex("OrganizationId", nameof(OrganizationMember.UserId)).IsUnique();
        builder.HasIndex(m => m.UserId);

        builder.HasMany(m => m.Exams).WithOne().HasForeignKey("MemberId").IsRequired().OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(m => m.Exams).UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}

internal sealed class OrganizationRankConfiguration : IEntityTypeConfiguration<OrganizationRank>
{
    public void Configure(EntityTypeBuilder<OrganizationRank> builder)
    {
        builder.ToTable("OrganizationRanks");
        builder.Property(r => r.Id).ValueGeneratedNever();
        builder.Property(r => r.Name).HasMaxLength(60).IsRequired();
        builder.Property(r => r.Grade).HasMaxLength(30).IsRequired();
        builder.Property(r => r.BeltColor).HasMaxLength(7).IsRequired();
        builder.Property(r => r.Requirements).HasMaxLength(300);
        builder.Property(r => r.Kumite).HasMaxLength(500);
        builder.Property(r => r.Emphasis).HasMaxLength(300);
        builder.Ignore(r => r.Katas);
        builder.Ignore(r => r.Kihon);
        builder.Ignore(r => r.Theory);
        builder.HasStringList("_katas", "Katas");
        builder.HasStringList("_kihon", "Kihon");
        builder.HasStringList("_theory", "Theory");
    }
}

internal sealed class ExamRecordConfiguration : IEntityTypeConfiguration<ExamRecord>
{
    public void Configure(EntityTypeBuilder<ExamRecord> builder)
    {
        builder.ToTable("OrganizationExams");
        builder.Property(e => e.Id).ValueGeneratedNever();
        builder.Property(e => e.Notes).HasMaxLength(500);
        builder.Property(e => e.RecordedBy).HasMaxLength(120).IsRequired();

        builder.HasMany(e => e.Items).WithOne().HasForeignKey("ExamId").IsRequired().OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(e => e.Items).UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}

internal sealed class ExamItemConfiguration : IEntityTypeConfiguration<ExamItem>
{
    public void Configure(EntityTypeBuilder<ExamItem> builder)
    {
        builder.ToTable("OrganizationExamItems");
        builder.Property(i => i.Id).ValueGeneratedNever();
        builder.Property(i => i.Section).HasConversion<string>().HasMaxLength(20);
        builder.Property(i => i.Score).HasConversion<string>().HasMaxLength(20);
        builder.Property(i => i.Item).HasMaxLength(200).IsRequired();
        builder.Property(i => i.Comment).HasMaxLength(300);
    }
}
