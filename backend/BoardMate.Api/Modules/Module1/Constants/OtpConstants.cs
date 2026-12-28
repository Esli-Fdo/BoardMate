
namespace BoardMate.Api.Modules.Module1.Constants;

public static class OtpConstants
{
    public const int CodeLength = 6;

    public const int ExpiryMinutes = 5;

    public const int ResendCooldownSeconds = 60;

    public const int MaxFailedAttemptsPerCode = 5;

    public const int RateLimitWindowMinutes = 15;

    public const int MaxRequestsPerWindow = 3;

    public const int MaxFailedAttemptsPerWindow = 5;
}
