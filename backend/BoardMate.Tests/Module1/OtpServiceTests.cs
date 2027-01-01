using System.Security.Cryptography;
using BoardMate.Api.Data;
using BoardMate.Api.Modules.Module1.Constants;
using BoardMate.Api.Modules.Module1.Dtos;
using BoardMate.Api.Modules.Module1.Entities;
using BoardMate.Api.Modules.Module1.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Npgsql;

namespace BoardMate.Tests.Module1;

public class OtpServiceTests : IAsyncLifetime
{
    private readonly AppDbContext _db;
    private readonly OtpService _service;
    private readonly FakeOtpDeliveryService _delivery;

    public OtpServiceTests()
    {
        var password = Environment.GetEnvironmentVariable(
            "BOARDMATE_TEST_DB_PASSWORD")

            ?? throw new InvalidOperationException(
                "Test database password is missing.");

        // Use the separate test database only.

        var connection = new NpgsqlConnectionStringBuilder
        {
            Host = "localhost",
            Port = 5432,
            Database = "boardmate_auth_tests",
            Username = "postgres",
            Password = password
        };

        var options =
            new DbContextOptionsBuilder<AppDbContext>()
                .UseNpgsql(connection.ConnectionString)
                .Options;

        _db = new AppDbContext(options);

        var settings = new Dictionary<string, string?>
        {
            ["Otp:HashKey"] = Convert.ToBase64String(
                RandomNumberGenerator.GetBytes(32))
        };

        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(settings)
            .Build();

        _delivery = new FakeOtpDeliveryService();

        _service = new OtpService(
            _db, _delivery, configuration);
    }

    public async Task InitializeAsync()
    {
        await _db.Database.MigrateAsync();
    }

    public async Task DisposeAsync()
    {
        await _db.DisposeAsync();
    }

    // Create a separate test user for each test.

    private async Task<ApplicationUser> CreateUserAsync()
    {
        var email =
            $"otp-{Guid.NewGuid():N}@example.com";

        var user = new ApplicationUser
        {
            FullName = "OTP Test User",

            Email = email,
            UserName = email,

            NormalizedEmail = email.ToUpperInvariant(),
            NormalizedUserName = email.ToUpperInvariant(),

            PhoneNumber = "+94771234567",

            IsAccountVerified = false,

            TermsAcceptedAt = DateTime.UtcNow,
            TermsVersion = "test-v1",
            PrivacyPolicyVersion = "test-v1"
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return user;
    }

    // Change the code to guarantee an incorrect OTP.

    private static string WrongCode(string code)
    {
        return (code[0] == '0' ? "1" : "0")
            + code[1..];
    }

    // Test 1: Generate and store an OTP.

    [Fact]
    public async Task GenerateOtp_ShouldStoreHash()
    {
        var user = await CreateUserAsync();

        var result = await _service
            .CreateAndSendAsync(user);

        var verification = await _db.OtpVerifications
            .SingleAsync(v =>
                v.Id == result.VerificationId);

        Assert.Matches(
            "^[0-9]{6}$", _delivery.Code);

        Assert.NotEmpty(verification.CodeHash);

        Assert.NotEqual(
            _delivery.Code, verification.CodeHash);

        Assert.Equal(user.Id, verification.UserId);

        Assert.True(
            verification.ExpiresAt >
            verification.CreatedAt);

        Assert.False(user.IsAccountVerified);
    }

    // Test 2: Correct OTP activates the account.

    [Fact]
    public async Task CorrectOtp_ShouldVerifyAccount()
    {
        var user = await CreateUserAsync();

        var result = await _service
            .CreateAndSendAsync(user);

        await _service.VerifyAsync(
            new VerifyOtpDto
            {
                VerificationId = result.VerificationId,
                Code = _delivery.Code
            });

        _db.ChangeTracker.Clear();

        var savedUser = await _db.Users
            .SingleAsync(u => u.Id == user.Id);

        var verification = await _db.OtpVerifications
            .SingleAsync(v =>
                v.Id == result.VerificationId);

        Assert.True(savedUser.IsAccountVerified);
        Assert.NotNull(verification.ConsumedAt);

        Assert.False(savedUser.EmailConfirmed);
        Assert.False(savedUser.PhoneNumberConfirmed);
    }

    // Test 3: Incorrect OTP increases failed attempts.

    [Fact]
    public async Task IncorrectOtp_ShouldReject()
    {
        var user = await CreateUserAsync();

        var result = await _service
            .CreateAndSendAsync(user);

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.VerifyAsync(
                new VerifyOtpDto
                {
                    VerificationId = result.VerificationId,
                    Code = WrongCode(_delivery.Code)
                }));

        _db.ChangeTracker.Clear();

        var verification = await _db.OtpVerifications
            .SingleAsync(v =>
                v.Id == result.VerificationId);

        Assert.Equal(1, verification.FailedAttempts);

        var savedUser = await _db.Users
            .SingleAsync(u => u.Id == user.Id);

        Assert.False(savedUser.IsAccountVerified);
    }

    // Test 4: Expired OTP is rejected.

    [Fact]
    public async Task ExpiredOtp_ShouldReject()
    {
        var user = await CreateUserAsync();

        var result = await _service
            .CreateAndSendAsync(user);

        var verification = await _db.OtpVerifications
            .SingleAsync(v =>
                v.Id == result.VerificationId);

        // Simulate expiry in the test database.

        verification.CreatedAt =
            DateTime.UtcNow.AddMinutes(-6);

        verification.ExpiresAt =
            DateTime.UtcNow.AddMinutes(-1);

        await _db.SaveChangesAsync();

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.VerifyAsync(
                new VerifyOtpDto
                {
                    VerificationId = verification.Id,
                    Code = _delivery.Code
                }));
    }

    // Test 5: OTP cannot be used twice.

    [Fact]
    public async Task UsedOtp_ShouldRejectReuse()
    {
        var user = await CreateUserAsync();

        var result = await _service
            .CreateAndSendAsync(user);

        var dto = new VerifyOtpDto
        {
            VerificationId = result.VerificationId,
            Code = _delivery.Code
        };

        await _service.VerifyAsync(dto);

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.VerifyAsync(dto));
    }

    // Test 6: Too many incorrect attempts.

    [Fact]
    public async Task FailedAttemptLimit_ShouldInvalidateOtp()
    {
        var user = await CreateUserAsync();

        var result = await _service
            .CreateAndSendAsync(user);

        var incorrectCode = WrongCode(_delivery.Code);

        for (int i = 0;
             i < OtpConstants.MaxFailedAttemptsPerCode;
             i++)
        {
            await Assert.ThrowsAsync<ArgumentException>(
                () => _service.VerifyAsync(
                    new VerifyOtpDto
                    {
                        VerificationId =
                            result.VerificationId,

                        Code = incorrectCode
                    }));
        }

        _db.ChangeTracker.Clear();

        var verification = await _db.OtpVerifications
            .SingleAsync(v =>
                v.Id == result.VerificationId);

        Assert.Equal(
            OtpConstants.MaxFailedAttemptsPerCode,
            verification.FailedAttempts);

        Assert.NotNull(verification.InvalidatedAt);

        // Even the correct OTP must now be rejected.

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.VerifyAsync(
                new VerifyOtpDto
                {
                    VerificationId = verification.Id,
                    Code = _delivery.Code
                }));
    }

    // Test 7: Prevent immediate OTP resend.

    [Fact]
    public async Task ResendTooEarly_ShouldReject()
    {
        var user = await CreateUserAsync();

        var result = await _service
            .CreateAndSendAsync(user);

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.ResendAsync(
                new ResendOtpDto
                {
                    VerificationId = result.VerificationId
                }));
    }

    // Test 8: Resend invalidates the previous OTP.

    [Fact]
    public async Task Resend_ShouldInvalidatePreviousOtp()
    {
        var user = await CreateUserAsync();

        var first = await _service
            .CreateAndSendAsync(user);

        var originalCode = _delivery.Code;

        var previous = await _db.OtpVerifications
            .SingleAsync(v =>
                v.Id == first.VerificationId);

        // Simulate the cooldown passing.

        previous.CreatedAt =
            DateTime.UtcNow.AddMinutes(-2);

        await _db.SaveChangesAsync();

        var second = await _service.ResendAsync(
            new ResendOtpDto
            {
                VerificationId = first.VerificationId
            });

        Assert.NotEqual(
            first.VerificationId,
            second.VerificationId);

        Assert.NotNull(previous.InvalidatedAt);

        // The previous OTP must no longer work.

        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.VerifyAsync(
                new VerifyOtpDto
                {
                    VerificationId = first.VerificationId,
                    Code = originalCode
                }));

        // The replacement OTP must work.

        var verifiedUser = await _service.VerifyAsync(
            new VerifyOtpDto
            {
                VerificationId = second.VerificationId,
                Code = _delivery.Code
            });

        Assert.True(verifiedUser.IsAccountVerified);
    }

    // This delivery service exists only for testing.
    [Fact]
public async Task ResendLimit_ShouldRejectSecondResend()
{
    var user = await CreateUserAsync();

    // Generate the initial OTP.

    var first = await _service.CreateAndSendAsync(user);

    var original = await _db.OtpVerifications
        .SingleAsync(v =>
            v.Id == first.VerificationId);

    // Simulate the first cooldown passing.

    original.CreatedAt =
        DateTime.UtcNow.AddMinutes(-2);

    await _db.SaveChangesAsync();

    // Allow the first resend.

    var second = await _service.ResendAsync(
        new ResendOtpDto
        {
            VerificationId = first.VerificationId
        });

    Assert.NotEqual(
        first.VerificationId,
        second.VerificationId);

    // The next resend must wait until the limit expires.

    Assert.True(
        second.ResendAvailableAt >=
        original.CreatedAt.AddMinutes(
            OtpConstants.RateLimitWindowMinutes));

    var replacement = await _db.OtpVerifications
        .SingleAsync(v =>
            v.Id == second.VerificationId);

    // Simulate the second cooldown passing.

    replacement.CreatedAt =
        DateTime.UtcNow.AddSeconds(-61);

    replacement.ExpiresAt =
        replacement.CreatedAt.AddMinutes(
            OtpConstants.ExpiryMinutes);

    await _db.SaveChangesAsync();

    // Reject the second resend.

    var exception = await Assert.ThrowsAsync<ArgumentException>(
        () => _service.ResendAsync(
            new ResendOtpDto
            {
                VerificationId = second.VerificationId
            }));

    Assert.Contains(
        "Too many OTP requests",
        exception.Message);

    // Only two OTP records should exist.

    var count = await _db.OtpVerifications
        .CountAsync(v => v.UserId == user.Id);

    Assert.Equal(2, count);
}

    private class FakeOtpDeliveryService
        : IOtpDeliveryService
    {
        public string Code { get; private set; }
            = string.Empty;

        public Task SendVerificationCodeAsync(
            string email,
            string phoneNumber,
            string code)
        {
            Code = code;

            return Task.CompletedTask;
        }
    }
}