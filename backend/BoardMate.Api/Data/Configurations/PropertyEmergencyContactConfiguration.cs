using BoardMate.Api.Modules.Module4.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

 
// Configures column constraints and index for PropertyEmergencyContacts.
 
public class PropertyEmergencyContactConfiguration : IEntityTypeConfiguration<PropertyEmergencyContact>
{
    public void Configure(EntityTypeBuilder<PropertyEmergencyContact> builder)
    {
        builder.Property(c => c.ContactName).HasMaxLength(100).IsRequired();
        builder.Property(c => c.Role).HasMaxLength(60).IsRequired();
        builder.Property(c => c.PhoneNumber).HasMaxLength(20).IsRequired();
        builder.Property(c => c.Notes).HasMaxLength(300);

        builder.HasIndex(c => c.PropertyId);
    }
}