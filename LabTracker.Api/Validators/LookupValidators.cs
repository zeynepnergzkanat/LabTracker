using FluentValidation;
using LabTracker.Api.Dtos;

namespace LabTracker.Api.Validators
{
    public class LookupRequestDtoValidator : AbstractValidator<LookupRequestDto>
    {
        public LookupRequestDtoValidator()
        {
            RuleFor(x => x.TrackingNumber).NotEmpty().WithMessage("Takip numarası zorunludur.");

            RuleFor(x => x.Email).NotEmpty().WithMessage("E-posta zorunludur.") .EmailAddress().WithMessage("Geçerli bir e-posta adresi girin.");
        }
    }
}