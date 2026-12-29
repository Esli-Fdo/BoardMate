using System.ComponentModel.DataAnnotations;

namespace BoardMate.Api.Modules.Module2.Dtos;

public class PropertySearchRequestDto
{
    public string? University { get; set; }

    public string? Location { get; set; }

    public string? RoomType { get; set; }

    public string? Gender { get; set; }

    [Range(typeof(decimal), "0", "79228162514264337593543950335")]
    public decimal? MinRent { get; set; }

    [Range(typeof(decimal), "0", "79228162514264337593543950335")]
    public decimal? MaxRent { get; set; }

    [Range(0, double.MaxValue)]
    public double? MaxDistance { get; set; }

    public DateOnly? MoveInDate { get; set; }

    public List<string> Facilities { get; set; } = new();

    public bool VerifiedOnly { get; set; }

    public string? SortBy { get; set; }

    [Range(1, int.MaxValue)]
    public int PageNumber { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 10;
}