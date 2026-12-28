
using BoardMate.Api.Modules.Module1.Entities;

namespace BoardMate.Api.Modules.Module1.Services;

public interface IJwtTokenService
{
    (string AccessToken, DateTime ExpiresAt) GenerateToken(
        ApplicationUser user,
        string role);
}
