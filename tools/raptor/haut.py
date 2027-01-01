"""The skins of the raptor's family for the game: python haut.py <alpha work dir> <spitter> <compy> <assets dir> -> assets/haut.js (colour only, form and relief come from assets/raptor.js)"""
import sys, io, json, base64
from PIL import Image
o = {}
for n, w in zip(('alpha', 'spucker', 'compy'), sys.argv[1:4]): b = io.BytesIO(); Image.open(w+'/albedo.png').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(b, 'WEBP', quality=84, method=6); o[n] = 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(); print(n, len(o[n])//1024, 'KB')
open(sys.argv[4]+'/haut.js', 'w').write('window.TK_HAUT='+json.dumps(o, separators=(',', ':'))+';\n')
