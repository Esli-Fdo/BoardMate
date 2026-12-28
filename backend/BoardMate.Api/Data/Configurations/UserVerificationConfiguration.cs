
using BoardMate.Api.Modules.Module1.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

public class UserVerificationConfiguration
    : IEntityTypeConfiguration<UserVerification>
{
    public void Configure(
        EntityTypeBuilder<UserVerification> builder)
    {
        builder.ToTable("UserVerifications");

        builder.HasKey(v => v.Id);

        builder.Property(v => v.UserId)
            .IsRequired();

        builder.Property(v => v.FrontImagePath)
            .HasMaxLength(500);

        builder.Property(v => v.BackImagePath)
            .HasMaxLength(500);

        builder.Property(v => v.RejectionReason)
            .HasMaxLength(1000);

        builder.HasOne(v => v.User)
            .WithMany()
            .HasForeignKey(v => v.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(v => v.ReviewedBy)
            .WithMany()
            .HasForeignKey(v => v.ReviewedById)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(v => new
        {
            v.UserId,
            v.SubmittedAt
        });

        builder.HasIndex(v => new
        {
            v.Status,
            v.SubmittedAt
        });
    }
}
