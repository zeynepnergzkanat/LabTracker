using LabTracker.Api.Models;

namespace LabTracker.Api.Dtos
{

    public class StatusUpdateDto
    {
        public ApplicationStatus? Status { get; set; }
        public string? Message { get; set; }            //müşteriye gösterilecek açıklama
        public DateTime? SampleReceivedAt { get; set; } //numune teslim tarihi
    }
    public class PagedResult<T>
    {
        public List<T> Items { get; set; } = new();
        public int TotalCount { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
    }

    public class ApplicationListItemDto
    {
        public int Id { get; set; }
        public string TrackingNumber { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public string ApplicantName { get; set; } = string.Empty;
        public SampleType SampleType { get; set; }
        public ApplicationStatus Status { get; set; }
    }

    public class DocumentDto
    {
        public int Id { get; set; }
        public int? InfoRequestId { get; set; }   //null ise ilk başvuruyla yüklenmiş
        public string FileName { get; set; } = string.Empty;
        public long Size { get; set; }
        public DateTime UploadedAt { get; set; }
    }

    public class InfoRequestDto
    {
        public int Id { get; set; }
        public string Message { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? RespondedAt { get; set; }
        public string? ResponseMessage { get; set; }
    }

    public class HistoryDto
    {
        public ApplicationStatus? FromStatus { get; set; }
        public ApplicationStatus ToStatus { get; set; }
        public string? Note { get; set; }
        public string ChangedBy { get; set; } = string.Empty;
        public DateTime ChangedAt { get; set; }
    }

    public class ReportInfoDto
    {
        public string FileName { get; set; } = string.Empty;
        public DateTime? UploadedAt { get; set; }
        public DateTime? PublishedAt { get; set; }
        public bool IsPublished { get; set; }
    }

    public class ApplicationDetailDto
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
        public ApplicationStatus Status { get; set; }
        public string? CustomerMessage { get; set; }
        public DateTime? SampleReceivedAt { get; set; }
        public bool HasCustomerReply { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }

        public List<DocumentDto> Documents { get; set; } = new();
        public List<InfoRequestDto> InfoRequests { get; set; } = new();
        public List<HistoryDto> History { get; set; } = new();
        public ReportInfoDto? Report { get; set; }
    }
}