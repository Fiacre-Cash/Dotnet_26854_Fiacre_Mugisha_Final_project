using Microsoft.EntityFrameworkCore;
using RestaurantReservationMvc.Models;

namespace RestaurantReservationMvc.Data;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Reservation> Reservations => Set<Reservation>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>().ToTable("MvcUsers");
        modelBuilder.Entity<Reservation>().ToTable("MvcReservations");

        modelBuilder.Entity<User>()
            .HasIndex(user => user.Email)
            .IsUnique();

        modelBuilder.Entity<Reservation>()
            .HasIndex(reservation => reservation.RefNumber)
            .IsUnique();

        modelBuilder.Entity<Reservation>()
            .Property(reservation => reservation.Date)
            .HasColumnType("timestamp without time zone");

        modelBuilder.Entity<Reservation>()
            .Property(reservation => reservation.Time)
            .HasColumnType("time without time zone");

        modelBuilder.Entity<Reservation>()
            .HasOne(reservation => reservation.User)
            .WithMany(user => user.Reservations)
            .HasForeignKey(reservation => reservation.UserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
