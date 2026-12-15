namespace BoardMate.Api.Common;

// The standard shape of every API answer:
// { "success": true, "message": "...", "data": ... }
public class ApiResponse<T>
{
    public bool Success { get; set; }
    public string? Message { get; set; }
    public T? Data { get; set; }

    public static ApiResponse<T> Succeeded(T data, string? message = null)
    {
        return new ApiResponse<T> { Success = true, Data = data, Message = message };
    }

    public static ApiResponse<T> Failed(string message)
    {
        return new ApiResponse<T> { Success = false, Message = message };
    }
}