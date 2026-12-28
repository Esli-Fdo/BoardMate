
namespace BoardMate.Api.Modules.Module1.Entities;

public class OwnerProfile
{
    public string OwnerId { get; set; } = string.Empty;

    public string? ResidentialAddress { get; set; }

    public string? BusinessName { get; set; }

    public string? Description { get; set; }

    public ApplicationUser User { get; set; } = null!;
}
