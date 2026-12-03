using BankFlow.Application.Applications;
using BankFlow.Application.Applications.DTOs;
using BankFlow.Domain.Entities;
using BankFlow.Domain.Enums;
using BankFlow.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace BankFlow.Infrastructure.Services;

public class ApplicationService : IApplicationService
{
    private readonly BankFlowDbContext _context;

    public ApplicationService(BankFlowDbContext context)
    {
        _context = context;
    }

    public async Task<ApplicationResponse> CreateApplicationAsync(
        Guid customerId,
        CreateApplicationRequest request)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p =>
                p.Id == request.ProductId && p.IsActive);

        if (product == null)
            throw new InvalidOperationException("Product not found.");

        var application = new BankingApplication
        {
            ApplicationNumber = $"BF-{Guid.NewGuid().ToString("N")[..10].ToUpperInvariant()}",
            CustomerId = customerId,
            ProductId = product.Id,
            Status = ApplicationStatus.Submitted,
            SubmittedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        var history = new ApplicationHistory
        {
            ApplicationId = application.Id,
            PreviousStatus = null,
            NewStatus = ApplicationStatus.Submitted,
            ChangedBy = customerId,
            Reason = "Application submitted by customer.",
            ChangedAt = DateTime.UtcNow
        };

        _context.Applications.Add(application);
        _context.ApplicationHistory.Add(history);

        await _context.SaveChangesAsync();

        return new ApplicationResponse
        {
            Id = application.Id,
            ApplicationNumber = application.ApplicationNumber,
            ProductName = product.Name,
            Status = application.Status,
            SubmittedAt = application.SubmittedAt,
            DecisionReason = application.DecisionReason
        };
    }

    public async Task<List<ApplicationResponse>> GetMyApplicationsAsync(
        Guid customerId)
    {
        return await _context.Applications
            .Where(a => a.CustomerId == customerId)
            .OrderByDescending(a => a.SubmittedAt)
            .Select(a => new ApplicationResponse
            {
                Id = a.Id,
                ApplicationNumber = a.ApplicationNumber,
                ProductName = a.Product.Name,
                Status = a.Status,
                SubmittedAt = a.SubmittedAt,
                DecisionReason = a.DecisionReason
            })
            .ToListAsync();
    }

    public async Task<ApplicationResponse?> GetApplicationByIdAsync(
        Guid customerId,
        Guid applicationId)
    {
        return await _context.Applications
            .Where(a => a.Id == applicationId &&
                        a.CustomerId == customerId)
            .Select(a => new ApplicationResponse
            {
                Id = a.Id,
                ApplicationNumber = a.ApplicationNumber,
                ProductName = a.Product.Name,
                Status = a.Status,
                SubmittedAt = a.SubmittedAt,
                DecisionReason = a.DecisionReason
            })
            .FirstOrDefaultAsync();
    }

    public async Task<List<ApplicationHistoryResponse>>
        GetApplicationHistoryAsync(
            Guid customerId,
            Guid applicationId)
    {
        var ownsApplication = await _context.Applications
            .AnyAsync(a => a.Id == applicationId &&
                           a.CustomerId == customerId);

        if (!ownsApplication)
            throw new KeyNotFoundException("Application not found.");

        return await _context.ApplicationHistory
            .Where(h => h.ApplicationId == applicationId)
            .OrderBy(h => h.ChangedAt)
            .Select(h => new ApplicationHistoryResponse
            {
                PreviousStatus = h.PreviousStatus,
                NewStatus = h.NewStatus,
                Reason = h.Reason,
                ChangedAt = h.ChangedAt
            })
            .ToListAsync();
    }
    public async Task<List<ApplicationResponse>> GetAllApplicationsAsync()
{
    return await _context.Applications
        .OrderByDescending(a => a.SubmittedAt)
        .Select(a => new ApplicationResponse
        {
            Id = a.Id,
            ApplicationNumber = a.ApplicationNumber,
            ProductName = a.Product.Name,
            Status = a.Status,
            SubmittedAt = a.SubmittedAt,
            DecisionReason = a.DecisionReason
        })
        .ToListAsync();
}public async Task<ApplicationResponse?> ReviewApplicationAsync(
    Guid applicationId,
    Guid adminId,
    ReviewApplicationRequest request)
{
    var application = await _context.Applications
        .Include(a => a.Product)
        .FirstOrDefaultAsync(a => a.Id == applicationId);

    if (application == null)
        return null;

    if (application.Status != ApplicationStatus.Submitted &&
        application.Status != ApplicationStatus.UnderReview)
    {
        throw new InvalidOperationException(
            "This application cannot be reviewed in its current status.");
    }

    if (request.NewStatus != ApplicationStatus.Approved &&
        request.NewStatus != ApplicationStatus.Rejected &&
        request.NewStatus != ApplicationStatus.DocumentsRequired)
    {
        throw new InvalidOperationException(
            "Invalid review status.");
    }

    var previousStatus = application.Status;
    var newStatus = request.NewStatus;
    var reason = request.Reason.Trim();

    await using var transaction =
        await _context.Database.BeginTransactionAsync();

    application.Status = newStatus;
    application.DecisionReason = reason;
    application.ReviewedBy = adminId;
    application.UpdatedAt = DateTime.UtcNow;

    var history = new ApplicationHistory
    {
        ApplicationId = application.Id,
        PreviousStatus = previousStatus,
        NewStatus = newStatus,
        ChangedBy = adminId,
        Reason = reason,
        ChangedAt = DateTime.UtcNow
    };
    var notification = new Notification
{
    UserId = application.CustomerId,
    Title = "Application Status Updated",
    Message = request.NewStatus switch
    {
        ApplicationStatus.Approved =>
            "Congratulations! Your banking application has been approved.",

        ApplicationStatus.Rejected =>
            "Your banking application has been rejected. Reason: " + request.Reason,

        ApplicationStatus.DocumentsRequired =>
            "Additional documents are required. Please check your application.",

        ApplicationStatus.UnderReview =>
            "Your banking application is now under review.",

        _ => "Your banking application status has been updated."
    }
};

_context.Notifications.Add(notification);
    _context.ApplicationHistory.Add(history);

    await _context.SaveChangesAsync();
    await transaction.CommitAsync();

    return new ApplicationResponse
    {
        Id = application.Id,
        ApplicationNumber = application.ApplicationNumber,
        ProductName = application.Product.Name,
        Status = application.Status,
        SubmittedAt = application.SubmittedAt,
        DecisionReason = application.DecisionReason
    };
}
}