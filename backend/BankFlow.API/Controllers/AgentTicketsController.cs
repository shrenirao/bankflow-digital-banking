using System.Security.Claims;
using BankFlow.Application.Tickets;
using BankFlow.Application.Tickets.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BankFlow.API.Controllers;

[ApiController]
[Route("api/agent/tickets")]
[Authorize(Roles = "Agent")]
public class AgentTicketsController : ControllerBase
{
    private readonly ITicketService _ticketService;

    public AgentTicketsController(ITicketService ticketService)
    {
        _ticketService = ticketService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllTickets()
    {
        var tickets = await _ticketService.GetAllTicketsAsync();
        return Ok(tickets);
    }

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> UpdateTicket(
        Guid id, UpdateTicketRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out var agentId))
            return Unauthorized();

        try
        {
            var ticket = await _ticketService.UpdateTicketAsync(
                id, agentId, request);

            if (ticket == null)
                return NotFound(new { message = "Ticket not found." });

            return Ok(ticket);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
