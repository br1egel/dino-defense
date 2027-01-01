"""The bow of sheet W01: riser and limbs are cut out of the picture of the strung bow (schnitt.py) and laid along the curve that the string, the hand and the arrow of the game expect.
y along the bow, -z towards the target; cams, sight ring and crystal are built."""
import os, math
import numpy as np, kit, schnitt
from kit import *
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator as Pchip
from scipy.spatial import cKDTree
PIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'blatt', 'W01.png')
TIPY, TIPZ = .205, .052
# picture column -> height; curve of the bow in the game
COL = Pchip([30, 437, 537, 647, 1045], [.2085, .058, -.019, -.100, -.2085])
CZ = Pchip([-.2085, -.192, -.166, -.132, -.092, -.052, 0, .052, .092, .132, .166, .192, .2085], [.060, .022, -.014, -.046, -.066, -.076, -.080, -.076, -.066, -.046, -.014, .022, .060])
K = 1550.                                                               # pixels per metre across the limb


def frame():
    m = schnitt.mask(PIC, open_=2); m[:, :68] = m[:, 1006:] = False; m[:84, 505:580] = False; c = np.arange(m.shape[1]); m &= ~((np.arange(len(m))[:, None] > 234) & ((c < 135) | (c > 940)))
    l, n = nd.label(m); s = np.bincount(l.ravel()); s[0] = 0; m = l == s.argmax(); h, n = nd.label(~m); k = np.bincount(h.ravel()) < 60; m |= k[h]
    c = np.arange(62, 1012); top, bot = np.array([m[:, x].argmax() for x in c]), np.array([len(m)-1-m[::-1, x].argmax() for x in c]); mid = nd.gaussian_filter1d((top+bot)/2, 14, mode='nearest')
    a = np.stack([c, mid], 1).astype(float); y = COL(c); b = np.stack([CZ(y), y], 1)
    nrm = lambda q: (lambda t: np.stack([-t[:, 1], t[:, 0]], 1)/np.hypot(*t.T)[:, None])(np.gradient(q, axis=0))
    na, nb = nrm(a), nrm(b); nb *= np.sign(nb[:, :1]*na[:, 1:])          # further down the picture = towards the string = +z
    return m, a, na, b, nb


def over(p, a, na, b, nb, k):
    """from the curve a to the curve b: same place along it, the same distance across, scaled by k"""
    i = cKDTree(a).query(p)[1]; ta = np.gradient(a, axis=0)[i]; r = p-a[i]; u = np.clip(i+(r*ta).sum(1)/(ta*ta).sum(1), -25, len(a)+24); d = (r*na[i]).sum(1); j = np.clip(u, 0, len(a)-1.001); e = u-j; f = lambda q: np.stack([np.interp(j, np.arange(len(q)), q[:, c]) for c in (0, 1)], 1)
    tb = np.gradient(b, axis=0)[np.round(j).astype(int)]; n = f(nb); return f(b)+tb*e[:, None]+n/np.hypot(*n.T)[:, None]*(d*k)[:, None]


def bogen():
    schnitt.TAG.clear(); m, a, na, b, nb = frame(); BL, CR, BR, TEAL = (.055, .095, .17), (.10, .85, .80), (.30, .19, .075), (.05, .60, .55)
    side_ = lambda y: .0235*np.exp(-np.abs((y-.022)/.030)**3)                       # the riser steps aside for the arrow
    def place(px, row): q = over(np.stack([px, row], 1), a, na, b, nb, 1/K); return q[:, 0], q[:, 1]
    T = lambda px: np.interp(px, [62, 250, 400, 437, 450, 536, 625, 637, 675, 830, 1012], [.0070, .0105, .0135, .0160, .0165, .0172, .0165, .0160, .0135, .0105, .0070])
    schnitt.cut(PIC, place, lambda d, px, row: T(px)*np.sqrt(np.clip(1-(1-np.clip(d/13, 0, 1))**2, 0, 1)), bend=lambda px, row: side_(COL(np.clip(px, 30, 1045))), step=15, m=m, mat=(.10, .50, 1.0))
    schnitt.TAG[len(W.parts)-1]['inv'] = lambda z, y: tuple(over(np.stack([z, y], 1), b, nb, a, na, K).T)
    for s in (1, -1):      # cams, blue and worn, with the groove of the string
        for x0, x1, r in ((-.0052, -.0016, .0195), (-.0020, .0020, .0165), (.0016, .0052, .0195)): cyl((x0, TIPY*s, TIPZ), (x1, TIPY*s, TIPZ), r, n=36, mat=PAINT, col=BL, bevel=.0010)
        cyl((-.0072, TIPY*s, TIPZ), (.0072, TIPY*s, TIPZ), .0052, n=18, mat=BRASS, col=BR, bevel=.0008)
    # sight: a brass ring that faces the archer, with a crystal in it
    C = (-.024, .062, -.082); pipe([(C[0]+math.cos(t)*.0215, C[1]+math.sin(t)*.0215, C[2]) for t in np.arange(28)/28*TAU], .0023, n=10, closed=True, sub=2, mat=BRASS, col=BR)
    pipe([(-.0035, .060, -.080), (.004, .058, -.078)], .0040, n=10, mat=BRASS, col=BR); turned((C[0], C[1]-.0225, C[2]), (C[0], C[1]-.0060, C[2]), [(0, .0030), (.3, .0030), (.34, .0018), (.5, .0016), (1, .0003)], n=6, mat=GLOW, col=CR)
    pipe([(.022, .0125, -.080), (-.006, .0130, -.080)], .0017, n=8, mat=BRASS, col=BR)        # arrow rest


def colours(P, N, part, bake):
    """the picture is lit from above and dark below: lifted, so that the scales and the worn edges show in the hand"""
    o = schnitt.paint(P, N, part, bake); l = o.mean(1, keepdims=True); return np.clip(l+(o-l)*1.15, 0, 1)**.72*np.array([1, .97, .93])*(.90+.0*l)


if __name__ == '__main__':
    kit.reset(); bogen(); m = schnitt.TAG[0]['m']; from PIL import Image; Image.fromarray((m*255).astype(np.uint8)).save('/tmp/w/bm.png')
