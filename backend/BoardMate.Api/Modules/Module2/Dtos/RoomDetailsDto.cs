namespace BoardMate.Api.Modules.Module2.Dtos;

public class RoomDetailsDto
{
    public Guid Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public string RoomType { get; set; } = string.Empty;

    public string? Description { get; set; }

    public decimal Rent { get; set; }

    public decimal? DepositAmount { get; set; }

    public int? Capacity { get; set; }

    public bool? IsAvailable { get; set; }

    public DateOnly? AvailableFrom { get; set; }

    public List<string> Facilities { get; set; } = new();

    public List<string> Images { get; set; } = new();
}