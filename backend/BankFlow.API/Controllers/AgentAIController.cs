
using System.Security.Claims;
using BankFlow.Application.AI;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BankFlow.API.Controllers;

[ApiController]
[Route("api/agent/ai")]
[Authorize(Roles = "Agent")]
public class AgentAIController : ControllerBase
{
    private readonly IAssistantService _assistantService;

    public AgentAIController(IAssistantService assistantService)
    {
        _assistantService = assistantService;
    }

    [HttpPost("tickets/{ticketId:guid}/analyze")]
    public async Task<IActionResult> AnalyzeTicket(Guid ticketId)
    {
        var agentIdValue = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(agentIdValue, out var agentId))
            return Unauthorized("Invalid agent identity.");

        try
        {
            var result = await _assistantService.AnalyzeTicketAsync(
                ticketId,
                agentId);

            return Ok(new
            {
                message = "Ticket analyzed successfully.",
                analysis = result
            });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid();
        }
        catch (HttpRequestException)
        {
            return StatusCode(502, new
            {
                message = "The AI service could not process the request."
            });
        }
        catch (InvalidOperationException)
        {
            return StatusCode(502, new
            {
                message = "The AI service returned an invalid response."
            });
        }
    }
}
