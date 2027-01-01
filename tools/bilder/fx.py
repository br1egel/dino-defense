"""Effects and marks from the sheets L09 to L19 and K-I in one picture of 8 x 8 cells with transparency: python fx.py <folder of the sheets> <assets>
 0- 3 fire             4- 7 claws in wood, stone, metal; bullet holes
 8-11 smoke           12 cracked ice, 13 pool of acid, 14 print of a raptor
16 scorch, 17 spatter, 18 19 smoke, 20-23 shot into wood, stone, earth, metal
24-28 column of water, 29 foam, 30 ring of the orbital weapon, 31 its glowing crater
32-34 orbital strike, 35 36 swirl of the black hole, 37-39 foot of a lightning bolt
40-43 muzzle fire, 44 45 railgun, 46 47 lightning gun, 48 49 cryo rifle, 50 51 flame thrower, 52 53 shot into water, 54 55 into snow; the rest is free"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S, A = sys.argv[1:3]; C = 256; full = lambda n: Image.open(f'{S}/{n}.png').convert('RGB').resize((1680, 945), Image.LANCZOS); T = Image.new('RGBA', (8*C, 8*C))
L11, L17 = full('L11'), full('L17')


def cell(i, im, box, kind, band=9.):
    a = np.asarray(im.crop(box).resize((C, C), Image.LANCZOS)).astype(float)/255
    yy, xx = np.mgrid[0:C, 0:C]/(C-1)*2-1; rr = np.hypot(xx, yy); feather = np.clip((1-rr)/.22, 0, 1)
    if kind in ('glow', 'flash'):   # only what shines: the brighter, the more solid; a flash leaves the drawn weapon out
        v = a.max(2); lo, k = (.50, .30) if kind == 'flash' else (.30, .45); al = np.clip((v-lo)/k, 0, 1)*feather**.7; a = np.clip((a-.168)/.832, 0, 1)/np.maximum(np.clip((v-.168)/.832, .05, 1), .35)[..., None]*np.clip(v, 0, 1)[..., None]; a = np.clip(a, 0, 1)
    elif kind == 'spray':             # white water on dark grey
        v = a.max(2); al = np.clip((v-.20)/.42, 0, 1); edge = np.clip((1-np.abs(xx))/.10, 0, 1)*np.clip((1+yy)/.06, 0, 1)*np.clip((1-yy)/.10, 0, 1); al = al*edge; a = np.clip((a-.168*(1-al[..., None]))/np.maximum(al[..., None], .25), 0, 1)
    elif kind == 'hole':              # a hit in the middle of a surface: soft towards the rim
        al = np.clip((.94-rr+.20*(nd.gaussian_filter(np.random.default_rng(i).random((C, C)), 7)-.5)*8)/.34, 0, 1)
    elif kind == 'mark':       # dark on white
        d = 1-a.min(2); al = np.clip((d-.06)/.14, 0, 1); al = nd.gaussian_filter(nd.grey_erosion(nd.grey_closing(al, 3), 3), .7); a = np.clip((a-(1-al[..., None]))/np.maximum(al[..., None], .3), 0, 1)
        if i == 4: al = al*np.clip(nd.gaussian_filter(nd.grey_closing(np.clip((a[..., 0]-a[..., 2]-.16)/.12, 0, 1), 9), 2)*1.3, 0, 1)   # only the torn wood, not the bark around it
        if i in (4, 5): al = al*np.clip((.98-(np.abs(xx)**3+np.abs(yy)**3)**(1/3)+(nd.gaussian_filter(np.random.default_rng(i).random((C, C)), 9)-.5)*3)/.30, 0, 1)
    else:                    # on dark grey: everything that differs from it, holes closed
        bg = np.array([.168, .168, .168]); d = np.abs(a-bg).max(2); al = nd.grey_closing(np.clip((d-.02)/.10, 0, 1), 15); al = nd.gaussian_filter(al, 2.5)*(np.clip((1-np.abs(xx))/.08, 0, 1)*np.clip((1-np.abs(yy))/.08, 0, 1))
        if kind == 'smoke': k = al > .5; v = a.mean(2); lo, hi = np.percentile(v[k], [3, 97]); a = np.repeat(np.clip((v-lo)/(hi-lo), 0, 1)[..., None], 3, 2)*.85+.10
    al = al*np.clip((band-np.abs(yy))/.08, 0, 1)
    if 40 <= i < 50:   # the drawn barrel behind the flash
        px = {48: .30, 49: .30}.get(i, .06); t, q = (xx-px)*.87+yy*.5, np.abs((yy)*.87-(xx-px)*.5); al = al*(1-np.clip(t/.10, 0, 1)*np.clip((.42-q)/.10, 0, 1)*(1 if i > 47 else np.clip((.95-a.min(2))/.25, 0, 1)))*np.clip((.72-rr)/.15, 0, 1)**(0 if i > 47 else 1)
    if 40 <= i < 48:   # centred, and the half that the barrel hid is taken from the other side
        cy, cx = nd.center_of_mass(al); o = (int(C/2-cy), int(C/2-cx), 0); al = nd.shift(al, o[:2]); a = nd.shift(a, o, mode='nearest'); f = al[::-1, ::-1]; u = np.clip((f-al)/.3, 0, 1)[..., None]; a = a*(1-u)+a[::-1, ::-1]*u; al = np.maximum(al, f)
    if i == 30: a[:C//2] = a[C//2:][::-1]; al[:C//2] = al[C//2:][::-1]
    T.paste(Image.fromarray((np.dstack([np.clip(a, 0, 1), al])*255).astype(np.uint8)), (i % 8*C, i//8*C))


sq = lambda cx, cy, r: (cx-r, cy-r, cx+r, cy+r)
cell(0, L11, sq(680, 290, 105), 'fire'); cell(1, L11, sq(405, 335, 80), 'fire'); cell(2, L17, sq(1200, 455, 120), 'fire'); cell(3, L11, sq(955, 300, 110), 'fire')
cell(8, L11, sq(1245, 290, 120), 'smoke'); cell(9, L11, sq(1530, 290, 125), 'smoke'); cell(10, L11, sq(1240, 715, 100), 'smoke'); cell(11, L11, sq(1525, 715, 105), 'smoke')
cell(16, full('K-I-5'), (20, 10, 1640, 935), 'mark'); cell(17, full('K-I-6'), (20, 10, 1640, 935), 'mark'); cell(18, L11, sq(955, 300, 110), 'smoke'); cell(19, L11, sq(960, 715, 100), 'smoke')

# marks: claws, holes, ice, prints
for i, n in ((4, 1), (5, 2), (6, 3), (7, 4), (12, 7)): im = Image.open(f'{S}/K-I-{n}.png').convert('RGB'); w, h = im.size; cell(i, im, (0, 0, w, h), 'mark')
L = {n: full(f'L{n:02d}') for n in (9, 10, 12, 14, 15, 16, 19)}; el = lambda cx, cy, r, f: (cx-r, cy-r*f, cx+r, cy+r*f)   # f: how flat a circle on the ground is drawn
cell(13, full('L18'), (870, 735, 1115, 825), 'hole'); cell(14, L[19], el(1555, 571, 62, .42), 'hole')
for k, (x, y) in enumerate(((1508, 78), (1502, 206), (1508, 337), (1509, 476))): cell(20+k, L[10], el(x, y, 46, .85), 'hole')
for k, x in enumerate((143, 400, 663, 945, 1237)): cell(24+k, L[12], sq(x, 455, 175), 'spray')
cell(29, L[12], el(1516, 585, 135, .36), 'spray'); cell(30, L[14], el(364, 611, 90, .30), 'glow'); cell(31, L[14], el(1514, 608, 120, .36), 'hole')
cell(32, L[14], sq(610, 520, 130), 'glow'); cell(33, L[14], sq(893, 480, 155), 'glow'); cell(34, L[14], sq(1202, 480, 150), 'fire')
cell(35, L[15], sq(640, 462, 118), 'glow'); cell(36, L[15], sq(1205, 462, 160), 'glow'); cell(37, L[16], sq(406, 655, 95), 'glow'); cell(38, L[16], sq(688, 655, 115), 'glow'); cell(39, L[16], sq(965, 645, 135), 'glow')
for k, (x, y, r) in enumerate(((407, 85, 60), (685, 78, 92), (963, 82, 95), (690, 238, 92), (415, 402, 68), (690, 402, 105), (695, 545, 105), (960, 545, 100), (680, 690, 105), (945, 690, 100), (660, 842, 100), (930, 842, 95))): cell(40+k, L[9], sq(x, y, r), 'flash' if k not in (8, 9) else 'spray', .55 if k > 7 else 9.)
for k, (x, y) in enumerate(((456, 590), (717, 590), (448, 712), (715, 712))): cell(52+k, L[10], sq(x, y, 105), 'spray', .62)
T.save(f'{A}/bild-fx.webp', 'WEBP', quality=84, method=6); print(os.path.getsize(f'{A}/bild-fx.webp')//1024, 'KB')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import fx_js; fx_js.pack(A)
