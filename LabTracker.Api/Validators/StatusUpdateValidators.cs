using FluentValidation;
using LabTracker.Api.Dtos;
using LabTracker.Api.Models;

namespace LabTracker.Api.Validators
{
    public class StatusUpdateDtoValidator : AbstractValidator<StatusUpdateDto>
    {
        public StatusUpdateDtoValidator()
        {
            RuleFor(x => x.Status).NotNull().WithMessage("Yeni durum seçilmelidir.")
                .IsInEnum().WithMessage("Geçersiz durum.");

            RuleFor(x => x.Message)
                .NotEmpty().WithMessage("Başvuruyu kapatırken müşteriye gösterilecek açıklama zorunludur.")
                .When(x => x.Status == ApplicationStatus.Closed);

            RuleFor(x => x.Message).MaximumLength(1000).WithMessage("Açıklama en fazla 1000 karakter olabilir.");
        }
    }
}