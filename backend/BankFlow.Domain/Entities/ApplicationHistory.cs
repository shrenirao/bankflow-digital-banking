using BankFlow.Domain.Enums;

namespace BankFlow.Domain.Entities;

public class ApplicationHistory
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid ApplicationId { get; set; }

    public ApplicationStatus? PreviousStatus { get; set; }

    public ApplicationStatus NewStatus { get; set; }

    public Guid ChangedBy { get; set; }

    public string Reason { get; set; } = string.Empty;

    public DateTime ChangedAt { get; set; } = DateTime.UtcNow;

    public BankingApplication Application { get; set; } = null!;
}