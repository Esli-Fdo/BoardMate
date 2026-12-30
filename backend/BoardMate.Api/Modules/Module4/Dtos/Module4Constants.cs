namespace BoardMate.Api.Modules.Module4.Dtos;

/// <summary>
/// Centralizes validation limits, pagination defaults, and calculation rules for Module 4.
/// Avoids hardcoded literal numbers inside DTOs and service logic.
/// </summary>
public static class Module4Constants
{
    public const int MinRating = 1;
    public const int MaxRating = 5;

    public const int MinCommentLength = 5;
    public const int MaxCommentLength = 1500;

    public const int MinReplyLength = 2;
    public const int MaxReplyLength = 1000;

    public const int DefaultPageNumber = 1;
    public const int DefaultPageSize = 10;
    public const int MaxPageSize = 50;

    public const int RatingDecimalPlaces = 1;
}