using System.ComponentModel.DataAnnotations;
using BankFlow.Domain.Enums;

namespace BankFlow.Application.Applications.DTOs;

public class ReviewApplicationRequest
{
    [Required]
    public ApplicationStatus NewStatus { get; set; }

    [Required]
    [StringLength(500, MinimumLength = 5)]
    public string Reason { get; set; } = string.Empty;
}