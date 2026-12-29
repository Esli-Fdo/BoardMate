using Microsoft.AspNetCore.Http;

namespace BoardMate.Api.Modules.Module2.Services;

public interface IMaintenancePhotoService
{
    Task<string> SavePhotoAsync(IFormFile photo);

    void DeletePhoto(string imagePath);

    Stream? OpenPhoto(string imagePath);
}