# BoardMate Backend

ASP.NET Core Web API for BoardMate, a boarding-place finder and rental management platform for university students.

**Stack:** C#, .NET 10, ASP.NET Core Web API (controllers), Entity Framework Core, PostgreSQL.

Frontend instructions are in `../frontend/README.md`.

---

## 1. Versions (everyone must use the same)

| Tool or package | Version | Notes |
|---|---|---|
| .NET SDK | 10.0.x (author: 10.0.400) | `dotnet --version` must print 10.x |
| Target framework | net10.0 | Set in `BoardMate.Api.csproj` |
| PostgreSQL | 17.x (author: 17.12) | Same **major** version (17) for everyone |
| `Npgsql.EntityFrameworkCore.PostgreSQL` | 10.0.4 | Do **not** use 11.x, it targets .NET 11 |
| `Microsoft.EntityFrameworkCore` | 10.0.15 | Comes with the Npgsql package |
| `Microsoft.EntityFrameworkCore.Design` | 10.0.15 | Must match EF Core exactly |
| `dotnet-ef` (local tool) | 10.0.15 | Pinned in `dotnet-tools.json` |
| `Microsoft.AspNetCore.OpenApi` | 10.0.11 | From the project template |
| `Scalar.AspNetCore` | 2.21.0 | API test page. 3.x is newer but very recent, so we stay on 2.x |

**Package rules**

1. All EF Core packages (`Microsoft.EntityFrameworkCore.*`, `dotnet-ef`) must have the **same version**. Mismatches cause confusing errors.
2. Always give a version: `dotnet add package <name> --version <x.y.z>`. Without it, NuGet installs the newest release, which may target a newer .NET.
3. Do not add or upgrade packages without telling the team. Package changes affect everyone.
4. After pulling a change that touches `BoardMate.Api.csproj`, run `dotnet build` once.

---

## 2. Ports and addresses

| What | Address |
|---|---|
| Backend API | http://localhost:5090 |
| React frontend | http://localhost:5173 |
| PostgreSQL | localhost, port 5432 |
| Database name | `boardmate` |
| Database user (local) | `postgres` |

| Useful URL | Purpose |
|---|---|
| http://localhost:5090/scalar/v1 | Interactive API test page (development only) |
| http://localhost:5090/openapi/v1.json | Machine-readable API description (development only) |
| http://localhost:5090/api/health | Is the API running? |
| http://localhost:5090/api/health/database | Can the API reach PostgreSQL? Should show `Connected` |

---

## 3. First-time setup

Run these once. Commands are for Git Bash on Windows.

**1. Install the requirements.** .NET SDK 10 and PostgreSQL 17 (installer from https://www.postgresql.org/download/windows/, tick Command Line Tools). Remember your `postgres` password. It is private, so never share or commit it.

**2. Create your local database** (it asks for your `postgres` password):

```bash
"/c/Program Files/PostgreSQL/17/bin/psql" -U postgres -h localhost -c "CREATE DATABASE boardmate;"
```

**3. Store your connection string as a user secret.** It is saved outside the repository, so your password can never be committed. Run from `backend/BoardMate.Api` (the folder that contains `BoardMate.Api.csproj`):

```bash
cd BoardMate.Api
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=boardmate;Username=postgres;Password=YOUR_PASSWORD"
cd ..
```

Do not run `dotnet user-secrets init`. The project already has its `UserSecretsId`, and changing it would break secrets for the whole team.

**4. Restore the EF Core tool** (pinned in `dotnet-tools.json`). Run from `backend`:

```bash
dotnet tool restore
dotnet ef --version
```

The second command should print `10.0.15`.

**5. Run the API:**

```bash
dotnet run --project BoardMate.Api
```

**6. Check it works:** open http://localhost:5090/api/health/database. It should show `{"database":"Connected"}`. Then open http://localhost:5090/scalar/v1 to see the test page.

Secrets and `appsettings.json`: the real connection string overrides the empty-password placeholder in `appsettings.json`, but only in the Development environment. Never write a real password in `appsettings.json`.

---

## 4. Folder structure

```
backend/
├── BoardMate.slnx
├── dotnet-tools.json            Pins the dotnet-ef version
├── .gitignore                   Ignores bin/, obj/, local secrets
└── BoardMate.Api/
    ├── Program.cs               App startup: services, CORS, error handling, test page
    ├── appsettings.json         Non-secret settings (never put passwords here)
    ├── Common/                  Shared code: ApiResponse, GlobalExceptionHandler
    ├── Data/
    │   ├── AppDbContext.cs      The one shared database context
    │   └── Configurations/      One entity-configuration file per entity
    ├── Controllers/             Shared controllers only (HealthController)
    └── Modules/
        ├── Module1/ ... Module5/
            ├── Controllers/     Receive requests from the React app
            ├── Entities/        Classes that match database tables
            ├── Dtos/            Data going in and out of the API
            └── Services/        The business logic
```

**Work inside your own `Modules/ModuleX/` folder.** Shared files (`Program.cs`, `AppDbContext.cs`, `Common/`) change rarely and only by agreement with the team. Each of them has a marked section per module, so edit only your own section.

---

## 5. How the shared parts work

- **`AppDbContext`** is the one object that talks to the database. Add your tables to your own section of the file.
- **CORS:** the React app at http://localhost:5173 is allowed to call the API. Allowed origins are listed in `appsettings.json` under `Cors:AllowedOrigins`.
- **Error handling:** any unhandled exception becomes a clean JSON answer (`{ "success": false, "message": "..." }`) with status 500. The real message is shown only in Development, and in production the caller gets a generic message. Full details always go to the server log.
- **`ApiResponse<T>`** (in `Common/`) is the standard answer shape: `{ success, message, data }`.

---

## 6. Rules

1. **Never commit passwords or secrets.** Use user secrets, as in the setup above.
2. **Never push directly to `main` or `dev`.** Use a feature branch and a Pull Request into `dev`.
3. **Return the standard response.** Use `ApiResponse<T>`, so the React app always gets the same shape.
4. **Do not return entities directly.** Return DTOs, so the database shape stays separate from what the frontend sees.
5. **Keep controllers short.** Put logic in your module's `Services/`.
6. **Do not edit another module's files.** Ask the owner.
7. **Pull the latest `dev` before starting new work**, and merge it into your branch regularly.

**Naming**
- Entity: singular, for example `Payment`. Table property in `AppDbContext`: plural, `Payments`.
- DTO: ends in `Dto`, for example `PaymentDto`, `CreatePaymentDto`.
- Controller: plural and ends in `Controller`, for example `PaymentsController`. Route: `api/payments`.

**Status codes:** 200 OK, 201 Created, 400 invalid input, 404 not found, 409 conflict, 500 unexpected error (the handler does this).

---

## 7. Adding a feature (example for Module 5)

**1. Entity** in `Modules/Module5/Entities/Payment.cs`:

```csharp
namespace BoardMate.Api.Modules.Module5.Entities;

public class Payment
{
    public int Id { get; set; }
    public decimal Amount { get; set; }
    public string Status { get; set; } = "Pending";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
```

**2. Table:** add one line in your section of `Data/AppDbContext.cs` (and a `using` for your entity namespace):

```csharp
public DbSet<Payment> Payments => Set<Payment>();
```

**3. Configuration** in `Data/Configurations/PaymentConfiguration.cs` (found automatically, no registration needed):

```csharp
using BoardMate.Api.Modules.Module5.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BoardMate.Api.Data.Configurations;

public class PaymentConfiguration : IEntityTypeConfiguration<Payment>
{
    public void Configure(EntityTypeBuilder<Payment> builder)
    {
        builder.Property(p => p.Amount).HasPrecision(12, 2);
        builder.Property(p => p.Status).HasMaxLength(30).IsRequired();
    }
}
```

**4. Service** in `Modules/Module5/Services/PaymentService.cs`, registered in your section of `Program.cs`:

```csharp
builder.Services.AddScoped<PaymentService>();
```

**5. Controller** in `Modules/Module5/Controllers/PaymentsController.cs`:

```csharp
using BoardMate.Api.Common;
using BoardMate.Api.Modules.Module5.Services;
using Microsoft.AspNetCore.Mvc;

namespace BoardMate.Api.Modules.Module5.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly PaymentService _service;

    public PaymentsController(PaymentService service)
    {
        _service = service;
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var payment = await _service.GetByIdAsync(id);

        if (payment is null)
            return NotFound(ApiResponse<object>.Failed("Payment not found."));

        return Ok(ApiResponse<object>.Succeeded(payment));
    }
}
```

**6. Migration** (see below), then test the endpoint on the Scalar page.

---

## 8. Migrations

A migration is a generated file that describes a database change. Two people creating migrations at once is the most common cause of conflicts, so follow these rules:

1. **Pull the latest `dev` into your branch before you create a migration.**
2. **One migration per Pull Request**, with a clear name such as `Module5_AddPayments`.
3. **Never edit or delete a migration that is already in `dev`.** To fix a mistake, add a new migration.
4. **Merge migration PRs quickly.** Do not leave them open for days.
5. If your migration conflicts with someone else's after a merge, tell the team before resolving it. The usual fix is to remove your own migration, merge the latest `dev`, and create it again.

Commands, from the `backend` folder:

```bash
dotnet ef migrations add Module5_AddPayments --project BoardMate.Api
dotnet ef database update --project BoardMate.Api
```

After pulling a teammate's migration, run `dotnet ef database update --project BoardMate.Api` to bring your own database up to date.

To start over with an empty local database (this **deletes all your local data**):

```bash
dotnet ef database drop --project BoardMate.Api
dotnet ef database update --project BoardMate.Api
```

---

## 9. Git workflow

```bash
git checkout dev
git pull origin dev
git checkout -b feature/your-module-name
```

- Commit small and often, with messages like `feat(module5): add payments endpoint`.
- Open a Pull Request into `dev`. Do not merge your own work without a teammate looking at it, unless the team agrees otherwise.
- Never commit `bin/`, `obj/` or secrets. The `.gitignore` covers them. Check `git status` before every commit.

---

## 10. Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| `password authentication failed for user "postgres"` | The password in your user secret is wrong. Run the `dotnet user-secrets set` command again |
| `Failed to connect to 127.0.0.1:5432` or connection refused | PostgreSQL is not running. Start the `postgresql-x64-17` service in Windows Services |
| `database "boardmate" does not exist` | Create it (setup step 2) |
| `/api/health/database` shows `Unreachable` | Same causes as the three rows above. The terminal log explains which one |
| `Address already in use` on port 5090 | Another copy of the API is still running. Stop it with `Ctrl+C`, or close that terminal |
| `dotnet ef` not found | Run `dotnet tool restore` from the `backend` folder |
| EF Core version errors after adding a package | The EF Core packages have different versions. Make them identical |
| `psql` is not recognised | Use the full path in quotes, or add `C:\Program Files\PostgreSQL\17\bin` to your PATH |
| CORS error in the browser console | The frontend address is not in `Cors:AllowedOrigins` in `appsettings.json` |
| The `Cors:AllowedOrigins` fix has no effect | Restart the API, since settings are read at startup |
| `LF will be replaced by CRLF` warning in Git | Harmless Windows line-ending notice, ignore it |
| `Deletion of directory '.git/refs/...' failed. Should I try again?` | Harmless Windows housekeeping. Answer `n` |

---

## 11. Not done yet

- Authentication (ASP.NET Core Identity and JWT) and roles: Module 1.
- PostGIS (location and distance searches): install it through PostgreSQL Stack Builder when a feature needs it.
- Automated tests.
- A baseline database migration.
- Deployment and production settings.