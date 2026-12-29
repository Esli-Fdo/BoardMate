namespace BoardMate.Api.Modules.Module2.Dtos;

public class PropertyComparisonResponseDto
{
    // Selected property information
    public List<PropertyDetailsResponseDto> Properties
    {
        get;
        set;
    } = new();

    // University used for distance comparison
    public string? University { get; set; }

    // Best comparable metric values
    public decimal? LowestRent { get; set; }

    public double? ShortestDistance { get; set; }

    public double? HighestRating { get; set; }

    public decimal? LowestDeposit { get; set; }

    // Combined facilities for side-by-side comparison
    public List<string> AllFacilities { get; set; } = new();

    // Number of selected properties
    public int TotalProperties => Properties.Count;
}