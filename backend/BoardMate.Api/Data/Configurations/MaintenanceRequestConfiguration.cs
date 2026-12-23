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

        builder.Property(request => request.StudentId)
            .IsRequired();

        builder.Property(request => request.PropertyId)
            .IsRequired();

        builder.Property(request => request.Title)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(request => request.Description)
            .IsRequired()
            .HasMaxLength(2000);

        builder.Property(request => request.ImagePath)
            .HasMaxLength(500);

        builder.Property(request => request.Category)
            .IsRequired();

        builder.Property(request => request.Priority)
            .IsRequired();

        builder.Property(request => request.Status)
            .IsRequired();

        builder.Property(request => request.CreatedAt)
            .IsRequired();
    }
}