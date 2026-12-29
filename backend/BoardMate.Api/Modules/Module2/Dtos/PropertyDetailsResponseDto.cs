namespace BoardMate.Api.Modules.Module2.Dtos;

public class PropertyDetailsResponseDto
{
    // Basic property information
    public Guid Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    // Location information
    public string FullAddress { get; set; } = string.Empty;

    public string City { get; set; } = string.Empty;

    public string Area { get; set; } = string.Empty;

    public string? University { get; set; }

    public double? Latitude { get; set; }

    public double? Longitude { get; set; }

    public double? Distance { get; set; }

    // Rental information
    public decimal? Rent { get; set; }

    public decimal? DepositAmount { get; set; }

    public int? MinimumLeaseMonths { get; set; }

    public string? ListingType { get; set; }

    public string? GenderPolicy { get; set; }

    public string? UtilitiesIncluded { get; set; }

    // Availability information
    public string? AvailabilityStatus { get; set; }

    public DateOnly? AvailableFrom { get; set; }

    public bool InstantBooking { get; set; }

    // Property verification
    public bool IsVerified { get; set; }

    public string? VerificationStatus { get; set; }

    // Facilities, images and house rules
    public List<string> Facilities { get; set; } = new();

    public List<string> Gallery { get; set; } = new();

    public List<string> HouseRules { get; set; } = new();

    // Room information
    public List<RoomDetailsDto> RoomOptions { get; set; } = new();

    // Review information
    public double? Rating { get; set; }

    public int? ReviewsCount { get; set; }

    // Public owner information
    public string? OwnerId { get; set; }

    public string? LandlordName { get; set; }

    public bool IsOwnerVerified { get; set; }
}