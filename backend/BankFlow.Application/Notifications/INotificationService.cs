using BankFlow.Application.Notifications.DTOs;

namespace BankFlow.Application.Notifications;

public interface INotificationService
{
    Task<List<NotificationResponse>> GetMyNotificationsAsync(Guid userId);

    Task<bool> MarkAsReadAsync(Guid userId, Guid notificationId);
}