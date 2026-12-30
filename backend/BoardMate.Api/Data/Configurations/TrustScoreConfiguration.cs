using BoardMate.Api.Modules.Module4.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

 
/// Configures exact decimal precision (numeric(5,2)) and unique entity constraint for TrustScores.
 
public class TrustScoreConfiguration : IEntityTypeConfiguration<TrustScore>
{
    public void Configure(EntityTypeBuilder<TrustScore> builder)
    {
        builder.Property(t => t.EntityType).HasConversion<string>().HasMaxLength(20).IsRequired();

        // Scores range from 0.00 to 100.00 -> 5 total digits, 2 decimal places
        builder.Property(t => t.OverallScore).HasPrecision(5, 2);
        builder.Property(t => t.ReviewScoreComponent).HasPrecision(5, 2);
        builder.Property(t => t.ComplaintPenalty).HasPrecision(5, 2);
        builder.Property(t => t.ResponseTimeComponent).HasPrecision(5, 2);
        builder.Property(t => t.BookingCompletionComponent).HasPrecision(5, 2);

        // Guarantees at most one TrustScore record per Property or Owner
        builder.HasIndex(t => new { t.EntityType, t.EntityId }).IsUnique();
    }
}