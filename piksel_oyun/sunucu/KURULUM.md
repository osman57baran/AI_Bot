# Turunç Abla'ya Claude bağlama

Toplam üç adım. Anahtarı kimseye gönderme, sohbete yazma, bu depoya koyma.

## 1. Claude anahtarı
1. https://platform.claude.com adresinde hesap aç.
2. Faturalandırma (Billing) kısmından küçük bir bakiye yükle. **Otomatik yüklemeyi (auto-reload) kapalı tut:** bakiye bitince harcama kendiliğinden durur. En kesin sınır budur.
3. API Keys kısmından yeni anahtar oluştur ve kopyala.

## 2. Sunucu
1. https://dash.cloudflare.com adresinde ücretsiz hesap aç.
2. **Workers & Pages** kısmından yeni bir Worker oluştur (hazır "Hello World" ile), adı `turunc` olsun, yayınla.
3. **Edit code** de, içindeki her şeyi sil, `worker.js` dosyasının tamamını yapıştır, yayınla (Deploy).
4. **Storage & Databases > KV** kısmından `turunc-sayac` adında bir alan oluştur.
5. Worker'ın **Bindings** kısmından KV ekle: değişken adı `SAYAC`, alan `turunc-sayac`.
6. Worker'ın **Settings > Variables and Secrets** kısmından ekle: tür **Secret**, ad `ANTHROPIC_API_KEY`, değer 1. adımdaki anahtar. Yayınla.

## 3. Kontrol
Worker adresini (`https://turunc.....workers.dev`) tarayıcıda aç. `"hazir":true` yazıyorsa tamam. Adresi gönder, oyuna eklenecek. Adres gizli değildir, anahtar gizlidir.

## Ayarlar (isteğe bağlı değişkenler, türü Text)
| Ad | Boşsa | Anlamı |
|---|---|---|
| `MODEL` | `claude-haiku-5-5` | Sonnet için `claude-sonnet-5-6` |
| `KISI_GUNLUK` | `60` | Bir internet adresinden günlük mesaj |
| `GUNLUK_DOLAR` | `0.2` | Bir günde herkes için toplam harcama; geçilirse o gün yerel sohbet çalışır |

Sayaçlar yaklaşıktır: aynı anda gelen birkaç mesaj sınırı az aşabilir. Oyuncunun yazdıkları sunucuda saklanmaz, yalnızca cevap için Claude'a iletilir.
