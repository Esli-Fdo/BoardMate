
using System.Security.Cryptography;
using BoardMate.Api.Data;
using BoardMate.Api.Modules.Module1.Constants;
using BoardMate.Api.Modules.Module1.Dtos;
using BoardMate.Api.Modules.Module1.Entities;
using BoardMate.Api.Modules.Module1.Services;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace BoardMate.Tests.Module1;

public class AuthServiceTests : IAsyncLifetime
{
    private readonly ServiceProvider _provider;

    public AuthServiceTests()
    {
        var password = Environment.GetEnvironmentVariable(
            "BOARDMATE_TEST_DB_PASSWORD")
            ?? throw new InvalidOperationException(
                "Test database password is missing.");

        // Always use the separate test database.

        var connection = new NpgsqlConnectionStringBuilder
        {
            Host = "localhost",
            Port = 5432,
            Database = "boardmate_auth_tests",
            Username = "postgres",
            Password = password
        };

        // Test configuration only.

        var settings = new Dictionary<string, string?>
{
    ["Jwt:Key"] = Convert.ToBase64String(
        RandomNumberGenerator.GetBytes(32)),

    ["Jwt:Issuer"] = "BoardMate.Api",
    ["Jwt:Audience"] = "BoardMate.React",

    ["Policies:TermsVersion"] = "test-v1",
    ["Policies:PrivacyPolicyVersion"] = "test-v1",

    ["Otp:HashKey"] = Convert.ToBase64String(
        RandomNumberGenerator.GetBytes(32))
};

        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(settings)
            .Build();

        var services = new ServiceCollection();

        services.AddSingleton<IConfiguration>(configuration);

        services.AddLogging();
        services.AddAuthentication();
        services.AddAuthorization();
        services.AddHttpContextAccessor();

        services.AddDbContext<AppDbContext>(options =>
            options.UseNpgsql(connection.ConnectionString));

        services.AddIdentityCore<ApplicationUser>(options =>
        {
            options.User.RequireUniqueEmail = true;

            options.Password.RequiredLength = 8;
            options.Password.RequireDigit = true;
            options.Password.RequireLowercase = true;
            options.Password.RequireUppercase = true;
            options.Password.RequireNonAlphanumeric = true;

            options.Lockout.AllowedForNewUsers = true;
            options.Lockout.MaxFailedAccessAttempts = 5;
            options.Lockout.DefaultLockoutTimeSpan =
                TimeSpan.FromMinutes(15);
        })
        .AddRoles<IdentityRole>()
        .AddEntityFrameworkStores<AppDbContext>()
        .AddSignInManager();

        services.AddScoped<IJwtTokenService, JwtTokenService>();

services.AddScoped<FakeOtpDeliveryService>();

services.AddScoped<IOtpDeliveryService>(provider =>
    provider.GetRequiredService<FakeOtpDeliveryService>());

services.AddScoped<IOtpService, OtpService>();

services.AddScoped<IAuthService, AuthService>();

        _provider = services.BuildServiceProvider();
    }

    public async Task InitializeAsync()
    {
        await using var scope =
            _provider.CreateAsyncScope();

        var db = scope.ServiceProvider
            .GetRequiredService<AppDbContext>();

        // Apply migrations to the test database only.

        await db.Database.MigrateAsync();

        var roleManager = scope.ServiceProvider
            .GetRequiredService<RoleManager<IdentityRole>>();

        await RoleSeeder.SeedAsync(roleManager);
    }

    public async Task DisposeAsync()
    {
        await _provider.DisposeAsync();
    }

    private AsyncServiceScope CreateScope()
    {
        var scope = _provider.CreateAsyncScope();

        var accessor = scope.ServiceProvider
            .GetRequiredService<IHttpContextAccessor>();

        accessor.HttpContext = new DefaultHttpContext
        {
            RequestServices = scope.ServiceProvider
        };

        return scope;
    }

    private static RegisterDto CreateRegistration(
        string role)
    {
        return new RegisterDto
        {
            FullName = "Test User",

            Email = $"test-{Guid.NewGuid():N}@example.com",

            PhoneNumber = "0771234567",

            Password = "TestPassword123!",

            Role = role,

            AgreedToTerms = true
        };
    }

    [Theory]
    [InlineData(RoleNames.Student)]
    [InlineData(RoleNames.Owner)]
    public async Task Register_ShouldCreateUserRoleAndProfile(
        string role)
    {
        await using var scope = CreateScope();

        var auth = scope.ServiceProvider
            .GetRequiredService<IAuthService>();

        var users = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var db = scope.ServiceProvider
            .GetRequiredService<AppDbContext>();

        var dto = CreateRegistration(role);

        // Act
        var response = await auth.RegisterAsync(dto);

        // Assert
        var user = await users.FindByEmailAsync(dto.Email);

        Assert.NotNull(user);

        Assert.False(user.IsAccountVerified);

        Assert.NotNull(user.PasswordHash);
        Assert.NotEqual(dto.Password, user.PasswordHash);

        Assert.True(
            await users.CheckPasswordAsync(
                user, dto.Password));

        var roles = await users.GetRolesAsync(user);

        Assert.Equal(role, Assert.Single(roles));

        if (role == RoleNames.Student)
        {
            Assert.True(
                await db.StudentProfiles.AnyAsync(s =>
                    s.StudentId == user.Id));
        }
        else
        {
            Assert.True(
                await db.OwnerProfiles.AnyAsync(o =>
                    o.OwnerId == user.Id));
        }

        Assert.NotEqual(
            Guid.Empty,
            response.VerificationId);
    }

    [Fact]
    public async Task Register_DuplicateEmail_ShouldReject()
    {
        await using var scope = CreateScope();

        var auth = scope.ServiceProvider
            .GetRequiredService<IAuthService>();

        var db = scope.ServiceProvider
            .GetRequiredService<AppDbContext>();

        var dto = CreateRegistration(RoleNames.Student);

        await auth.RegisterAsync(dto);

        dto.Password = "DifferentPassword123!";

        await Assert.ThrowsAsync<ArgumentException>(
            () => auth.RegisterAsync(dto));

        Assert.Equal(1,
            await db.Users.CountAsync(
                u => u.Email == dto.Email));
    }

    [Fact]
    public async Task Register_AdminRole_ShouldReject()
    {
        await using var scope = CreateScope();

        var auth = scope.ServiceProvider
            .GetRequiredService<IAuthService>();

        var dto = CreateRegistration(RoleNames.Admin);

        await Assert.ThrowsAsync<ArgumentException>(
            () => auth.RegisterAsync(dto));
    }

    [Fact]
    public async Task Register_WithoutTerms_ShouldReject()
    {
        await using var scope = CreateScope();

        var auth = scope.ServiceProvider
            .GetRequiredService<IAuthService>();

        var dto = CreateRegistration(RoleNames.Student);

        dto.AgreedToTerms = false;

        await Assert.ThrowsAsync<ArgumentException>(
            () => auth.RegisterAsync(dto));
    }

    [Fact]
    public async Task Login_UnverifiedUser_ShouldReject()
    {
        await using var scope = CreateScope();

        var auth = scope.ServiceProvider
            .GetRequiredService<IAuthService>();

        var dto = CreateRegistration(RoleNames.Student);

        await auth.RegisterAsync(dto);

        await Assert.ThrowsAsync<UnauthorizedAccessException>(
            () => auth.LoginAsync(new LoginDto
            {
                Email = dto.Email,
                Password = dto.Password
            }));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Login_VerifiedUser_ShouldCheckPassword(
        bool correctPassword)
    {
        await using var scope = CreateScope();

        var auth = scope.ServiceProvider
            .GetRequiredService<IAuthService>();

        var users = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var dto = CreateRegistration(RoleNames.Student);

        await auth.RegisterAsync(dto);

        var user = await users.FindByEmailAsync(dto.Email);

        Assert.NotNull(user);

        // Test setup only: simulate completed account verification.

        user.IsAccountVerified = true;

        var updateResult = await users.UpdateAsync(user);

        Assert.True(updateResult.Succeeded);

        var login = new LoginDto
        {
            Email = dto.Email,

            Password = correctPassword
                ? dto.Password
                : "WrongPassword123!"
        };

        if (correctPassword)
        {
            var result = await auth.LoginAsync(login);

            Assert.Equal(user.Id, result.UserId);

            Assert.Equal(RoleNames.Student, result.Role);

            Assert.False(
                string.IsNullOrWhiteSpace(
                    result.AccessToken));
        }
        else
        {
            await Assert.ThrowsAsync<UnauthorizedAccessException>(
                () => auth.LoginAsync(login));
        }
    }

    // This substitute is available only in the test project.

        // This substitute is available only in the test project.
        [Theory]
[InlineData(RoleNames.Student)]
[InlineData(RoleNames.Owner)]
public async Task RegisterAndVerify_ShouldActivateAccount(
    string role)
{
    await using var scope = CreateScope();

    var auth = scope.ServiceProvider
        .GetRequiredService<IAuthService>();

    var delivery = scope.ServiceProvider
        .GetRequiredService<FakeOtpDeliveryService>();

    var db = scope.ServiceProvider
        .GetRequiredService<AppDbContext>();

    var dto = CreateRegistration(role);

    // Register the user.

    var registration = await auth.RegisterAsync(dto);

    var user = await db.Users
        .AsNoTracking()
        .SingleAsync(u => u.Email == dto.Email);

    Assert.False(user.IsAccountVerified);

    Assert.Matches("^[0-9]{6}$", delivery.Code);

    // Verify the generated OTP.

    var response = await auth.VerifyOtpAsync(
        new VerifyOtpDto
        {
            VerificationId = registration.VerificationId,
            Code = delivery.Code
        });

    // Check the database.

    var verifiedUser = await db.Users
        .AsNoTracking()
        .SingleAsync(u => u.Id == user.Id);

    Assert.True(verifiedUser.IsAccountVerified);

    Assert.Equal(user.Id, response.UserId);
    Assert.Equal(role, response.Role);

    Assert.False(string.IsNullOrWhiteSpace(
        response.AccessToken));

    // Confirm login works.

    var login = await auth.LoginAsync(
        new LoginDto
        {
            Email = dto.Email,
            Password = dto.Password
        });

    Assert.Equal(user.Id, login.UserId);
    Assert.Equal(role, login.Role);
}

    private class FakeOtpDeliveryService
        : IOtpDeliveryService
    {
        public FakeOtpDeliveryService()
        {
        }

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