using BankFlow.Application.Auth.DTOs;

namespace BankFlow.Application.Auth.Services;

public interface IAuthService
{
    Task<string> RegisterAsync(RegisterRequest request);

    Task<string?> LoginAsync(LoginRequest request);
}