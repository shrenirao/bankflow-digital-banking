using System.Security.Claims;
using BankFlow.Application.Tickets;
using BankFlow.Application.Tickets.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BankFlow.API.Controllers;

[ApiController]
[Route("api/tickets")]
[Authorize(Roles = "Customer")]
public class TicketsController : ControllerBase
{
    private readonly ITicketService _ticketService;

    public TicketsController(ITicketService ticketService)
    {
        _ticketService = ticketService;
    }

    private bool TryGetCustomerId(out Guid customerId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(userId, out customerId);
    }

    [HttpPost]
    public async Task<IActionResult> CreateTicket(
        CreateTicketRequest request)
    {
        if (!TryGetCustomerId(out var customerId))
            return Unauthorized();

        var ticket = await _ticketService.CreateTicketAsync(
            customerId, request);

        return Ok(ticket);
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyTickets()
    {
        if (!TryGetCustomerId(out var customerId))
            return Unauthorized();

        var tickets = await _ticketService.GetMyTicketsAsync(customerId);

        return Ok(tickets);
    }
}
