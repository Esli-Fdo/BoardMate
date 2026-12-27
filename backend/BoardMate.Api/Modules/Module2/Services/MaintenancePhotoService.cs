using BoardMate.Api.Modules.Module2.Constants;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;

namespace BoardMate.Api.Modules.Module2.Services;

public class MaintenancePhotoService
    : IMaintenancePhotoService
{
    private readonly string _storagePath;

    public MaintenancePhotoService(
        IWebHostEnvironment environment)
    {
        _storagePath = Path.Combine(
            environment.ContentRootPath,
            MaintenanceConstants.ImageStorageFolder);
    }

    public async Task<string> SavePhotoAsync(IFormFile photo)
    {
        ArgumentNullException.ThrowIfNull(photo);

        // Validate the uploaded file size
        if (photo.Length <= 0)
        {
            throw new ArgumentException(
                "The uploaded photo is empty.");
        }

        if (photo.Length > MaintenanceConstants.MaxImageSize)
        {
            throw new ArgumentException(
                "The photo size cannot exceed 5 MB.");
        }

        // Validate the actual file signature
        using var inputStream = photo.OpenReadStream();

        var header = new byte[8];

        var bytesRead = await inputStream.ReadAtLeastAsync(
            header,
            header.Length,
            false);

        var extension = GetImageExtension(header, bytesRead);

        // Generate a safe and unique file name
        var fileName = $"{Guid.NewGuid():N}{extension}";

        Directory.CreateDirectory(_storagePath);

        var fullPath = Path.Combine(
            _storagePath,
            fileName);

        inputStream.Position = 0;

        // Create a new file without overwriting existing files
        var outputStream = new FileStream(
            fullPath,
            FileMode.CreateNew,
            FileAccess.Write);

        try
        {
            await using (outputStream)
            {
                await inputStream.CopyToAsync(outputStream);
            }
        }
        catch
        {
            File.Delete(fullPath);
            throw;
        }

        return fileName;
    }

    // Open a stored photo for authorized retrieval
    public Stream? OpenPhoto(string imagePath)
    {
        var fullPath = GetSafePhotoPath(imagePath);

        try
        {
            return new FileStream(
                fullPath,
                FileMode.Open,
                FileAccess.Read,
                FileShare.Read);
        }
        catch (FileNotFoundException)
        {
            return null;
        }
        catch (DirectoryNotFoundException)
        {
            return null;
        }
    }

    // Delete an unused maintenance photo
    public void DeletePhoto(string imagePath)
    {
        var fullPath = GetSafePhotoPath(imagePath);

        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
        }
    }

    // Prevent access to files outside the photo storage folder
    private string GetSafePhotoPath(string imagePath)
    {
        if (string.IsNullOrWhiteSpace(imagePath))
        {
            throw new ArgumentException(
                "Invalid maintenance photo path.");
        }

        var extension = Path.GetExtension(imagePath);
        var name = Path.GetFileNameWithoutExtension(imagePath);

        if (Path.GetFileName(imagePath) != imagePath ||
            !Guid.TryParseExact(name, "N", out _) ||
            (extension != ".jpg" && extension != ".png"))
        {
            throw new ArgumentException(
                "Invalid maintenance photo path.");
        }

        return Path.Combine(_storagePath, imagePath);
    }

    private static string GetImageExtension(
        byte[] header,
        int bytesRead)
    {
        // JPEG file signature
        if (bytesRead >= 3 &&
            header[0] == 0xFF &&
            header[1] == 0xD8 &&
            header[2] == 0xFF)
        {
            return ".jpg";
        }

        // PNG file signature
        byte[] pngSignature =
        {
            0x89, 0x50, 0x4E, 0x47,
            0x0D, 0x0A, 0x1A, 0x0A
        };

        if (bytesRead >= pngSignature.Length &&
            header.AsSpan().SequenceEqual(pngSignature))
        {
            return ".png";
        }

        throw new ArgumentException(
            "Only JPEG and PNG photos are allowed.");
    }
}