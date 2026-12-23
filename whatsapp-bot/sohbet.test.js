import assert from 'node:assert/strict'
import { test } from 'node:test'
import { komutuAyikla, sohbetOlustur } from './sohbet.js'

function sahte(yanit = {}) {
  const istekler = []
  return {
    istekler,
    messages: {
      create: async (istek) => {
        istekler.push(istek)
        return {
          stop_reason: 'end_turn',
          content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: `c${istekler.length}` }],
          ...yanit,
        }
      },
    },
  }
}
const temel = { sohbet: 's', kisi: 'k' }

test('komut tanıma', () => {
  assert.equal(komutuAyikla('/claude merhaba'), 'merhaba')
  assert.equal(komutuAyikla('/Claude\niki\nsatır'), 'iki\nsatır')
  assert.equal(komutuAyikla('/CLAUDE'), '')
  assert.equal(komutuAyikla('/claudemerhaba'), null)
  assert.equal(komutuAyikla('selam /claude'), null)
  assert.equal(komutuAyikla(undefined), null)
})

test('geçmiş hatırlanır, kişiler karışmaz, sıfırlanır', async () => {
  const client = sahte()
  const cevapla = sohbetOlustur({ client })
  const [a, b] = await Promise.all([cevapla({ ...temel, soru: 'bir' }), cevapla({ ...temel, soru: 'iki' })])
  assert.deepEqual([a, b], ['c1', 'c2'])
  assert.deepEqual(client.istekler[1].messages.map((m) => m.content), ['bir', 'c1', 'iki'])
  await cevapla({ ...temel, kisi: 'x', soru: 'üç' })
  assert.equal(client.istekler[2].messages.length, 1)
  await cevapla({ ...temel, soru: 'sıfırla' })
  await cevapla({ ...temel, soru: 'dört' })
  assert.equal(client.istekler[3].messages.length, 1)
})

test('limitler', async () => {
  let t = new Date(2026, 0, 1, 12).getTime()
  const client = sahte()
  const cevapla = sohbetOlustur({ client, kisiDakikaLimit: 1, gunlukLimit: 2, simdi: () => t })
  await cevapla({ ...temel, soru: 'a' })
  assert.match(await cevapla({ ...temel, soru: 'b' }), /hızlı/)
  t += 61_000
  await cevapla({ ...temel, soru: 'c' })
  t += 61_000
  assert.match(await cevapla({ ...temel, soru: 'd' }), /limiti doldu/)
  assert.equal(client.istekler.length, 2)
})

test('alıntı, boş soru ve ret', async () => {
  const client = sahte()
  const cevapla = sohbetOlustur({ client })
  await cevapla({ ...temel, soru: '', alinti: 'eski mesaj' })
  assert.match(client.istekler[0].messages[0].content, /eski mesaj/)
  assert.match(await cevapla({ ...temel, soru: '' }), /Örnek/)
  assert.equal(client.istekler.length, 1)
  const ret = sohbetOlustur({ client: sahte({ stop_reason: 'refusal', content: [] }) })
  assert.match(await ret({ ...temel, soru: 'x' }), /veremiyorum/)
})
