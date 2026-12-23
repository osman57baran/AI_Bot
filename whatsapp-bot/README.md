# WhatsApp Claude Botu

Biri sohbette `/claude soru` yazınca bot, Claude Haiku ile otomatik cevap verir.

## Kurulum

[Node.js](https://nodejs.org) 20.12 veya üstü gerekir.

1. `cd whatsapp-bot`
2. `npm install`
3. `.env.example` dosyasını `.env` adıyla kopyala, `ANTHROPIC_API_KEY=` karşısına anahtarını yaz.
4. `npm start`
5. Çıkan QR kodu WhatsApp > Bağlı Cihazlar > Cihaz Bağla ile okut.

Bot yalnızca bu program çalışırken cevap verir.

## Kullanım

- `/claude Fransa'nın başkenti neresi?`
- Bir mesajı yanıtlayıp `/claude bunu özetle`
- `/claude sıfırla`: kendi sohbet geçmişini siler

Özel sohbetlerde ve gruplarda, büyük/küçük harf fark etmeden çalışır. Her kişinin son 10 soru-cevabı, program kapanana kadar hatırlanır.

## Bilmen gerekenler

- WhatsApp'ın resmî API'si değil, [Baileys](https://github.com/WhiskeySockets/Baileys) kullanılır. WhatsApp numarayı kısıtlayabilir veya banlayabilir; yedek bir numara kullanmak daha güvenlidir.
- Sana yazabilen herkes botu kullanabilir ve ücret senin API hesabından düşer. Varsayılan limit kişi başı dakikada 5, toplam günde 200 sorudur; `.env` içinden değişir. Sayaçlar yeniden başlatınca sıfırlanır.
- `/claude` ile yazılan mesajlar ve alıntıladıkları mesaj Anthropic API'sine gönderilir. Diğer mesajlar gönderilmez.
- `.env` ve `oturum/` klasörünü kimseyle paylaşma: `oturum/` WhatsApp hesabına erişim verir.
