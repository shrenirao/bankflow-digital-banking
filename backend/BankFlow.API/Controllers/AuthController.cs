using BankFlow.Application.Auth.DTOs;
using BankFlow.Application.Auth.Services;
using Microsoft.AspNetCore.Mvc;

namespace BankFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        try
        {
            var token = await _authService.RegisterAsync(request);

            return Ok(new
            {
                message = "Registration successful",
                token
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var token = await _authService.LoginAsync(request);

        if (token == null)
            return Unauthorized(new
            {
                message = "Invalid email or password"
            });

        return Ok(new
        {
            message = "Login successful",
            token
        });
    }
}