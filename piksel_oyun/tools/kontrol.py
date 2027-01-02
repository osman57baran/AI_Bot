#!/usr/bin/env python3
"""Saat başı kontrolü: yeni bölüm ve istekleri, silinen istekleri ve sıradakileri listeler. Hiçbir şey göndermez."""
import json, pathlib, urllib.request
K = pathlib.Path(__file__).resolve().parent.parent
ATLA = {'bmkca0yN0mkN', 'LhfBd6j4Vqgc'}

def ozet(s):
    """Oyundaki ozet() ile aynı."""
    M = 0xffffffff
    a, c = 0xdeadbeef, 0x41c6ce57
    for ch in s:
        q = ord(ch)
        a = ((a ^ q) * 2654435761) & M
        c = ((c ^ q) * 1597334677) & M
    a = (((a ^ (a >> 16)) * 2246822507) & M) ^ (((c ^ (c >> 13)) * 3266489909) & M)
    c = (((c ^ (c >> 16)) * 2246822507) & M) ^ (((a ^ (a >> 13)) * 3266489909) & M)
    n = 4294967296 * (2097151 & c) + a
    r = ''
    while n:
        n, k = divmod(n, 36)
        r = '0123456789abcdefghijklmnopqrstuvwxyz'[k] + r
    return r or '0'

def cek(t):
    u = f'https://ntfy.sh/kivi-{t}-7k3q9x/json?poll=1&since=all'
    for l in urllib.request.urlopen(u, timeout=25).read().decode().splitlines():
        m = json.loads(l)
        if m.get('event') == 'message':
            try: yield m['id'], m['time'], json.loads(m['message'])
            except ValueError: pass

if __name__ == '__main__':
    var = {x.get('id') for x in json.loads((K/'community.json').read_text())} | ATLA
    for i, z, o in cek('bolumler'):
        if i not in var: print('YENI BOLUM', i, z, json.dumps(o, ensure_ascii=False)[:4500])
    arsiv = json.loads((K/'requests.json').read_text())
    var = {x['id'] for x in arsiv} | ATLA
    msj = list(cek('istekler'))
    anahtar = {x['id']: x.get('k') for x in arsiv} | {i: o.get('k') for i, _, o in msj if 'text' in o}
    sil = {o['sil'] for _, _, o in msj if isinstance(o.get('sil'), str) and anahtar.get(o['sil']) and ozet(str(o.get('s'))) == anahtar[o['sil']]}
    for i, z, o in msj:
        if 'text' in o and i not in var:
            print('SILINDI (ekleme)' if i in sil else 'YENI ISTEK', i, z, json.dumps(o, ensure_ascii=False)[:600])
    for x in arsiv:
        if x['status'] == 'sirada': print('SAHIBI SILDI (yapma, listeden cikar)' if x['id'] in sil else 'SIRADA', x['id'], x['text'])
