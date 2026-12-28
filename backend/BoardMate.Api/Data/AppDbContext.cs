using Microsoft.EntityFrameworkCore;
using BoardMate.Api.Modules.Module1.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;

namespace BoardMate.Api.Data;

public class AppDbContext : IdentityDbContext<ApplicationUser>
{
    // EF Core passes the connection settings in here (set up in Program.cs)
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    // ----- Module 1 tables: add your DbSet<...> lines below this comment -----

public DbSet<StudentProfile> StudentProfiles => Set<StudentProfile>();

public DbSet<OwnerProfile> OwnerProfiles => Set<OwnerProfile>();

public DbSet<UserVerification> UserVerifications => Set<UserVerification>();

public DbSet<OtpVerification> OtpVerifications => Set<OtpVerification>();



    // ----- Module 2 tables -----


    // ----- Module 3 tables -----


    // ----- Module 4 tables -----


    // ----- Module 5 tables -----


    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Finds every entity configuration class in the project automatically.
        // Each member adds their own files in Data/Configurations, so nobody
        // has to edit this method.
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}