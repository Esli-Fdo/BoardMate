using BoardMate.Api.Modules.Module4.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

/// <summary>
/// Configures PostgreSQL varchar limits for uploaded complaint evidence metadata.
/// </summary>
public class ComplaintEvidenceConfiguration : IEntityTypeConfiguration<ComplaintEvidence>
{
    public void Configure(EntityTypeBuilder<ComplaintEvidence> builder)
    {
        builder.Property(e => e.FileName).HasMaxLength(255).IsRequired();
        builder.Property(e => e.StoredFilePath).HasMaxLength(500).IsRequired();
        builder.Property(e => e.ContentType).HasMaxLength(100).IsRequired();
        builder.Property(e => e.Notes).HasMaxLength(500);
    }
}