
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using BoardMate.Api.Modules.Module1.Constants;
using BoardMate.Api.Modules.Module1.Entities;
using BoardMate.Api.Modules.Module1.Services;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace BoardMate.Tests.Module1;

public class JwtTokenServiceTests
{
    private static JwtTokenService CreateService(
        out byte[] signingKey)
    {
        signingKey = RandomNumberGenerator.GetBytes(32);

        var settings = new Dictionary<string, string?>
        {
            ["Jwt:Key"] =
                Convert.ToBase64String(signingKey),

            ["Jwt:Issuer"] = "BoardMate.Api",

            ["Jwt:Audience"] = "BoardMate.React"
        };

        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(settings)
            .Build();

        return new JwtTokenService(configuration);
    }

    private static ApplicationUser CreateUser()
    {
        return new ApplicationUser
        {
            Id = "test-user-001",
            FullName = "Test User",
            Email = "test@example.com",
            UserName = "test@example.com",
            IsAccountVerified = true
        };
    }

    private static TokenValidationParameters
        CreateValidationParameters(byte[] signingKey)
    {
        return new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,

            ValidIssuer = "BoardMate.Api",
            ValidAudience = "BoardMate.React",

            IssuerSigningKey =
                new SymmetricSecurityKey(signingKey),

            ClockSkew = TimeSpan.Zero
        };
    }

    [Theory]
    [InlineData(RoleNames.Student)]
    [InlineData(RoleNames.Owner)]
    [InlineData(RoleNames.Admin)]
    public void GenerateToken_ShouldContainCorrectUserAndRole(
        string role)
    {
        // Arrange
        var service = CreateService(out var signingKey);
        var user = CreateUser();

        // Act
        var result = service.GenerateToken(user, role);

        var handler = new JwtSecurityTokenHandler();

        var principal = handler.ValidateToken(
            result.AccessToken,
            CreateValidationParameters(signingKey),
            out _);

        // Assert
        Assert.Equal(
            user.Id,
            principal.FindFirst(
                ClaimTypes.NameIdentifier)?.Value);

        Assert.Equal(
            user.FullName,
            principal.FindFirst(
                ClaimTypes.Name)?.Value);

        Assert.True(principal.IsInRole(role));
    }

    [Fact]
    public void GenerateToken_ShouldExpireAfter15Minutes()
    {
        // Arrange
        var service = CreateService(out _);
        var user = CreateUser();
        var before = DateTime.UtcNow;

        // Act
        var result = service.GenerateToken(
            user,
            RoleNames.Student);

        var after = DateTime.UtcNow;

        // Assert
        Assert.InRange(
            result.ExpiresAt,
            before.AddMinutes(15),
            after.AddMinutes(15));

        var token = new JwtSecurityTokenHandler()
            .ReadJwtToken(result.AccessToken);

        Assert.InRange(
            Math.Abs(
                (token.ValidTo - result.ExpiresAt)
                .TotalSeconds),
            0d,
            1d);
    }

    [Fact]
    public void ValidateToken_WithWrongKey_ShouldFail()
    {
        // Arrange
        var service = CreateService(out _);
        var user = CreateUser();

        var result = service.GenerateToken(
            user,
            RoleNames.Student);

        var wrongKey =
            RandomNumberGenerator.GetBytes(32);

        var handler = new JwtSecurityTokenHandler();

        // Act and Assert
        Assert.ThrowsAny<SecurityTokenException>(() =>
            handler.ValidateToken(
                result.AccessToken,
                CreateValidationParameters(wrongKey),
                out _));
    }
}
