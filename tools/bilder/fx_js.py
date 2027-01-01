"""Pictures that a shader or a CSS mask reads must not come from another file when the page is opened from the disk: they travel as text in assets/bilder.js.
pack(assets): every assets/bild-<name>.webp of NAMES is moved into it, the others stay as they are"""
import base64, os, re
NAMES = 'fx', 'symbole', 'himmel'
def pack(A):
    F = f'{A}/bilder.js'; D = dict(re.findall(r'(\w+):"([^"]+)"', open(F).read())) if os.path.exists(F) else {}
    for n in NAMES:
        p = f'{A}/bild-{n}.webp'
        if os.path.exists(p): D[n] = 'data:image/webp;base64,'+base64.b64encode(open(p, 'rb').read()).decode(); os.remove(p)
    open(F, 'w').write('// built by tools/bilder\nwindow.TK_BILD={'+','.join(f'{k}:"{v}"' for k, v in D.items())+'};\n')
