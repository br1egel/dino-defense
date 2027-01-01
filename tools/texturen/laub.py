"""Foliage cards from the cut-out leaves of the artwork (N02, N03, N09, N13): python laub.py <artwork/blaetter> <assets/laub.js>
Every card: root in the middle of row 0, growing towards the last row, transparent ground. Order and names as in rebuildFoliageTextures of index.html."""
import sys, io, os, math, base64, json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
src, out = sys.argv[1:3]; S = 1024; rng = np.random.default_rng(3)
sheets = {k: np.asarray(Image.open(os.path.join(src, k+'.png')).convert('RGB'), np.float32)/255 for k in ('N09', 'N13')}


def cut(sheet, box, base, tip, key):
    """a piece of a sheet with its ground removed; base and tip give its direction"""
    x0, y0, x1, y1 = box; c = sheets[sheet][y0:y1, x0:x1]
    if key == 'white': a = np.clip((.95-c.min(-1))/.16, 0, 1)
    else: bg = np.linspace(0, 1, c.shape[1])[None, :, None]*0+.5; sat = c.max(-1)-c.min(-1); a = np.clip((sat-.055)/.05, 0, 1); a = np.maximum(a, np.clip((.36-c.mean(-1))/.06, 0, 1))
    k = nd.distance_transform_edt(a < .97, return_distances=False, return_indices=True); c = c[k[0], k[1]]        # the edge takes the colour of the leaf, not of the paper
    return np.dstack([c, a]), (base[0]-x0, base[1]-y0), (tip[0]-x0, tip[1]-y0)


def put(cv, sp, x, y, ang, L, wide=1, tone=(1, 1, 1), flip=False):
    """lays a piece on the card: root at x, y (0..1), direction ang (radians, pi/2 = along the card), length L"""
    im, b, t = sp; d = np.array(t, float)-b; l = np.hypot(*d); u = d/l; v = np.array([-u[1], u[0]])*(-1 if flip else 1); e = np.array([math.cos(ang), math.sin(ang)]); f = np.array([-e[1], e[0]])
    k = l/(L*S); r = int(L*S*1.35)+8; X0, X1, Y0, Y1 = (max(0, int(x*S)-r), min(S, int(x*S)+r), max(0, int(y*S)-r), min(S, int(y*S)+r)); yy, xx = np.mgrid[Y0:Y1, X0:X1]; p, q = xx-x*S, yy-y*S
    s, w = (p*e[0]+q*e[1])*k, (p*f[0]+q*f[1])*k/wide; sx, sy = b[0]+u[0]*s+v[0]*w, b[1]+u[1]*s+v[1]*w
    if k > 1.2: im = np.dstack([nd.gaussian_filter(im[..., c], k*.35) for c in range(4)])
    g = np.stack([nd.map_coordinates(im[..., c], [sy, sx], order=1, mode='constant', cval=0) for c in range(4)], -1); a = g[..., 3:]; R = cv[Y0:Y1, X0:X1]
    R[..., :3] = R[..., :3]*(1-a)+g[..., :3]*np.array(tone)*a; R[..., 3:] = np.maximum(R[..., 3:], a)


def finish(cv, avg, sharp=1.0):
    a = cv[..., 3]; c = cv[..., :3]
    if sharp: c = np.clip(c+(c-np.dstack([nd.gaussian_filter(c[..., k], 2.2) for k in range(3)]))*sharp, 0, 1)
    m = a > .5; lum = lambda q: (q**2.2)@[.25, .65, .1]; t = lum(np.array(avg)/255*1.12); c = np.clip(c*(t/lum(c[m]).mean())**(1/2.2), 0, 1)
    k = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); c = np.where(m[..., None], c, c[k[0], k[1]]); print('cover', round(float(m.mean()), 3)); return np.dstack([c, a])


J = lambda a, b: rng.uniform(a, b)
def tone(k, dry=0): return (k*(1+.35*dry), k, k*(1-.25*dry))


def branch():
    T = [cut('N09', *q, 'white') for q in (((18, 308, 268, 485), (22, 480), (262, 390)), ((832, 735, 1070, 922), (836, 918), (1050, 742)), ((1372, 728, 1668, 922), (1380, 915), (1650, 770)), ((10, 735, 265, 915), (52, 910), (250, 745)), ((305, 305, 540, 500), (308, 495), (535, 312)))]
    cv = np.zeros((S, S, 4), np.float32)
    for lay in range(3):
        put(cv, T[2], .5, 0, math.pi/2, .80, tone=tone(.5+.2*lay)) if lay == 0 else None
        for i in range(13):
            t = .03+i*.063; sd = 1 if i % 2 else -1; a = math.pi/2-sd*(1.05-t*.55+J(-.2, .2)); L = (.52-.18*lay)*(1-abs(t-.35)*.75)*J(.85, 1.1)
            put(cv, T[int(rng.choice([0, 1, 1, 0, 3, 4, 2]))], .5+J(-.02, .02)+math.cos(a)*lay*.13, t+math.sin(a)*lay*.10, a, L, tone=tone(.52+.24*lay+J(-.06, .10), J(-.2, .3)), flip=sd > 0)
        put(cv, T[1], .5, .48+.06*lay, math.pi/2+J(-.15, .15), .40-.04*lay, tone=tone(.6+.2*lay))
    return finish(cv, (46, 72, 28))


def needle():
    b = cut('N13', (1143, 12, 1668, 224), (1143, 62), (1660, 158), 'grey'); tw = cut('N13', (1375, 24, 1668, 190), (1395, 97), (1660, 158), 'grey'); cv = np.zeros((S, S, 4), np.float32)
    for lay in range(2):
        for i in range(19):
            t = .03+i*.049; sd = 1 if i % 2 else -1; L = (.50*(1-t)**.55+.05)*(1 if lay == 0 else .78); a = math.pi/2-sd*(1.02-t*.35+J(-.08, .08)); put(cv, tw, .5, t, a, L, 1.0, tone(.62+.34*lay+J(-.05, .05)), sd > 0)
    put(cv, b, .5, .02, math.pi/2, .62, .55, tone(1.0)); put(cv, tw, .5, .58, math.pi/2, .40, .8, tone(1.0)); return finish(cv, (34, 52, 34))


def palm():
    lf = cut('N09', (686, 340, 816, 386), (693, 381), (813, 347), 'white'); cv = np.zeros((S, S, 4), np.float32)
    for ps in range(2):
        for i in range(38):
            for sd in (-1, 1):
                t = .045+i/38*.90; env = math.sin(math.pi*min(1, .14+t*.86))**.55; L = .47*env*J(.86, 1); a = math.pi/2-sd*(1.02-t*.55+J(-.05, .05)); y = t+ps*.008
                if y+math.sin(a)*L > .99: L = (.99-y)/max(math.sin(a), .1)
                put(cv, lf, .5, y, a, max(L, .03), .42, tone(.66+.34*ps+J(-.10, .10), J(0, .75) if i > 24 or J(0, 1) < .15 else J(-.1, .2)), sd > 0)
    r = np.abs(np.arange(S)-S/2); w = 7-np.arange(S)/S*4.5; m = (r[None, :] < w[:, None]) & (np.arange(S)[:, None] < .96*S); cv[m] = [.50, .50, .24, 1]; cv[m & (np.arange(S)[None, :] > S/2+1)] = [.36, .37, .16, 1]; return finish(cv, (62, 88, 34), .6)


def fern():
    f = cut('N09', (866, 28, 1130, 284), (975, 279), (1120, 36), 'white'); cv = np.zeros((S, S, 4), np.float32); put(cv, f, .5, .0, math.pi/2, .985, 1.12, tone(1)); return finish(cv, (58, 92, 34), 1.8)


def broad():
    P = [((315, 38, 585, 298), (318, 295), (580, 45)), ((578, 535, 842, 710), (582, 705), (838, 565)), ((290, 745, 537, 922), (296, 918), (532, 778)), ((1095, 742, 1350, 925), (1120, 915), (1335, 775)), ((44, 38, 295, 288), (208, 100), (85, 280)), ((1155, 25, 1405, 236), (1300, 90), (1180, 284)), ((1402, 30, 1668, 288), (1408, 283), (1664, 36))]
    T = [cut('N09', *q, 'white') for q in P]; cv = np.zeros((S, S, 4), np.float32); yy, xx = np.mgrid[0:S, 0:S]/S
    for i, (k, x, y, a, L) in enumerate([(4, .32, .44, 2.2, .40), (5, .70, .46, .95, .40), (0, .50, .28, 1.50, .66), (3, .28, .26, 2.62, .36), (3, .72, .26, .52, .36), (1, .40, .40, 1.95, .44), (1, .62, .38, 1.15, .44), (2, .27, .12, 2.85, .30), (2, .73, .12, .30, .30), (5, .50, .26, 1.60, .38), (6, .58, .14, .78, .32), (1, .42, .10, 2.35, .32)]):
        d = np.array([x-.5, y]); l = np.hypot(*d); u = d/l; s = np.clip(((xx-.5)*u[0]+yy*u[1]), 0, l); m = np.hypot(xx-.5-u[0]*s, yy-u[1]*s) < .0052; cv[m] = [.30, .36, .14, 1]; put(cv, T[k], x, y, a, L, 1, tone(.58+.042*i, J(-.1, .2)), i % 2 == 0)
    return finish(cv, (48, 80, 32))


def pack(a, size, q):
    im = Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8), 'RGBA'); im = im if size == S else im.resize((size, size), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, alpha_quality=80); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()


if __name__ == '__main__':
    D = {f.__name__: f() for f in (branch, needle, palm, fern, broad)}
    for suf, size, q in (('', 1024, 76), ('-klein', 512, 70)):
        p = out.replace('.js', suf+'.js'); E = {k: pack(v, size, q) for k, v in D.items()}; open(p, 'w').write('/* built by tools/texturen/laub.py from the artwork */\nwindow.TK_LAUB='+json.dumps(E, separators=(',', ':'))+';\n'); print(p, os.path.getsize(p)//1024, {k: len(v)//1024 for k, v in E.items()})
    W = Image.new('RGB', (5*380, 380), (120, 140, 170))
    for i, v in enumerate(D.values()): a = Image.fromarray((v[::-1]*255).astype(np.uint8), 'RGBA').resize((376, 376)); W.paste(a, (i*380, 0), a)
    W.save('/tmp/w/laub.png')
