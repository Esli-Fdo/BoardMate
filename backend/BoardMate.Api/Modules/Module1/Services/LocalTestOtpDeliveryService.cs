using Npgsql;

namespace BoardMate.Api.Modules.Module1.Services;

public class LocalTestOtpDeliveryService
    : IOtpDeliveryService
{
    private readonly ILogger<LocalTestOtpDeliveryService> _logger;

    public LocalTestOtpDeliveryService(
        IWebHostEnvironment environment,
        IConfiguration configuration,
        ILogger<LocalTestOtpDeliveryService> logger)
    {
        _logger = logger;

        var connectionString =
            configuration.GetConnectionString(
                "DefaultConnection")

            ?? throw new InvalidOperationException(
                "Database connection is missing.");

        var connection =
            new NpgsqlConnectionStringBuilder(
                connectionString);

        if (!environment.IsDevelopment() ||
            !configuration.GetValue<bool>(
                "RegistrationTest:Enabled") ||
            connection.Database != "boardmate_auth_tests" ||
            (connection.Host != "localhost" &&
             connection.Host != "127.0.0.1"))
        {
            throw new InvalidOperationException(
                "Local OTP testing is not allowed.");
        }
    }

    public Task SendVerificationCodeAsync(
        string email,
        string phoneNumber,
        string code)
    {
        _logger.LogInformation(
            "Local registration test: OTP delivery skipped.");

        return Task.CompletedTask;
    }
}