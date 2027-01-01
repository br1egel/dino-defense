"""Shared by all species: sculpting field, noise, tubes, four-legged motion."""
import sys, os, numpy as np
from math import sin, cos, pi, atan2, acos
sys.path.insert(1, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'raptor'))
import sculpt; from sculpt import mesh, mirror_mesh; from skin import noise, fbm, ss, near, mirror, creases; from extras import tube, ball
F = np.float32
class Field(sculpt.Field):
    def join(s, G, k): k = F(k); h = np.maximum(k-np.abs(s.G-G), 0)/k; s.G = np.minimum(s.G, G)-h*h*k*F(.25)
def join_axis(*a):
    """Grid lines of changing density; lines that nearly coincide would tear the mesh."""
    v = np.concatenate(a); return v[np.r_[True, np.diff(v) > .0008]]
mix = lambda a, b, k: a+(b-a)*(k[:, None] if np.ndim(k) == 1 and np.ndim(b-a) and np.shape(b-a)[-1] == 3 else k)
def legs(b, L, rh, rf):
    for s, n in ((1, '.L'), (-1, '.R')):
        for g, p, r in (('hind', 'hips', rh), ('front', 'chest', rf)):
            q = [(a[0]*s, a[1], a[2]) for a in L[g]]; e = (q[3][0], .02, q[3][2]+.09); t = '_h' if g == 'hind' else '_f'
            b('up'+t+n, p, q[0], q[1], r[0]); b('low'+t+n, 'up'+t+n, q[1], q[2], r[1]); b('foot'+t+n, 'low'+t+n, q[2], q[3], r[2]); b('toe'+t+n, 'foot'+t+n, q[3], e, r[3])
def curve(t, *k):
    for (a, x), (c, y) in zip(k[:-1], k[1:]):
        if t <= c: u = (t-a)/(c-a); u = u*u*(3-2*u); return x+(y-x)*u
    return k[-1][1]
BONES = {}                                                   # set by build.py
def place(R, loc, bone, p):
    """Where a point of the rest pose ends up, nodding (x) rotations only. Returns y, z and the summed nod."""
    ch = []; n = bone
    while n: ch.append(n); n = BONES[n][0]
    y, z, A = 0., 0., 0.; ph = None
    for n in ch[::-1]:
        h = BONES[n][1]
        if ph is None: y, z = h[1]+loc[1], h[2]+loc[2]
        else: dy, dz = h[1]-ph[1], h[2]-ph[2]; y, z = y+dy*cos(A)-dz*sin(A), z+dy*sin(A)+dz*cos(A)
        A += R.get(n, {}).get('x', 0); ph = h
    dy, dz = p[1]-ph[1], p[2]-ph[2]; return y+dy*cos(A)-dz*sin(A), z+dy*sin(A)+dz*cos(A), A
def reach(R, L, loc, g, s, fy, fz, pitch):
    """Bend one leg so that its foot joint stands at height fy and position fz with the given pitch."""
    J = [p[1:] for p in L[g]]; t = '_h' if g == 'hind' else '_f'; hy, hz, A = place(R, loc, 'hips' if g == 'hind' else 'chest', L[g][0]); D = lambda a, c: np.hypot(a[0]-c[0], a[1]-c[1]); L1, L2, L3 = D(J[0], J[1]), D(J[1], J[2]), D(J[2], J[3]); a0 = lambda a, c: atan2(c[1]-a[1], a[0]-c[0]); r1, r2, r3 = a0(J[0], J[1]), a0(J[1], J[2]), a0(J[2], J[3])
    t3 = r3+pitch; ay, az = fy+L3*cos(t3), fz-L3*sin(t3); dy, dz = hy-ay, az-hz; d = min(max(np.hypot(dy, dz), abs(L1-L2)+.02), (L1+L2)*.9995); base = atan2(dz, dy); k = acos(np.clip((L1*L1+d*d-L2*L2)/(2*L1*d), -1, 1)); t1 = base+(k if g == 'hind' else -k); ky, kz = hy-L1*cos(t1), hz+L1*sin(t1); t2 = atan2(az-kz, ky-ay); a, b, c = -(t1-r1), -(t2-r2), -pitch
    R['up'+t+s] = dict(x=a-A); R['low'+t+s] = dict(x=b-a); R['foot'+t+s] = dict(x=c-b); return c
def stand(R, L, loc, off={}):
    for g in ('hind', 'front'):
        for s in ('.L', '.R'): u, v = off.get(g+s, (0, 0)); q = L[g][3]; c = reach(R, L, loc, g, s, q[1]+max(0, u), q[2]+v, -u*3); R['toe'+('_h' if g == 'hind' else '_f')+s] = dict(x=-c)
def gait(R, L, loc, t, stride, duty, lift, ph, stiff=1):
    for k, o in ph.items():
        g, s = k.split('.'); s = '.'+s; q = L[g][3]; u = (t+o) % 1
        if u < duty: e = u/duty; lf = max(0, (e-.75)/.25); fy, fz, pt = q[1]+.030*lf**1.5, q[2]+stride*(.5-e), -.45*lf**1.5; toe = .45*lf**1.5
        else: e = (u-duty)/(1-duty); m = e*e*(3-2*e); fy, fz, pt = q[1]+.030*(1-e)**2+(lift[g] if isinstance(lift, dict) else lift)*sin(pi*e)**1.2, q[2]+stride*(m-.5), -.45*(1-m)-.55*sin(pi*e)*(1-.4*e); toe = .45*(1-e)+.25*sin(pi*e)
        if g == 'front': pt *= stiff
        c = reach(R, L, loc, g, s, fy, fz, pt); R['toe'+('_h' if g == 'hind' else '_f')+s] = dict(x=-c*.0-toe*.0+pt*.35)
def fold(R, a):
    for s in ('.L', '.R'): R['up_h'+s] = dict(x=-a*.8); R['low_h'+s] = dict(x=a*1.7); R['foot_h'+s] = dict(x=-a*.4); R['up_f'+s] = dict(x=a*.9); R['low_f'+s] = dict(x=-a*1.8); R['foot_f'+s] = dict(x=a*1.3)
def quat(a):
    if len(a) == 1 and 'q' in a: return np.array(a['q'], float)
    m = lambda p, q: np.array([p[3]*q[0]+p[0]*q[3]+p[1]*q[2]-p[2]*q[1], p[3]*q[1]-p[0]*q[2]+p[1]*q[3]+p[2]*q[0], p[3]*q[2]+p[0]*q[1]-p[1]*q[0]+p[2]*q[3], p[3]*q[3]-p[0]*q[0]-p[1]*q[1]-p[2]*q[2]]); q = np.array([0, 0, 0, 1.])
    for i, k in ((2, 'z'), (1, 'y'), (0, 'x')):
        if k in a: r = np.zeros(4); r[i] = sin(a[k]/2); r[3] = cos(a[k]/2); q = m(r, q)
    return q
class Warp:
    """Last step of the form: bends the finished animal into the outline of its sheet. pairs: (z, y -> z, y) in the side view,
    wide: table z -> factor for the width. Used by build.py on vertices, joints and normals, so skin and weights stay as they are."""
    def __init__(s, pairs, wide=((-3, 3), (1, 1)), high=None, step=.03):
        from scipy.interpolate import RBFInterpolator; from scipy.ndimage import spline_filter
        K = np.array(pairs, float); s.lo = np.array([-3.2, -.4]); s.h = step; n = np.array([int(5.6/step), int(2.9/step)]); g = np.stack(np.meshgrid(*[s.lo[i]+np.arange(n[i])*step for i in (0, 1)], indexing='ij'), -1).reshape(-1, 2)
        d = RBFInterpolator(K[:, :2], K[:, 2:]-K[:, :2], smoothing=2e-4, kernel='linear')(g).reshape(*n, 2); from scipy.ndimage import gaussian_filter; d = np.stack([gaussian_filter(d[..., i], 1.3) for i in (0, 1)], -1); s.d = [spline_filter(d[..., i], 3) for i in (0, 1)]; s.wide = wide
    def __call__(s, P):
        from scipy.ndimage import map_coordinates; P = np.asarray(P, float); x, y, z = P.T; q = [(z-s.lo[0])/s.h, (y-s.lo[1])/s.h]; dz, dy = (map_coordinates(e, q, order=3, prefilter=False, mode='nearest') for e in s.d)
        zs, k = s.wide; return np.stack([x*np.interp(z, zs, k), y+dy, z+dz], 1)
    def normals(s, P, N, e=.004):
        a, b, c = ((s(P+e*v)-s(P-e*v))/(2*e) for v in np.eye(3)); M = np.stack([np.cross(b, c), np.cross(c, a), np.cross(a, b)], 2); n = np.einsum('nij,nj->ni', M, N); return n/np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
