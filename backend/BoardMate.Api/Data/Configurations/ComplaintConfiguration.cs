using BoardMate.Api.Modules.Module4.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

// Configures column constraints, relationships, and SLA query indexes for Complaints.
 
public class ComplaintConfiguration : IEntityTypeConfiguration<Complaint>
{
    public void Configure(EntityTypeBuilder<Complaint> builder)
    {
        builder.Property(c => c.TargetType).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(c => c.Category).HasConversion<string>().HasMaxLength(30).IsRequired();
        builder.Property(c => c.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(c => c.Severity).HasConversion<string>().HasMaxLength(20).IsRequired();

        builder.Property(c => c.Title).HasMaxLength(150).IsRequired();
        builder.Property(c => c.Description).HasMaxLength(2000).IsRequired();
        builder.Property(c => c.AdminInvestigationNotes).HasMaxLength(2000);

        // One-to-many, deleting a complaint removes its linked evidence records
        builder.HasMany(c => c.EvidenceItems)
               .WithOne(e => e.Complaint)
               .HasForeignKey(e => e.ComplaintId)
               .OnDelete(DeleteBehavior.Cascade);

        // Speeds up SLA auto-escalation background checks and target lookups
        builder.HasIndex(c => new { c.Status, c.SlaDeadline });
        builder.HasIndex(c => new { c.TargetType, c.TargetId });
    }
}