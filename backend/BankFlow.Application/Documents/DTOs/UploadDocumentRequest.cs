using System.ComponentModel.DataAnnotations;
using BankFlow.Domain.Enums;
using Microsoft.AspNetCore.Http;

namespace BankFlow.Application.Documents.DTOs;

public class UploadDocumentRequest
{
    [Required]
    public IFormFile File { get; set; } = null!;

    [Required]
    public DocumentType DocumentType { get; set; }
}