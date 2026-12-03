using BankFlow.Domain.Enums;

namespace BankFlow.Application.Documents.DTOs;

public class DocumentResponse
{
    public string? ReviewReason { get; set; }
    public Guid Id { get; set; }
    public Guid ApplicationId { get; set; }
    public string FileName { get; set; } = string.Empty;
    public DocumentType DocumentType { get; set; }
    public DocumentStatus Status { get; set; }
    public long FileSize { get; set; }
    public DateTime UploadedAt { get; set; }
}