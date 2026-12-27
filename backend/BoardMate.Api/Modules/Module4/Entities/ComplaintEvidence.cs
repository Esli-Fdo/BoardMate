namespace BoardMate.Api.Modules.Module4.Entities;


/// Stores metadata for supporting evidence files attached to a complaint or investigation.

public class ComplaintEvidence
{
    public int Id { get; set; }
    public int ComplaintId { get; set; }

    // Navigation reference back to the parent complaint
    public Complaint? Complaint { get; set; }

    public int UploadedById { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string StoredFilePath { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSizeBytes { get; set; }
    public string? Notes { get; set; }

    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
}