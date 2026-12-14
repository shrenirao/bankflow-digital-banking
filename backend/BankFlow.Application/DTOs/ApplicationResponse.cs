using BankFlow.Domain.Enums;

namespace BankFlow.Application.Applications.DTOs;

public class ApplicationResponse
{
    public Guid Id { get; set; }

    public string ApplicationNumber { get; set; } = string.Empty;

    public string ProductName { get; set; } = string.Empty;

    public ApplicationStatus Status { get; set; }

    public DateTime SubmittedAt { get; set; }

    public string? DecisionReason { get; set; }
}