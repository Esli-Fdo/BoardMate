using System.Security.Claims;
using BoardMate.Api.Common;
using BoardMate.Api.Modules.Module2.Constants;
using BoardMate.Api.Modules.Module2.Dtos;
using BoardMate.Api.Modules.Module2.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BoardMate.Api.Modules.Module2.Controllers;

[ApiController]
[Route("api/maintenance")]
[Authorize]
public class MaintenanceController : ControllerBase
{
    private readonly IMaintenanceService _maintenanceService;
    private readonly IMaintenancePhotoService _photoService;

    public MaintenanceController(
        IMaintenanceService maintenanceService,
        IMaintenancePhotoService photoService)
    {
        _maintenanceService = maintenanceService;
        _photoService = photoService;
    }

    // Retrieve the authenticated user's ID
    private string? GetCurrentUserId()
    {
        return User.FindFirstValue(ClaimTypes.NameIdentifier);
    }

    // Create a new maintenance request with an optional photo
    [HttpPost]
    [Authorize(Roles = "Student")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(
        MaintenanceConstants.MaxImageSize + 1024 * 1024)]
    [RequestFormLimits(
        MultipartBodyLengthLimit = MaintenanceConstants.MaxImageSize)]
    public async Task<IActionResult> CreateRequest(
        [FromForm] CreateMaintenanceRequestDto dto)
    {
        var studentId = GetCurrentUserId();

        if (string.IsNullOrWhiteSpace(studentId))
        {
            return Unauthorized(
                ApiResponse<object>.Failed(
                    "User authentication is required."));
        }

        try
        {
            var result = await _maintenanceService
                .CreateRequestAsync(studentId, dto);

            return CreatedAtAction(
                nameof(GetRequestById),
                new { id = result.Id },
                ApiResponse<MaintenanceRequestResponseDto>
                    .Succeeded(
                        result,
                        "Maintenance request created successfully."));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(
                ApiResponse<object>.Failed(ex.Message));
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                ApiResponse<object>.Failed(ex.Message));
        }
    }

    // Retrieve the authenticated student's maintenance requests
    [HttpGet("student")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetStudentRequests()
    {
        var studentId = GetCurrentUserId();

        if (string.IsNullOrWhiteSpace(studentId))
        {
            return Unauthorized(
                ApiResponse<object>.Failed(
                    "User authentication is required."));
        }

        var result = await _maintenanceService
            .GetStudentRequestsAsync(studentId);

        return Ok(
            ApiResponse<List<MaintenanceRequestResponseDto>>
                .Succeeded(result));
    }

    // Retrieve maintenance requests for the owner's properties
    [HttpGet("owner")]
    [Authorize(Roles = "Owner")]
    public async Task<IActionResult> GetOwnerRequests()
    {
        var ownerId = GetCurrentUserId();

        if (string.IsNullOrWhiteSpace(ownerId))
        {
            return Unauthorized(
                ApiResponse<object>.Failed(
                    "User authentication is required."));
        }

        var result = await _maintenanceService
            .GetOwnerRequestsAsync(ownerId);

        return Ok(
            ApiResponse<List<MaintenanceRequestResponseDto>>
                .Succeeded(result));
    }

    // Retrieve a specific maintenance request
    [HttpGet("{id:guid}")]
    [Authorize(Roles = "Student,Owner")]
    public async Task<IActionResult> GetRequestById(Guid id)
    {
        var userId = GetCurrentUserId();

        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(
                ApiResponse<object>.Failed(
                    "User authentication is required."));
        }

        try
        {
            var result = await _maintenanceService
                .GetRequestByIdAsync(id, userId);

            if (result == null)
            {
                return NotFound(
                    ApiResponse<object>.Failed(
                        "Maintenance request not found."));
            }

            return Ok(
                ApiResponse<MaintenanceRequestResponseDto>
                    .Succeeded(result));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(
                ApiResponse<object>.Failed(ex.Message));
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                ApiResponse<object>.Failed(ex.Message));
        }
    }

    // Update the maintenance request status
    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = "Owner")]
    public async Task<IActionResult> UpdateStatus(
        Guid id,
        [FromBody] UpdateMaintenanceStatusDto dto)
    {
        var ownerId = GetCurrentUserId();

        if (string.IsNullOrWhiteSpace(ownerId))
        {
            return Unauthorized(
                ApiResponse<object>.Failed(
                    "User authentication is required."));
        }

        try
        {
            var result = await _maintenanceService
                .UpdateStatusAsync(id, ownerId, dto);

            return Ok(
                ApiResponse<MaintenanceRequestResponseDto>
                    .Succeeded(
                        result,
                        "Maintenance status updated successfully."));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(
                ApiResponse<object>.Failed(ex.Message));
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(
                ApiResponse<object>.Failed(ex.Message));
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                ApiResponse<object>.Failed(ex.Message));
        }
        catch (DbUpdateConcurrencyException)
        {
            // Another request has already modified the record
            return Conflict(
                ApiResponse<object>.Failed(
                    "This request has already been updated. " +
                    "Please refresh and try again."));
        }
        catch (InvalidOperationException)
        {
            return Conflict(
                ApiResponse<object>.Failed(
                    "The requested status update could not be completed."));
        }
    }

    // Retrieve maintenance request history
    [HttpGet("{id:guid}/history")]
    [Authorize(Roles = "Student,Owner")]
    public async Task<IActionResult> GetRequestHistory(Guid id)
    {
        var userId = GetCurrentUserId();

        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(
                ApiResponse<object>.Failed(
                    "User authentication is required."));
        }

        try
        {
            var result = await _maintenanceService
                .GetRequestHistoryAsync(id, userId);

            return Ok(
                ApiResponse<List<MaintenanceUpdateResponseDto>>
                    .Succeeded(result));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(
                ApiResponse<object>.Failed(ex.Message));
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(
                ApiResponse<object>.Failed(ex.Message));
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                ApiResponse<object>.Failed(ex.Message));
        }
    }

    // Retrieve a photo after checking request access permissions
    [HttpGet("{id:guid}/photo")]
    [Authorize(Roles = "Student,Owner")]
    [ResponseCache(
        NoStore = true,
        Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> GetRequestPhoto(Guid id)
    {
        var userId = GetCurrentUserId();

        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(
                ApiResponse<object>.Failed(
                    "User authentication is required."));
        }

        MaintenanceRequestResponseDto? request;

        try
        {
            // Reuse existing request authorization logic
            request = await _maintenanceService
                .GetRequestByIdAsync(id, userId);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(
                ApiResponse<object>.Failed(ex.Message));
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                ApiResponse<object>.Failed(ex.Message));
        }

        if (request == null ||
            string.IsNullOrWhiteSpace(request.ImagePath))
        {
            return NotFound(
                ApiResponse<object>.Failed(
                    "Maintenance photo not found."));
        }

        var extension = Path.GetExtension(request.ImagePath);

        var contentType = extension switch
        {
            ".jpg" => "image/jpeg",
            ".png" => "image/png",
            _ => null
        };

        if (contentType == null)
        {
            return NotFound(
                ApiResponse<object>.Failed(
                    "Maintenance photo not found."));
        }

        var photoStream =
            _photoService.OpenPhoto(request.ImagePath);

        if (photoStream == null)
        {
            return NotFound(
                ApiResponse<object>.Failed(
                    "Maintenance photo not found."));
        }

        Response.Headers["X-Content-Type-Options"] = "nosniff";

        return File(photoStream, contentType);
    }
}