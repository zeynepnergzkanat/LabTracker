# LabTracker - Numune Başvuru ve Takip Uygulaması

Laboratuvar için iki taraflı web uygulaması. Müşteri hesap açmadan numune analizi başvurusu yapar, takip numarasıyla durumunu sorgular ve hazır olduğunda raporunu indirir. Yetkili personel yönetim panelinden başvuruları inceler, durumlarını günceller ve PDF raporu yayımlar.

## Teknolojiler

| Katman | Teknoloji |
|---|---|
| Arayüz | Next.js (App Router), React, TypeScript, Redux Toolkit, Tailwind CSS, Axios |
| API | .NET 8 Web API, Entity Framework Core 8, FluentValidation, JWT, Swagger, MailKit (SMTP) |
| Veritabanı | PostgreSQL 16 |
| Çalıştırma | Docker Compose (db, api, web) |

## Klasör yapısı

```
LabTracker/
├── docker-compose.yml
├── .env.example
├── LabTracker.Api/        .NET API (Controllers, Models, Data, Migrations, Services, SeedData)
└── labtracker-web/        Next.js arayüzü
```

## Hızlı başlangıç (Docker)

Gereken tek şey Docker Desktop.

1. `.env.example` dosyasını `.env` adıyla kopyalayıp doldurun (aşağıdaki "E-posta" bölümüne bakın).
2. Proje klasöründe çalıştırın:

   ```
   docker compose up --build
   ```

3. İlk açılışta veritabanı tabloları (EF Core migration) otomatik oluşur; örnek yetkili hesabı ve örnek başvurular eklenir.

| Adres | Ne |
|---|---|
| http://localhost:3000 | Müşteri ekranları |
| http://localhost:3000/yonetim | Personel paneli |
| http://localhost:5000/swagger | API belgeleri (Swagger) |

Durdurmak: `docker compose down` (veritabanını da silmek için `docker compose down -v`).

> 3000 ve 5000 numaralı portlar boş olmalıdır. Arayüzü `npm run dev` ile ayrıca çalıştırıyorsanız önce onu durdurun.

## Örnek yetkili hesabı

| | |
|---|---|
| E-posta | `admin@lab.local` |
| Parola | `Admin123!` |

## E-posta (gerçek SMTP)

E-postalar gerçek bir SMTP sunucusu üzerinden gider; tarayıcıda gösterilen bir test kutusu yoktur. Başvuru onayı, bilgi isteme, sonuç hazır ve rapor indirme kodu e-postaları gönderilir.

`.env` dosyasına kendi hesabınızı yazın:

```
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=kendi.adresiniz@gmail.com
EMAIL_PASSWORD=<uygulama şifresi>
SEED_CUSTOMER_EMAIL=kendi.adresiniz@gmail.com
```

- Gmail için normal şifre çalışmaz. 2 adımlı doğrulamayı açıp Google Hesabı > Güvenlik > Uygulama şifreleri bölümünden 16 haneli bir şifre üretin ve boşluksuz yazın.
- Başka bir e-posta servisine geçmek için yalnızca bu satırlar değişir (Outlook: `smtp.office365.com`, port 587).
- `SEED_CUSTOMER_EMAIL`, örnek başvuruların müşteri e-postasıdır. Rapor indirme kodu bu adrese gelir. Örnek veriler ilk açılışta eklendiği için ilk çalıştırmadan önce doldurun (sonradan değiştirmek için `docker compose down -v` ile veriyi sıfırlayın).
- Şifreler koda ya da repoya yazılmaz. `.env` dosyası `.gitignore` içindedir.

## Örnek veriler

İlk açılışta şu başvurular eklenir (müşteri e-postası `SEED_CUSTOMER_EMAIL`):

| Takip no | Durum | Ne için |
|---|---|---|
| `NMN-2026-DEMO01` | Başvuru Alındı | Personelin incelemesi |
| `NMN-2026-DEMO02` | Bilgi Bekleniyor | Müşteri bilgi gönderme: http://localhost:3000/bilgi-gonder/demo-bilgi-kodu |
| `NMN-2026-DEMO03` | Numune Teslim Alındı | Analize alma ve PDF rapor yükleme |
| `NMN-2026-DEMO04` | Analizde | Yüklü raporu yayımlama |
| `NMN-2026-DEMO05` | Sonuç Hazır | Raporu e-posta koduyla indirme |
| `NMN-2026-DEMO06` | Başvuru Kapatıldı | Kapatılmış başvuru örneği |

Örnek PDF rapor: `LabTracker.Api/SeedData/ornek-rapor.pdf`

## Demo akışı (başvurudan rapora)

1. **Başvuru:** Ana sayfa > Numune Başvurusu Yap > formu doldur. Takip numarası, gönderim adresi ve talimat gösterilir, e-posta gelir. Eksik/hatalı alanlarda hata alanın yanında çıkar, kayıt oluşmaz, girilenler korunur.
2. **Panel:** `/yonetim` > giriş > yeni başvuru "Başvuru Alındı" ile listede. Takip numarasıyla arama, durum ve tarih filtresi vardır.
3. **Bilgi isteme:** Detay > "Müşteriden bilgi / belge iste" (açıklama zorunlu) > müşteriye doğrulama bağlantılı e-posta gider ve durum "Bilgi Bekleniyor" olur.
4. **Müşteri cevabı:** E-postadaki bağlantıdan açıklama ve/veya dosya gönderilir. Durum "İşleme Alındı" olur; personel cevabı ve dosyayı detayda görür. Bağlantı tek kullanımlıktır.
5. **İlerletme:** Numune Bekleniyor > Numune Teslim Alındı (teslim tarihiyle) > Analizde. Her adım işlem geçmişine kullanıcı ve zamanla yazılır; müşteri "Başvuru Sorgula"da güncel durumu ve notu görür.
6. **Rapor:** Numune teslim alındıktan sonra PDF yüklenir. "Analizde" iken "Raporu Yayımla" ile durum "Sonuç Hazır" olur ve müşteriye e-posta gider.
7. **İndirme:** Müşteri takip no + e-posta ile sorgular > "Doğrulama Kodu Gönder" > e-postadaki 6 haneli kodla raporu indirir.

## Durumlar ve geçişler

Dokümandaki 7 durum kullanılır. Dokümanda tanımlı olmayan "müşteri istenen bilgiyi gönderince ne olacak" sorusunun yanıtı doğrultusunda başvuru yeni talep gibi **"İşleme Alındı"** durumuna alınır. Bu, eklenen tek durumdur.

```
Başvuru Alındı ─┬─> Numune Bekleniyor ─> Numune Teslim Alındı ─> Analizde ─(rapor yayımla)─> Sonuç Hazır
                ├─> Bilgi Bekleniyor ─(müşteri cevaplar)─> İşleme Alındı ─> Numune Bekleniyor / Kapatıldı
                └─> Başvuru Kapatıldı   (her aktif durumdan)
```

- "Bilgi Bekleniyor" ve "Başvuru Kapatıldı" için müşteriye gösterilecek açıklama zorunludur (sunucuda da denetlenir).
- "Sonuç Hazır" yalnızca raporu yayımlayarak elde edilir.
- Geçersiz geçişler sunucuda reddedilir.

## Güvenlik ve doğrulama

- Form doğrulaması sunucuda yapılır (FluentValidation): e-posta biçimi, zorunlu alanlar, numune türü, adet (tam sayı >= 1), dosya türü ve boyutu. Hatalar alan bazında döner ve arayüzde ilgili alanın yanında gösterilir.
- Sorgulamada takip no ve e-posta birlikte eşleşmelidir. Eşleşmezse tek tip genel mesaj döner, hangisinin yanlış olduğu belli edilmez.
- Yönetim uçları (`/api/admin/**`) JWT ile korunur. Girişsiz erişim 401 döner, panel giriş sayfasına yönlendirir. Parolalar BCrypt ile saklanır.
- Rapor yükleme yalnızca PDF kabul eder (uzantı, içerik türü ve `%PDF-` imzası denetlenir, en fazla 25 MB).
- Rapor indirme: rapor yayımlanmış olmalı ve e-postaya gelen 6 haneli tek kullanımlık kod doğrulanmalıdır. Kod 10 dakika geçerlidir, 5 hatalı denemede kilitlenir, yeni kod isteme 60 saniyede bir yapılabilir, veritabanında özeti (hash) saklanır.
- Bilgi gönderme bağlantısı tahmin edilemez rastgele bir jetondur: veritabanında yalnızca özeti saklanır, 14 gün geçerlidir, tek kullanımlıktır.
- Yüklenen dosyalar `uploads` klasöründe rastgele adla saklanır; kullanıcı adı diskte kullanılmaz.

## Docker'sız geliştirme (isteğe bağlı)

1. PostgreSQL çalıştırın (örnek): `docker run --name labdb -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=LabTrackerDb -p 5432:5432 -d postgres:16-alpine`
2. API sırlarını kullanıcı sırlarına yazın (proje klasöründe):

   ```
   dotnet user-secrets set "Jwt:Key" "en-az-32-karakterlik-bir-anahtar-yazin"
   dotnet user-secrets set "Email:User" "kendi.adresiniz@gmail.com"
   dotnet user-secrets set "Email:Password" "uygulama-sifresi"
   ```

3. API'yi çalıştırın (`dotnet run --launch-profile https`): https://localhost:7070/swagger
4. Arayüz: `labtracker-web` klasöründe `.env.local` dosyasına `NEXT_PUBLIC_API_URL=https://localhost:7070` yazıp `npm install` ve `npm run dev` çalıştırın: http://localhost:3000

Yerel çalıştırmada API'nin CORS ayarı yalnızca `http://localhost:3000` adresine izin verir.

## Testler (bonus)

- Arayüz: `cd labtracker-web && npm test`
