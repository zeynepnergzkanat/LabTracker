using Microsoft.AspNetCore.Identity.Data;

namespace LabTracker.Api.Models
{
    public class SampleApplication
    {
        public int Id { get; set; }
        public string TrackingNumber { get; set; } = string.Empty;

        public string ApplicantName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public SampleType SampleType { get; set; }
        public int SampleCount { get; set; }
        public string RequestedAnalysis { get; set; } = string.Empty;
        public string? Description { get; set; }

        public ApplicationStatus Status { get; set; } = ApplicationStatus.Received;
        public string? CustomerMessage { get; set; }   //müşteriye gösterilen açıklama
        public DateTime? SampleReceivedAt { get; set; }
        public bool HasCustomerReply { get; set; }

        // Rapor
        public string? ReportStoredFileName { get; set; }
        public string? ReportFileName { get; set; }
        public DateTime? ReportUploadedAt { get; set; }
        public DateTime? ReportPublishedAt { get; set; }

        // Rapor indirme kodu
        public string? DownloadCodeHash { get; set; }
        public DateTime? DownloadCodeExpiresAt { get; set; }
        public int DownloadCodeAttempts { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }

        public List<ApplicationDocument> Documents { get; set; } = new();
        public List<InfoRequest> InfoRequests { get; set; } = new();
        public List<StatusHistory> History { get; set; } = new();
    }
}