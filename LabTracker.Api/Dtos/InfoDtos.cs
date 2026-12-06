namespace LabTracker.Api.Dtos
{
    public class RequestInfoDto
    {
        public string Message { get; set; } = string.Empty;
    }

    public class InfoResponseDto
    {
        public string? Message { get; set; }
        public List<IFormFile>? Files { get; set; }
    }
}