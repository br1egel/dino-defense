"""Pictures that a shader or a CSS mask reads must not come from another file when the page is opened from the disk: they travel as text in assets/bilder.js"""
import base64, os
def pack(A):
    d = lambda n: 'data:image/webp;base64,'+base64.b64encode(open(f'{A}/bild-{n}.webp', 'rb').read()).decode()
    if all(os.path.exists(f'{A}/bild-{n}.webp') for n in ('fx', 'symbole')): open(f'{A}/bilder.js', 'w').write(f'// built by tools/bilder\nwindow.TK_BILD={{fx:"{d("fx")}",symbole:"{d("symbole")}"}};\n'); [os.remove(f'{A}/bild-{n}.webp') for n in ('fx', 'symbole')]
