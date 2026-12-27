using BoardMate.Api.Modules.Module4.Entities;
using Microsoft.EntityFrameworkCore;

namespace BoardMate.Api.Data;

public class AppDbContext : DbContext
{
    // EF Core passes the connection settings in here (set up in Program.cs)
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    // ----- Module 1 tables: add your DbSet<...> lines below this comment -----


    // ----- Module 2 tables -----


    // ----- Module 3 tables -----


    // ----- Module 4 tables -----
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<PropertyEmergencyContact> PropertyEmergencyContacts => Set<PropertyEmergencyContact>();
    public DbSet<Complaint> Complaints => Set<Complaint>();
    public DbSet<ComplaintEvidence> ComplaintEvidences => Set<ComplaintEvidence>();
    public DbSet<Dispute> Disputes => Set<Dispute>();
    public DbSet<UserSanction> UserSanctions => Set<UserSanction>();
    public DbSet<TrustScore> TrustScores => Set<TrustScore>();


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