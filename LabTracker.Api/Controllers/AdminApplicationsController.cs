using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LabTracker.Api.Data;
using LabTracker.Api.Dtos;
using LabTracker.Api.Models;
using LabTracker.Api.Services;

namespace LabTracker.Api.Controllers
{
    [ApiController]
    [Authorize]   //bu controller'daki her uç giriş gerektirir
    [Route("api/admin")]
    public class AdminApplicationsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly FileStorage _storage;
        private readonly EmailService _email;
        private readonly IConfiguration _config;
        private readonly ILogger<AdminApplicationsController> _logger;

        public AdminApplicationsController(
            AppDbContext context,
            FileStorage storage,
            EmailService email,
            IConfiguration config,
            ILogger<AdminApplicationsController> logger)
        {
            _context = context;
            _storage = storage;
            _email = email;
            _config = config;
            _logger = logger;
        }

        //GET api admin applications (arama, durum ve tarih filtresi, sayfalama)
        [HttpGet("applications")]
        public async Task<ActionResult<PagedResult<ApplicationListItemDto>>> GetList(
            [FromQuery] string? search,
            [FromQuery] ApplicationStatus? status,
            [FromQuery] DateTime? from,
            [FromQuery] DateTime? to,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            if (page < 1 || pageSize < 1 || pageSize > 100)
                return BadRequest(new { message = "Sayfa numarası en az 1, sayfa boyutu 1-100 arasında olmalıdır." });

            var query = _context.Applications.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToUpperInvariant();
                query = query.Where(a => a.TrackingNumber.Contains(term));
            }

            if (status.HasValue)
                query = query.Where(a => a.Status == status.Value);

            if (from.HasValue)
            {
                var start = DateTime.SpecifyKind(from.Value.Date, DateTimeKind.Utc);
                query = query.Where(a => a.CreatedAt >= start);
            }

            if (to.HasValue)
            {
                var end = DateTime.SpecifyKind(to.Value.Date.AddDays(1), DateTimeKind.Utc);
                query = query.Where(a => a.CreatedAt < end);
            }

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderByDescending(a => a.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(a => new ApplicationListItemDto
                {
                    Id = a.Id,
                    TrackingNumber = a.TrackingNumber,
                    CreatedAt = a.CreatedAt,
                    ApplicantName = a.ApplicantName,
                    SampleType = a.SampleType,
                    Status = a.Status
                })
                .ToListAsync();

            return Ok(new PagedResult<ApplicationListItemDto>
            {
                Items = items,
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize
            });
        }

        //GET api-admin applications 5  (detay)
        [HttpGet("applications/{id:int}")]
        public async Task<ActionResult<ApplicationDetailDto>> GetDetail(int id)
        {
            var a = await _context.Applications
                .AsNoTracking()
                .AsSplitQuery()
                .Include(x => x.Documents)
                .Include(x => x.InfoRequests)
                .Include(x => x.History)
                .FirstOrDefaultAsync(x => x.Id == id);

            if (a == null)
                return NotFound(new { message = "Başvuru bulunamadı." });

            return Ok(new ApplicationDetailDto
            {
                Id = a.Id,
                TrackingNumber = a.TrackingNumber,
                ApplicantName = a.ApplicantName,
                Email = a.Email,
                Phone = a.Phone,
                SampleType = a.SampleType,
                SampleCount = a.SampleCount,
                RequestedAnalysis = a.RequestedAnalysis,
                Description = a.Description,
                Status = a.Status,
                CustomerMessage = a.CustomerMessage,
                SampleReceivedAt = a.SampleReceivedAt,
                HasCustomerReply = a.HasCustomerReply,
                CreatedAt = a.CreatedAt,
                UpdatedAt = a.UpdatedAt,
                Documents = a.Documents.OrderBy(d => d.UploadedAt).Select(d => new DocumentDto
                {
                    Id = d.Id,
                    InfoRequestId = d.InfoRequestId,
                    FileName = d.FileName,
                    Size = d.Size,
                    UploadedAt = d.UploadedAt
                }).ToList(),
                InfoRequests = a.InfoRequests.OrderBy(i => i.CreatedAt).Select(i => new InfoRequestDto
                {
                    Id = i.Id,
                    Message = i.Message,
                    CreatedAt = i.CreatedAt,
                    RespondedAt = i.RespondedAt,
                    ResponseMessage = i.ResponseMessage
                }).ToList(),
                History = a.History.OrderByDescending(h => h.ChangedAt).Select(h => new HistoryDto
                {
                    FromStatus = h.FromStatus,
                    ToStatus = h.ToStatus,
                    Note = h.Note,
                    ChangedBy = h.ChangedBy,
                    ChangedAt = h.ChangedAt
                }).ToList(),
                Report = a.ReportFileName == null ? null : new ReportInfoDto
                {
                    FileName = a.ReportFileName,
                    UploadedAt = a.ReportUploadedAt,
                    PublishedAt = a.ReportPublishedAt,
                    IsPublished = a.ReportPublishedAt != null
                }
            });
        }

        //GET api-admin-documents 3(ekli belgeyi indir)
        [HttpGet("documents/{id:int}")]
        public async Task<IActionResult> DownloadDocument(int id)
        {
            var doc = await _context.Documents.AsNoTracking().FirstOrDefaultAsync(d => d.Id == id);
            if (doc == null)
                return NotFound(new { message = "Belge bulunamadı." });

            var path = _storage.GetPath(doc.StoredFileName);
            if (!System.IO.File.Exists(path))
                return NotFound(new { message = "Dosya diskte bulunamadı." });

            return PhysicalFile(path, doc.ContentType, doc.FileName);
        }

        //POST api admin applications 5 status  (durum güncelle)
        [HttpPost("applications/{id:int}/status")]
        public async Task<IActionResult> UpdateStatus(int id, StatusUpdateDto dto)
        {
            var application = await _context.Applications.FindAsync(id);
            if (application == null)
                return NotFound(new { message = "Başvuru bulunamadı." });

            var target = dto.Status!.Value;

            if (target == ApplicationStatus.InfoRequested)
                return BadRequest(new { message = "Bilgi istemek için 'request-info' ucunu kullanın." });

            if (target == ApplicationStatus.ResultReady)
                return BadRequest(new { message = "'Sonuç Hazır' durumu yalnızca rapor yayımlanarak verilir." });

            if (!StatusRules.Allowed[application.Status].Contains(target))
                return BadRequest(new
                {
                    message = $"'{StatusRules.Labels[application.Status]}' durumundan '{StatusRules.Labels[target]}' durumuna geçilemez."
                });

            //numune teslim tarihi verilmezse bugün gelecekte olamaz
           if (target == ApplicationStatus.SampleReceived)
            {
                var receivedDate = (dto.SampleReceivedAt ?? DateTime.UtcNow).Date;
                if (receivedDate > DateTime.UtcNow.Date.AddDays(1))
                    return BadRequest(new { message = "Teslim tarihi gelecekte olamaz." });

                application.SampleReceivedAt = receivedDate;
            }

            var message = string.IsNullOrWhiteSpace(dto.Message)
                ? StatusRules.DefaultMessages[target]
                : dto.Message.Trim();

            var staffEmail = User.FindFirstValue(ClaimTypes.Email) ?? "bilinmiyor";
            var previous = application.Status;

            application.Status = target;
             application.CustomerMessage = message;
            application.HasCustomerReply = false;
            application.UpdatedAt = DateTime.UtcNow;

            _context.StatusHistories.Add(new StatusHistory
            {
                SampleApplicationId = application.Id,
                FromStatus = previous,
                ToStatus = target,
                Note = message,
                ChangedBy = staffEmail
            });

            await _context.SaveChangesAsync();

            return Ok(new
            {
                application.Id,
                application.TrackingNumber,
                status = application.Status,
                customerMessage = application.CustomerMessage,
                application.SampleReceivedAt
            });
        }

        //POST api-admin-applications 5 request-info (müşteriden bilgi/belge iste)
        [HttpPost("applications/{id:int}/request-info")]
        public async Task<IActionResult> RequestInfo(int id, RequestInfoDto dto)
        {
            var application = await _context.Applications.FindAsync(id);
            if (application == null)
                return NotFound(new { message = "Başvuru bulunamadı." });

            var allowedFrom = new[]
            {
                ApplicationStatus.Received,
                ApplicationStatus.Processing,
                ApplicationStatus.SampleExpected
            };

            if (!allowedFrom.Contains(application.Status))
                return BadRequest(new { message = $"'{StatusRules.Labels[application.Status]}' durumunda bilgi istenemez." });

            var message = dto.Message.Trim();
            var token = TokenHelper.NewToken();
            var staffEmail = User.FindFirstValue(ClaimTypes.Email) ?? "bilinmiyor";
            var previous = application.Status;

            _context.InfoRequests.Add(new InfoRequest
            {
                SampleApplicationId = application.Id,
                Message = message,
                TokenHash = TokenHelper.Hash(token),
                ExpiresAt = DateTime.UtcNow.AddDays(14)
            });

            application.Status = ApplicationStatus.InfoRequested;
            application.CustomerMessage = message;
            application.HasCustomerReply = false;
            application.UpdatedAt = DateTime.UtcNow;

            _context.StatusHistories.Add(new StatusHistory
            {
                SampleApplicationId = application.Id,
                FromStatus = previous,
                ToStatus = ApplicationStatus.InfoRequested,
                Note = message,
                ChangedBy = staffEmail
            });

            await _context.SaveChangesAsync();

            var baseUrl = (_config["App:PublicBaseUrl"] ?? "http://localhost:3000").TrimEnd('/');
            var link = $"{baseUrl}/bilgi-gonder/{token}";

            var body =
                $"Merhaba {application.ApplicantName},\n\n" +
                $"{application.TrackingNumber} numaralı başvurunuz için laboratuvar sizden şu bilgiyi/belgeyi istiyor:\n\n" +
                $"{message}\n\n" +
                $"Açıklamanızı veya dosyanızı aşağıdaki bağlantıdan gönderebilirsiniz (14 gün geçerli):\n{link}";

            var emailSent = true;
            try
            {
                await _email.SendAsync(application.Email, "Başvurunuz için ek bilgi isteniyor", body);
            }
            catch (Exception ex)
            {
                emailSent = false;
                _logger.LogError(ex, "Bilgi isteme e-postası gönderilemedi: {TrackingNumber}", application.TrackingNumber);
            }

            return Ok(new
            {
                application.Id,
                application.TrackingNumber,
                status = application.Status,
                customerMessage = application.CustomerMessage,
                emailSent
            });
        }
    }
}