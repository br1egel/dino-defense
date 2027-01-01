"""Fire, smoke and marks on the ground from the sheets L11, L17, K-I-5, K-I-6 in one picture of 4 x 3 cells with transparency: python fx.py <folder of the sheets> <assets>
row 1 fire, row 2 smoke, row 3 scorch mark, spatter, two more bits of smoke"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S, A = sys.argv[1:3]; C = 256; full = lambda n: Image.open(f'{S}/{n}.png').convert('RGB').resize((1680, 945), Image.LANCZOS); T = Image.new('RGBA', (4*C, 3*C))
L11, L17 = full('L11'), full('L17')


def cell(i, im, box, kind):
    a = np.asarray(im.crop(box).resize((C, C), Image.LANCZOS)).astype(float)/255
    if kind == 'mark':       # dark on white
        d = 1-a.min(2); al = np.clip((d-.06)/.14, 0, 1); al = nd.gaussian_filter(nd.grey_closing(al, 3), .6)
    else:                    # on dark grey: everything that differs from it, holes closed
        bg = np.array([.168, .168, .168]); d = np.abs(a-bg).max(2); al = nd.grey_closing(np.clip((d-.02)/.10, 0, 1), 15); al = nd.gaussian_filter(al, 2.5)
        if kind == 'smoke': k = al > .5; v = a.mean(2); lo, hi = np.percentile(v[k], [3, 97]); a = np.repeat(np.clip((v-lo)/(hi-lo), 0, 1)[..., None], 3, 2)*.85+.10
    T.paste(Image.fromarray((np.dstack([np.clip(a, 0, 1), al])*255).astype(np.uint8)), (i % 4*C, i//4*C))


sq = lambda cx, cy, r: (cx-r, cy-r, cx+r, cy+r)
cell(0, L11, sq(680, 290, 105), 'fire'); cell(1, L11, sq(405, 335, 80), 'fire'); cell(2, L17, sq(1200, 455, 120), 'fire'); cell(3, L11, sq(955, 300, 110), 'fire')
cell(4, L11, sq(1245, 290, 120), 'smoke'); cell(5, L11, sq(1530, 290, 125), 'smoke'); cell(6, L11, sq(1240, 715, 100), 'smoke'); cell(7, L11, sq(1525, 715, 105), 'smoke')
cell(8, full('K-I-5'), (20, 10, 1640, 935), 'mark'); cell(9, full('K-I-6'), (20, 10, 1640, 935), 'mark'); cell(10, L11, sq(955, 300, 110), 'smoke'); cell(11, L11, sq(960, 715, 100), 'smoke')
T.save(f'{A}/bild-fx.webp', 'WEBP', quality=84, method=6); print(os.path.getsize(f'{A}/bild-fx.webp')//1024, 'KB')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import fx_js; fx_js.pack(A)
