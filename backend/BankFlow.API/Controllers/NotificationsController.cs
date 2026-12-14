using System.Security.Claims;
using BankFlow.Application.Notifications;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BankFlow.API.Controllers;

[ApiController]
[Route("api/notifications")]
[Authorize(Roles = "Customer")]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _notificationService;

    public NotificationsController(
        INotificationService notificationService)
    {
        _notificationService = notificationService;
    }

    private Guid GetCustomerId()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out var customerId))
            throw new UnauthorizedAccessException();

        return customerId;
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyNotifications()
    {
        var notifications =
            await _notificationService.GetMyNotificationsAsync(
                GetCustomerId());

        return Ok(notifications);
    }

    [HttpPatch("{id:guid}/read")]
    public async Task<IActionResult> MarkAsRead(Guid id)
    {
        var success = await _notificationService.MarkAsReadAsync(
            GetCustomerId(), id);

        if (!success)
            return NotFound(new { message = "Notification not found." });

        return Ok(new { message = "Notification marked as read." });
    }
}