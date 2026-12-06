using LabTracker.Api.Models;

namespace LabTracker.Api.Dtos
{
    public class LookupRequestDto
    {
        public string TrackingNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
    }

    public class ApplicationStatusDto
    {
        public string TrackingNumber { get; set; } = string.Empty;
        public ApplicationStatus Status { get; set; }
        public string? CustomerMessage { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? SampleReceivedAt { get; set; }
        public bool ReportAvailable { get; set; }
    }
}