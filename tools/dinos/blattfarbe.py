"""Colour and fine relief from the painted model sheets (artwork/blaetter on the branch artwork/blaetter).

A View lays one drawing of a sheet over the model: pairs of points (model a, model b -> picture x, y) bend the
drawing so that eye, mouth, back line and so on meet the same places of the sculpt. The bent picture is kept as a
regular grid in model units, colour() and slope() read from it. The cut-outs live in blatt/."""
import os, numpy as np
from common import mirror
from PIL import Image
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt, binary_erosion
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'blatt')
lin = lambda s: np.where(s <= .04045, s/12.92, ((s+.055)/1.055)**2.4)
LUM = np.array([.3, .59, .11])
def picture(name, clones=(), even=.35, bg=26, mask=None):
    """Picture as linear colour, grey background replaced by the nearest skin. clones: (x0,y0,x1,y1,dx,dy) cover a box with the skin dx,dy away."""
    a = np.asarray(Image.open(f'{HERE}/{name}').convert('RGB')).astype('f')/255
    for x0, y0, x1, y1, dx, dy in clones:
        m = np.zeros(a.shape[:2], 'f'); m[y0:y1, x0:x1] = 1; m = gaussian_filter(m, 4)[..., None]; a = a*(1-m)+np.roll(a, (-dy, -dx), (0, 1))*m; mask = None if mask is None else np.where(m[..., 0] > .5, np.roll(mask, (-dy, -dx), (0, 1)), mask) & ~((m[..., 0] > .02) & (m[..., 0] <= .5))
    grey = (a.max(2)-a.min(2) < bg/255) & (a.min(2) > .66); m = binary_erosion(~grey if mask is None else mask, iterations=3); ix = distance_transform_edt(~m, return_distances=False, return_indices=True); a = a[ix[0], ix[1]]; a = lin(a)
    y = a@LUM; w = gaussian_filter(y, 45); a = a*((w.mean()/np.maximum(w, .01))**even)[..., None]       # take out part of the painted light
    return a.astype('f')
def grade(c): c = np.maximum(c, 0)**1.2*1.05; y = (c@LUM)[:, None]; return np.maximum(y+(c-y)*1.06, 0)       # the daylight of the game washes the drawing out: deeper and a little stronger in colour
class View:
    def __init__(s, name, pairs, res=700, pad=.06, clones=(), even=.35, fine=3., origin=(0, 0), mask=None, kernel='thin_plate_spline'):
        im = picture(name, clones, even, mask=mask); K = np.array(pairs, float); A, B = K[:, :2], K[:, 2:]-np.array(origin); s.lo = A.min(0)-pad; hi = A.max(0)+pad; s.res = res; n = np.ceil((hi-s.lo)*res).astype(int)
        q = 24; g = [np.linspace(s.lo[i], s.lo[i]+n[i]/res, n[i]//q+2) for i in (0, 1)]; M = np.stack(np.meshgrid(*g, indexing='ij'), -1); f = RBFInterpolator(A, B, smoothing=1e-4, kernel=kernel)(M.reshape(-1, 2)).reshape(M.shape)
        G = np.meshgrid(np.linspace(0, len(g[0])-1, n[0]), np.linspace(0, len(g[1])-1, n[1]), indexing='ij'); xy = [map_coordinates(f[..., i], G, order=1) for i in (0, 1)]
        s.im = np.stack([map_coordinates(im[..., c], [xy[1], xy[0]], order=1, mode='nearest') for c in range(3)], -1); y = np.log(np.maximum(s.im@LUM, .004)); y = np.clip(gaussian_filter(y, .8)-gaussian_filter(y, 9), -.9, .5); s.g = np.stack(np.gradient(y*fine), -1).astype('f')
    def at(s, a, b): return [(a-s.lo[0])*s.res, (b-s.lo[1])*s.res]
    def colour(s, a, b): return np.stack([map_coordinates(s.im[..., c], s.at(a, b), order=1, mode='nearest') for c in range(3)], 1)
    def slope(s, a, b): return np.stack([map_coordinates(s.g[..., c], s.at(a, b), order=1, mode='nearest') for c in (0, 1)], 1)
class Tile:
    """A plain piece of skin (box of a picture), repeated mirror-wise over the whole body. Colour is relative: 1 = mean of the piece."""
    def __init__(s, name, box, size, fine=3.): a = picture(name, even=.9)[box[1]:box[3], box[0]:box[2]]; s.im = a/a.mean((0, 1)); s.k = len(a[0])/size; y = np.log(np.maximum(a@LUM, .004)); y = np.clip(gaussian_filter(y, .8)-gaussian_filter(y, 9), -.9, .5); s.g = np.stack(np.gradient(y*fine), -1)
    def read(s, im, a, b): return np.stack([map_coordinates(im[..., c], [b*s.k, a*s.k], order=1, mode='mirror') for c in range(im.shape[2])], 1)
    def planes(s, P, N): w = np.abs(N)**4+1e-4; return w/w.sum(1)[:, None]
    def colour(s, P, N): x, y, z = P.T; w = s.planes(P, N); return sum(s.read(s.im, a, b)*w[:, i:i+1] for i, (a, b) in enumerate(((z, y), (z, x), (x, y))))
    def slope(s, P, N):
        x, y, z = P.T; w = s.planes(P, N); out = np.zeros((len(P), 3))
        for i, (a, b, p, q) in enumerate(((z, y, 2, 1), (z, x, 2, 0), (x, y, 0, 1))):
            f = lambda v: np.where(np.floor(v*s.k/(s.im.shape[1]-1)).astype(int) % 2, -1, 1); g = s.read(s.g, a, b)*w[:, i:i+1]; out[:, p] += g[:, 1]*f(a); out[:, q] += g[:, 0]
        return out
class Hide:
    """Ready paint() and relief() for a species that is the same left and right. mix(P, N, get) -> blended value, share of it that
    is drawn; it only sees the right half (x >= 0). get(view, axes) reads a drawing at the coordinates axes, e.g. (2, 1) = z, y.
    Where nothing is drawn the plain colour of the species stands, with the piece of skin tile on it."""
    def __init__(s, mix, tile, plain, eye, deep=.38, skin=.30, under=.85): s.mix, s.tile, s.plain, s.eye, s.deep, s.skin, s.under = mix, tile, plain, np.array(eye), deep, skin, under
    def half(s, P, N): f = np.where(P[:, 0] < 0, -1., 1.)[:, None]*[1, 0, 0]+[0, 1, 1]; return P*f, N*f, f
    def relief(s, P, N):
        p, n, f = s.half(P, N)
        def get(v, axes): g = v.slope(p[:, axes[0]], p[:, axes[1]]); out = np.zeros((len(p), 3)); out[:, axes[0]], out[:, axes[1]] = g[:, 0], g[:, 1]; return out
        g, k = s.mix(p, n, get); d = np.linalg.norm(mirror(p)-s.eye, axis=1); return (g*k[:, None]*s.deep+s.tile.slope(p, n)*(1-k)[:, None]*s.skin)*np.clip((d-.02)/.02, 0, 1)[:, None]*f
    def paint(s, P, N, rnd):
        p, n, _ = s.half(P, N); c = s.plain(P, N, rnd)*s.tile.colour(p, n)*s.under; d, k = s.mix(p, n, lambda v, axes: v.colour(p[:, axes[0]], p[:, axes[1]])); return np.clip(c+(grade(d)*(1+(rnd-.5)*.14)[:, None]-c)*k[:, None], .004, .8)
