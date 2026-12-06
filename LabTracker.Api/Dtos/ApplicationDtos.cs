using LabTracker.Api.Models;

namespace LabTracker.Api.Dtos
{
    public class ApplicationCreateDto
    {
        public string ApplicantName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public SampleType? SampleType { get; set; }
        public int SampleCount { get; set; }
        public string RequestedAnalysis { get; set; } = string.Empty;
        public string? Description { get; set; }
        public IFormFile? Document { get; set; }
    }

    public class ApplicationCreatedDto
    {
        public string TrackingNumber { get; set; } = string.Empty;
        public string ShippingAddress { get; set; } = string.Empty;
        public string Instructions { get; set; } = string.Empty;
    }
}