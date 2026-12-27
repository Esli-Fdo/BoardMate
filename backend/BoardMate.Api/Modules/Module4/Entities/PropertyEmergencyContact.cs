namespace BoardMate.Api.Modules.Module4.Entities;

// Stores emergency contact information associated with a boarding property.

public class PropertyEmergencyContact
{
    public int Id { get; set; }
    public int PropertyId { get; set; }
    public int OwnerId { get; set; }

    public string ContactName { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}