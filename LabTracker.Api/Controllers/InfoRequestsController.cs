using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LabTracker.Api.Data;
using LabTracker.Api.Dtos;
using LabTracker.Api.Models;
using LabTracker.Api.Services;

namespace LabTracker.Api.Controllers
{
    [ApiController]
    [Route("api/info-requests")]
    public class InfoRequestsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly FileStorage _storage;

        public InfoRequestsController(AppDbContext context, FileStorage storage)
        {
            _context = context;
            _storage = storage;
        }

        private async Task<InfoRequest?> FindByTokenAsync(string token)
        {
            var hash = TokenHelper.Hash(token.Trim());
            return await _context.InfoRequests
                .Include(i => i.SampleApplication)
                .FirstOrDefaultAsync(i => i.TokenHash == hash);
        }

        private static bool CanRespond(InfoRequest ir) =>
            ir.RespondedAt == null
            && ir.ExpiresAt > DateTime.UtcNow
            && ir.SampleApplication!.Status == ApplicationStatus.InfoRequested;

        //GET api/info-requests/{token}  (bağlantı açılınca istenen bilgiyi göster)
        [HttpGet("{token}")]
        public async Task<IActionResult> Get(string token)
        {
            var ir = await FindByTokenAsync(token);
            if (ir == null)
                return NotFound(new { message = "Bağlantı geçersiz." });

            return Ok(new
            {
                trackingNumber = ir.SampleApplication!.TrackingNumber,
                message = ir.Message,
                requestedAt = ir.CreatedAt,
                answered = ir.RespondedAt != null,
                expired = ir.ExpiresAt <= DateTime.UtcNow,
                canRespond = CanRespond(ir)
            });
        }

        //POST api/info-requests/{token}  (açıklama ve/veya dosya gönder)
        [HttpPost("{token}")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(55_000_000)]
        public async Task<IActionResult> Respond(string token, [FromForm] InfoResponseDto dto)
        {
            var ir = await FindByTokenAsync(token);
            if (ir == null)
                return NotFound(new { message = "Bağlantı geçersiz." });

            if (ir.RespondedAt != null)
                return BadRequest(new { message = "Bu istek için bilgi daha önce gönderildi." });

            if (ir.ExpiresAt <= DateTime.UtcNow)
                return BadRequest(new { message = "Bağlantının süresi dolmuş. Lütfen laboratuvarla iletişime geçin." });

            var application = ir.SampleApplication!;
            if (application.Status != ApplicationStatus.InfoRequested)
                return BadRequest(new { message = "Bu başvuru artık bilgi beklemiyor." });

            if (dto.Files != null)
            {
                foreach (var file in dto.Files)
                {
                    var storedName = await _storage.SaveAsync(file);
                    _context.Documents.Add(new ApplicationDocument
                    {
                        SampleApplicationId = application.Id,
                        InfoRequestId = ir.Id,
                        FileName = Path.GetFileName(file.FileName),
                        StoredFileName = storedName,
                        ContentType = file.ContentType,
                        Size = file.Length
                    });
                }
            }

            ir.RespondedAt = DateTime.UtcNow;
            ir.ResponseMessage = string.IsNullOrWhiteSpace(dto.Message) ? null : dto.Message.Trim();

            var previous = application.Status;
            application.Status = ApplicationStatus.Processing;
            application.HasCustomerReply = true;
            application.CustomerMessage = "Bilgi/belgeleriniz alındı. Başvurunuz yeniden inceleniyor.";
            application.UpdatedAt = DateTime.UtcNow;

            _context.StatusHistories.Add(new StatusHistory
            {
                SampleApplicationId = application.Id,
                FromStatus = previous,
                ToStatus = ApplicationStatus.Processing,
                Note = "Müşteri istenen bilgi/belgeyi gönderdi.",
                ChangedBy = "Müşteri"
            });

            await _context.SaveChangesAsync();

            return Ok(new { message = "Bilgileriniz alındı. Başvurunuz yeniden incelenecek." });
        }
    }
}