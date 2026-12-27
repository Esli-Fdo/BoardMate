using BoardMate.Api.Modules.Module4.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;


// Configures column limits and lookup indexes for student-owner Disputes.

public class DisputeConfiguration : IEntityTypeConfiguration<Dispute>
{
    public void Configure(EntityTypeBuilder<Dispute> builder)
    {
        builder.Property(d => d.Reason).HasMaxLength(200).IsRequired();
        builder.Property(d => d.StudentStatement).HasMaxLength(2000).IsRequired();
        builder.Property(d => d.OwnerStatement).HasMaxLength(2000);
        builder.Property(d => d.MediationSummary).HasMaxLength(2000);
        builder.Property(d => d.Status).HasConversion<string>().HasMaxLength(30).IsRequired();

        builder.HasIndex(d => d.BookingId);
        builder.HasIndex(d => d.Status);
    }
}