
using BoardMate.Api.Modules.Module1.Dtos;
using BoardMate.Api.Modules.Module1.Entities;

namespace BoardMate.Api.Modules.Module1.Services;

public interface IOtpService
{
    Task<RegisterResponseDto> CreateAndSendAsync(
        ApplicationUser user);

    Task<ApplicationUser> VerifyAsync(
        VerifyOtpDto dto);

    Task<RegisterResponseDto> ResendAsync(
        ResendOtpDto dto);
}
