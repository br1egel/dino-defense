"""Six figures from one plan: FIG = mensch, mensch2, mensch3 (man) and frau, frau2, frau3 (woman); the number is the clothing: 1 hunt, 2 wild, 3 research, 4 winter, 5 desert, 6 night, 7 scales (tracht.py).
Clothes, equipment and paint are planned on the man. For the woman her body is bent into his frame (joints and face lie on each other), dressed there and bent back."""
import os, numpy as np
FIG = os.environ.get('FIG', 'mensch'); WOMAN = FIG.startswith('frau'); WEAR = int(FIG[-1]) if FIG[-1].isdigit() else 1
TALL_W = 1.73
MIX_W = {"macrodetails/universal-female-young-maxmuscle-averageweight": 0.3, "macrodetails/universal-female-young-averagemuscle-averageweight": 0.62, "macrodetails/caucasian-female-young": 0.42, "macrodetails/asian-female-young": 0.28, "macrodetails/african-female-young": 0.2, "macrodetails/caucasian-female-old": 0.1,
         "cheek/l-cheek-bones-incr": 0.3, "cheek/r-cheek-bones-incr": 0.3, "eyes/l-eye-scale-incr": 0.35, "eyes/r-eye-scale-incr": 0.35,
         "mouth/mouth-lowerlip-volume-incr": 0.55, "mouth/mouth-upperlip-volume-incr": 0.6, "mouth/mouth-scale-horiz-decr": 0.15, "nose/nose-scale-horiz-decr": 0.35, "nose/nose-scale-vert-decr": 0.25, "nose/nose-point-up": 0.2,
         "chin/chin-width-decr": 0.45, "chin/chin-height-decr": 0.3, "head/head-oval": 0.5, "eyebrows/eyebrows-trans-up": 0.35, "eyebrows/eyebrows-angle-up": 0.25, "neck/neck-scale-horiz-decr": 0.2}
HAIR_W = {1: 'hair_rehmanpolanski_hair_bun_brown', 2: 'hair_braid01', 3: 'hair_ponytail01', **{i: 'hair_braid01' for i in (4, 5, 6, 7)}}; HAIR_M = {1: 'hair_short02', 2: 'hair_short04', 3: 'hair_short04', **{i: 'hair_short02' for i in (4, 5, 6, 7)}}; BRAID = WOMAN and WEAR not in (1, 3)
def metres(Q, tall): y0 = Q[:13380, 1].min(); return (Q-[0, y0, 0])*tall/(Q[:13380, 1].max()-y0)
class Bend:
    """own frame of the woman <-> frame of the man"""
    def __init__(s, man, woman, pts):
        from scipy.spatial import cKDTree; from scipy.interpolate import RBFInterpolator
        pts = np.array([p for p in pts for p in ((p, p*[-1, 1, 1]) if abs(p[0]) > 1e-6 else (p,))], float); d = np.array([np.linalg.norm(man-p, axis=1) for p in pts]); r = np.maximum(d.min(1)*1.25, .012); w = np.exp(-(d/r[:, None])**2); w /= w.sum(1)[:, None]; own = pts+w@(woman-man)
        face = np.flatnonzero((man[:, 1] > 1.57) & (np.abs(man[:, 0]) < .09)); pick = [face[0]]; dd = np.full(len(face), 9.)
        for _ in range(110): dd = np.minimum(dd, np.linalg.norm(man[face]-man[pick[-1]], axis=1)); pick.append(face[np.argmax(dd)])
        s.own, s.man = np.vstack([own, woman[pick]]), np.vstack([pts, man[pick]]); s.f = RBFInterpolator(s.own, s.man, kernel='thin_plate_spline', smoothing=1e-7, degree=1)
    def to_man(s, P): P = np.asarray(P, float); return np.concatenate([s.f(c) for c in np.array_split(P.reshape(-1, 3), max(1, len(P.reshape(-1, 3))//60000))]).reshape(P.shape)
    def to_own(s, P):
        P = np.asarray(P, float); x = P.copy()
        for _ in range(7): x = x-(s.to_man(x)-P)
        return x
class Same:
    to_man = to_own = staticmethod(lambda P: np.asarray(P, float))
def clip(V, T, U, W, f):
    """keeps the part of a cloth where f < 0, with a clean edge"""
    d = f(V); V, W, O, OU = V.tolist(), W.tolist(), [], []; memo = {}
    def cut(a, b):
        k = (min(a, b), max(a, b))
        if k not in memo: t = d[k[0]]/(d[k[0]]-d[k[1]]); memo[k] = (len(V), t); V.append([p+(q-p)*t for p, q in zip(V[k[0]], V[k[1]])]); W.append([p+(q-p)*t for p, q in zip(W[k[0]], W[k[1]])])
        i, t = memo[k]; return i, (t if a == k[0] else 1-t)
    for q, u in zip(T, U):
        P, R = [], []
        for i in range(3):
            a, b = q[i], q[(i+1) % 3]; ua, ub = u[i], u[(i+1) % 3]
            if d[a] < 0: P.append(a); R.append(ua)
            if (d[a] < 0) != (d[b] < 0): j, t = cut(a, b); P.append(j); R.append(ua+(ub-ua)*t)
        for i in range(1, len(P)-1): O.append((P[0], P[i], P[i+1])); OU.append((R[0], R[i], R[i+1]))
    return np.array(V), np.array(O, int), np.array(OU, float), np.array(W)
