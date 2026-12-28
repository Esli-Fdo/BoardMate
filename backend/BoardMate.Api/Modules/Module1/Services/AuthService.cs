
using System.Text.RegularExpressions;
using BoardMate.Api.Data;
using BoardMate.Api.Modules.Module1.Constants;
using BoardMate.Api.Modules.Module1.Dtos;
using BoardMate.Api.Modules.Module1.Entities;
using BoardMate.Api.Modules.Module1.Enums;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace BoardMate.Api.Modules.Module1.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;

    private readonly UserManager<ApplicationUser> _userManager;

    private readonly SignInManager<ApplicationUser> _signInManager;

    private readonly IJwtTokenService _jwtTokenService;

    private readonly IOtpService _otpService;

    private readonly IConfiguration _configuration;

    public AuthService(
        AppDbContext db,
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        IJwtTokenService jwtTokenService,
        IOtpService otpService,
        IConfiguration configuration)
    {
        _db = db;
        _userManager = userManager;
        _signInManager = signInManager;
        _jwtTokenService = jwtTokenService;
        _otpService = otpService;
        _configuration = configuration;
    }

    // Register a student or property owner.

    public async Task<RegisterResponseDto> RegisterAsync(
        RegisterDto dto)
    {
        if (!dto.AgreedToTerms)
        {
            throw new ArgumentException(
                "You must accept the Terms of Service and Privacy Policy.");
        }

        var fullName = dto.FullName.Trim();
        var email = dto.Email.Trim();

        if (string.IsNullOrWhiteSpace(fullName))
        {
            throw new ArgumentException(
                "Full name is required.");
        }

        var phone = NormalizePhoneNumber(dto.PhoneNumber);

        var role = GetRegistrationRole(dto.Role);

        var existingUser = await _userManager
            .FindByEmailAsync(email);

        // Allow a pending user to retry registration
        // only after checking their credentials.

        if (existingUser != null)
        {
            if (!existingUser.IsAccountVerified)
            {
                var result = await _signInManager
                    .CheckPasswordSignInAsync(
                        existingUser,
                        dto.Password,
                        lockoutOnFailure: true);

                if (result.Succeeded &&
                    existingUser.PhoneNumber == phone)
                {
                    var existingRoles = await _userManager
                        .GetRolesAsync(existingUser);

                    if (existingRoles.Count == 1 &&
                        existingRoles[0] == role)
                    {
                        return await _otpService
                            .CreateAndSendAsync(existingUser);
                    }
                }
            }

            throw new ArgumentException(
                "Unable to register using these account details.");
        }

        var termsVersion =
            _configuration["Policies:TermsVersion"]
            ?? throw new InvalidOperationException(
                "Terms version is missing.");

        var privacyVersion =
            _configuration["Policies:PrivacyPolicyVersion"]
            ?? throw new InvalidOperationException(
                "Privacy policy version is missing.");

        var user = new ApplicationUser
        {
            FullName = fullName,
            UserName = email,
            Email = email,
            PhoneNumber = phone,
            IsAccountVerified = false,
            TermsAcceptedAt = DateTime.UtcNow,
            TermsVersion = termsVersion,
            PrivacyPolicyVersion = privacyVersion
        };

        await using (var transaction =
            await _db.Database.BeginTransactionAsync())
        {
            // Create the account and hash the password.

            var createResult = await _userManager
                .CreateAsync(user, dto.Password);

            if (!createResult.Succeeded)
            {
                throw new ArgumentException(
                    "Unable to create account. Check the registration details and password requirements.");
            }

            // Assign the selected role.

            var roleResult = await _userManager
                .AddToRoleAsync(user, role);

            if (!roleResult.Succeeded)
            {
                throw new InvalidOperationException(
                    "Unable to assign the account role.");
            }

            // Create the corresponding profile.

            if (role == RoleNames.Student)
            {
                _db.StudentProfiles.Add(
                    new StudentProfile
                    {
                        StudentId = user.Id
                    });
            }
            else
            {
                _db.OwnerProfiles.Add(
                    new OwnerProfile
                    {
                        OwnerId = user.Id
                    });
            }

            await _db.SaveChangesAsync();

            await transaction.CommitAsync();
        }

        // Delegate OTP processing after saving the account.

        return await _otpService.CreateAndSendAsync(user);
    }

    // Verify the registration OTP.

    public async Task<AuthResponseDto> VerifyOtpAsync(
        VerifyOtpDto dto)
    {
        var user = await _otpService.VerifyAsync(dto);

        if (!user.IsAccountVerified)
        {
            throw new UnauthorizedAccessException(
                "Account verification has not been completed.");
        }

        return await CreateAuthResponseAsync(user);
    }

    // Delegate OTP resend.

    public Task<RegisterResponseDto> ResendOtpAsync(
        ResendOtpDto dto)
    {
        return _otpService.ResendAsync(dto);
    }

    // Authenticate an existing account.

    public async Task<AuthResponseDto> LoginAsync(
        LoginDto dto)
    {
        var user = await _userManager.FindByEmailAsync(
            dto.Email.Trim());

        if (user == null)
        {
            throw new UnauthorizedAccessException(
                "Invalid credentials or account not verified.");
        }

        var result = await _signInManager
            .CheckPasswordSignInAsync(
                user,
                dto.Password,
                lockoutOnFailure: true);

        if (!result.Succeeded || !user.IsAccountVerified)
        {
            throw new UnauthorizedAccessException(
                "Invalid credentials or account not verified.");
        }

        return await CreateAuthResponseAsync(user);
    }

    // Build the successful authentication response.

    private async Task<AuthResponseDto>
        CreateAuthResponseAsync(ApplicationUser user)
    {
        var roles = await _userManager.GetRolesAsync(user);

        if (roles.Count != 1 ||
            (roles[0] != RoleNames.Student &&
             roles[0] != RoleNames.Owner &&
             roles[0] != RoleNames.Admin))
        {
            throw new InvalidOperationException(
                "Invalid account role configuration.");
        }

        var role = roles[0];

        var (accessToken, expiresAt) =
            _jwtTokenService.GenerateToken(user, role);

        var verificationStatus =
            await _db.UserVerifications
                .Where(v => v.UserId == user.Id)
                .OrderByDescending(v => v.SubmittedAt)
                .ThenByDescending(v => v.Id)
                .Select(v =>
                    (VerificationStatus?)v.Status)
                .FirstOrDefaultAsync();

        return new AuthResponseDto
        {
            UserId = user.Id,
            FullName = user.FullName,
            Role = role,
            AccessToken = accessToken,
            ExpiresAt = expiresAt,
            IdentityVerificationStatus =
                verificationStatus
        };
    }

    // Accept only public registration roles.

    private static string GetRegistrationRole(string role)
    {
        if (string.Equals(
            role,
            RoleNames.Student,
            StringComparison.OrdinalIgnoreCase))
        {
            return RoleNames.Student;
        }

        if (string.Equals(
            role,
            RoleNames.Owner,
            StringComparison.OrdinalIgnoreCase))
        {
            return RoleNames.Owner;
        }

        throw new ArgumentException(
            "Role must be Student or Owner.");
    }

    // Convert Sri Lankan mobile numbers to +94 format.

    private static string NormalizePhoneNumber(string phone)
    {
        phone = Regex.Replace(
            phone.Trim(),
            @"[\s()-]",
            "");

        if (phone.StartsWith("0"))
        {
            phone = "+94" + phone[1..];
        }
        else if (phone.StartsWith("94"))
        {
            phone = "+" + phone;
        }
        else if (!phone.StartsWith("+"))
        {
            phone = "+94" + phone;
        }

        if (!Regex.IsMatch(
            phone,
            @"^\+947[0-9]{8}$"))
        {
            throw new ArgumentException(
                "Enter a valid Sri Lankan mobile number.");
        }

        return phone;
    }
}
