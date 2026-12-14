using BankFlow.Application.Applications.DTOs;

namespace BankFlow.Application.Applications;

public interface IApplicationService
{
    Task<ApplicationResponse> CreateApplicationAsync(
        Guid customerId,
        CreateApplicationRequest request);

    Task<List<ApplicationResponse>> GetMyApplicationsAsync(
        Guid customerId);

    Task<ApplicationResponse?> GetApplicationByIdAsync(
        Guid customerId,
        Guid applicationId);

    Task<List<ApplicationHistoryResponse>> GetApplicationHistoryAsync(
        Guid customerId,
        Guid applicationId);
    Task<List<ApplicationResponse>> GetAllApplicationsAsync();

Task<ApplicationResponse?> ReviewApplicationAsync(
    Guid applicationId,
    Guid adminId,
    ReviewApplicationRequest request);
}