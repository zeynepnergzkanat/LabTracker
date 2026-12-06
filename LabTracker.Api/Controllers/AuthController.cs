using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LabTracker.Api.Data;
using LabTracker.Api.Dtos;
using LabTracker.Api.Services;

namespace LabTracker.Api.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly TokenService _tokenService;

        public AuthController(AppDbContext context, TokenService tokenService)
        {
            _context = context;
            _tokenService = tokenService;
        }

        //POST api-auth-login
        [HttpPost("login")]
        public async Task<ActionResult<LoginResponseDto>> Login(LoginDto dto)
        {
            var email = dto.Email.Trim().ToLowerInvariant();
            var user = await _context.StaffUsers.FirstOrDefaultAsync(u => u.Email == email);

            //hangisinin yanlış olduğunu belli etmeyen tek mesaj
            if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                return Unauthorized(new { message = "E-posta veya parola hatalı." });

            return Ok(new LoginResponseDto
            {
                Token = _tokenService.GenerateToken(user),
                DisplayName = user.DisplayName,
                Email = user.Email
            });
        }
    }
}