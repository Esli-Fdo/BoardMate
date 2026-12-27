
using BoardMate.Api.Modules.Module5.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

public class SystemSettingsConfiguration
    : IEntityTypeConfiguration<SystemSettings>
{
    public void Configure(
        EntityTypeBuilder<SystemSettings> builder)
    {
        // Table name and database constraints
        builder.ToTable("SystemSettings", table =>
        {
            table.HasCheckConstraint(
                "CK_SystemSettings_SingleRecord",
                "\"Id\" = 1");

            table.HasCheckConstraint(
                "CK_SystemSettings_Commission",
                "\"CommissionPercentage\" >= 0 AND " +
                "\"CommissionPercentage\" <= 100");
        });

        // Primary key
        builder.HasKey(s => s.Id);

        builder.Property(s => s.Id)
            .ValueGeneratedNever();

        // Platform name
        builder.Property(s => s.PlatformName)
            .IsRequired()
            .HasMaxLength(100);

        // Support email
        builder.Property(s => s.SupportEmail)
            .IsRequired()
            .HasMaxLength(254);

        // Platform commission
        builder.Property(s => s.CommissionPercentage)
            .IsRequired()
            .HasPrecision(5, 2);

        // Maintenance mode
        builder.Property(s => s.IsMaintenanceModeEnabled)
            .IsRequired();

        // Last updated timestamp
        builder.Property(s => s.UpdatedAt)
            .IsRequired()
            .HasColumnType("timestamp with time zone");

        // Administrator who updated the settings
        builder.Property(s => s.UpdatedByUserId)
            .IsRequired(false);

        // Initial system settings
        builder.HasData(new SystemSettings
        {
            Id = 1,
            PlatformName = "BoardMate",
            SupportEmail = "support@boardmate.com",
            CommissionPercentage = 5.00m,
            IsMaintenanceModeEnabled = false,
            UpdatedAt = new DateTime(
                2026, 12, 27, 0, 0, 0,
                DateTimeKind.Utc),
            UpdatedByUserId = null
        });
    }
}
