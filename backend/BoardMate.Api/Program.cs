using BoardMate.Api.Common;
using BoardMate.Api.Data;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using BoardMate.Api.Modules.Module5.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// ----- Module services: each member registers their own services below -----
// Example: builder.Services.AddScoped<PaymentService>();

// Module 1


// Module 2


// Module 3


// Module 4


// Module 5
builder.Services.AddScoped<
    ISystemSettingsService,
    SystemSettingsService>();


// Global error handling
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

// Allow the React app to call this API
var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? Array.Empty<string>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod());
});

builder.Services.AddOpenApi();

var app = builder.Build();

app.UseExceptionHandler();   // must be FIRST, so it can catch errors from everything below

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}
else
{
    app.UseHttpsRedirection();
}

app.UseCors("Frontend");   // must come before UseAuthorization

app.UseAuthorization();

app.MapControllers();

app.Run();