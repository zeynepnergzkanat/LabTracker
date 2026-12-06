using LabTracker.Api.Models;

namespace LabTracker.Api.Services
{
    public static class StatusRules
    {
        //personelin bu uçtan başlatabileceği geçişler.
        //InfoRequested ve ResultReady ayrı uçlarla yapılır.
        public static readonly Dictionary<ApplicationStatus, ApplicationStatus[]> Allowed = new()
        {
            [ApplicationStatus.Received] = new[] { ApplicationStatus.SampleExpected, ApplicationStatus.Closed },
            [ApplicationStatus.Processing] = new[] { ApplicationStatus.SampleExpected, ApplicationStatus.Closed },
            [ApplicationStatus.InfoRequested] = new[] { ApplicationStatus.Closed },
            [ApplicationStatus.SampleExpected] = new[] { ApplicationStatus.SampleReceived, ApplicationStatus.Closed },
            [ApplicationStatus.SampleReceived] = new[] { ApplicationStatus.InAnalysis, ApplicationStatus.Closed },
            [ApplicationStatus.InAnalysis] = new[] { ApplicationStatus.Closed },
            [ApplicationStatus.ResultReady] = Array.Empty<ApplicationStatus>(),
            [ApplicationStatus.Closed] = Array.Empty<ApplicationStatus>()
        };

        public static readonly Dictionary<ApplicationStatus, string> Labels = new()
        {
            [ApplicationStatus.Received] = "Başvuru Alındı",
            [ApplicationStatus.Processing] = "İşleme Alındı",
            [ApplicationStatus.InfoRequested] = "Bilgi Bekleniyor",
            [ApplicationStatus.SampleExpected] = "Numune Bekleniyor",
            [ApplicationStatus.SampleReceived] = "Numune Teslim Alındı",
            [ApplicationStatus.InAnalysis] = "Analizde",
            [ApplicationStatus.ResultReady] = "Sonuç Hazır",
            [ApplicationStatus.Closed] = "Başvuru Kapatıldı"
        };

        //personel açıklama yazmazsa müşteriye gösterilen varsayılan metin
        public static readonly Dictionary<ApplicationStatus, string> DefaultMessages = new()
        {
            [ApplicationStatus.SampleExpected] = "Başvurunuz onaylandı. Lütfen numunenizi laboratuvara gönderin.",
            [ApplicationStatus.SampleReceived] = "Numuneniz laboratuvarımıza ulaştı.",
            [ApplicationStatus.InAnalysis] = "Numunenizin analizi başladı.",
            [ApplicationStatus.Closed] = "Başvurunuz kapatıldı."
        };
    }
}