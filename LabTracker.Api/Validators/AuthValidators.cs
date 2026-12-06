using FluentValidation;
using LabTracker.Api.Dtos;

namespace LabTracker.Api.Validators
{
    public class LoginDtoValidator : AbstractValidator<LoginDto>
    {
        public LoginDtoValidator()
        {
            RuleFor(x => x.Email).NotEmpty().WithMessage("E-posta zorunludur.");
            RuleFor(x => x.Password).NotEmpty().WithMessage("Parola zorunludur.");
        }
    }
}