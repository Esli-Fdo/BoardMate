using System.ComponentModel.DataAnnotations;
using BoardMate.Api.Modules.Module2.Constants;
using BoardMate.Api.Modules.Module2.Enums;

namespace BoardMate.Api.Modules.Module2.Dtos;

public class UpdateMaintenanceStatusDto
{
    [Required]
    [EnumDataType(typeof(MaintenanceStatus))]
    public MaintenanceStatus? Status { get; set; }

    [Required]
    [MaxLength(MaintenanceConstants.MaxUpdateMessageLength)]
    public string Message { get; set; } = string.Empty;
}