using BoardMate.Api.Modules.Module4.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

// Configures PostgreSQL column sizes, enum storage, and indexes for the Reviews table.
public class ReviewConfiguration : IEntityTypeConfiguration<Review>
{
    public void Configure(EntityTypeBuilder<Review> builder)
    {
        builder.Property(r => r.Comment).HasMaxLength(1500).IsRequired();
        builder.Property(r => r.OwnerReply).HasMaxLength(1000);
        builder.Property(r => r.ModerationStatus).HasConversion<string>().HasMaxLength(20).IsRequired();

        // Speeds up loading reviews for a property and filtering by moderation status
        builder.HasIndex(r => new { r.PropertyId, r.ModerationStatus });
        builder.HasIndex(r => r.OwnerId);
    }
}