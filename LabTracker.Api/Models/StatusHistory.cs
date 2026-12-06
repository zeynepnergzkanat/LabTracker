namespace LabTracker.Api.Models
{
    public class StatusHistory
    {
        public int Id { get; set; }
        public int SampleApplicationId { get; set; }
        public SampleApplication? SampleApplication { get; set; }

        public ApplicationStatus? FromStatus { get; set; }  //ilk kayıtta boş
        public ApplicationStatus ToStatus { get; set; }
        public string? Note { get; set; }
        public string ChangedBy { get; set; } = string.Empty;//müşteri ya da personel epostası
        public DateTime ChangedAt { get; set; } = DateTime.UtcNow;
    }
}