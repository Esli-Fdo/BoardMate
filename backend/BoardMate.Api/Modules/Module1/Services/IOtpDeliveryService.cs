
namespace BoardMate.Api.Modules.Module1.Services;

public interface IOtpDeliveryService
{
    Task SendVerificationCodeAsync(
        string email,
        string phoneNumber,
        string code);
}
