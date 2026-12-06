using MailKit;
using MailKit.Net.Smtp;
using MimeKit;
using MailKit.Security;
namespace LabTracker.Api.Services
{
    public class EmailService
    {
        private readonly IConfiguration _config;

        public EmailService(IConfiguration config)
        {
            _config = config;
        }

         public async Task SendAsync(string toEmail, string subject, string body)
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(
                _config["Email:FromName"] ?? "Örnek Laboratuvar",
                _config["Email:From"]!));
            message.To.Add(MailboxAddress.Parse(toEmail));
            message.Subject = subject;
            message.Body = new TextPart("plain") { Text = body };

            using var client = new SmtpClient();
            client.Timeout = 20000;
            await client.ConnectAsync(
                _config["Email:Host"]!,
                int.Parse(_config["Email:Port"]!),
                SecureSocketOptions.StartTls);
            await client.AuthenticateAsync(_config["Email:User"]!, _config["Email:Password"]!);
            await client.SendAsync(message);
            await client.DisconnectAsync(true);
        }
    }
}