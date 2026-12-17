#!/usr/bin/env python3
"""Fontları gömerek dist/index.html üretir."""
import base64, pathlib, time
root = pathlib.Path(__file__).parent
src = (root/'src/game.html').read_text()
f1 = base64.b64encode((root/'src/fonts/pixelify-latin.woff2').read_bytes()).decode()
f2 = base64.b64encode((root/'src/fonts/pixelify-latin-ext.woff2').read_bytes()).decode()
out = src.replace('__FONT_LATIN__', f1).replace('__FONT_EXT__', f2)
# Uygulama içi güncelleme için derleme numarası (APK bunu karşılaştırır)
i = out.index('>') + 1  # doctype'tan sonra
out = out[:i] + '<!--KIVI_BUILD:%d-->' % int(time.time()) + out[i:]
(root/'dist').mkdir(exist_ok=True)
(root/'dist/index.html').write_text(out)
print('dist/index.html', len(out))
assets = root/'android/app/src/main/assets'
assets.mkdir(parents=True, exist_ok=True)
(assets/'index.html').write_text(out)
print('android assets güncellendi')
