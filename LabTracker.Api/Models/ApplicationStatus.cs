namespace LabTracker.Api.Models
{
    public enum ApplicationStatus
    {
        Received, //başvuru alındı
        InfoRequested,  
        SampleExpected,//numune bekleniyor
        SampleReceived, 
        InAnalysis,     
        ResultReady,    
        Closed , //başvuru kapatıldı
         Processing   // işleme alındı müşteri istenen bilgiyi gönderdi, personel tekrar inceleyecek
    }

    public enum SampleType
    {
        Water,
        Soil,
        Food
    }
}