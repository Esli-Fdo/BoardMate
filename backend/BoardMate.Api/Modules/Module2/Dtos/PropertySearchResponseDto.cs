
namespace BoardMate.Api.Modules.Module2.Dtos;

public class PropertySearchResponseDto
{
    public string Id { get; set; } = string.Empty;

    public string Title { get; set; } = string.Empty;

    public string University { get; set; } = string.Empty;

    public string Location { get; set; } = string.Empty;

    public string City { get; set; } = string.Empty;

    public string Area { get; set; } = string.Empty;

    public string FullAddress { get; set; } = string.Empty;

    public decimal Rent { get; set; }

    public string RoomType { get; set; } = string.Empty;

    public string Gender { get; set; } = string.Empty;

    public double? Distance { get; set; }

    public double? Latitude { get; set; }

    public double? Longitude { get; set; }

    public DateOnly? AvailableFrom { get; set; }

    public string AvailabilityStatus { get; set; } = string.Empty;

    public List<string> Facilities { get; set; } = new();

    public bool IsVerified { get; set; }

    public string? VerifiedType { get; set; }

    public double? Rating { get; set; }

    public int ReviewsCount { get; set; }

    public string? Image { get; set; }

    public bool InstantBooking { get; set; }
}
