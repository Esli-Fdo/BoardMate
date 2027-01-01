using System.Security.Cryptography;
using System.Text;
using BoardMate.Api.Data;
using BoardMate.Api.Modules.Module1.Constants;
using BoardMate.Api.Modules.Module1.Dtos;
using BoardMate.Api.Modules.Module1.Entities;
using Microsoft.EntityFrameworkCore;

namespace BoardMate.Api.Modules.Module1.Services;

public class OtpService : IOtpService
{
    private readonly AppDbContext _db;
    private readonly IOtpDeliveryService _deliveryService;
    private readonly byte[] _hashKey;

    public OtpService(
        AppDbContext db,
        IOtpDeliveryService deliveryService,
        IConfiguration configuration)
    {
        _db = db;
        _deliveryService = deliveryService;

        var key = configuration["Otp:HashKey"]
            ?? throw new InvalidOperationException(
                "OTP hash key is missing.");

        _hashKey = Convert.FromBase64String(key);

        if (_hashKey.Length < 32)
        {
            throw new InvalidOperationException(
                "OTP hash key must be at least 32 bytes.");
        }
    }

    // Generate and send a registration OTP.

    public Task<RegisterResponseDto> CreateAndSendAsync(
        ApplicationUser user)
    {
        return IssueCodeAsync(user.Id);
    }

    // Resend an OTP.

    public async Task<RegisterResponseDto> ResendAsync(
        ResendOtpDto dto)
    {
        var userId = await GetUserIdAsync(
            dto.VerificationId);

        return await IssueCodeAsync(
            userId, dto.VerificationId);
    }

    // Generate, save and send a new OTP.

    private async Task<RegisterResponseDto> IssueCodeAsync(
        string userId,
        Guid? previousVerificationId = null)
    {
        ApplicationUser user;
        OtpVerification verification;
        string code;
        DateTime resendAvailableAt;

        await using (var transaction =
            await _db.Database.BeginTransactionAsync())
        {
            user = await LockUserAsync(userId);

            if (user.IsAccountVerified)
            {
                throw new ArgumentException(
                    "Verification is unavailable.");
            }

            var now = DateTime.UtcNow;

            var windowStart = now.AddMinutes(
                -OtpConstants.RateLimitWindowMinutes);

            var history = _db.OtpVerifications
                .Where(v => v.UserId == userId);

            var latest = await history
                .OrderByDescending(v => v.CreatedAt)
                .ThenByDescending(v => v.Id)
                .FirstOrDefaultAsync();

            // Only the latest verification may be resent.

            if (previousVerificationId.HasValue &&
                latest?.Id != previousVerificationId.Value)
            {
                throw new ArgumentException(
                    "Verification request is invalid.");
            }

            // Prevent requesting codes too quickly.

            if (latest != null &&
                latest.CreatedAt.AddSeconds(
                    OtpConstants.ResendCooldownSeconds) > now)
            {
                throw new ArgumentException(
                    "Please wait before requesting another OTP.");
            }

            var recentRequests = await history
    .Where(v => v.CreatedAt >= windowStart)
    .OrderBy(v => v.CreatedAt)
    .Select(v => v.CreatedAt)
    .ToListAsync();

           if (recentRequests.Count >=
                       OtpConstants.MaxRequestsPerWindow)
            {
                throw new ArgumentException(
                    "Too many OTP requests. Try again later.");
            }

            if (await GetFailedAttemptsAsync(userId, now) >=
                OtpConstants.MaxFailedAttemptsPerWindow)
            {
                throw new ArgumentException(
                    "Too many verification attempts. Try again later.");
            }

            // Invalidate previous outstanding codes.

            var outstanding = await history
                .Where(v => v.ConsumedAt == null &&
                            v.InvalidatedAt == null)
                .ToListAsync();

            foreach (var oldCode in outstanding)
            {
                oldCode.InvalidatedAt = now;
            }

            await _db.SaveChangesAsync();

            // Generate a six-digit code.

            code = RandomNumberGenerator
                .GetInt32(0, 1_000_000)
                .ToString("D" + OtpConstants.CodeLength);

            verification = new OtpVerification
            {
                UserId = userId,
                CreatedAt = now,
                ExpiresAt = now.AddMinutes(
                    OtpConstants.ExpiryMinutes)
            };

            verification.CodeHash = HashCode(
                verification.Id, code);
            resendAvailableAt = verification.CreatedAt.AddSeconds(
    OtpConstants.ResendCooldownSeconds);

if (recentRequests.Count + 1 >=
    OtpConstants.MaxRequestsPerWindow)
{
    var oldestRequest = recentRequests.Count > 0
        ? recentRequests[0]
        : verification.CreatedAt;

    var rateLimitEnd = oldestRequest.AddMinutes(
        OtpConstants.RateLimitWindowMinutes).AddSeconds(1);

    if (rateLimitEnd > resendAvailableAt)
    {
        resendAvailableAt = rateLimitEnd;
    }
}
            _db.OtpVerifications.Add(verification);

            await _db.SaveChangesAsync();
            await transaction.CommitAsync();
        }

        // Delegate delivery to the notification service.

        await _deliveryService.SendVerificationCodeAsync(
            user.Email!,
            user.PhoneNumber!,
            code);

        return new RegisterResponseDto
        {
            VerificationId = verification.Id,

            MaskedEmail = MaskEmail(user.Email!),

            MaskedPhoneNumber = MaskPhone(
                user.PhoneNumber!),

            ExpiresAt = verification.ExpiresAt,

            ResendAvailableAt = resendAvailableAt
        };
    }

    // Verify an OTP and activate the account.

    public async Task<ApplicationUser> VerifyAsync(
        VerifyOtpDto dto)
    {
        var userId = await GetUserIdAsync(
            dto.VerificationId);

        await using var transaction =
            await _db.Database.BeginTransactionAsync();

        var user = await LockUserAsync(userId);

        var verification = await _db.OtpVerifications
            .SingleOrDefaultAsync(v =>
                v.Id == dto.VerificationId &&
                v.UserId == userId);

        var now = DateTime.UtcNow;

        if (user.IsAccountVerified ||
            verification == null ||
            verification.ConsumedAt != null ||
            verification.InvalidatedAt != null ||
            verification.ExpiresAt <= now ||
            verification.FailedAttempts >=
                OtpConstants.MaxFailedAttemptsPerCode)
        {
            throw new ArgumentException(
                "OTP is invalid or expired.");
        }

        var totalAttempts =
            await GetFailedAttemptsAsync(userId, now);

        if (totalAttempts >=
            OtpConstants.MaxFailedAttemptsPerWindow)
        {
            throw new ArgumentException(
                "Too many verification attempts. Try again later.");
        }

        var submittedHash = HashCode(
            verification.Id, dto.Code);

        var matches = CryptographicOperations.FixedTimeEquals(
            Convert.FromBase64String(submittedHash),
            Convert.FromBase64String(
                verification.CodeHash));

        if (!matches)
        {
            verification.FailedAttempts++;

            if (verification.FailedAttempts >=
                    OtpConstants.MaxFailedAttemptsPerCode ||
                totalAttempts + 1 >=
                    OtpConstants.MaxFailedAttemptsPerWindow)
            {
                verification.InvalidatedAt = now;
            }

            await _db.SaveChangesAsync();
            await transaction.CommitAsync();

            throw new ArgumentException(
                "OTP is incorrect.");
        }

        // Successful verification.

        verification.ConsumedAt = now;
        user.IsAccountVerified = true;

        await _db.SaveChangesAsync();
        await transaction.CommitAsync();

        return user;
    }

    // Find the user associated with a verification ID.

    private async Task<string> GetUserIdAsync(
        Guid verificationId)
    {
        return await _db.OtpVerifications
            .AsNoTracking()
            .Where(v => v.Id == verificationId)
            .Select(v => v.UserId)
            .SingleOrDefaultAsync()

            ?? throw new ArgumentException(
                "Verification request is invalid.");
    }

    // Count recent failed attempts across multiple codes.

    private Task<int> GetFailedAttemptsAsync(
        string userId, DateTime now)
    {
        var since = now.AddMinutes(
            -(OtpConstants.RateLimitWindowMinutes +
              OtpConstants.ExpiryMinutes));

        return _db.OtpVerifications
            .Where(v => v.UserId == userId &&
                        v.CreatedAt >= since)
            .SumAsync(v => v.FailedAttempts);
    }

    // Lock the user during OTP database operations.

    private async Task<ApplicationUser> LockUserAsync(
        string userId)
    {
        var users = await _db.Users
            .FromSqlInterpolated(
                $"""
                SELECT * FROM "AspNetUsers"
                WHERE "Id" = {userId}
                FOR UPDATE
                """)
            .ToListAsync();

        var user = users.SingleOrDefault()

            ?? throw new ArgumentException(
                "Verification request is invalid.");

        await _db.Entry(user).ReloadAsync();

        return user;
    }

    // Generate a keyed hash of the OTP.

    private string HashCode(
        Guid verificationId, string code)
    {
        var data = Encoding.UTF8.GetBytes(
            $"{verificationId:N}:{code}");

        var hash = HMACSHA256.HashData(
            _hashKey, data);

        return Convert.ToBase64String(hash);
    }

    // Hide part of the user's email address.

    private static string MaskEmail(string email)
    {
        var index = email.IndexOf('@');

        if (index < 1)
        {
            return "***";
        }

        return $"{email[0]}***{email[index..]}";
    }

    // Hide part of the user's phone number.

    private static string MaskPhone(string phone)
    {
        if (phone.Length < 5)
        {
            return "***";
        }

        return $"+94*******{phone[^2..]}";
    }
}