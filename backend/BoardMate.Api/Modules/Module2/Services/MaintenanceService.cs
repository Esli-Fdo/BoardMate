using BoardMate.Api.Data;
using BoardMate.Api.Modules.Module2.Constants;
using BoardMate.Api.Modules.Module2.Dtos;
using BoardMate.Api.Modules.Module2.Entities;
using BoardMate.Api.Modules.Module2.Enums;
using Microsoft.EntityFrameworkCore;

namespace BoardMate.Api.Modules.Module2.Services;

public class MaintenanceService : IMaintenanceService
{
    private readonly AppDbContext _context;
    private readonly IMaintenanceAccessService _accessService;
    private readonly IMaintenancePhotoService _photoService;
    private readonly ILogger<MaintenanceService> _logger;

    public MaintenanceService(
        AppDbContext context,
        IMaintenanceAccessService accessService,
        IMaintenancePhotoService photoService,
        ILogger<MaintenanceService> logger)
    {
        _context = context;
        _accessService = accessService;
        _photoService = photoService;
        _logger = logger;
    }

    // Create a maintenance request after checking student permissions
    public async Task<MaintenanceRequestResponseDto> CreateRequestAsync(
        string studentId,
        CreateMaintenanceRequestDto dto)
    {
        ValidateCreateRequest(studentId, dto);

        var canCreate = await _accessService.CanCreateRequestAsync(
            studentId,
            dto.PropertyId,
            dto.RoomId);

        if (!canCreate)
        {
            throw new UnauthorizedAccessException(
                "You are not allowed to create a maintenance request for this property.");
        }

        return await SaveNewRequestAsync(studentId, dto);
    }

    // Retrieve all maintenance requests submitted by a student
    public async Task<List<MaintenanceRequestResponseDto>>
        GetStudentRequestsAsync(string studentId)
    {
        if (string.IsNullOrWhiteSpace(studentId))
        {
            throw new ArgumentException("Student ID is required.");
        }

        var requests = await _context.MaintenanceRequests
            .AsNoTracking()
            .Where(request => request.StudentId == studentId)
            .OrderByDescending(request => request.CreatedAt)
            .ToListAsync();

        return requests.Select(MapToResponseDto).ToList();
    }

    // Retrieve requests belonging to properties owned by an owner
    public async Task<List<MaintenanceRequestResponseDto>>
        GetOwnerRequestsAsync(string ownerId)
    {
        if (string.IsNullOrWhiteSpace(ownerId))
        {
            throw new ArgumentException("Owner ID is required.");
        }

        var propertyIds =
            await _accessService.GetOwnedPropertyIdsAsync(ownerId);

        return await GetRequestsByPropertyIdsAsync(propertyIds);
    }

    // Retrieve a single request after checking access permissions
    public async Task<MaintenanceRequestResponseDto?>
        GetRequestByIdAsync(int requestId, string userId)
    {
        ValidateUserId(userId);

        var request = await FindRequestAsync(requestId);

        if (request == null)
        {
            return null;
        }

        await EnsureRequestAccessAsync(request, userId);

        return MapToResponseDto(request);
    }

    // Allow only the property owner to update a request status
    public async Task<MaintenanceRequestResponseDto> UpdateStatusAsync(
        int requestId,
        string ownerId,
        UpdateMaintenanceStatusDto dto)
    {
        ValidateStatusUpdate(requestId, ownerId, dto);

        return await SaveStatusUpdateAsync(
            requestId,
            ownerId,
            dto);
    }

    // Retrieve request history for an authorized user
    public async Task<List<MaintenanceUpdateResponseDto>>
        GetRequestHistoryAsync(int requestId, string userId)
    {
        ValidateUserId(userId);

        var request = await FindRequestAsync(requestId);

        if (request == null)
        {
            throw new KeyNotFoundException(
                "Maintenance request not found.");
        }

        await EnsureRequestAccessAsync(request, userId);

        return await GetHistoryAsync(requestId);
    }

    // Check whether the user submitted the request or owns the property
    private async Task EnsureRequestAccessAsync(
        MaintenanceRequest request,
        string userId)
    {
        if (request.StudentId == userId)
        {
            return;
        }

        var isOwner = await _accessService.IsPropertyOwnerAsync(
            userId,
            request.PropertyId);

        if (!isOwner)
        {
            throw new UnauthorizedAccessException(
                "You are not allowed to access this maintenance request.");
        }
    }

    // Validate the current user's ID
    private static void ValidateUserId(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new ArgumentException("User ID is required.");
        }
    }

    // Convert maintenance request entity to response DTO
    private static MaintenanceRequestResponseDto MapToResponseDto(
        MaintenanceRequest request)
    {
        return new MaintenanceRequestResponseDto
        {
            Id = request.Id,
            StudentId = request.StudentId,
            PropertyId = request.PropertyId,
            RoomId = request.RoomId,
            Title = request.Title,
            Description = request.Description,
            Category = request.Category,
            Priority = request.Priority,
            Status = request.Status,
            ImagePath = request.ImagePath,
            CreatedAt = request.CreatedAt,
            UpdatedAt = request.UpdatedAt,
            ResolvedAt = request.ResolvedAt
        };
    }

    // Convert maintenance update entity to response DTO
    private static MaintenanceUpdateResponseDto MapToUpdateResponseDto(
        MaintenanceUpdate update)
    {
        return new MaintenanceUpdateResponseDto
        {
            Id = update.Id,
            MaintenanceRequestId = update.MaintenanceRequestId,
            UpdatedByUserId = update.UpdatedByUserId,
            Status = update.Status,
            Message = update.Message,
            CreatedAt = update.CreatedAt
        };
    }

    // Validate maintenance request input
    private static void ValidateCreateRequest(
        string studentId,
        CreateMaintenanceRequestDto dto)
    {
        ArgumentNullException.ThrowIfNull(dto);

        if (string.IsNullOrWhiteSpace(studentId))
        {
            throw new ArgumentException("Student ID is required.");
        }

        if (dto.PropertyId <= 0)
        {
            throw new ArgumentException(
                "Property ID must be a positive integer.");
        }

        if (dto.RoomId.HasValue && dto.RoomId.Value <= 0)
        {
            throw new ArgumentException("Invalid room ID.");
        }

        if (string.IsNullOrWhiteSpace(dto.Title))
        {
            throw new ArgumentException("Title is required.");
        }

        if (dto.Title.Length > MaintenanceConstants.MaxTitleLength)
        {
            throw new ArgumentException(
                $"Title cannot exceed {MaintenanceConstants.MaxTitleLength} characters.");
        }

        if (string.IsNullOrWhiteSpace(dto.Description))
        {
            throw new ArgumentException("Description is required.");
        }

        if (dto.Description.Length >
            MaintenanceConstants.MaxDescriptionLength)
        {
            throw new ArgumentException(
                $"Description cannot exceed {MaintenanceConstants.MaxDescriptionLength} characters.");
        }

        if (!dto.Category.HasValue ||
            !Enum.IsDefined(dto.Category.Value))
        {
            throw new ArgumentException(
                "Invalid maintenance category.");
        }

        if (!Enum.IsDefined(dto.Priority))
        {
            throw new ArgumentException(
                "Invalid maintenance priority.");
        }
    }

    // Validate status update input
    private static void ValidateStatusUpdate(
        int requestId,
        string ownerId,
        UpdateMaintenanceStatusDto dto)
    {
        ArgumentNullException.ThrowIfNull(dto);

        ValidateRequestId(requestId);

        if (string.IsNullOrWhiteSpace(ownerId))
        {
            throw new ArgumentException("Owner ID is required.");
        }

        if (!dto.Status.HasValue ||
            !Enum.IsDefined(dto.Status.Value))
        {
            throw new ArgumentException(
                "Invalid maintenance status.");
        }

        if (string.IsNullOrWhiteSpace(dto.Message))
        {
            throw new ArgumentException(
                "Update message is required.");
        }

        if (dto.Message.Length >
            MaintenanceConstants.MaxUpdateMessageLength)
        {
            throw new ArgumentException(
                $"Update message cannot exceed {MaintenanceConstants.MaxUpdateMessageLength} characters.");
        }
    }

    // Validate integer maintenance request IDs
    private static void ValidateRequestId(int requestId)
    {
        if (requestId <= 0)
        {
            throw new ArgumentException(
                "Request ID must be a positive integer.");
        }
    }

    // Allow only valid maintenance status transitions
    private static bool IsValidStatusTransition(
        MaintenanceStatus currentStatus,
        MaintenanceStatus newStatus)
    {
        return
            (currentStatus == MaintenanceStatus.Open &&
             newStatus == MaintenanceStatus.InProgress)
            ||
            (currentStatus == MaintenanceStatus.InProgress &&
             newStatus == MaintenanceStatus.Resolved);
    }

    // Save a new request, optional photo and initial history record
    private async Task<MaintenanceRequestResponseDto>
        SaveNewRequestAsync(
            string studentId,
            CreateMaintenanceRequestDto dto)
    {
        var request = new MaintenanceRequest
        {
            StudentId = studentId,
            PropertyId = dto.PropertyId,
            RoomId = dto.RoomId,
            Title = dto.Title.Trim(),
            Description = dto.Description.Trim(),
            Category = dto.Category!.Value,
            Priority = dto.Priority,
            Status = MaintenanceStatus.Open,
            CreatedAt = DateTime.UtcNow
        };

        // Link the history record using the navigation property.
        // EF Core assigns the generated request ID to the foreign key.
        var initialUpdate = new MaintenanceUpdate
        {
            MaintenanceRequest = request,
            UpdatedByUserId = studentId,
            Status = MaintenanceStatus.Open,
            Message = "Maintenance request submitted.",
            CreatedAt = request.CreatedAt
        };

        // Save the optional photo before saving the database record
        if (dto.Photo != null)
        {
            request.ImagePath =
                await _photoService.SavePhotoAsync(dto.Photo);
        }

        try
        {
            _context.MaintenanceRequests.Add(request);
            _context.MaintenanceUpdates.Add(initialUpdate);

            await _context.SaveChangesAsync();
        }
        catch
        {
            // Check the unique photo path because the generated
            // request ID may not be available after a failed save.
            if (request.ImagePath != null)
            {
                await CleanupFailedPhotoAsync(request.ImagePath);
            }

            throw;
        }

        return MapToResponseDto(request);
    }

    // Remove an unused photo only when the database confirms
    // that no maintenance request references it.
    private async Task CleanupFailedPhotoAsync(string imagePath)
    {
        try
        {
            var requestExists = await _context.MaintenanceRequests
                .AsNoTracking()
                .AnyAsync(request => request.ImagePath == imagePath);

            if (!requestExists)
            {
                _photoService.DeletePhoto(imagePath);
            }
        }
        catch (Exception ex)
        {
            // Preserve the original error if cleanup also fails.
            _logger.LogWarning(
                ex,
                "Could not clean up maintenance photo {ImagePath}",
                imagePath);
        }
    }

    // Retrieve requests for a list of authorized property IDs
    private async Task<List<MaintenanceRequestResponseDto>>
        GetRequestsByPropertyIdsAsync(List<int> propertyIds)
    {
        var requests = await _context.MaintenanceRequests
            .AsNoTracking()
            .Where(request =>
                propertyIds.Contains(request.PropertyId))
            .OrderByDescending(request => request.CreatedAt)
            .ToListAsync();

        return requests.Select(MapToResponseDto).ToList();
    }

    // Find a maintenance request by its ID
    private async Task<MaintenanceRequest?> FindRequestAsync(
        int requestId)
    {
        ValidateRequestId(requestId);

        return await _context.MaintenanceRequests
            .AsNoTracking()
            .FirstOrDefaultAsync(
                request => request.Id == requestId);
    }

    // Retrieve maintenance history in chronological order
    private async Task<List<MaintenanceUpdateResponseDto>>
        GetHistoryAsync(int requestId)
    {
        ValidateRequestId(requestId);

        var updates = await _context.MaintenanceUpdates
            .AsNoTracking()
            .Where(update =>
                update.MaintenanceRequestId == requestId)
            .OrderBy(update => update.CreatedAt)
            .ThenBy(update => update.Id)
            .ToListAsync();

        return updates.Select(MapToUpdateResponseDto).ToList();
    }

    // Update request status and save a new history record
    private async Task<MaintenanceRequestResponseDto>
        SaveStatusUpdateAsync(
            int requestId,
            string ownerId,
            UpdateMaintenanceStatusDto dto)
    {
        var request = await _context.MaintenanceRequests
            .FirstOrDefaultAsync(
                request => request.Id == requestId);

        if (request == null)
        {
            throw new KeyNotFoundException(
                "Maintenance request not found.");
        }

        var isOwner = await _accessService.IsPropertyOwnerAsync(
            ownerId,
            request.PropertyId);

        if (!isOwner)
        {
            throw new UnauthorizedAccessException(
                "Only the property owner can update this request.");
        }

        var newStatus = dto.Status!.Value;

        if (!IsValidStatusTransition(request.Status, newStatus))
        {
            throw new InvalidOperationException(
                "Invalid maintenance status transition.");
        }

        var currentTime = DateTime.UtcNow;

        request.Status = newStatus;
        request.UpdatedAt = currentTime;

        if (newStatus == MaintenanceStatus.Resolved)
        {
            request.ResolvedAt = currentTime;
        }

        var update = new MaintenanceUpdate
        {
            MaintenanceRequestId = request.Id,
            UpdatedByUserId = ownerId,
            Status = newStatus,
            Message = dto.Message.Trim(),
            CreatedAt = currentTime
        };

        _context.MaintenanceUpdates.Add(update);

        await _context.SaveChangesAsync();

        return MapToResponseDto(request);
    }
}