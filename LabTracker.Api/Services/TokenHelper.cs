using System.Security.Cryptography;
using System.Text;

namespace LabTracker.Api.Services
{
    public static class TokenHelper
    {
        //e-postadaki bağlantıda kullanılacak rastgele jeton
        public static string NewToken()
        {
            var bytes = RandomNumberGenerator.GetBytes(32);
            return Convert.ToBase64String(bytes).Replace('+', '-').Replace('/', '_').TrimEnd('=');
        }

        //veritabanına jetonun kendisi değil özeti yazılır
        public static string Hash(string token) =>
            Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
    }
}