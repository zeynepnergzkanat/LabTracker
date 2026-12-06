namespace LabTracker.Api.Models
{
    public class ApplicationDocument
    {
        public int Id { get; set; }
        public int SampleApplicationId { get; set; }
        public SampleApplication? SampleApplication { get; set; }

        public int? InfoRequestId { get; set; }   //null ise ilk başvuruyla yüklenmiştir

        public string FileName { get; set; } = string.Empty;        //kullanıcının gördüğü ad
        public string StoredFileName { get; set; } = string.Empty;  //diskteki rastgele ad
        public string ContentType { get; set; } = string.Empty;
        public long Size { get; set; }
        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    }
}