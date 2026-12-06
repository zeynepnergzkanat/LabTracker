using FluentValidation;
using LabTracker.Api.Dtos;
using LabTracker.Api.Services;

namespace LabTracker.Api.Validators
{
    public class RequestInfoDtoValidator : AbstractValidator<RequestInfoDto>
    {
        public RequestInfoDtoValidator()
        {
            RuleFor(x => x.Message).NotEmpty().WithMessage("Müşteriden istenen bilgiyi açıklayın.")
                .MaximumLength(1000).WithMessage("En fazla 1000 karakter olabilir.");
        }
    }

    public class InfoResponseDtoValidator : AbstractValidator<InfoResponseDto>
    {
        public InfoResponseDtoValidator()
        {
            RuleFor(x => x)
                .Must(x => !string.IsNullOrWhiteSpace(x.Message) || (x.Files != null && x.Files.Count > 0))
                .WithMessage("Bir açıklama yazın veya en az bir dosya ekleyin.");

            RuleFor(x => x.Message).MaximumLength(2000).WithMessage("Açıklama en fazla 2000 karakter olabilir.");

            RuleFor(x => x.Files)
                .Must(f => f == null || f.Count <= 5)
                .WithMessage("En fazla 5 dosya gönderebilirsiniz.");

            RuleForEach(x => x.Files)
                .Must(file => UploadRules.IsAllowedDocument(file))
                .WithMessage("Dosyalar PDF, JPG veya PNG olmalı ve en fazla 10 MB olmalıdır.");
        }
    }
}