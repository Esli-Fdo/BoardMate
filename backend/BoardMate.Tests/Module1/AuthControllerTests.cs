
using BoardMate.Api.Common;
using BoardMate.Api.Modules.Module1.Controllers;
using BoardMate.Api.Modules.Module1.Dtos;
using BoardMate.Api.Modules.Module1.Services;
using Microsoft.AspNetCore.Mvc;

namespace BoardMate.Tests.Module1;

public class AuthControllerTests
{
    [Fact]
    public async Task Register_WhenSuccessful_ShouldReturnOk()
    {
        // Arrange
        var controller = new AuthController(
            new FakeAuthService(false));

        // Act
        var result = await controller.Register(
            new RegisterDto());

        // Assert
        var response = Assert.IsType<OkObjectResult>(result);

        Assert.IsType<ApiResponse<RegisterResponseDto>>(
            response.Value);
    }

    [Fact]
    public async Task Register_WhenRejected_ShouldReturnBadRequest()
    {
        var controller = new AuthController(
            new FakeAuthService(true));

        var result = await controller.Register(
            new RegisterDto());

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task VerifyOtp_WhenSuccessful_ShouldReturnOk()
    {
        var controller = new AuthController(
            new FakeAuthService(false));

        var result = await controller.VerifyOtp(
            new VerifyOtpDto());

        var response = Assert.IsType<OkObjectResult>(result);

        Assert.IsType<ApiResponse<AuthResponseDto>>(
            response.Value);
    }

    [Fact]
    public async Task VerifyOtp_WhenInvalid_ShouldReturnBadRequest()
    {
        var controller = new AuthController(
            new FakeAuthService(true));

        var result = await controller.VerifyOtp(
            new VerifyOtpDto());

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task ResendOtp_WhenSuccessful_ShouldReturnOk()
    {
        var controller = new AuthController(
            new FakeAuthService(false));

        var result = await controller.ResendOtp(
            new ResendOtpDto());

        Assert.IsType<OkObjectResult>(result);
    }

    [Fact]
    public async Task ResendOtp_WhenRejected_ShouldReturnBadRequest()
    {
        var controller = new AuthController(
            new FakeAuthService(true));

        var result = await controller.ResendOtp(
            new ResendOtpDto());

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task Login_WhenSuccessful_ShouldReturnOk()
    {
        var controller = new AuthController(
            new FakeAuthService(false));

        var result = await controller.Login(
            new LoginDto());

        var response = Assert.IsType<OkObjectResult>(result);

        Assert.IsType<ApiResponse<AuthResponseDto>>(
            response.Value);
    }

    [Fact]
    public async Task Login_WhenInvalid_ShouldReturnUnauthorized()
    {
        var controller = new AuthController(
            new FakeAuthService(true));

        var result = await controller.Login(
            new LoginDto());

        Assert.IsType<UnauthorizedObjectResult>(result);
    }

    // Fake service used only by automated tests.

    private class FakeAuthService : IAuthService
    {
        private readonly bool _shouldFail;

        public FakeAuthService(bool shouldFail)
        {
            _shouldFail = shouldFail;
        }

        public Task<RegisterResponseDto> RegisterAsync(
            RegisterDto dto)
        {
            if (_shouldFail)
            {
                throw new ArgumentException(
                    "Registration failed.");
            }

            return Task.FromResult(
                new RegisterResponseDto
                {
                    VerificationId = Guid.NewGuid()
                });
        }

        public Task<AuthResponseDto> VerifyOtpAsync(
            VerifyOtpDto dto)
        {
            if (_shouldFail)
            {
                throw new ArgumentException(
                    "Invalid OTP.");
            }

            return Task.FromResult(
                new AuthResponseDto
                {
                    UserId = "test-user",
                    Role = "Student",
                    AccessToken = "test-token"
                });
        }

        public Task<RegisterResponseDto> ResendOtpAsync(
            ResendOtpDto dto)
        {
            if (_shouldFail)
            {
                throw new ArgumentException(
                    "Resend rejected.");
            }

            return Task.FromResult(
                new RegisterResponseDto
                {
                    VerificationId = Guid.NewGuid()
                });
        }

        public Task<AuthResponseDto> LoginAsync(
            LoginDto dto)
        {
            if (_shouldFail)
            {
                throw new UnauthorizedAccessException(
                    "Invalid credentials.");
            }

            return Task.FromResult(
                new AuthResponseDto
                {
                    UserId = "test-user",
                    Role = "Student",
                    AccessToken = "test-token"
                });
        }
    }
}
