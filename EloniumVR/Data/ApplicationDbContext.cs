using Microsoft.EntityFrameworkCore;
using EloniumVR.Models;

namespace EloniumVR.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<Booking> Bookings { get; set; }
    public DbSet<Service> Services { get; set; }
    public DbSet<ServiceFeature> ServiceFeatures { get; set; }
    public DbSet<Game> Games { get; set; }
    public DbSet<Genre> Genres { get; set; }
    public DbSet<Platform> Platforms { get; set; }
    public DbSet<GameGenre> GameGenres { get; set; }
    public DbSet<GamePlatform> GamePlatforms { get; set; }
    public DbSet<News> News { get; set; }
    public DbSet<AdminSetting> AdminSettings { get; set; }
    public DbSet<Faq> Faqs { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Составной ключ для связи Игры-Жанры
        modelBuilder.Entity<GameGenre>()
            .HasKey(gg => new { gg.GameId, gg.GenreId });

        modelBuilder.Entity<GameGenre>()
            .HasOne(gg => gg.Game)
            .WithMany(g => g.GameGenres)
            .HasForeignKey(gg => gg.GameId);

        modelBuilder.Entity<GameGenre>()
            .HasOne(gg => gg.Genre)
            .WithMany(g => g.GameGenres)
            .HasForeignKey(gg => gg.GenreId);

        // Составной ключ для связи Игры-Платформы
        modelBuilder.Entity<GamePlatform>()
            .HasKey(gp => new { gp.GameId, gp.PlatformId });

        modelBuilder.Entity<GamePlatform>()
            .HasOne(gp => gp.Game)
            .WithMany(g => g.GamePlatforms)
            .HasForeignKey(gp => gp.GameId);

        modelBuilder.Entity<GamePlatform>()
            .HasOne(gp => gp.Platform)
            .WithMany(g => g.GamePlatforms)
            .HasForeignKey(gp => gp.PlatformId);

        modelBuilder.Entity<Service>()
        .HasMany(s => s.Features)
        .WithOne() // Если в ServiceFeature нет свойства Service, оставляем пустым
        .HasForeignKey(f => f.ServiceId)
        .OnDelete(DeleteBehavior.Cascade); // При удалении услуги удалятся и её фичи
    }
}