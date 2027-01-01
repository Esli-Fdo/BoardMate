using BoardMate.Api.Modules.Module2.Constants;
using BoardMate.Api.Modules.Module2.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

public class MaintenanceUpdateConfiguration
    : IEntityTypeConfiguration<MaintenanceUpdate>
{
    public void Configure(
        EntityTypeBuilder<MaintenanceUpdate> builder)
    {
        builder.ToTable("MaintenanceUpdates");

        builder.HasKey(update => update.Id);

        builder.Property(update => update.Id)
            .ValueGeneratedOnAdd();

        builder.Property(update => update.MaintenanceRequestId)
            .IsRequired();

        builder.Property(update => update.UpdatedByUserId)
            .IsRequired();

        builder.Property(update => update.Status)
            .IsRequired();

        builder.Property(update => update.Message)
            .IsRequired()
            .HasMaxLength(MaintenanceConstants.MaxUpdateMessageLength);

        builder.Property(update => update.CreatedAt)
            .IsRequired();

        builder.HasOne(update => update.MaintenanceRequest)
            .WithMany()
            .HasForeignKey(update => update.MaintenanceRequestId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}