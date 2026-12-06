using FluentValidation;
using LabTracker.Api.Dtos;
using LabTracker.Api.Services;

namespace LabTracker.Api.Validators
{
    public class ApplicationCreateDtoValidator : AbstractValidator<ApplicationCreateDto>
    {
        public ApplicationCreateDtoValidator()
        {
            RuleFor(x => x.ApplicantName)
                .NotEmpty().WithMessage("Ad soyad veya kurum adı zorunludur.").MaximumLength(150).WithMessage("En fazla 150 karakter olabilir.");

            RuleFor(x => x.Email).NotEmpty().WithMessage("E-posta zorunludur.").EmailAddress().WithMessage("Geçerli bir e-posta adresi girin.")
                .MaximumLength(200);

            RuleFor(x => x.Phone).NotEmpty().WithMessage("Telefon zorunludur.")
                .Matches(@"^[0-9+()\-\s]{7,20}$").WithMessage("Geçerli bir telefon numarası girin.");

            RuleFor(x => x.SampleType).NotNull().WithMessage("Numune türü seçilmelidir.") .IsInEnum().WithMessage("Geçersiz numune türü.");

            RuleFor(x => x.SampleCount)
                .GreaterThanOrEqualTo(1).WithMessage("Numune adedi en az 1 olmalıdır.");

            RuleFor(x => x.RequestedAnalysis)
                .NotEmpty().WithMessage("Talep edilen analiz zorunludur.")
                .MaximumLength(500);

            RuleFor(x => x.Description) .MaximumLength(2000);

            RuleFor(x => x.Document)
                .Must(file => UploadRules.IsAllowedDocument(file))
                .WithMessage("Dosya PDF, JPG veya PNG olmalı ve en fazla 10 MB olmalıdır.");
        }
    }
}