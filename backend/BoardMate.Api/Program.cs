
using BoardMate.Api.Common;
using BoardMate.Api.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Scalar.AspNetCore;
using BoardMate.Api.Modules.Module1.Entities;
using Microsoft.AspNetCore.Identity;
using BoardMate.Api.Modules.Module1.Services;
using Npgsql;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// JWT Authentication
var jwtSettings = builder.Configuration.GetSection("Jwt");

var jwtKey = jwtSettings["Key"]
    ?? throw new InvalidOperationException("JWT Key is missing.");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,

        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],

        IssuerSigningKey = new SymmetricSecurityKey(
            Convert.FromBase64String(jwtKey)
        ),

        ClockSkew = TimeSpan.Zero
    };
});

// Database connection
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));


// ASP.NET Core Identity
builder.Services.AddIdentityCore<ApplicationUser>(options =>
{
    // User settings
    options.User.RequireUniqueEmail = true;

    // Password settings
    options.Password.RequiredLength = 8;
    options.Password.RequireDigit = true;
    options.Password.RequireLowercase = true;
    options.Password.RequireUppercase = true;
    options.Password.RequireNonAlphanumeric = true;

    // Account lockout settings
    options.Lockout.AllowedForNewUsers = true;
    options.Lockout.MaxFailedAccessAttempts = 5;
    options.Lockout.DefaultLockoutTimeSpan =
        TimeSpan.FromMinutes(15);
})
.AddRoles<IdentityRole>()
.AddEntityFrameworkStores<AppDbContext>()
.AddSignInManager()
.AddDefaultTokenProviders();

builder.Services.AddAuthorization();


// ----- Module services: each member registers their own services below -----
// Example: builder.Services.AddScoped<PaymentService>();

// Module 1
// Module 1
builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();

// Explicitly enabled local registration testing.

var registrationTestEnabled = builder.Configuration
    .GetValue<bool>("RegistrationTest:Enabled");

if (registrationTestEnabled)
{
    var testConnection = new NpgsqlConnectionStringBuilder(
        builder.Configuration.GetConnectionString(
            "DefaultConnection")

        ?? throw new InvalidOperationException(
            "Database connection is missing."));

    if (!builder.Environment.IsDevelopment() ||
        testConnection.Database != "boardmate_auth_tests" ||
        (testConnection.Host != "localhost" &&
         testConnection.Host != "127.0.0.1"))
    {
        throw new InvalidOperationException(
            "Registration testing requires the local test database.");
    }

    builder.WebHost.UseUrls("http://localhost:5090");

    builder.Services.AddScoped<
        IOtpDeliveryService, LocalTestOtpDeliveryService>();

    builder.Services.AddScoped<IOtpService, OtpService>();

    builder.Services.AddScoped<IAuthService, AuthService>();
}
// Module 2

// Module 3

// Module 4

// Module 5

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
if (registrationTestEnabled)
{
    app.Use(async (context, next) =>
    {
        var address = context.Connection.RemoteIpAddress;

        if (address == null ||
            !System.Net.IPAddress.IsLoopback(
                address.IsIPv4MappedToIPv6
                    ? address.MapToIPv4()
                    : address))
        {
            context.Response.StatusCode = 403;
            return;
        }

        await next();
    });
}

// Seed the default application roles
using (var scope = app.Services.CreateScope())
{
    var roleManager = scope.ServiceProvider
        .GetRequiredService<RoleManager<IdentityRole>>();

    await RoleSeeder.SeedAsync(roleManager);
}


app.UseExceptionHandler();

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

app.UseCors("Frontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
