
using BoardMate.Api.Modules.Module1.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

public class OtpVerificationConfiguration
    : IEntityTypeConfiguration<OtpVerification>
{
    public void Configure(
        EntityTypeBuilder<OtpVerification> builder)
    {
        builder.ToTable("OtpVerifications");

        builder.HasKey(o => o.Id);

        builder.Property(o => o.UserId)
            .IsRequired();

        builder.Property(o => o.CodeHash)
            .IsRequired()
            .HasMaxLength(128);

        builder.HasOne(o => o.User)
            .WithMany()
            .HasForeignKey(o => o.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(o => new
        {
            o.UserId,
            o.CreatedAt
        });

        builder.HasIndex(o => o.ExpiresAt);

        builder.HasIndex(o => o.UserId)
            .IsUnique()
            .HasFilter(
                "\"ConsumedAt\" IS NULL AND \"InvalidatedAt\" IS NULL");

        builder.Property(o => o.FailedAttempts)
            .IsConcurrencyToken();

        builder.Property(o => o.ConsumedAt)
            .IsConcurrencyToken();

        builder.Property(o => o.InvalidatedAt)
            .IsConcurrencyToken();
    }
}
