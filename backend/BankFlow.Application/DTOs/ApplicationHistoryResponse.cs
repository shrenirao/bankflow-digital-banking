using BankFlow.Domain.Enums;

namespace BankFlow.Application.Applications.DTOs;

public class ApplicationHistoryResponse
{
    public ApplicationStatus? PreviousStatus { get; set; }

    public ApplicationStatus NewStatus { get; set; }

    public string Reason { get; set; } = string.Empty;

    public DateTime ChangedAt { get; set; }
}