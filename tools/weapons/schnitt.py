"""Parts cut out of a drawing: the outline of a sheet picture becomes a closed body, swollen from the edge to the middle, and carries the picture on both faces (material SHEET of kit.py).
cut(front picture, place, thick, back=None ...) ; place(px, row) -> the two coordinates in the plane, thick(d, px, row) -> half thickness at the distance d (pixels) from the edge"""
import numpy as np, kit
from kit import SHEET
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import Delaunay
TAG = {}


def mask(path, grey=.07, dark=.30, open_=1):
    a = np.asarray(Image.open(path).convert('RGB')).astype(float)/255; b = np.median(np.r_[a[:3].reshape(-1, 3), a[:, :3].reshape(-1, 3), a[:, -3:].reshape(-1, 3)], 0); g = a.mean(2); sat = np.abs(a-g[..., None]-(b-b.mean())).max(2)
    m = (sat > grey) | (g < b.mean()-dark) | (g > b.mean()+.13); m = nd.binary_opening(nd.binary_closing(m, iterations=2), iterations=open_); l, n = nd.label(m); s = np.bincount(l.ravel()); s[0] = 0; m = l == s.argmax(); h, n = nd.label(~m); k = np.bincount(h.ravel()) < 60; return m | k[h]


def cut(path, place, thick, axis='x', back=None, bend=None, mat=(0, .6, .8), step=14, tol=.8, flip=False, name=None, m=None, smooth=1.2):
    """axis: the direction of the thickness. bend(px, row) moves the middle of the body along it. back: picture of the other face, mirrored; without it both faces wear the same one"""
    from skimage.measure import find_contours, approximate_polygon
    m = mask(path) if m is None else m; pad = np.pad(m, 2).astype(float); f = nd.gaussian_filter(pad, .8); P = []; seg = []
    for c in find_contours(f, .5):
        if len(c) < 24: continue
        q = approximate_polygon(c, tol)[:-1]
        for a, b in zip(q, np.roll(q, -1, 0)): n = max(1, int(np.hypot(*(b-a))/(step*1.6))); [P.append(a+(b-a)*k/n) for k in range(n)]
    edge = len(P); d = nd.distance_transform_edt(pad > .5); d = nd.gaussian_filter(d, smooth); H, W = pad.shape; s2 = step*.87
    for j, y in enumerate(np.arange(0, H, s2)):
        for x in np.arange((j % 2)*step/2, W, step):
            if d[min(H-1, int(y)), min(W-1, int(x))] > step*.45: P.append((y, x))
    # a ring close to the edge keeps the swelling round
    for c in find_contours(d, min(4., d.max()*.5)):
        q = approximate_polygon(c, tol)[:-1]; P += [tuple(v) for v in q]
    P = np.array(P); T = Delaunay(P).simplices; c = P[T].mean(1); T = T[nd.map_coordinates(f, c.T, order=1) > .5]; P2 = P-2; row, px = P2.T; A, B = place(px, row); h = np.where(np.arange(len(P)) < edge, 0, thick(nd.map_coordinates(d, P.T, order=1), px, row)); mid = np.zeros(len(P)) if bend is None else bend(px, row)
    mk = lambda o: list(map(tuple, np.stack(dict(x=(o, B, A), z=(A, B, o))[axis], 1))); n = len(P); hi = [v for v in range(n)]; lo = [v if v < edge else v+n for v in range(n)]; V = mk(mid+h)+mk(mid-h); F = [list(map(int, t)) for t in T]; e1, e2 = P[T[:, 1]]-P[T[:, 0]], P[T[:, 2]]-P[T[:, 0]]; s = (np.array(V)[T[:, 1]]-np.array(V)[T[:, 0]]); nn = np.cross(s, np.array(V)[T[:, 2]]-np.array(V)[T[:, 0]])[:, 0 if axis == 'x' else 2]
    F = [t if q > 0 else t[::-1] for t, q in zip(F, nn)]; F = F+[[lo[v] for v in t[::-1]] for t in F]; kit._done(kit._mesh(V, F), SHEET, mat, 0, 1, None, sharp=75); i = len(kit.W.parts)-1
    TAG[i] = dict(path=path, back=back, place=place, axis=axis, flip=flip, m=m); return m


def paint(P, N, part, bake):
    out = np.full((len(P), 3), .3, np.float32)
    for i, t in TAG.items():
        on = part == i
        if not on.any(): continue
        p, n = P[on], N[on]; ax = 0 if t['axis'] == 'x' else 2; a, b = p[:, 2 if ax == 0 else 0], p[:, 1]; px, row = t['inv'](a, b); face = (n[:, ax] > 0) ^ t['flip']; r = np.zeros((len(p), 3))
        for w, pic in ((face, t['path']), (~face, t['back'] or t['path'])):
            im = np.asarray(Image.open(pic).convert('RGB')).astype(float)/255; mm = t['m'] if pic == t['path'] else mask(pic); k = nd.distance_transform_edt(~nd.binary_erosion(mm, iterations=4), return_distances=False, return_indices=True); im = im[k[0], k[1]]; q = px if pic == t['path'] else im.shape[1]-1-px
            c = np.stack([nd.map_coordinates(im[..., j], [row, q], order=1, mode='nearest') for j in range(3)], 1); r[w] = c[w]
        out[on] = np.sqrt(np.clip(np.clip(r, 0, 1)**2.2*(.55+.45*bake[on][:, :1])*1.06, 0, 1))
    return out
