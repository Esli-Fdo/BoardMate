using BoardMate.Api.Data;
using BoardMate.Api.Modules.Module2.Constants;
using BoardMate.Api.Modules.Module2.Dtos;
using BoardMate.Api.Modules.Module2.Enums;
using BoardMate.Api.Modules.Module2.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;

namespace BoardMate.Tests.Module2;

public class MaintenanceServiceTests : IDisposable
{
    private const string StudentId = "test-student";
    private const string OwnerId = "test-owner";

    private const int ValidPropertyId = 1;
    private const int ValidRoomId = 2;
    private const int ValidRequestId = 3;

    private readonly AppDbContext _context;
    private readonly MaintenanceService _service;

    public MaintenanceServiceTests()
    {
        // Create a context without connecting to a real database
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .Options;

        _context = new AppDbContext(options);

        _service = new MaintenanceService(
            _context,
            new TestAccessService(),
            new TestPhotoService(),
            NullLogger<MaintenanceService>.Instance);
    }

    // Test invalid maintenance request inputs
    [Theory]
    [InlineData("EmptyStudentId", "Student ID is required.")]
    [InlineData("EmptyPropertyId", "Property ID must be a positive integer.")]
    [InlineData("NegativePropertyId", "Property ID must be a positive integer.")]
    [InlineData("EmptyRoomId", "Invalid room ID.")]
    [InlineData("NegativeRoomId", "Invalid room ID.")]
    [InlineData("EmptyTitle", "Title is required.")]
    [InlineData("LongTitle", "Title cannot exceed")]
    [InlineData("EmptyDescription", "Description is required.")]
    [InlineData("LongDescription", "Description cannot exceed")]
    [InlineData("MissingCategory", "Invalid maintenance category.")]
    [InlineData("InvalidCategory", "Invalid maintenance category.")]
    [InlineData("InvalidPriority", "Invalid maintenance priority.")]
    public async Task CreateRequestAsync_InvalidInput_ThrowsException(
        string testCase,
        string expectedMessage)
    {
        // Arrange
        var dto = CreateValidRequest();
        var studentId = StudentId;

        switch (testCase)
        {
            case "EmptyStudentId":
                studentId = string.Empty;
                break;

            case "EmptyPropertyId":
                dto.PropertyId = 0;
                break;

            case "NegativePropertyId":
                dto.PropertyId = -1;
                break;

            case "EmptyRoomId":
                dto.RoomId = 0;
                break;

            case "NegativeRoomId":
                dto.RoomId = -1;
                break;

            case "EmptyTitle":
                dto.Title = string.Empty;
                break;

            case "LongTitle":
                dto.Title = new string(
                    'A',
                    MaintenanceConstants.MaxTitleLength + 1);
                break;

            case "EmptyDescription":
                dto.Description = string.Empty;
                break;

            case "LongDescription":
                dto.Description = new string(
                    'A',
                    MaintenanceConstants.MaxDescriptionLength + 1);
                break;

            case "MissingCategory":
                dto.Category = null;
                break;

            case "InvalidCategory":
                dto.Category = (MaintenanceCategory)999;
                break;

            case "InvalidPriority":
                dto.Priority = (MaintenancePriority)999;
                break;

            default:
                throw new InvalidOperationException(
                    "Unknown test case.");
        }

        // Act
        var exception =
            await Assert.ThrowsAsync<ArgumentException>(
                () => _service.CreateRequestAsync(
                    studentId, dto));

        // Assert
        Assert.Contains(expectedMessage, exception.Message);
    }

    // Verify that unauthorized students cannot create requests
    [Fact]
    public async Task CreateRequestAsync_UnauthorizedStudent_ThrowsException()
    {
        // Arrange
        var dto = CreateValidRequest();

        // Act
        var exception =
            await Assert.ThrowsAsync<UnauthorizedAccessException>(
                () => _service.CreateRequestAsync(
                    StudentId, dto));

        // Assert
        Assert.Equal(
            "You are not allowed to create a maintenance request for this property.",
            exception.Message);
    }

    // Test invalid maintenance status update inputs
    [Theory]
    [InlineData("EmptyRequestId", "Request ID must be a positive integer.")]
    [InlineData("NegativeRequestId", "Request ID must be a positive integer.")]
    [InlineData("EmptyOwnerId", "Owner ID is required.")]
    [InlineData("MissingStatus", "Invalid maintenance status.")]
    [InlineData("InvalidStatus", "Invalid maintenance status.")]
    [InlineData("EmptyMessage", "Update message is required.")]
    [InlineData("LongMessage", "Update message cannot exceed")]
    public async Task UpdateStatusAsync_InvalidInput_ThrowsException(
        string testCase,
        string expectedMessage)
    {
        // Arrange
        var requestId = ValidRequestId;
        var ownerId = OwnerId;

        var dto = new UpdateMaintenanceStatusDto
        {
            Status = MaintenanceStatus.InProgress,
            Message = "Repair work has started."
        };

        switch (testCase)
        {
            case "EmptyRequestId":
                requestId = 0;
                break;

            case "NegativeRequestId":
                requestId = -1;
                break;

            case "EmptyOwnerId":
                ownerId = string.Empty;
                break;

            case "MissingStatus":
                dto.Status = null;
                break;

            case "InvalidStatus":
                dto.Status = (MaintenanceStatus)999;
                break;

            case "EmptyMessage":
                dto.Message = string.Empty;
                break;

            case "LongMessage":
                dto.Message = new string(
                    'A',
                    MaintenanceConstants.MaxUpdateMessageLength + 1);
                break;

            default:
                throw new InvalidOperationException(
                    "Unknown test case.");
        }

        // Act
        var exception =
            await Assert.ThrowsAsync<ArgumentException>(
                () => _service.UpdateStatusAsync(
                    requestId, ownerId, dto));

        // Assert
        Assert.Contains(expectedMessage, exception.Message);
    }

    // Create valid request data for testing
    private static CreateMaintenanceRequestDto CreateValidRequest()
    {
        return new CreateMaintenanceRequestDto
        {
            PropertyId = ValidPropertyId,
            RoomId = ValidRoomId,
            Title = "Water leakage",
            Description = "Water is leaking from the bathroom tap.",
            Category = MaintenanceCategory.Plumbing,
            Priority = MaintenancePriority.Medium
        };
    }

    // Release database context resources after each test
    public void Dispose()
    {
        _context.Dispose();
    }

    // Simulate denied property access without Module 1
    private class TestAccessService : IMaintenanceAccessService
    {
        public Task<bool> CanCreateRequestAsync(
            string studentId,
            int propertyId,
            int? roomId)
        {
            return Task.FromResult(false);
        }

        public Task<List<int>> GetOwnedPropertyIdsAsync(
            string ownerId)
        {
            throw new NotSupportedException(
                "Property lookup is not required for these tests.");
        }

        public Task<bool> IsPropertyOwnerAsync(
            string ownerId,
            int propertyId)
        {
            throw new NotSupportedException(
                "Owner lookup is not required for these tests.");
        }
    }

    // Prevent actual photo operations during validation tests
    private class TestPhotoService : IMaintenancePhotoService
    {
        public Task<string> SavePhotoAsync(IFormFile photo)
        {
            throw new NotSupportedException(
                "Photo saving is not required for these tests.");
        }

        public void DeletePhoto(string imagePath)
        {
            throw new NotSupportedException(
                "Photo deletion is not required for these tests.");
        }

        public Stream? OpenPhoto(string imagePath)
        {
            throw new NotSupportedException(
                "Photo retrieval is not required for these tests.");
        }
    }
}