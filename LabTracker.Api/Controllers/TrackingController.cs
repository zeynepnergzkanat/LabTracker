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
    [Route("api/tracking")]
    public class TrackingController : ControllerBase
    {
        //hangisinin yanlış olduğunu belli etmeyen tek bir hata mesajı
        private const string NotFoundMessage = "Başvuru bulunamadı. Takip numarasını ve e-posta adresini kontrol edin.";

        private readonly AppDbContext _context;
        private readonly FileStorage _storage;
        private readonly EmailService _email;
        private readonly ILogger<TrackingController> _logger;

        public TrackingController(
            AppDbContext context,
            FileStorage storage,
            EmailService email,
            ILogger<TrackingController> logger)
        {
            _context = context;
            _storage = storage;
            _email = email;
            _logger = logger;
        }

        private async Task<SampleApplication?> FindAsync(string trackingNumber, string email)
        {
            var tn = trackingNumber.Trim().ToUpperInvariant();
            var mail = email.Trim().ToLowerInvariant();

            return await _context.Applications
                .FirstOrDefaultAsync(a => a.TrackingNumber == tn && a.Email == mail);
        }

        private static bool ReportAvailable(SampleApplication a) =>
            a.Status == ApplicationStatus.ResultReady
            && a.ReportPublishedAt != null
            && a.ReportStoredFileName != null;

        //POST tracking lookup api 
        [HttpPost("lookup")]
        public async Task<ActionResult<ApplicationStatusDto>> Lookup(LookupRequestDto dto)
        {
            var application = await FindAsync(dto.TrackingNumber, dto.Email);
            if (application == null)
                return NotFound(new { message = NotFoundMessage });

            return Ok(new ApplicationStatusDto
            {
                TrackingNumber = application.TrackingNumber,
                Status = application.Status,
                CustomerMessage = application.CustomerMessage,
                CreatedAt = application.CreatedAt,
                SampleReceivedAt = application.SampleReceivedAt,
                ReportAvailable = ReportAvailable(application)
            });
        }

        //POST api tracking report request-code (e-postaya tek kullanımlık kod gönder)
        [HttpPost("report/request-code")]
        public async Task<IActionResult> RequestCode(LookupRequestDto dto)
        {
            var application = await FindAsync(dto.TrackingNumber, dto.Email);
            if (application == null)
                return NotFound(new { message = NotFoundMessage });

            if (!ReportAvailable(application))
                return BadRequest(new { message = "Bu başvuru için yayımlanmış bir rapor yok." });

            //kod oluşturulalı 60 saniye geçmediyse bekletilir
            if (application.DownloadCodeExpiresAt != null
                && application.DownloadCodeExpiresAt.Value.AddMinutes(-10) > DateTime.UtcNow.AddSeconds(-60))
                return StatusCode(429, new { message = "Yeni kod için lütfen bir dakika bekleyin." });

            var code = RandomNumberGenerator.GetInt32(0, 1_000_000).ToString("D6");

            //kodun kendisi değil özeti saklanır
            application.DownloadCodeHash = TokenHelper.Hash($"{application.Id}:{code}");
            application.DownloadCodeExpiresAt = DateTime.UtcNow.AddMinutes(10);
            application.DownloadCodeAttempts = 0;
            await _context.SaveChangesAsync();

            var body =
                $"Merhaba {application.ApplicantName},\n\n" +
                $"{application.TrackingNumber} numaralı başvurunun sonuç raporunu indirmek için doğrulama kodunuz:\n\n" +
                $"{code}\n\n" +
                "Kod 10 dakika geçerlidir ve yalnızca bir kez kullanılabilir. " +
                "Bu işlemi siz başlatmadıysanız bu e-postayı dikkate almayın.";

            try
            {
                await _email.SendAsync(application.Email, "Rapor indirme doğrulama kodunuz", body);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Doğrulama kodu e-postası gönderilemedi: {TrackingNumber}", application.TrackingNumber);
                return StatusCode(502, new { message = "Doğrulama kodu e-postası gönderilemedi. Lütfen daha sonra tekrar deneyin." });
            }

            return Ok(new { message = "Doğrulama kodu başvuru e-postanıza gönderildi. Kod 10 dakika geçerlidir." });
        }

        //POST api-tracking-report-download  (kod doğruysa raporu indir)
        [HttpPost("report/download")]
        public async Task<IActionResult> DownloadReport(DownloadReportDto dto)
        {
            var application = await FindAsync(dto.TrackingNumber, dto.Email);
            if (application == null)
                return NotFound(new { message = NotFoundMessage });

            if (!ReportAvailable(application))
                return BadRequest(new { message = "Bu başvuru için yayımlanmış bir rapor yok." });

            if (application.DownloadCodeHash == null
                || application.DownloadCodeExpiresAt == null
                || application.DownloadCodeExpiresAt < DateTime.UtcNow)
                return BadRequest(new { message = "Kodun süresi dolmuş ya da kod istenmemiş. Yeni kod isteyin." });

            if (application.DownloadCodeAttempts >= 5)
                return BadRequest(new { message = "Çok fazla hatalı deneme. Yeni kod isteyin." });

            if (application.DownloadCodeHash != TokenHelper.Hash($"{application.Id}:{dto.Code.Trim()}"))
            {
                application.DownloadCodeAttempts++;
                await _context.SaveChangesAsync();
                return BadRequest(new { message = "Doğrulama kodu hatalı." });
            }

            //rapor bu başvuruya ait kayıttan okunuyor (başka başvurunun dosyası verilemez).
            var path = _storage.GetPath(application.ReportStoredFileName!);
            if (!System.IO.File.Exists(path))
                return NotFound(new { message = "Rapor dosyası bulunamadı." });

            //kod tek kullanımlık doğru girilince geçersiz kılınır
            application.DownloadCodeHash = null;
            application.DownloadCodeExpiresAt = null;
            application.DownloadCodeAttempts = 0;
            await _context.SaveChangesAsync();

            return PhysicalFile(path, "application/pdf", $"Sonuc-Raporu-{application.TrackingNumber}.pdf");
        }
    }
}