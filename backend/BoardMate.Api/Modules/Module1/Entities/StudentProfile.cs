
namespace BoardMate.Api.Modules.Module1.Entities;

public class StudentProfile
{
    public string StudentId { get; set; } = string.Empty;

    public string? University { get; set; }

    public string? Faculty { get; set; }

    public string? StudentRegistrationNumber { get; set; }

    public ApplicationUser User { get; set; } = null!;
}
