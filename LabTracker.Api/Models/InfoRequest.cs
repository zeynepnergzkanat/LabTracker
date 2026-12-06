namespace LabTracker.Api.Models
{
    public class InfoRequest
    {
        public int Id { get; set; }
        public int SampleApplicationId { get; set; }
        public SampleApplication? SampleApplication { get; set; }

        public string Message { get; set; } = string.Empty;   //personelin istediği bilgi
        public string TokenHash { get; set; } = string.Empty; //epostadaki bağlantının özeti
        public DateTime ExpiresAt { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? RespondedAt { get; set; }
        public string? ResponseMessage { get; set; }  //müşterinin cevabı
    }
}