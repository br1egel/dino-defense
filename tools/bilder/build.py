"""Pictures of the menus from the sheets M: python build.py <folder of the sheets> <assets>
title, pictures of the missions, backdrops, portraits of the animals, badges, and all icons in one picture with transparency"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
S, A = sys.argv[1:3]; op = lambda n: Image.open(f'{S}/{n}.png').convert('RGB'); tot = 0

full = lambda n: Image.open(f'{S}/{n}.png').convert('RGB').resize((1680, 945), Image.LANCZOS)


def save(im, n, q):
    global tot
    p = f'{A}/bild-{n}.webp'; im.save(p, 'WEBP', quality=q, method=6); tot += os.path.getsize(p); print(n, im.size, os.path.getsize(p)//1024, 'KB')


fit = lambda im, w: im.resize((w, round(im.height*w/im.width)), Image.LANCZOS)
save(fit(op('M01'), 1600), 'titel', 74); save(fit(op('M01-2'), 720), 'titel-hoch', 72)
for i in range(1, 15): save(fit(op(f'M02-{i}'), 960), f'mission{i}', 66)
t = Image.new('RGB', (7*256, 2*144)); [t.paste(op(f'M02-{i+1}').resize((256, 144), Image.LANCZOS), (i % 7*256, i//7*144)) for i in range(14)]; save(t, 'missionen', 72)
for i in (2, 6): save(fit(op(f'M09-{i}'), 1280), f'grund{i}', 68)      # shop, end of the campaign
m = full('M08'); save(fit(m.crop((255, 0, 1680, 945)), 1280), 'karte', 66)
# portraits: the head of the animal
t = Image.new('RGB', (7*200, 2*200))
for i in range(14): a = op(f'M03-{i+1}'); w = a.width; t.paste(a.crop((0, 0, w, w)).resize((200, 200), Image.LANCZOS), (i % 7*200, i//7*200))
save(t, 'tiere', 76)
# badges: round cut-outs
b = full('M10').convert('RGBA'); t = Image.new('RGBA', (6*160, 2*160)); r = 126
for i in range(12):
    cx, cy = (388, 680, 964, 1254)[i % 4], (214, 460, 704)[i//4]; c = b.crop((cx-r, cy-r, cx+r, cy+r)); a = np.asarray(c.convert('RGB')).astype(float); bg = np.median(a[:14, :14].reshape(-1, 3), 0)
    d = np.abs(a-bg).max(2); k = nd.binary_closing(d > 26, iterations=3); l, n = nd.label(k); s = np.bincount(l.ravel()); s[0] = 0; k = nd.binary_fill_holes(nd.binary_opening(l == s.argmax(), iterations=3))
    if i in (1, 3): yy, xx = np.mgrid[-r:r, -r:r]; k &= np.hypot(xx, yy) < (108, 0, 114)[i-1]
    c.putalpha(Image.fromarray((nd.gaussian_filter(k.astype(float), .9)*255).astype(np.uint8))); t.paste(c.resize((160, 160), Image.LANCZOS), (i % 6*160, i//6*160))
save(t, 'abzeichen', 80)
# icons: 15 weapons (M04), 14 things to build (M05), 10 states (M06); cells of 96 x 64, eight in a row
W, H, N = 96, 64, 8; cells = []
def pick(n, rows, edges):
    g = 255-np.asarray(full(n).convert('L')).astype(float); k = nd.binary_dilation(g > 110, iterations=2); l, c = nd.label(k); cen = nd.center_of_mass(k, l, range(1, c+1))
    for (y0, y1), E in zip(rows, edges):
        for x0, x1 in zip(E[:-1], E[1:]):
            ids = [i+1 for i, (y, x) in enumerate(cen) if y0 <= y < y1 and x0 <= x < x1]; m = np.isin(l, ids); ys, xs = np.where(m); q = Image.fromarray(np.where(m, g, 0)[ys.min():ys.max()+1, xs.min():xs.max()+1].clip(0, 255).astype(np.uint8))
            f = min((W-6)/q.width, (H-6)/q.height); q = q.resize((max(1, round(q.width*f)), max(1, round(q.height*f))), Image.LANCZOS); c_ = Image.new('L', (W, H)); c_.paste(q, ((W-q.width)//2, (H-q.height)//2)); cells.append(c_)
e = [0, 345, 675, 1012, 1340, 1680]; pick('M04', [(60, 340), (340, 590), (590, 940)], [e]*3)
pick('M05', [(60, 500), (500, 945)], [[0, 246, 484, 744, 992, 1232, 1512, 1680], [0, 190, 408, 634, 812, 1012, 1362, 1680]])
pick('M06', [(0, 480), (480, 945)], [[0, 370, 672, 1010, 1345, 1680], [0, 370, 588, 990, 1305, 1680]])
t = Image.new('LA', (N*W, -(-len(cells)//N)*H)); [t.paste(Image.merge('LA', (Image.new('L', (W, H), 255), c)), (i % N*W, i//N*H)) for i, c in enumerate(cells)]
save(t.convert('RGBA'), 'symbole', 90)
# stone plate behind the title, cut out
p = full('M07'); q = fit(p.crop((162, 8, 1502, 345)), 900).convert('RGBA'); k = Image.new('L', q.size); ImageDraw.Draw(k).polygon([(x/.75, y/.75) for x, y in ((5, 52), (30, 27), (75, 24), (90, 37), (262, 37), (275, 17), (320, 3), (365, 3), (415, 17), (425, 37), (585, 37), (600, 22), (650, 24), (669, 52), (673, 157), (2, 157))], fill=255)
q.putalpha(Image.fromarray((nd.gaussian_filter(np.asarray(k)/255., 2)*255).astype(np.uint8))); save(q, 'stein', 80)
print('KB', tot//1024, len(cells))
import fx_js; fx_js.pack(A)

