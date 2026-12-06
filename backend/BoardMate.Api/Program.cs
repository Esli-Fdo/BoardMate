using BoardMate.Api.Data;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;                         // NEW

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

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

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();                 // NEW: the interactive API test page
}
else
{
    // NEW: only redirect to https outside development (avoids the local warning)
    app.UseHttpsRedirection();
}

app.UseCors("Frontend");   // must come before UseAuthorization

app.UseAuthorization();

app.MapControllers();

app.Run();