using BankFlow.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using BankFlow.Domain.Enums;

namespace BankFlow.Infrastructure.Persistence;

public class BankFlowDbContext : DbContext
{
    public DbSet<SupportTicket> SupportTickets => Set<SupportTicket>();
    public BankFlowDbContext(
        DbContextOptions<BankFlowDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<KycDocument> KycDocuments => Set<KycDocument>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.Entity<Notification>(entity =>
{
    entity.HasKey(n => n.Id);

    entity.Property(n => n.Title)
        .IsRequired()
        .HasMaxLength(150);

    entity.Property(n => n.Message)
        .IsRequired()
        .HasMaxLength(1000);

    entity.HasIndex(n => new { n.UserId, n.IsRead });

    entity.HasOne<User>()
        .WithMany()
        .HasForeignKey(n => n.UserId)
        .OnDelete(DeleteBehavior.Cascade);
});
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(u => u.Id);

            entity.HasIndex(u => u.Email)
                  .IsUnique();

            entity.Property(u => u.FullName)
                  .IsRequired()
                  .HasMaxLength(100);

            entity.Property(u => u.Email)
                  .IsRequired()
                  .HasMaxLength(150);

            entity.Property(u => u.PasswordHash)
                  .IsRequired();

            entity.Property(u => u.Role)
                  .HasConversion<string>();
        });
        modelBuilder.Entity<Product>(entity =>
{
    entity.HasKey(p => p.Id);

    entity.Property(p => p.Name)
        .IsRequired()
        .HasMaxLength(100);

    entity.Property(p => p.ProductType)
        .IsRequired()
        .HasMaxLength(50);

    entity.Property(p => p.Description)
        .HasMaxLength(500);
});
modelBuilder.Entity<SupportTicket>(entity =>
{
    entity.HasKey(t => t.Id);

    entity.HasIndex(t => t.TicketNumber)
        .IsUnique();

    entity.Property(t => t.TicketNumber)
        .IsRequired()
        .HasMaxLength(30);

    entity.Property(t => t.Subject)
        .IsRequired()
        .HasMaxLength(200);

    entity.Property(t => t.Description)
        .IsRequired()
        .HasMaxLength(2000);

    entity.Property(t => t.Status)
        .HasConversion<string>();

    entity.Property(t => t.Priority)
        .HasConversion<string>();

    entity.HasOne(t => t.Customer)
        .WithMany()
        .HasForeignKey(t => t.CustomerId)
        .OnDelete(DeleteBehavior.Restrict);

    entity.HasOne<User>()
        .WithMany()
        .HasForeignKey(t => t.AssignedAgentId)
        .OnDelete(DeleteBehavior.Restrict);
});
modelBuilder.Entity<KycDocument>(entity =>
{
    entity.HasKey(d => d.Id);

    entity.Property(d => d.FileName)
        .IsRequired()
        .HasMaxLength(255);

    entity.Property(d => d.StoredFileName)
        .IsRequired()
        .HasMaxLength(255);

    entity.Property(d => d.FilePath)
        .IsRequired()
        .HasMaxLength(500);

    entity.Property(d => d.ContentType)
        .IsRequired()
        .HasMaxLength(100);

    entity.Property(d => d.DocumentType)
        .HasConversion<string>();

    entity.Property(d => d.Status)
        .HasConversion<string>();

    entity.HasOne(d => d.Application)
        .WithMany()
        .HasForeignKey(d => d.ApplicationId)
        .OnDelete(DeleteBehavior.Cascade);
});
modelBuilder.Entity<BankingApplication>(entity =>
{
    entity.HasKey(a => a.Id);

    entity.HasIndex(a => a.ApplicationNumber)
        .IsUnique();

    entity.Property(a => a.ApplicationNumber)
        .IsRequired()
        .HasMaxLength(30);

    entity.Property(a => a.Status)
        .HasConversion<string>();

    entity.HasOne(a => a.Customer)
        .WithMany()
        .HasForeignKey(a => a.CustomerId)
        .OnDelete(DeleteBehavior.Restrict);

    entity.HasOne(a => a.Product)
        .WithMany(p => p.Applications)
        .HasForeignKey(a => a.ProductId)
        .OnDelete(DeleteBehavior.Restrict);
});

modelBuilder.Entity<ApplicationHistory>(entity =>
{
    entity.HasKey(h => h.Id);

    entity.Property(h => h.PreviousStatus)
        .HasConversion<string>();

    entity.Property(h => h.NewStatus)
        .HasConversion<string>();

    entity.Property(h => h.Reason)
        .HasMaxLength(500);

    entity.HasOne(h => h.Application)
        .WithMany(a => a.History)
        .HasForeignKey(h => h.ApplicationId)
        .OnDelete(DeleteBehavior.Cascade);
});
modelBuilder.Entity<Product>().HasData(
    new Product
    {
        Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
        Name = "Savings Account",
        ProductType = "Savings",
        Description = "A basic savings account for everyday banking.",
        IsActive = true,
        CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
    },
    new Product
    {
        Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
        Name = "Personal Loan",
        ProductType = "Loan",
        Description = "A personal loan for planned expenses and financial needs.",
        IsActive = true,
        CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
    }
);
    }
    public DbSet<Product> Products => Set<Product>();

public DbSet<BankingApplication> Applications =>
    Set<BankingApplication>();

public DbSet<ApplicationHistory> ApplicationHistory =>
    Set<ApplicationHistory>();
}