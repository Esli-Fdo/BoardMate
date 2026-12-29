using System.ComponentModel.DataAnnotations;

namespace BoardMate.Api.Modules.Module2.Dtos;

public class StudentPreferenceDto
{
    public string? University { get; set; }

    public string? Location { get; set; }

    [Range(typeof(decimal), "0", "79228162514264337593543950335")]
    public decimal? MinRent { get; set; }

    [Range(typeof(decimal), "0", "79228162514264337593543950335")]
    public decimal? MaxRent { get; set; }

    public List<string> RoomTypes { get; set; } = new();

    public List<string> Facilities { get; set; } = new();

    [Range(0, double.MaxValue)]
    public double? MaxDistance { get; set; }
}