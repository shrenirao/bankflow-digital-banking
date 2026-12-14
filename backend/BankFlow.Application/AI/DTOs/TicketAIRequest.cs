using System.ComponentModel.DataAnnotations;

namespace BankFlow.Application.AI.DTOs;

public class TicketAIRequest
{
    [Required]
    public Guid TicketId { get; set; }
}