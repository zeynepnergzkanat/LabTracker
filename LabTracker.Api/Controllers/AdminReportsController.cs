using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using LabTracker.Api.Data;
using LabTracker.Api.Dtos;
using LabTracker.Api.Models;
using LabTracker.Api.Services;

namespace LabTracker.Api.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/admin")]
    public class AdminReportsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly FileStorage _storage;
        private readonly EmailService _email;
        private readonly IConfiguration _config;
        private readonly ILogger<AdminReportsController> _logger;

        public AdminReportsController(
            AppDbContext context,
            FileStorage storage,
            EmailService email,
            IConfiguration config,
            ILogger<AdminReportsController> logger)
        {
            _context = context;
            _storage = storage;
            _email = email;
            _config = config;
            _logger = logger;
        }

        //POST api admin applications 5 report  (PDF rapor yükle, henüz yayımlanmaz) 
        [HttpPost("applications/{id:int}/report")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(27_000_000)]
        public async Task<IActionResult> Upload(int id, [FromForm] ReportUploadDto dto)
        {
            var application = await _context.Applications.FindAsync(id);
            if (application == null)
                return NotFound(new { message = "Başvuru bulunamadı." });

            if (application.ReportPublishedAt != null)
                return BadRequest(new { message = "Rapor zaten yayımlanmış, değiştirilemez." });

            if (application.Status != ApplicationStatus.SampleReceived
                && application.Status != ApplicationStatus.InAnalysis)
                return BadRequest(new { message = "Rapor yalnızca numune teslim alındıktan sonra yüklenebilir." });

            //yayımlanmamış eski taslak varsa silinir
            if (application.ReportStoredFileName != null)
                _storage.Delete(application.ReportStoredFileName);

            var storedName = await _storage.SaveAsync(dto.File!);

            application.ReportStoredFileName = storedName;
            application.ReportFileName = Path.GetFileName(dto.File!.FileName);
            application.ReportUploadedAt = DateTime.UtcNow;
            application.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                application.Id,
                fileName = application.ReportFileName,
                uploadedAt = application.ReportUploadedAt,
                published = false
            });
        }

        //GET api-admin-applications 5 report(personel yüklenen raporu görür)
        [HttpGet("applications/{id:int}/report")]
        public async Task<IActionResult> Download(int id)
        {
            var application = await _context.Applications.FindAsync(id);
            if (application?.ReportStoredFileName == null)
                return NotFound(new { message = "Rapor bulunamadı." });

            var path = _storage.GetPath(application.ReportStoredFileName);
            if (!System.IO.File.Exists(path))
                return NotFound(new { message = "Rapor dosyası diskte bulunamadı." });

            return PhysicalFile(path, "application/pdf", application.ReportFileName);
        }

        //POST api- admin-applications 5 report publish (raporu yayımla)
        [HttpPost("applications/{id:int}/report/publish")]
        public async Task<IActionResult> Publish(int id)
        {
            var application = await _context.Applications.FindAsync(id);
            if (application == null)
                return NotFound(new { message = "Başvuru bulunamadı." });

            if (application.ReportStoredFileName == null)
                return BadRequest(new { message = "Önce bir PDF rapor yükleyin." });

            if (application.ReportPublishedAt != null)
                return BadRequest(new { message = "Rapor zaten yayımlanmış." });

            if (application.Status != ApplicationStatus.InAnalysis)
                return BadRequest(new { message = "Rapor yalnızca 'Analizde' durumundaki başvuru için yayımlanabilir." });

            var message = "Sonuç raporunuz yayımlandı. Takip numaranız ve e-posta adresinizle sorgulayıp indirebilirsiniz.";
            var staffEmail = User.FindFirstValue(ClaimTypes.Email) ?? "bilinmiyor";
            var previous = application.Status;

            application.ReportPublishedAt = DateTime.UtcNow;
            application.Status = ApplicationStatus.ResultReady;
            application.CustomerMessage = message;
            application.HasCustomerReply = false;
            application.UpdatedAt = DateTime.UtcNow;

            _context.StatusHistories.Add(new StatusHistory
            {
                SampleApplicationId = application.Id,
                FromStatus = previous,
                ToStatus = ApplicationStatus.ResultReady,
                Note = "Sonuç raporu yayımlandı.",
                ChangedBy = staffEmail
            });

            await _context.SaveChangesAsync();

            var baseUrl = (_config["App:PublicBaseUrl"] ?? "http://localhost:3000").TrimEnd('/');
            var body =
                $"Merhaba {application.ApplicantName},\n\n" +
                $"{application.TrackingNumber} numaralı başvurunuzun sonuç raporu yayımlandı.\n\n" +
                $"Raporu indirmek için {baseUrl}/sorgula adresinde başvurunuzu sorgulayın ve " +
                "\"Sonuç Raporunu İndir\" düğmesini kullanın. İndirme öncesinde bu e-posta adresine " +
                "tek kullanımlık bir doğrulama kodu gönderilecektir.";

            var emailSent = true;
            try
            {
                await _email.SendAsync(application.Email, "Sonuç raporunuz hazır", body);
            }
            catch (Exception ex)
            {
                emailSent = false;
                _logger.LogError(ex, "Rapor yayım e-postası gönderilemedi: {TrackingNumber}", application.TrackingNumber);
            }

            return Ok(new
            {
                application.Id,
                application.TrackingNumber,
                status = application.Status,
                publishedAt = application.ReportPublishedAt,
                emailSent
            });
        }
    }
}