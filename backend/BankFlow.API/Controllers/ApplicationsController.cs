using System.Security.Claims;
using BankFlow.Application.Applications;
using BankFlow.Application.Applications.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BankFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Customer")]
public class ApplicationsController : ControllerBase
{
    private readonly IApplicationService _applicationService;

    public ApplicationsController(
        IApplicationService applicationService)
    {
        _applicationService = applicationService;
    }

    private Guid GetCustomerId()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out var customerId))
            throw new UnauthorizedAccessException();

        return customerId;
    }

    [HttpPost]
    public async Task<IActionResult> CreateApplication(
        CreateApplicationRequest request)
    {
        try
        {
            var customerId = GetCustomerId();

            var result = await _applicationService.CreateApplicationAsync(
                customerId, request);

            return CreatedAtAction(
                nameof(GetApplication),
                new { id = result.Id },
                result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyApplications()
    {
        var customerId = GetCustomerId();

        var applications =
            await _applicationService.GetMyApplicationsAsync(customerId);

        return Ok(applications);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetApplication(Guid id)
    {
        var customerId = GetCustomerId();

        var application =
            await _applicationService.GetApplicationByIdAsync(
                customerId, id);

        if (application == null)
            return NotFound(new { message = "Application not found." });

        return Ok(application);
    }

    [HttpGet("{id:guid}/history")]
    public async Task<IActionResult> GetApplicationHistory(Guid id)
    {
        try
        {
            var customerId = GetCustomerId();

            var history =
                await _applicationService.GetApplicationHistoryAsync(
                    customerId, id);

            return Ok(history);
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { message = "Application not found." });
        }
    }
}