using System.ComponentModel.DataAnnotations;

namespace BankFlow.Application.Tickets.DTOs;

public class CreateTicketRequest
{
    [Required]
    [StringLength(200, MinimumLength = 5)]
    public string Subject { get; set; } = string.Empty;

    [Required]
    [StringLength(2000, MinimumLength = 10)]
    public string Description { get; set; } = string.Empty;
}
