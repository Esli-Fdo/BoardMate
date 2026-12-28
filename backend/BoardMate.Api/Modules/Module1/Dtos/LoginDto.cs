
using System.ComponentModel.DataAnnotations;

namespace BoardMate.Api.Modules.Module1.Dtos;

public class LoginDto
{
    [Required]
    [EmailAddress]
    [StringLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(128)]
    public string Password { get; set; } = string.Empty;

    public bool RememberMe { get; set; } = false;
}
