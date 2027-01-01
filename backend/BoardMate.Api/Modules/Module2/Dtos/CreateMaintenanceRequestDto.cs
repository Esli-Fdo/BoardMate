using System.ComponentModel.DataAnnotations;
using BoardMate.Api.Modules.Module2.Constants;
using BoardMate.Api.Modules.Module2.Enums;
using Microsoft.AspNetCore.Http;

namespace BoardMate.Api.Modules.Module2.Dtos;

public class CreateMaintenanceRequestDto
{
    [Required]
    [Range(1, int.MaxValue)]
    public int PropertyId { get; set; }

    [Range(1, int.MaxValue)]
    public int? RoomId { get; set; }

    [Required]
    [MaxLength(MaintenanceConstants.MaxTitleLength)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(MaintenanceConstants.MaxDescriptionLength)]
    public string Description { get; set; } = string.Empty;

    [Required]
    [EnumDataType(typeof(MaintenanceCategory))]
    public MaintenanceCategory? Category { get; set; }

    [EnumDataType(typeof(MaintenancePriority))]
    public MaintenancePriority Priority { get; set; }
        = MaintenancePriority.Medium;

    // Optional photo attached to the maintenance request
    public IFormFile? Photo { get; set; }
}