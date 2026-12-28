
using BoardMate.Api.Modules.Module1.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

public class StudentProfileConfiguration
    : IEntityTypeConfiguration<StudentProfile>
{
    public void Configure(
        EntityTypeBuilder<StudentProfile> builder)
    {
        builder.ToTable("StudentProfiles");

        builder.HasKey(s => s.StudentId);

        builder.Property(s => s.University)
            .HasMaxLength(200);

        builder.Property(s => s.Faculty)
            .HasMaxLength(150);

        builder.Property(s => s.StudentRegistrationNumber)
            .HasMaxLength(100);

        builder.HasOne(s => s.User)
            .WithOne()
            .HasForeignKey<StudentProfile>(s => s.StudentId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
