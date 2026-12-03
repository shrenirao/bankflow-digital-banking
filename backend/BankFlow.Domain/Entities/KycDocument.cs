using BankFlow.Domain.Enums;

namespace BankFlow.Domain.Entities;

public class KycDocument
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid ApplicationId { get; set; }

    public Guid UploadedBy { get; set; }

    public string FileName { get; set; } = string.Empty;
    public string? ReviewReason { get; set; }
    public string StoredFileName { get; set; } = string.Empty;

    public string FilePath { get; set; } = string.Empty;

    public string ContentType { get; set; } = string.Empty;

    public long FileSize { get; set; }

    public DocumentType DocumentType { get; set; }

    public DocumentStatus Status { get; set; } = DocumentStatus.Pending;

    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

    public BankingApplication Application { get; set; } = null!;
}