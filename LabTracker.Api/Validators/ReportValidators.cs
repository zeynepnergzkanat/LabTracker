using FluentValidation;
using LabTracker.Api.Dtos;
using LabTracker.Api.Services;

namespace LabTracker.Api.Validators
{
    public class ReportUploadDtoValidator : AbstractValidator<ReportUploadDto>
    {
        public ReportUploadDtoValidator()
        {
            RuleFor(x => x.File)
                .NotNull().WithMessage("Bir PDF dosyası seçin.")
                .Must(file => UploadRules.IsValidPdfReport(file))
                .WithMessage("Yalnızca PDF dosyası yüklenebilir (en fazla 25 MB).");
        }
    }

    public class DownloadReportDtoValidator : AbstractValidator<DownloadReportDto>
    {
        public DownloadReportDtoValidator()
        {
            RuleFor(x => x.TrackingNumber).NotEmpty().WithMessage("Takip numarası zorunludur.");
            RuleFor(x => x.Email).NotEmpty().WithMessage("E-posta zorunludur.")
                .EmailAddress().WithMessage("Geçerli bir e-posta adresi girin.");
            RuleFor(x => x.Code).NotEmpty().WithMessage("Doğrulama kodu zorunludur.")
                .Matches(@"^\d{6}$").WithMessage("Kod 6 haneli bir sayı olmalıdır.");
        }
    }
}