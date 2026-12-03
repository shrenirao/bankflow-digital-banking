using System.ComponentModel.DataAnnotations;
using BankFlow.Domain.Enums;

namespace BankFlow.Application.Documents.DTOs;

public class ReviewDocumentRequest
{
    [Required]
    public DocumentStatus Status { get; set; }

    [Required]
    [StringLength(500, MinimumLength = 5)]
    public string Reason { get; set; } = string.Empty;
}