using System.ComponentModel.DataAnnotations;

namespace BankFlow.Application.Applications.DTOs;

public class CreateApplicationRequest
{
    [Required]
    public Guid ProductId { get; set; }
}