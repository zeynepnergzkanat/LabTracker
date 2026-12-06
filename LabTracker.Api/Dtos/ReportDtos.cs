namespace LabTracker.Api.Dtos
{
    public class ReportUploadDto
    {
        public IFormFile? File { get; set; }
    }

    public class DownloadReportDto
    {
        public string TrackingNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
    }
}