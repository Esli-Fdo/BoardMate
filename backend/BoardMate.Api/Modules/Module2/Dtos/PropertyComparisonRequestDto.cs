using System.ComponentModel.DataAnnotations;

namespace BoardMate.Api.Modules.Module2.Dtos;

public class PropertyComparisonRequestDto
{
    [Required]
    [MinLength(1)]
    [MaxLength(3)]
    public List<Guid> PropertyIds { get; set; } = new();

    public string? University { get; set; }
}