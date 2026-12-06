using System.Security.Cryptography;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LabTracker.Api.Data;
using LabTracker.Api.Dtos;
using LabTracker.Api.Models;
using LabTracker.Api.Services;

namespace LabTracker.Api.Controllers
{
    [ApiController]
    [Route("api/applications")]
    public class ApplicationsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly FileStorage _storage;
        private readonly EmailService _email;
        private readonly IConfiguration _config;
        private readonly ILogger<ApplicationsController> _logger;

        public ApplicationsController(
            AppDbContext context,
            FileStorage storage,
            EmailService email,
            IConfiguration config,
            ILogger<ApplicationsController> logger)
        {
            _context = context;
            _storage = storage;
            _email = email;
            _config = config;
            _logger = logger;
        }

        //POST applications api
        [HttpPost]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(12_000_000)]
        public async Task<ActionResult<ApplicationCreatedDto>> Create([FromForm] ApplicationCreateDto dto)
        {
            var application = new SampleApplication
            {
                TrackingNumber = await GenerateTrackingNumberAsync(),
                ApplicantName = dto.ApplicantName.Trim(),
                Email = dto.Email.Trim().ToLowerInvariant(),
                Phone = dto.Phone.Trim(),
                SampleType = dto.SampleType!.Value,
                SampleCount = dto.SampleCount,
                RequestedAnalysis = dto.RequestedAnalysis.Trim(),
                Description = string.IsNullOrWhiteSpace(dto.Description) ? null : dto.Description.Trim(),
                Status = ApplicationStatus.Received
            };

            application.History.Add(new StatusHistory
            {
                FromStatus = null,
                ToStatus = ApplicationStatus.Received,
                ChangedBy = "Müşteri"
            });

            if (dto.Document != null)
            {
                var storedName = await _storage.SaveAsync(dto.Document);

                application.Documents.Add(new ApplicationDocument
                {
                    FileName = Path.GetFileName(dto.Document.FileName),
                    StoredFileName = storedName,
                    ContentType = dto.Document.ContentType,
                    Size = dto.Document.Length
                });
            }

            _context.Applications.Add(application);
            await _context.SaveChangesAsync();

            var address = _config["Lab:SampleAddress"] ?? string.Empty;
            var instructions = _config["Lab:SampleInstructions"] ?? string.Empty;

            await SendConfirmationEmailAsync(application, address, instructions);

            var result = new ApplicationCreatedDto
            {
                TrackingNumber = application.TrackingNumber,
                ShippingAddress = address,
                Instructions = instructions
            };

            return StatusCode(StatusCodes.Status201Created, result);
        }

        private async Task SendConfirmationEmailAsync(SampleApplication application, string address, string instructions)
        {
            var body =
                $"Merhaba {application.ApplicantName},\n\n" +
                $"Başvurunuz alındı. Takip numaranız: {application.TrackingNumber}\n\n" +
                $"Numune gönderim adresi:\n{address}\n\n" +
                $"Talimatlar:\n{instructions}\n\n" +
                "Başvurunuzun durumunu takip numaranız ve e-posta adresinizle sorgulayabilirsiniz.";

            try
            {
                await _email.SendAsync(application.Email, "Numune başvurunuz alındı", body);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Başvuru e-postası gönderilemedi: {TrackingNumber}", application.TrackingNumber);
            }
        }

        //rastgele ve benzersiz takip numarası üretir
        private async Task<string> GenerateTrackingNumberAsync()
        {
            const string chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

            while (true)
            {
                var suffix = new string(Enumerable.Range(0, 6)
                    .Select(_ => chars[RandomNumberGenerator.GetInt32(chars.Length)])
                    .ToArray());

                var number = $"NMN-{DateTime.UtcNow.Year}-{suffix}";

                var exists = await _context.Applications.AnyAsync(a => a.TrackingNumber == number);
                if (!exists) return number;
            }
        }
    }
}