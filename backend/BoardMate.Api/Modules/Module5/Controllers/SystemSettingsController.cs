
using BoardMate.Api.Common;
using BoardMate.Api.Modules.Module5.Dtos;
using BoardMate.Api.Modules.Module5.Services;
using Microsoft.AspNetCore.Mvc;

namespace BoardMate.Api.Modules.Module5.Controllers;

[ApiController]
[Route("api/admin/system-settings")]
public class SystemSettingsController : ControllerBase
{
    private readonly ISystemSettingsService _systemSettingsService;
    private readonly IWebHostEnvironment _environment;

    public SystemSettingsController(
        ISystemSettingsService systemSettingsService,
        IWebHostEnvironment environment)
    {
        _systemSettingsService = systemSettingsService;
        _environment = environment;
    }

    // GET: api/admin/system-settings
    [HttpGet]
    public async Task<ActionResult<ApiResponse<SystemSettingsResponseDto>>>
        GetSettings(CancellationToken cancellationToken)
    {
        // Temporary restriction until Module 1 authentication
        // and administrator authorization are integrated.
        if (!_environment.IsDevelopment())
        {
            return NotFound();
        }

        var settings = await _systemSettingsService
            .GetSettingsAsync(cancellationToken);

        return Ok(
            ApiResponse<SystemSettingsResponseDto>.Succeeded(
                settings,
                "System settings retrieved successfully."));
    }

    // PUT: api/admin/system-settings
    [HttpPut]
    public async Task<ActionResult<ApiResponse<SystemSettingsResponseDto>>>
        UpdateSettings(
            [FromBody] UpdateSystemSettingsRequestDto request,
            CancellationToken cancellationToken)
    {
        // Temporary restriction until Module 1 authentication
        // and administrator authorization are integrated.
        if (!_environment.IsDevelopment())
        {
            return NotFound();
        }

        try
        {
            var settings = await _systemSettingsService
                .UpdateSettingsAsync(
                    request,
                    updatedByUserId: null,
                    cancellationToken: cancellationToken);

            return Ok(
                ApiResponse<SystemSettingsResponseDto>.Succeeded(
                    settings,
                    "System settings updated successfully."));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(
                ApiResponse<SystemSettingsResponseDto>.Failed(
                    ex.Message));
        }
    }
}
