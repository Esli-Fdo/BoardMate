namespace BoardMate.Api.Modules.Module2.Constants;

public static class MaintenanceConstants
{
    public const int MaxTitleLength = 150;

    public const int MaxDescriptionLength = 2000;

    public const int MaxUpdateMessageLength = 1000;

    public const int MaxImagePathLength = 500;

    // Maximum maintenance photo size: 5 MB
    public const long MaxImageSize = 5 * 1024 * 1024;

    // Private storage folder for maintenance photos
    public const string ImageStorageFolder =
        "PrivateUploads/Maintenance";
}