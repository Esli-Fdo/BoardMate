
using BoardMate.Api.Modules.Module1.Dtos;

namespace BoardMate.Api.Modules.Module1.Services;

public interface IAuthService
{
    Task<RegisterResponseDto> RegisterAsync(
        RegisterDto dto);

    Task<AuthResponseDto> VerifyOtpAsync(
        VerifyOtpDto dto);

    Task<RegisterResponseDto> ResendOtpAsync(
        ResendOtpDto dto);

    Task<AuthResponseDto> LoginAsync(
        LoginDto dto);
}
