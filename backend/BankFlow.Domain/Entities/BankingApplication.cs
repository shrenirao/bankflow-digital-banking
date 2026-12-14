using BankFlow.Domain.Enums;

namespace BankFlow.Domain.Entities;

public class BankingApplication
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string ApplicationNumber { get; set; } = string.Empty;

    public Guid CustomerId { get; set; }

    public Guid ProductId { get; set; }

    public ApplicationStatus Status { get; set; }
        = ApplicationStatus.Submitted;

    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public string? DecisionReason { get; set; }

    public Guid? ReviewedBy { get; set; }

    public User Customer { get; set; } = null!;

    public Product Product { get; set; } = null!;

    public ICollection<ApplicationHistory> History { get; set; }
        = new List<ApplicationHistory>();
}