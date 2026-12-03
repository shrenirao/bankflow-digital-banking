using System.Security.Claims;
using BankFlow.Application.Applications;
using BankFlow.Application.Applications.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BankFlow.API.Controllers;

[ApiController]
[Route("api/admin/applications")]
[Authorize(Roles = "Admin")]
public class AdminApplicationsController : ControllerBase
{
    private readonly IApplicationService _applicationService;

    public AdminApplicationsController(
        IApplicationService applicationService)
    {
        _applicationService = applicationService;
    }

    private Guid GetAdminId()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out var adminId))
            throw new UnauthorizedAccessException();

        return adminId;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllApplications()
    {
        var applications =
            await _applicationService.GetAllApplicationsAsync();

        return Ok(applications);
    }

    [HttpPatch("{id:guid}/review")]
    public async Task<IActionResult> ReviewApplication(
        Guid id,
        ReviewApplicationRequest request)
    {
        try
        {
            var adminId = GetAdminId();

            var result =
                await _applicationService.ReviewApplicationAsync(
                    id, adminId, request);

            if (result == null)
                return NotFound(new { message = "Application not found." });

            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}