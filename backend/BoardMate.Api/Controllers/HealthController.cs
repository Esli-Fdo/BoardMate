using BoardMate.Api.Data;
using Microsoft.AspNetCore.Mvc;

namespace BoardMate.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly AppDbContext _db;

    // ASP.NET Core gives us the AppDbContext we registered in Program.cs
    public HealthController(AppDbContext db)
    {
        _db = db;
    }

    // GET /api/health  -> is the API itself running?
    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new { status = "Healthy" });
    }

    // GET /api/health/database  -> can the API reach PostgreSQL?
    [HttpGet("database")]
    public async Task<IActionResult> CheckDatabase()
    {
        var canConnect = await _db.Database.CanConnectAsync();

        if (canConnect)
        {
            return Ok(new { database = "Connected" });
        }

        return StatusCode(503, new { database = "Unreachable" });
    }
}