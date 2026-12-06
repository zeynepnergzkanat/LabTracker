namespace LabTracker.Api.Services
{
    public static class UploadRules
    {
        public const int MaxSizeInMb = 10;
        public const int MaxReportSizeInMb = 25;

        public static bool IsAllowedDocument(IFormFile? file)
        {
            if (file == null) return true;

            var maxBytes = MaxSizeInMb * 1024 * 1024;
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            var allowed = new[] { ".pdf", ".jpg", ".jpeg", ".png" };

            return file.Length > 0
                && file.Length <= maxBytes
                && allowed.Contains(extension);
        }

        //Rapor yalnızca gerçek bir PDF olabilir
        public static bool IsValidPdfReport(IFormFile? file)
        {
            if (file == null || file.Length == 0) return false;
            if (file.Length > MaxReportSizeInMb * 1024 * 1024) return false;

            if (!string.Equals(Path.GetExtension(file.FileName), ".pdf", StringComparison.OrdinalIgnoreCase))
                return false;

            if (!string.Equals(file.ContentType, "application/pdf", StringComparison.OrdinalIgnoreCase))
                return false;

            //Uzantı yetmez dosya içeriği "%PDF-" ile başlamalı
            using var stream = file.OpenReadStream();
            var header = new byte[5];
            var read = stream.Read(header, 0, 5);
            return read == 5
                && header[0] == 0x25 && header[1] == 0x50 && header[2] == 0x44
                && header[3] == 0x46 && header[4] == 0x2D;
        }
    }
}