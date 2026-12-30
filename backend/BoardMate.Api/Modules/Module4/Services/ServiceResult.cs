namespace BoardMate.Api.Modules.Module4.Services;

// Carries a service operation's outcome, message, data, and HTTP status code back to controllers.
 public class ServiceResult<T>
{
    public bool Success { get; init; }
    public int StatusCode { get; init; }
    public string? Message { get; init; }
    public T? Data { get; init; }

    public static ServiceResult<T> Ok(T data, string? message = null) =>
        new() { Success = true, StatusCode = 200, Data = data, Message = message };

    public static ServiceResult<T> Created(T data, string? message = null) =>
        new() { Success = true, StatusCode = 201, Data = data, Message = message };

    public static ServiceResult<T> BadRequest(string message) =>
        new() { Success = false, StatusCode = 400, Message = message };

    public static ServiceResult<T> Forbidden(string message) =>
        new() { Success = false, StatusCode = 403, Message = message };

    public static ServiceResult<T> NotFound(string message) =>
        new() { Success = false, StatusCode = 404, Message = message };

    public static ServiceResult<T> Conflict(string message) =>
        new() { Success = false, StatusCode = 409, Message = message };
}