"""Stage 3: proportions. Bends the finished, painted mesh as a whole, so build proportions can change without a new sculpt.
python shape.py <work dir>: low.npz + normal0.png -> game.npz (V shaped, V0 as sculpted) + normal.png"""
import sys, numpy as np
from sculpt import NECK, HIP, KNEE, ANKLE, MTP, EYE, LO_LIP, ELB, WRI, HAND
from skin import ss, mirror
def axis_offset(p, line):
    """Vector from the soft-nearest point of a polyline to p."""
    D, R = [], []
    for a, c in zip(line[:-1], line[1:]): a, d = np.array(a), np.array(c)-np.array(a); k = np.clip((p-a)@d/(d@d), 0, 1); r = p-a-k[:, None]*d; R.append(r); D.append(np.linalg.norm(r, axis=1))
    D = np.array(D); w = np.exp(-(D-D.min(0))/.02); w /= w.sum(0); return (np.array(R)*w[:, :, None]).sum(0)
def warp(P):
    P = np.asarray(P, float); a = mirror(P); x, y, z = a.T; d = np.zeros_like(a); ip = lambda v, *k: np.interp(v, *zip(*k))
    # legs: more thigh and calf, joints stay slimmer. The bones stay where they are
    r = axis_offset(a, [(.135, 1.20, -.08), HIP, KNEE, ANKLE, MTP]); s = ip(y, (.05, 0), (.10, .14), (.24, .22), (.33, .12), (.42, .38), (.55, .52), (.64, .20), (.72, .17), (.84, .26), (.97, .23), (1.12, 0))
    w = ss(.03, .09, x)*(1-ss(.18, .29, np.linalg.norm(r, axis=1)))*(1-ss(.36, .42, z)*(y > .5)); d += r*(s*w)[:, None]*[1.05, 1, 1]
    # neck
    r = axis_offset(a, NECK); q = z+(y-1.17)*.35; d += r*(ip(q, (.60, .04), (.76, .22), (1.02, .27), (1.12, .10), (1.18, 0))*ss(.93, 1.05, y))[:, None]
    # ribcage and shoulders
    d[:, 0] += np.minimum(x, .17)*.17*ip(z, (-.05, 0), (.15, 1), (.55, 1), (.95, 0))*ss(.62, .8, y+(z > .42))
    # head: deeper skull and jaw, shorter snout, larger eye under a heavier brow
    h = ss(1.04, 1.12, z+(y-1.45)*.3); g = lambda v: ip(v, (1.04, .06), (1.12, .24), (1.22, .22), (1.35, .15), (1.50, .07), (1.67, .05)); dy = np.maximum(y-1.447, 0)*g(z)
    yl = np.interp(z, *np.array(LO_LIP)[:, [2, 1]].T); dy -= np.maximum(yl-.004-y, 0)*ip(z, (1.06, 0), (1.14, .34), (1.25, .46), (1.45, .30), (1.64, .10)); dx = x*.34*ip(z, (1.02, 0), (1.09, 1), (1.17, 1), (1.27, 0))*(1-ss(1.49, 1.53, y))
    e = 1-ss(.034, .062, np.linalg.norm((a-np.array(EYE))*[.6, 1, 1], axis=1)); dy += ((EYE[1]-1.447)*g(EYE[2])+(y-EYE[1])*.17-dy)*e; dx += ((x-EYE[0])*.17+.002-dx)*e; dz = (z-EYE[2])*.17*e
    b = 1-ss(0, 1, np.linalg.norm((a-np.array([.060, 1.568, 1.240]))/[.05, .034, .085], axis=1)); dx += .017*b; dy -= (.018+.12*np.clip(z-1.225, -.04, .06))*b
    dz -= .24*.03*np.log1p(np.exp(np.minimum((z-1.285)/.03, 50))); d += np.stack([dx, dy, dz], 1)*h[:, None]
    # forearms
    r = axis_offset(a, [ELB, WRI, HAND]); d += r*(.20*ss(.42, .48, z)*(1-ss(.76, .82, z))*ss(.13, .16, x)*(1-ss(.05, .09, np.linalg.norm(r, axis=1))))[:, None]
    d[:, 0] *= np.where(P[:, 0] < 0, -1, 1); return P+d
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
