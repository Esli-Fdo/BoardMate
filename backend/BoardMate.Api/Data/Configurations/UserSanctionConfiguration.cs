using BoardMate.Api.Modules.Module4.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

 
// Configures column limits and active-sanction lookup index for UserSanctions.
 public class UserSanctionConfiguration : IEntityTypeConfiguration<UserSanction>
{
    public void Configure(EntityTypeBuilder<UserSanction> builder)
    {
        builder.Property(s => s.Type).HasConversion<string>().HasMaxLength(30).IsRequired();
        builder.Property(s => s.Reason).HasMaxLength(1000).IsRequired();

        // Fast lookup when Module 1 checks if a logging-in user is currently suspended
        builder.HasIndex(s => new { s.UserId, s.IsActive });
    }
}