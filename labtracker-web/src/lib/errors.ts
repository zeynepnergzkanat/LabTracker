import axios from "axios";

export type FieldErrors = Record<string, string>;

// Sunucudan gelen doğrulama hatalarını { alanAdı: mesaj } biçimine çevirir.
// FluentValidation anahtarları PascalCase gelir ("ApplicantName"); formda camelCase kullanıyoruz.
// Alana bağlı olmayan hatalar "_form" anahtarına yazılır.
export function getFieldErrors(err: unknown): FieldErrors {
  const out: FieldErrors = {};
  if (axios.isAxiosError(err) && err.response?.status === 400) {
    const errors = err.response.data?.errors;
    if (errors && typeof errors === "object") {
      for (const [rawKey, value] of Object.entries(errors)) {
        const cleaned = rawKey.replace(/\[\d+\]/g, "").replace(/^\$\./, "");
        const key = cleaned
          ? cleaned.charAt(0).toLowerCase() + cleaned.slice(1)
          : "_form";
        if (!out[key]) {
          out[key] = Array.isArray(value) ? String(value[0]) : String(value);
        }
      }
    }
  }
  return out;
}

export function getErrorMessage(
  err: unknown,
  fallback = "Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin."
): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return "Sunucuya ulaşılamadı. API'nin çalıştığından emin olun.";
    }
    const data = err.response.data;
    if (data && typeof data === "object" && !(data instanceof Blob)) {
      if (typeof data.message === "string") return data.message;
      if (data.errors && typeof data.errors === "object") {
        const first = Object.values(data.errors)[0];
        if (Array.isArray(first) && first.length > 0) return String(first[0]);
      }
      if (typeof data.title === "string") return data.title;
    }
    if (err.response.status === 429) {
      return "Çok fazla istek gönderdiniz. Lütfen biraz bekleyin.";
    }
  }
  return fallback;
}

// responseType: "blob" ile yapılan isteklerde hata gövdesi de Blob gelir; önce metne çevrilir.
export async function getBlobErrorMessage(err: unknown): Promise<string> {
  if (axios.isAxiosError(err) && err.response?.data instanceof Blob) {
    try {
      const parsed = JSON.parse(await err.response.data.text());
      if (typeof parsed.message === "string") return parsed.message;
      if (parsed.errors && typeof parsed.errors === "object") {
        const first = Object.values(parsed.errors)[0];
        if (Array.isArray(first) && first.length > 0) return String(first[0]);
      }
    } catch {
      // gövde JSON değilse genel mesaja düşülür
    }
    return "İşlem gerçekleştirilemedi.";
  }
  return getErrorMessage(err);
}
