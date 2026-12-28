
using BoardMate.Api.Modules.Module1.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

public class OwnerProfileConfiguration
    : IEntityTypeConfiguration<OwnerProfile>
{
    public void Configure(
        EntityTypeBuilder<OwnerProfile> builder)
    {
        builder.ToTable("OwnerProfiles");

        builder.HasKey(o => o.OwnerId);

        builder.Property(o => o.ResidentialAddress)
            .HasMaxLength(500);

        builder.Property(o => o.BusinessName)
            .HasMaxLength(200);

        builder.Property(o => o.Description)
            .HasMaxLength(1000);

        builder.HasOne(o => o.User)
            .WithOne()
            .HasForeignKey<OwnerProfile>(o => o.OwnerId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
