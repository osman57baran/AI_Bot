#!/usr/bin/env python3
"""tools/out/*.json bölümlerini src/game.html içindeki GENLV bloğuna yazar."""
import json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
src = root/'src/game.html'
data = {p.stem: json.loads(p.read_text()) for p in sorted((root/'tools/out').glob('*.json'))}
body = '{\n' + ',\n'.join(' %s:[\n%s]' % (k, ',\n'.join('  ' + json.dumps(c, separators=(',', ':')) for c in v)) for k, v in data.items()) + '\n}'
s = src.read_text()
s = re.sub(r'/\*GENLV_START\*/.*?/\*GENLV_END\*/', lambda m: '/*GENLV_START*/' + body + '/*GENLV_END*/', s, flags=re.S)
src.write_text(s)
print(len(data), 'bölüm yazıldı')
