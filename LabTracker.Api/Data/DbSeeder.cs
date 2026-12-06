using Microsoft.EntityFrameworkCore;
using LabTracker.Api.Models;
using LabTracker.Api.Services;

namespace LabTracker.Api.Data
{
    public static class DbSeeder
    {
        private const string AdminEmail = "admin@lab.local";

        // Örnek "bilgi gönder" bağlantısı: http://localhost:3000/bilgi-gonder/demo-bilgi-kodu
        public const string DemoInfoToken = "demo-bilgi-kodu";

        public static async Task SeedAsync(AppDbContext context, FileStorage storage, IConfiguration config)
        {
            // 1) Örnek yetkili hesabı
            if (!await context.StaffUsers.AnyAsync())
            {
                context.StaffUsers.Add(new StaffUser
                {
                    Email = AdminEmail,
                    DisplayName = "Lab Yetkilisi",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!")
                });
                await context.SaveChangesAsync();
            }

            // 2) Örnek başvurular (bir kez eklenir)
            if (await context.Applications.AnyAsync(a => a.TrackingNumber.StartsWith("NMN-2026-DEMO")))
                return;

            var customerEmail = config["Seed:CustomerEmail"];
            if (string.IsNullOrWhiteSpace(customerEmail)) customerEmail = config["Email:From"];
            if (string.IsNullOrWhiteSpace(customerEmail)) customerEmail = "musteri@example.com";

            var now = DateTime.UtcNow;

            // DEMO01: yeni başvuru (personelin incelemesi için)
            var a1 = Create("NMN-2026-DEMO01", "Örnek Müşteri 1", SampleType.Water, 2,
                "pH, iletkenlik ve toplam sertlik", "Kuyu suyu numunesi.", customerEmail, now.AddDays(-1));

            // DEMO02: bilgi bekleniyor (müşteri bilgi gönderme bağlantısı için)
            var a2 = Create("NMN-2026-DEMO02", "Örnek Müşteri 2", SampleType.Soil, 3,
                "Azot, fosfor ve potasyum", "Tarla toprağı.", customerEmail, now.AddDays(-4));
            Move(a2, ApplicationStatus.InfoRequested,
                "Numune alım yerini ve tarihini belirten kısa bir açıklama gönderin.", now.AddDays(-3));
            a2.InfoRequests.Add(new InfoRequest
            {
                Message = "Numune alım yerini ve tarihini belirten kısa bir açıklama gönderin.",
                TokenHash = TokenHelper.Hash(DemoInfoToken),
                ExpiresAt = now.AddYears(1),
                CreatedAt = now.AddDays(-3)
            });

            // DEMO03: numune teslim alındı (analize alma ve rapor yükleme için)
            var a3 = Create("NMN-2026-DEMO03", "Örnek Müşteri 3", SampleType.Food, 1,
                "Mikrobiyolojik analiz", "Süt ürünü numunesi.", customerEmail, now.AddDays(-8));
            Move(a3, ApplicationStatus.SampleExpected, "Numunenizi laboratuvar adresine gönderin.", now.AddDays(-7));
            Move(a3, ApplicationStatus.SampleReceived, "Numuneniz teslim alındı.", now.AddDays(-5));
            a3.SampleReceivedAt = now.AddDays(-5).Date;

            // DEMO04: analizde, rapor yüklü ama yayımlanmamış (yayımlama denemesi için)
            var a4 = Create("NMN-2026-DEMO04", "Örnek Müşteri 4", SampleType.Water, 4,
                "Ağır metal analizi", "Sanayi atık suyu.", customerEmail, now.AddDays(-12));
            Move(a4, ApplicationStatus.SampleExpected, "Numunenizi laboratuvar adresine gönderin.", now.AddDays(-11));
            Move(a4, ApplicationStatus.SampleReceived, "Numuneniz teslim alındı.", now.AddDays(-9));
            a4.SampleReceivedAt = now.AddDays(-9).Date;
            Move(a4, ApplicationStatus.InAnalysis, "Numuneniz analize alındı.", now.AddDays(-8));
            AttachReport(a4, storage, now.AddDays(-1), publishedAt: null);

            // DEMO05: sonuç hazır, rapor yayımlanmış (e-posta kodu ile indirme denemesi için)
            var a5 = Create("NMN-2026-DEMO05", "Örnek Müşteri 5", SampleType.Soil, 2,
                "pH ve organik madde", "Bahçe toprağı.", customerEmail, now.AddDays(-20));
            Move(a5, ApplicationStatus.SampleExpected, "Numunenizi laboratuvar adresine gönderin.", now.AddDays(-19));
            Move(a5, ApplicationStatus.SampleReceived, "Numuneniz teslim alındı.", now.AddDays(-17));
            a5.SampleReceivedAt = now.AddDays(-17).Date;
            Move(a5, ApplicationStatus.InAnalysis, "Numuneniz analize alındı.", now.AddDays(-16));
            AttachReport(a5, storage, now.AddDays(-3), publishedAt: now.AddDays(-2));
            Move(a5, ApplicationStatus.ResultReady, "Analiz sonuçlarınız hazır. Raporu indirebilirsiniz.", now.AddDays(-2));

            // DEMO06: kapatılmış başvuru
            var a6 = Create("NMN-2026-DEMO06", "Örnek Müşteri 6", SampleType.Food, 1,
                "Tahıl ürünü nem analizi", null, customerEmail, now.AddDays(-30));
            Move(a6, ApplicationStatus.Closed,
                "Numune gönderilmediği için başvuru kapatıldı.", now.AddDays(-15));

            context.Applications.AddRange(a1, a2, a3, a4, a5, a6);
            await context.SaveChangesAsync();
        }

        private static SampleApplication Create(string trackingNumber, string name, SampleType type,
            int count, string analysis, string? description, string email, DateTime createdAt)
        {
            var app = new SampleApplication
            {
                TrackingNumber = trackingNumber,
                ApplicantName = name,
                Email = email,
                Phone = "05551112233",
                SampleType = type,
                SampleCount = count,
                RequestedAnalysis = analysis,
                Description = description,
                Status = ApplicationStatus.Received,
                CreatedAt = createdAt
            };
            app.History.Add(new StatusHistory
            {
                FromStatus = null,
                ToStatus = ApplicationStatus.Received,
                Note = "Başvuru alındı.",
                ChangedBy = "Müşteri",
                ChangedAt = createdAt
            });
            return app;
        }

        private static void Move(SampleApplication app, ApplicationStatus to, string note, DateTime at)
        {
            app.History.Add(new StatusHistory
            {
                FromStatus = app.Status,
                ToStatus = to,
                Note = note,
                ChangedBy = AdminEmail,
                ChangedAt = at
            });
            app.Status = to;
            app.CustomerMessage = note;
            app.UpdatedAt = at;
        }

        //örnek PDF'i her başvuru için ayrı bir kopya olarak uploads klasörüne koyar
        private static void AttachReport(SampleApplication app, FileStorage storage,
            DateTime uploadedAt, DateTime? publishedAt)
        {
            var source = Path.Combine(AppContext.BaseDirectory, "SeedData", "ornek-rapor.pdf");
            if (!File.Exists(source)) return;

            var storedName = Guid.NewGuid().ToString("N") + ".pdf";
            File.Copy(source, storage.GetPath(storedName));

            app.ReportStoredFileName = storedName;
            app.ReportFileName = "ornek-analiz-raporu.pdf";
            app.ReportUploadedAt = uploadedAt;
            app.ReportPublishedAt = publishedAt;
        }
    }
}
