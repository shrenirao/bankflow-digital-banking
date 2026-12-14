using System.ComponentModel.DataAnnotations;
using BankFlow.Domain.Enums;

namespace BankFlow.Application.Tickets.DTOs;

public class UpdateTicketRequest
{
    [Required]
    public TicketStatus Status { get; set; }

    [Required]
    public TicketPriority Priority { get; set; }
}
