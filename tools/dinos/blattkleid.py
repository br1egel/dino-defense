"""Form and skin of an animal from ONE side view of its sheet.

A species gives SIDE: landmark pairs (z, y -> picture x, y) in the rest pose, near side, head left. `fit` bends the outline of
the finished sculpt onto the outline of the drawing (nearest points, a few rounds) and keeps the points found in blatt/<name>.npz.
From these points come both the last bend of the form (WARP of the species) and the place of every bit of skin (Kleid).

    python blattkleid.py <species> W          after sculpt,lowpoly; writes blatt/<name>.npz and W/fit.png

LEGS in the species' KLEID: boxes of the picture in which no outline is taken, because both legs stand there."""
import sys, os, numpy as np
from PIL import Image, ImageDraw
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
from scipy.ndimage import binary_dilation, binary_erosion, binary_fill_holes, label, gaussian_filter, map_coordinates, binary_opening
from common import *
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'blatt')


HOLES = {'plesio-seite.jpg': 2400}
def figure(path, bg=.075):
    """mask of the animal: everything that differs from the smooth grey ground"""
    a = np.asarray(Image.open(path).convert('RGB')).astype(float)/255; sat = a.max(2)-a.min(2); g = a.mean(2); edge = np.median(np.r_[g[:3].ravel(), g[:, :3].ravel(), g[:, -3:].ravel()])
    m = (sat > bg) | (g < edge-.28); m = binary_opening(m, iterations=1); h, n = label(binary_fill_holes(m) & ~m); z = np.bincount(h.ravel()) < HOLES.get(os.path.basename(path), 250); z[0] = False; m |= z[h]; l, n = label(m); s = np.bincount(l.ravel()); s[0] = 0; return l == s.argmax()


def outline(m):
    e = m & ~binary_erosion(m); y, x = np.nonzero(e); g = gaussian_filter(m.astype(float), 2.5); n = np.stack([np.gradient(g, axis=1)[e], np.gradient(g, axis=0)[e]], 1); n /= np.linalg.norm(n, axis=1)[:, None]+1e-9; return np.c_[x, y].astype(float), n


def raster(p, T, size): im = Image.new('L', size); D = ImageDraw.Draw(im); [D.polygon([tuple(q) for q in p[t]], fill=255) for t in T]; return np.asarray(im) > 0


def similar(K):
    """scale and place that carry the model onto the picture best: px = z0-k*z, py = g-k*y"""
    z, y, px, py = np.array(K, float).T; k = (np.cov(z, -px)[0, 1]+np.cov(y, -py)[0, 1])/(z.var(ddof=1)+y.var(ddof=1)); return k, (px+k*z).mean(), (py+k*y).mean()


def fit(name, W, rounds=6, reach=26):
    import importlib; SP = importlib.import_module(name); o = SP.KLEID; L = np.load(W+'/low.npz'); V, T = L['V'].astype(float), L['tri']; pic = f"{HERE}/{o['pic']}"; fg = figure(pic); im = Image.open(pic).convert('RGB'); S = fg.shape[::-1]
    K = np.array(SP.SIDE, float); A, B = K[:, :2], K[:, 2:]-np.array(o.get('origin', (0, 0))); ok = np.ones(S[::-1], bool)
    if 'more' in o and len(o['more']): m = np.array(o['more'], float); A, B = np.r_[A, m[:, :2]], np.r_[B, m[:, 2:]]
    for x0, y0, x1, y1 in o.get('legs', ()): ok[y0:y1, x0:x1] = False
    qp, qn = outline(fg); u = ok[qp[:, 1].astype(int), qp[:, 0].astype(int)]; qp, qn = qp[u], qn[u]; tr = cKDTree(qp); zy = V[:, [2, 1]]; exA = np.zeros((0, 2)); exB = np.zeros((0, 2)); keep = np.ones(len(T), bool)
    if 'skip' in o: keep = ~np.isin(L['kind'], o['skip'])
    for r in range(rounds+1):
        f = RBFInterpolator(np.r_[A, exA], np.r_[B, exB], smoothing=.002 if r else 1e-4, kernel='linear', neighbors=60); g = f(zy); m = raster(g, T[keep], S)
        if r == rounds: break
        p, n = outline(m); s = np.random.default_rng(r).permutation(len(p))[:500]; p, n = p[s], n[s]; u = ok[p[:, 1].astype(int), p[:, 0].astype(int)]; p, n = p[u], n[u]; d, i = tr.query(p, k=12, distance_upper_bound=reach); best = np.full(len(p), -1)
        for j in range(len(p)):
            c = [(d[j, a]*(2-n[j]@qn[i[j, a]]), i[j, a]) for a in range(12) if d[j, a] < reach and n[j]@qn[i[j, a]] > .75]
            if c: best[j] = min(c)[1]
        h = best >= 0; t2 = cKDTree(g); _, v = t2.query(p[h]); exA = zy[v]; exB = g[v]+(qp[best[h]]-p[h])*(.7 if r < rounds-1 else 1)
        w = [0]; [w.append(j) for j in range(1, len(exA)) if np.min(np.linalg.norm(exA[w]-exA[j], axis=1)) > .035]; exA, exB = exA[w], exB[w]
    k, z0, g0 = similar(np.c_[A, B]); g0 = o.get('ground', g0); iou = (m & fg).sum()/(m | fg).sum(); print(name, 'px per unit', round(k, 1), 'points', len(A), '+', len(exA), 'overlap', round(iou, 3))
    np.savez(f'{HERE}/{name}.npz', A=np.r_[A, exA], B=np.r_[B, exB], n=len(A), k=k, z0=z0, g=g0)
    e = binary_dilation(m, iterations=1) & ~binary_erosion(m, iterations=1); a = np.asarray(im).copy(); a[e] = (255, 0, 0); q, _ = outline(fg); a[q[:, 1].astype(int), q[:, 0].astype(int)] = (0, 90, 255); Image.fromarray(a).save(W+'/fit.png')


def bend(name, legs=(), wide=((-3, 3), (1, 1)), strength=1.):
    """the last bend of the form. legs: pairs (z, y -> z, y) for the legs, they come from the species, not from the drawing"""
    f = f'{HERE}/{name}.npz'
    if not os.path.exists(f): return None
    D = np.load(f); A, B = D['A'], D['B']; t = np.c_[(D['z0']-B[:, 0])/D['k'], (D['g']-B[:, 1])/D['k']]; t = A+(t-A)*strength; lo = min([p[1] for p in legs], default=-9); hi = max([p[1] for p in legs], default=-9)
    u = np.ones(len(A), bool)
    for z, y, *_ in legs: u &= np.hypot(A[:, 0]-z, A[:, 1]-y) > .07
    return Warp([(*a, *b) for a, b in zip(A[u], t[u])]+list(legs), wide)


class Kleid:
    """Skin from the side view alone: both halves the same. Where the skin looks up or down, the drawing is rolled over the back and
    under the belly instead of being drawn out into streaks. detail: further View with its pairs and weight function (head). flat: (picture, pairs (z, x), weight), a drawing from above, for flippers and wings."""
    def __init__(s, name, pic, tile, tile_box, tile_size, plain, eye, *, roll=.55, deep=.38, heads=(), res=420, under=1., limbs=None, origin=(0, 0), even=.35, clones=(), flat=None):
        from blattfarbe import View, Tile, Hide
        D = np.load(f'{HERE}/{name}.npz'); A, B = D['A'], D['B']; s.side = View(pic, [(*a, *b) for a, b in zip(A, B)], res, origin=origin, even=even, clones=clones, mask=figure(f'{HERE}/{pic}'), kernel='linear'); s.tile = Tile(tile, tile_box, tile_size); s.plain, s.eye, s.deep, s.roll, s.heads = plain, np.array(eye), deep, roll, [(View(p, q, 900), w) for p, q, w in heads]; s.under = under; s.flat = flat and (View(flat[0], flat[1], 420, mask=figure(f'{HERE}/{flat[0]}')), flat[2]); s.limbs = limbs; s.width = None; s.cache = None
    def prepare(s, V):
        z = V[:, 2]; b = np.linspace(z.min(), z.max(), 90); body = V[:, 1] > np.interp(z, b, [0]*90); i = np.clip(np.searchsorted(b, z)-1, 0, 88); w = np.array([np.abs(V[(i == j), 0]).max() if (i == j).any() else 0 for j in range(89)]); s.width = (b[:-1], gaussian_filter(w, 1))
    def where(s, p, n):
        x, y, z = p.T; w = np.interp(z, *s.width); up = n[:, 1]; off = s.roll*np.clip(w*.9-np.abs(x), 0, None)*np.sign(up)*ss(.35, .95, np.abs(up)); return z, y-off
    def mix3(s, p, n, get, rel=False):
        a, b = s.where(p, n); c = get(s.side, a, b); w = np.zeros(len(p))
        for v, f in s.heads: k = f(p, n); c = c+(get(v, p[:, 2], p[:, 1])-c)*k[:, None]; w = np.maximum(w, k)
        if s.flat: v, f = s.flat; k = f(p, n); g = get(v, p[:, 2], p[:, 0]); g = g[:, [1, 0, 2]] if rel else g; c = c+(g-c)*k[:, None]
        inner = ss(.15, .55, -n[:, 0])*(1-ss(.5, .8, np.abs(n[:, 1]))); return c, 1-.45*inner            # inner side of the legs: the drawing shows the outside, keep it weaker
    def half(s, P, N): f = np.where(P[:, 0] < 0, -1., 1.)[:, None]*[1, 0, 0]+[0, 1, 1]; return P*f, N*f, f
    def paint(s, P, N, rnd):
        from blattfarbe import grade
        if s.width is None: s.load()
        p, n, _ = s.half(P, N); d, k = s.mix3(p, n, lambda v, a, b: v.colour(a, b)); t = s.tile.colour(p, n); c = s.plain(P, N, rnd)*t; g = grade(d)*(1+(rnd-.5)*.12)[:, None]*(1+(t-1)*.35); return np.clip(c*s.under+(g-c*s.under)*k[:, None], .004, .8)
    def relief(s, P, N):
        if s.width is None: s.load()
        p, n, f = s.half(P, N)
        def get(v, a, b): g = v.slope(a, b); return np.c_[np.zeros(len(p)), g[:, 1], g[:, 0]]
        g, k = s.mix3(p, n, get, True); d = np.linalg.norm(mirror(p)-s.eye, axis=1); return (g*k[:, None]*s.deep+s.tile.slope(p, n)*.16)*np.clip((d-.02)/.02, 0, 1)[:, None]*f
    def load(s): s.prepare(np.load(sys.argv[2]+'/low.npz')['V'])


if __name__ == '__main__': fit(sys.argv[1], sys.argv[2])
