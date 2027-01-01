"""Stage 3: proportions. Bends the finished, painted mesh as a whole, so build proportions can change without a new sculpt.
python shape.py <work dir>: low.npz + normal0.png -> game.npz (V shaped, V0 as sculpted) + normal.png"""
import sys, os, numpy as np
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dinos'))
from sculpt import SHO, NECK, HIP, KNEE, ANKLE, MTP, EYE, LO_LIP, ELB, WRI, HAND
from skin import ss, mirror
def axis_offset(p, line):
    """Vector from the soft-nearest point of a polyline to p."""
    D, R = [], []
    for a, c in zip(line[:-1], line[1:]): a, d = np.array(a), np.array(c)-np.array(a); k = np.clip((p-a)@d/(d@d), 0, 1); r = p-a-k[:, None]*d; R.append(r); D.append(np.linalg.norm(r, axis=1))
    D = np.array(D); w = np.exp(-(D-D.min(0))/.02); w /= w.sum(0); return (np.array(R)*w[:, :, None]).sum(0)
def warp(P): return BEND(own(P))
def own(P):
    P = np.asarray(P, float); a = mirror(P); x, y, z = a.T; d = np.zeros_like(a); ip = lambda v, *k: np.interp(v, *zip(*k))
    # legs: more thigh and calf, joints stay slimmer. The bones stay where they are
    r = axis_offset(a, [(.135, 1.20, -.08), HIP, KNEE, ANKLE, MTP]); s = ip(y, (.05, 0), (.10, .22), (.24, .38), (.33, .24), (.42, .50), (.55, .60), (.64, .30), (.72, .28), (.84, .34), (.97, .28), (1.12, 0))
    w = ss(.03, .09, x)*(1-ss(.18, .29, np.linalg.norm(r, axis=1)))*(1-ss(.36, .42, z)*(y > .5)); d += r*(s*w)[:, None]*[1.05, 1, 1]
    # neck
    r = axis_offset(a, NECK); q = z+(y-1.17)*.35; d += r*(ip(q, (.60, .10), (.76, .40), (1.02, .46), (1.12, .20), (1.18, 0))*ss(.93, 1.05, y))[:, None]
    # ribcage and shoulders
    d[:, 0] += np.minimum(x, .17)*.17*ip(z, (-.05, 0), (.15, 1), (.55, 1), (.95, 0))*ss(.62, .8, y+(z > .42))
    # heavier belly and a stouter tail
    d[:, 1] += np.minimum(y-1.05, 0)*.15*ip(z, (-.30, 0), (.10, 1), (.55, 1), (.80, 0))*ss(.72, .82, y+(x < .09)*.2+(z > .30)*.2)
    tl = np.stack([x, y-np.interp(z, [-2.8,-2.05,-1.65,-.9,-.45], [1.08,1.120,1.108,1.075,1.07]), 0*z], 1); d += tl*(.30*ip(z, (-2.8, .6), (-1.2, 1), (-.5, .6), (-.15, 0))*ss(.80, .90, y))[:, None]
    # head: deeper skull and jaw, shorter snout, larger eye under a heavier brow
    h = ss(1.04, 1.12, z+(y-1.45)*.3); g = lambda v: ip(v, (1.04, .10), (1.12, .36), (1.22, .38), (1.35, .36), (1.50, .30), (1.67, .22)); dy = np.maximum(y-1.447, 0)*g(z)
    yl = np.interp(z, *np.array(LO_LIP)[:, [2, 1]].T); dy -= np.maximum(yl-.004-y, 0)*ip(z, (1.06, 0), (1.14, .55), (1.25, .75), (1.45, .62), (1.64, .30)); dx = x*.34*ip(z, (1.02, 0), (1.09, 1), (1.17, 1), (1.27, 0))*(1-ss(1.49, 1.53, y))
    e = 1-ss(.034, .062, np.linalg.norm((a-np.array(EYE))*[.6, 1, 1], axis=1)); dy += ((EYE[1]-1.447)*g(EYE[2])+(y-EYE[1])*.17-dy)*e; dx += ((x-EYE[0])*.17+.002-dx)*e; dz = (z-EYE[2])*.17*e
    b = 1-ss(0, 1, np.linalg.norm((a-np.array([.060, 1.568, 1.240]))/[.05, .034, .085], axis=1)); dx += .017*b; dy -= (.018+.12*np.clip(z-1.225, -.04, .06))*b
    dz -= .24*.03*np.log1p(np.exp(np.minimum((z-1.285)/.03, 50))); d += np.stack([dx, dy, dz], 1)*h[:, None]
    # forearms
    r = axis_offset(a, [ELB, WRI, HAND]); d += r*(.20*ss(.42, .48, z)*(1-ss(.76, .82, z))*ss(.13, .16, x)*(1-ss(.05, .09, np.linalg.norm(r, axis=1))))[:, None]
    d[:, 0] *= np.where(P[:, 0] < 0, -1, 1); return P+d
# ---- the outline of the painted sheet: D01 for the raptor, D05 for the stalker (VAR=stalker) ----
VAR = 'stalker' if os.environ.get('VAR') == 'stalker' else 'raptor'; LEG = [(z, y, z, y) for z, y in ((.17,.66),(.28,.62),(.02,.62),(.05,.45),(-.12,.33),(-.02,.30),(-.20,.33),(.05,.08),(.30,.03),(-.06,.06),(.1,.2),(.05,-.1),(-.25,.1),(.45,.05))]
PAIRS = dict(raptor=[(.6,1.22,.6,1.185),(.3,1.235,.3,1.235),(0,1.25,0,1.235),(-.4,1.265,-.4,1.18),(-.8,1.22,-.8,1.135),(-1.4,1.18,-1.4,1.115),(-2,1.165,-2,1.13),(-2.8,1.12,-2.75,1.105),(-.28,.895,-.25,.805),(-.6,.91,-.6,.855),(-1,.955,-1,.905),(-1.4,1.01,-1.4,.98),(-2,1.08,-2,1.06),(.27,.76,.27,.70),(.5,.80,.48,.73),(.62,.82,.66,.79),(.8,.95,.83,.93),(.98,1.1,1.0,1.10),(.8,1.45,.86,1.385),(.68,1.29,.70,1.20),(1.0,1.60,1.05,1.50),
    (1.15,1.61,1.16,1.505),(1.60,1.50,1.675,1.33),(1.58,1.42,1.64,1.265),(1.5,1.555,1.53,1.39),(1.235,1.50,1.28,1.40),(1.35,1.41,1.38,1.275),(1.15,1.41,1.15,1.32),(1.55,1.27,1.58,1.15),(1.3,1.31,1.33,1.185),(1.1,1.32,1.12,1.20),(1.55,1.37,1.60,1.20),tuple(HIP[:0:-1])+tuple(HIP[:0:-1]),(.45,1.02,.45,1.0)]+LEG)
PAIRS['stalker'] = [(.6,1.22,.77,1.30),(.3,1.235,.47,1.29),(0,1.25,.13,1.30),(-.4,1.265,-.26,1.23),(-.8,1.22,-.69,1.10),(-1.4,1.18,-1.29,1.045),(-2,1.165,-1.85,.995),(-2.8,1.12,-2.49,.925),(-.28,.895,-.30,.74),(-.6,.91,-.60,.765),(-1,.955,-.99,.81),(-1.4,1.01,-1.37,.86),(-2,1.08,-1.93,.905),(.27,.76,.35,.655),(.5,.80,.60,.68),(.62,.82,.88,.755),(.8,.95,.99,.84),(.98,1.1,1.12,.905),(.8,1.45,1.07,1.33),(.68,1.29,.90,1.315),(1.0,1.60,1.33,1.33),
    (1.58,1.40,2.02,.953),(1.40,1.40,1.845,.961),(1.28,1.412,1.695,1.04),(1.15,1.42,1.46,1.056),(1.60,1.50,2.02,1.03),(1.57,1.52,1.974,1.10),(1.4,1.585,1.80,1.17),(1.25,1.605,1.65,1.245),(1.1,1.61,1.50,1.27),(1.235,1.52,1.644,1.163),(1.55,1.27,1.94,.835),(1.3,1.31,1.67,.87),(1.1,1.32,1.40,.855),(1.55,1.37,1.97,.885),(1.3,1.37,1.67,.95),(HIP[2],HIP[1],HIP[2],HIP[1]),(.45,1.02,.57,1.0)]+LEG
WIDE = dict(raptor=([-2.8, -1, -.3, .1, .5, .9, 1.7], [1.1, 1.12, 1.1, 1.08, 1.08, 1.14, 1.06]), stalker=([-2.8, -1, -.3, .1, .5, .9, 1.2, 1.7], [1.4, 1.5, 1.45, 1.38, 1.55, 1.75, 1.75, 1.6]))
ARM = dict(raptor=1.06, stalker=1.12); LIMB = dict(raptor=(.05, .25, 1.10), stalker=(.30, .60, 1.32)); _B = {}
def BEND(P):
    from common import Warp
    if not _B: _B['w'] = Warp(PAIRS[VAR], WIDE[VAR])
    P = np.asarray(P, float); a = mirror(P); x, y, z = a.T; k = ss(.44, .50, z+(y-.95)*-.3)*ss(.10, .145, x)*ss(1.06, .96, y)*(z > .40); S = np.array(SHO); q = a+(a-S)*(ARM[VAR]-1)*k[:, None]; q[:, 0] *= np.where(P[:, 0] < 0, -1, 1); th, sh, toe = LIMB[VAR]; b = np.abs(q); b[:, 1:] = q[:, 1:]
    r = axis_offset(b, [HIP, KNEE, ANKLE, MTP]); w = np.interp(y, [.05,.12,.35,.55,.85,1.0], [0,sh,sh,th,th*.8,0])*ss(.03, .09, x)*(1-ss(0, 1, (np.linalg.norm(r, axis=1)-np.interp(y, [.28,.55], [.050,.20]))/np.interp(y, [.28,.55], [.045,.10])))*(z < .42); b += r*w[:, None]      # thicker legs
    f = ss(.16, .07, y)*(z > -.2)*(z < .6); b[:, 0] += (b[:, 0]-MTP[0])*(toe-1)*f; b[:, 2] += (b[:, 2]-MTP[2])*(toe-1)*f; b[:, 0] *= np.where(P[:, 0] < 0, -1, 1); return _B['w'](b)
def turn(P, N, e=1e-4):
    """Normals after the bend: inverse transpose of its local matrix."""
    J = np.stack([(warp(P+e*np.eye(3)[i])-warp(P-e*np.eye(3)[i]))/(2*e) for i in range(3)], 2); c = np.stack([np.cross(J[:, :, 1], J[:, :, 2]), np.cross(J[:, :, 2], J[:, :, 0]), np.cross(J[:, :, 0], J[:, :, 1])], 2)
    n = np.einsum('ijk,ik->ij', c, N); return n/np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
def job(a): return turn(*a).astype('f')
if __name__ == '__main__':
    from PIL import Image; from multiprocessing import Pool; W = sys.argv[1]; L = dict(np.load(W+'/low.npz')); V0 = L['V'].astype(float); T = L['tri']
    L['V0'], L['V'] = V0, warp(V0); L['nrm'] = turn(V0[T.ravel()], L['nrm'].reshape(-1, 3)).reshape(-1, 3, 3); np.savez(W+'/game.npz', **L)
    B = np.load(W+'/bake.npz'); m = B['aL'][::-1] > .5; P = B['posL'][::-1][m]; I = np.asarray(Image.open(W+'/normal0.png')).copy(); N = I[m]/127.5-1; C = range(0, len(P), 200000)
    with Pool(4) as p: R = np.concatenate(p.map(job, [(P[i:i+200000], N[i:i+200000]) for i in C], 1))
    from scipy.ndimage import distance_transform_edt; O = np.zeros_like(I); O[m] = np.clip(R*127.5+128, 0, 255); ix = distance_transform_edt(~m, return_distances=False, return_indices=True); Image.fromarray(O[ix[0], ix[1]]).save(W+'/normal.png', compress_level=1); print('shaped', len(P))
