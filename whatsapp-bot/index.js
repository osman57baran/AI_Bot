import { existsSync } from 'node:fs'
import makeWASocket, {
  DisconnectReason,
  extractMessageContent,
  isJidBroadcast,
  isJidNewsletter,
  useMultiFileAuthState,
} from 'baileys'
import pino from 'pino'
import qrcode from 'qrcode-terminal'
import { hataMesaji, komutuAyikla, sohbetOlustur } from './sohbet.js'

if (existsSync('.env')) process.loadEnvFile('.env')
if (!process.env.ANTHROPIC_API_KEY) {
  console.error('ANTHROPIC_API_KEY yok. .env.example dosyasını .env adıyla kopyalayıp anahtarını yaz.')
  process.exit(1)
}

const cevapla = sohbetOlustur({
  model: process.env.MODEL || undefined,
  kisiDakikaLimit: Number(process.env.KISI_DAKIKA_LIMIT) || undefined,
  gunlukLimit: Number(process.env.GUNLUK_LIMIT) || undefined,
})

const baslangic = Math.floor(Date.now() / 1000)
const islenen = new Set() // aynı mesaj iki kez gelirse tekrar cevaplama
const gonderilen = new Map() // WhatsApp bir mesajı yeniden isterse diye
const logger = pino({ level: 'silent' })

function sinirla(koleksiyon, en = 500) {
  if (koleksiyon.size > en) koleksiyon.delete(koleksiyon.keys().next().value)
}

function metniAl(icerik) {
  const m = extractMessageContent(icerik)
  return m?.conversation || m?.extendedTextMessage?.text || m?.imageMessage?.caption || m?.videoMessage?.caption || ''
}

async function mesajiIsle(sock, msg) {
  const jid = msg.key.remoteJid
  if (!msg.message || !jid || isJidBroadcast(jid) || isJidNewsletter(jid)) return
  if (Number(msg.messageTimestamp) < baslangic) return // bot kapalıyken gelenleri atla

  const soru = komutuAyikla(metniAl(msg.message))
  if (soru === null) return // /claude ile başlamayan hiçbir mesaj işlenmez

  const kimlik = `${jid}|${msg.key.id}`
  if (islenen.has(kimlik)) return
  islenen.add(kimlik)
  sinirla(islenen)

  const alintiIcerik = extractMessageContent(msg.message)?.extendedTextMessage?.contextInfo?.quotedMessage
  const kisi = msg.key.fromMe ? 'ben' : msg.key.participant || jid

  let metin
  try {
    await sock.sendPresenceUpdate('composing', jid).catch(() => {})
    metin = await cevapla({ sohbet: jid, kisi, soru, alinti: alintiIcerik ? metniAl(alintiIcerik) : '' })
  } catch (hata) {
    console.error('Claude hatası:', hata.message)
    metin = hataMesaji(hata)
  }
  const giden = await sock.sendMessage(jid, { text: `🤖 ${metin}` }, { quoted: msg })
  if (giden?.key.id) {
    gonderilen.set(giden.key.id, giden.message)
    sinirla(gonderilen)
  }
}

async function baglan() {
  const { state, saveCreds } = await useMultiFileAuthState('oturum')
  const sock = makeWASocket({
    auth: state,
    logger,
    markOnlineOnConnect: false, // telefonuna bildirim gelmeye devam etsin
    syncFullHistory: false,
    shouldSyncHistoryMessage: () => false,
    getMessage: async (key) => gonderilen.get(key.id),
  })

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      console.log('\nWhatsApp > Bağlı Cihazlar > Cihaz Bağla ile okut:\n')
      qrcode.generate(qr, { small: true })
    }
    if (connection === 'open') console.log('Bağlandı. /claude bekleniyor.')
    if (connection !== 'close') return

    const kod = lastDisconnect?.error?.output?.statusCode
    if ([DisconnectReason.loggedOut, DisconnectReason.forbidden, DisconnectReason.connectionReplaced].includes(kod)) {
      console.error(`Bağlantı kapandı (${kod}). Çıkış yapıldıysa "oturum" klasörünü silip yeniden başlat; bot başka yerde açıksa onu kapat.`)
      process.exit(1)
    }
    console.log(`Bağlantı koptu (${kod ?? '?'}), yeniden bağlanıyor...`)
    const bekle = kod === DisconnectReason.restartRequired ? 0 : 5000
    setTimeout(() => baglan().catch(cik), bekle)
  })

  sock.ev.on('messages.upsert', ({ messages, type }) => {
    // 'append': kendi telefonundan yazdıkların böyle gelebilir; eskiler zaman kontrolünde elenir
    if (type !== 'notify' && type !== 'append') return
    for (const msg of messages) {
      mesajiIsle(sock, msg).catch((hata) => console.error('Mesaj gönderilemedi:', hata.message))
    }
  })
}

function cik(hata) {
  console.error(hata)
  process.exit(1)
}

baglan().catch(cik)
