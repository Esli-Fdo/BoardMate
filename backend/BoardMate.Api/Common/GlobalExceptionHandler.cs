using Microsoft.AspNetCore.Diagnostics;

namespace BoardMate.Api.Common;

// Catches any exception that no controller handled, logs it,
// and sends the React app a clean JSON error instead of a crash page.
public class GlobalExceptionHandler : IExceptionHandler
{
    private readonly ILogger<GlobalExceptionHandler> _logger;
    private readonly IHostEnvironment _environment;

    public GlobalExceptionHandler(
        ILogger<GlobalExceptionHandler> logger,
        IHostEnvironment environment)
    {
        _logger = logger;
        _environment = environment;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        // The full details go to the server log only
        _logger.LogError(exception, "Unhandled error on {Method} {Path}",
            httpContext.Request.Method, httpContext.Request.Path);

        // The caller sees the real message only while developing.
        // In production it gets a generic message, so internal details never leak.
        var message = _environment.IsDevelopment()
            ? exception.Message
            : "An unexpected error occurred. Please try again later.";

        httpContext.Response.StatusCode = StatusCodes.Status500InternalServerError;
        await httpContext.Response.WriteAsJsonAsync(
            ApiResponse<object>.Failed(message), cancellationToken);

        return true;   // true = "I handled it, stop looking"
    }
}