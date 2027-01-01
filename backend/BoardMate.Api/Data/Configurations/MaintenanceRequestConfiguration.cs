using BoardMate.Api.Modules.Module2.Constants;
using BoardMate.Api.Modules.Module2.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

public class MaintenanceRequestConfiguration
    : IEntityTypeConfiguration<MaintenanceRequest>
{
    public void Configure(
        EntityTypeBuilder<MaintenanceRequest> builder)
    {
        builder.ToTable("MaintenanceRequests");

        builder.HasKey(request => request.Id);

        builder.Property(request => request.Id)
            .ValueGeneratedOnAdd();

        builder.Property(request => request.StudentId)
            .IsRequired();

        builder.Property(request => request.PropertyId)
            .IsRequired();

        builder.Property(request => request.Title)
            .IsRequired()
            .HasMaxLength(MaintenanceConstants.MaxTitleLength);

        builder.Property(request => request.Description)
            .IsRequired()
            .HasMaxLength(MaintenanceConstants.MaxDescriptionLength);

        builder.Property(request => request.ImagePath)
            .HasMaxLength(MaintenanceConstants.MaxImagePathLength);

        builder.Property(request => request.Category)
            .IsRequired();

        builder.Property(request => request.Priority)
            .IsRequired();

        // Prevent conflicting concurrent status updates
        builder.Property(request => request.Status)
            .IsRequired()
            .IsConcurrencyToken();

        builder.Property(request => request.CreatedAt)
            .IsRequired();
    }
}