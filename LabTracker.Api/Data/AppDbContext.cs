using Microsoft.EntityFrameworkCore;
using LabTracker.Api.Models;

namespace LabTracker.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<SampleApplication> Applications { get; set; }
        public DbSet<ApplicationDocument> Documents { get; set; }
        public DbSet<InfoRequest> InfoRequests { get; set; }
        public DbSet<StatusHistory> StatusHistories { get; set; }
        public DbSet<StaffUser> StaffUsers { get; set; }

         protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<SampleApplication>().HasIndex(a => a.TrackingNumber).IsUnique();

            modelBuilder.Entity<SampleApplication>().Property(a => a.SampleReceivedAt) .HasColumnType("date");

            modelBuilder.Entity<StaffUser>().HasIndex(u => u.Email).IsUnique();
        }
    }
}