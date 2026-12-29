using BoardMate.Api.Modules.Module2.Constants;
using BoardMate.Api.Modules.Module2.Services;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.FileProviders;

namespace BoardMate.Tests.Module2;

public class MaintenancePhotoServiceTests : IDisposable
{
    private readonly string _testDirectory;
    private readonly MaintenancePhotoService _service;

    public MaintenancePhotoServiceTests()
    {
        // Create an isolated temporary directory for each test
        _testDirectory = Path.Combine(
            Path.GetTempPath(),
            "BoardMateTests",
            Guid.NewGuid().ToString("N"));

        Directory.CreateDirectory(_testDirectory);

        var environment = new TestWebHostEnvironment
        {
            ContentRootPath = _testDirectory
        };

        _service = new MaintenancePhotoService(environment);
    }

    [Fact]
    public async Task SavePhotoAsync_EmptyPhoto_ThrowsException()
    {
        // Arrange
        var photo = CreatePhoto(
            Array.Empty<byte>(),
            "empty.jpg");

        // Act and Assert
        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.SavePhotoAsync(photo));
    }

    [Fact]
    public async Task SavePhotoAsync_OversizedPhoto_ThrowsException()
    {
        // Arrange
        var content = new byte[
            (int)MaintenanceConstants.MaxImageSize + 1];

        var photo = CreatePhoto(content, "large.jpg");

        // Act and Assert
        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.SavePhotoAsync(photo));
    }

    [Fact]
    public async Task SavePhotoAsync_InvalidSignature_ThrowsException()
    {
        // Arrange
        byte[] content = { 1, 2, 3, 4, 5, 6, 7, 8 };

        var photo = CreatePhoto(content, "fake.jpg");

        // Act and Assert
        await Assert.ThrowsAsync<ArgumentException>(
            () => _service.SavePhotoAsync(photo));
    }

    [Fact]
    public async Task SavePhotoAsync_JpegSignature_SavesPhoto()
    {
        // Arrange
        byte[] content =
        {
            0xFF, 0xD8, 0xFF, 0xE0,
            0x00, 0x10, 0x00, 0x00
        };

        var photo = CreatePhoto(content, "test.jpg");

        // Act
        var imagePath = await _service.SavePhotoAsync(photo);

        // Assert
        Assert.EndsWith(".jpg", imagePath);

        using var savedPhoto = _service.OpenPhoto(imagePath);

        Assert.NotNull(savedPhoto);

        using var result = new MemoryStream();

        await savedPhoto!.CopyToAsync(result);

        Assert.Equal(content, result.ToArray());
    }

    [Fact]
    public async Task SavePhotoAsync_PngSignature_SavesPhoto()
    {
        // Arrange
        byte[] content =
        {
            0x89, 0x50, 0x4E, 0x47,
            0x0D, 0x0A, 0x1A, 0x0A
        };

        var photo = CreatePhoto(content, "test.png");

        // Act
        var imagePath = await _service.SavePhotoAsync(photo);

        // Assert
        Assert.EndsWith(".png", imagePath);

        using var savedPhoto = _service.OpenPhoto(imagePath);

        Assert.NotNull(savedPhoto);

        using var result = new MemoryStream();

        await savedPhoto!.CopyToAsync(result);

        Assert.Equal(content, result.ToArray());
    }

    [Fact]
    public void OpenPhoto_MissingPhoto_ReturnsNull()
    {
        // Arrange
        var imagePath = $"{Guid.NewGuid():N}.jpg";

        // Act
        var result = _service.OpenPhoto(imagePath);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public void OpenPhoto_UnsafePath_ThrowsException()
    {
        // Arrange
        var imagePath = "../secret.jpg";

        // Act and Assert
        Assert.Throws<ArgumentException>(
            () => _service.OpenPhoto(imagePath));
    }

    [Fact]
    public async Task DeletePhoto_ExistingPhoto_RemovesFile()
    {
        // Arrange
        byte[] content =
        {
            0xFF, 0xD8, 0xFF, 0xE0,
            0x00, 0x10, 0x00, 0x00
        };

        var photo = CreatePhoto(content, "delete.jpg");

        var imagePath = await _service.SavePhotoAsync(photo);

        // Act
        _service.DeletePhoto(imagePath);

        // Assert
        Assert.Null(_service.OpenPhoto(imagePath));
    }

    // Create a simulated uploaded file for testing
    private static IFormFile CreatePhoto(
        byte[] content,
        string fileName)
    {
        var stream = new MemoryStream(content);

        return new FormFile(
            stream,
            0,
            content.Length,
            "Photo",
            fileName);
    }

    // Remove temporary test files after each test
    public void Dispose()
    {
        if (Directory.Exists(_testDirectory))
        {
            Directory.Delete(_testDirectory, true);
        }
    }

    // Provide an isolated hosting environment for testing
    private class TestWebHostEnvironment : IWebHostEnvironment
    {
        public string ApplicationName { get; set; }
            = "BoardMate.Tests";

        public string EnvironmentName { get; set; }
            = "Testing";

        public string ContentRootPath { get; set; }
            = string.Empty;

        public IFileProvider ContentRootFileProvider { get; set; }
            = new NullFileProvider();

        public string WebRootPath { get; set; }
            = string.Empty;

        public IFileProvider WebRootFileProvider { get; set; }
            = new NullFileProvider();
    }
}