
using BoardMate.Api.Common;
using BoardMate.Api.Modules.Module1.Dtos;
using BoardMate.Api.Modules.Module1.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BoardMate.Api.Modules.Module1.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    // Register a student or property owner.

    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register(
        [FromBody] RegisterDto dto)
    {
        try
        {
            var result = await _authService.RegisterAsync(dto);

            return Ok(
                ApiResponse<RegisterResponseDto>.Succeeded(
                    result,
                    "Registration submitted. Please verify your account."));
        }
        catch (ArgumentException)
        {
            return BadRequest(
                ApiResponse<object>.Failed(
                    "Unable to register. Check your registration details or try again later."));
        }
    }

    // Verify registration OTP.

    [HttpPost("verify-otp")]
    [AllowAnonymous]
    public async Task<IActionResult> VerifyOtp(
        [FromBody] VerifyOtpDto dto)
    {
        try
        {
            var result = await _authService.VerifyOtpAsync(dto);

            return Ok(
                ApiResponse<AuthResponseDto>.Succeeded(
                    result,
                    "Account verified successfully."));
        }
        catch (ArgumentException)
        {
            return BadRequest(
                ApiResponse<object>.Failed(
                    "Invalid or expired verification request."));
        }
        catch (UnauthorizedAccessException)
        {
            return Unauthorized(
                ApiResponse<object>.Failed(
                    "Account verification failed."));
        }
    }

    // Request a new OTP.

    [HttpPost("resend-otp")]
    [AllowAnonymous]
    public async Task<IActionResult> ResendOtp(
        [FromBody] ResendOtpDto dto)
    {
        try
        {
            var result = await _authService.ResendOtpAsync(dto);

            return Ok(
                ApiResponse<RegisterResponseDto>.Succeeded(
                    result,
                    "New verification code requested successfully."));
        }
        catch (ArgumentException)
        {
            return BadRequest(
                ApiResponse<object>.Failed(
                    "Unable to resend verification code. Please try again later."));
        }
    }

    // Authenticate an existing account.

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login(
        [FromBody] LoginDto dto)
    {
        try
        {
            var result = await _authService.LoginAsync(dto);

            return Ok(
                ApiResponse<AuthResponseDto>.Succeeded(
                    result,
                    "Login successful."));
        }
        catch (UnauthorizedAccessException)
        {
            return Unauthorized(
                ApiResponse<object>.Failed(
                    "Invalid credentials or account not verified."));
        }
    }
}
