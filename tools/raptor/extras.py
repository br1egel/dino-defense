"""Teeth, claws, eyes and tongue as swept tubes. kind: 1 tooth, 2 claw, 3 eye, 4 tongue."""
import numpy as np
from sculpt import dense, TOES, TOE2, FING, EYE, EYE_R, UP_LIP, LO_LIP
def tube(st, seg, sub, flat=1.0):
    """st: (x, y, z, r). flat < 1 narrows the tube sideways."""
    s = dense([(*p[:3], p[3], p[3], p[3]) for p in st], sub); c, r = s[:, :3], s[:, 3]; T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    P, Q = [], []; ref = np.array([1., 0, 0]) if abs(T[0][0]) < .8 else np.array([0, 0, 1.])
    for i in range(len(c)):
        S = ref-T[i]*(ref@T[i]); S /= np.linalg.norm(S); U = np.cross(T[i], S)
        for a in np.arange(seg)/seg*2*np.pi: P.append(c[i]+S*np.cos(a)*r[i]*flat+U*np.sin(a)*r[i])
    for i in range(len(c)-1):
        for j in range(seg): a, b = i*seg+j, i*seg+(j+1) % seg; Q += [(a, b, b+seg), (a, b+seg, a+seg)]
    P.append(c[-1]+T[-1]*r[-1]*.6); n = len(P)-1; Q += [(n-seg+j, n-seg+(j+1) % seg, n) for j in range(seg)]
    return np.array(P), np.array(Q)
def ball(c, r, nu, nv):
    P = [np.array(c)+r*np.array([np.cos(t), np.sin(t)*np.cos(u), np.sin(t)*np.sin(u)]) for t in np.linspace(.02, 2.2, nv) for u in np.arange(nu)/nu*2*np.pi]
    Q = []
    for i in range(nv-1):
        for j in range(nu): a, b = i*nu+j, i*nu+(j+1) % nu; Q += [(a, b+nu, b), (a, a+nu, b+nu)]
    return np.array(P), np.array(Q)
def lip(L, z): L = np.array(L); return np.array([np.interp(z, L[:, 2], L[:, 0]), np.interp(z, L[:, 2], L[:, 1])])
def parts():
    out = []; add = lambda g, k, bone: out.append((*g, k, bone))
    rng = np.random.default_rng(3)
    for i in range(14):                                                    # upper teeth
        z = 1.668-i*.0315; x, y = lip(UP_LIP, z); L = (.021+.012*np.sin(i*.42+.3)**2)*(1+.16*(i % 2))*(1 if i < 11 else .75); r = .0098 if i < 11 else .0074; L *= rng.uniform(.80, 1.22); x -= .0045; z += rng.uniform(-.003, .003)
        add(tube([(x-.001, y+.006, z+.002, r), (x+.0006, y-L*.45, z, r*.82), (x, y-L*.85, z-.0070, r*.42), (x-.0006, y-L, z-.0118, r*.08)], 6, 1, .62), 1, 'head')
    for i in range(13):                                                    # lower teeth
        z = 1.632-i*.0320; x, y = lip(LO_LIP, z); L = (.017+.009*np.sin(i*.5+.8)**2)*(1+.14*(i % 2))*(1 if i < 10 else .7); r = .0086; L *= rng.uniform(.80, 1.22); x -= .0050; z += rng.uniform(-.003, .003)
        add(tube([(x-.001, y-.006, z, r), (x, y+L*.45, z+.001, r*.82), (x-.0004, y+L*.85, z-.0055, r*.42), (x-.001, y+L, z-.0098, r*.08)], 6, 1, .62), 1, 'jaw')
    for T, r, L, b in ((TOES[0], .0152, 1.0, 'toe3'), (TOES[1], .0134, .88, 'toe4')):
        a, e = np.array(T[2]), np.array(T[3]); d = (e-a)/np.linalg.norm(e-a); d[1] = 0; o = lambda f, u: tuple(e+d*f*L+[0, u*L, 0])
        add(tube([(*o(-.008, .004), r), (*o(.018, .006), r*.86), (*o(.042, -.002), r*.56), (*o(.060, -.019), r*.10)], 8, 2, .72), 2, b)
    t = TOE2[2]; add(tube([(t[0], t[1]+.004, t[2]-.004, .0165), (t[0]-.002, t[1]+.030, t[2]+.030, .0165), (t[0]-.004, t[1]+.032, t[2]+.066, .0138), (t[0]-.005, t[1]+.006, t[2]+.098, .0090), (t[0]-.005, t[1]-.034, t[2]+.109, .0012)], 9, 3, .56), 2, 'toe2')
    add(tube([(.169, .060, -.042, .0070), (.165, .046, -.058, .0050), (.163, .030, -.066, .0008)], 7, 2, .8), 2, 'foot')
    for i, (f, r, L) in enumerate(zip(FING, (.0092, .0098, .0086), (.92, 1.1, .92))):
        a, e = np.array(f[1]), np.array(f[2]); d = (e-a)/np.linalg.norm(e-a); u = np.array([0, d[2], -d[1]]); o = lambda s, q: tuple(e+d*s*L+u*q*L)
        add(tube([(*o(-.006, 0), r), (*o(.014, .006), r*.84), (*o(.034, .004), r*.56), (*o(.053, -.012), r*.08)], 7, 2, .62), 2, f'finger{i+1}')
    add(ball(EYE, EYE_R, 16, 9), 3, 'head')
    res = []
    for P, Q, k, b in out: res += [(P, Q, k, b+'.L'if b not in ('head', 'jaw') else b), (P*[-1, 1, 1], Q[:, ::-1], k, b+'.R' if b not in ('head', 'jaw') else b)]
    s = dense([(0, 1.392, 1.180, .024, .012, .012), (0, 1.373, 1.300, .0225, .0105, .010), (0, 1.347, 1.420, .0180, .009, .009), (0, 1.332, 1.520, .0135, .007, .007), (0, 1.333, 1.570, .006, .003, .003)], 3)
    P, Q = tube([(*p[:3], p[4]) for p in s], 12, 1); n = 12; w = np.repeat(s[:, 3]/s[:, 4], n); P[:-1, 0] *= w; groove = np.exp(-(P[:-1, 0]/.004)**2)*.0025*(P[:-1, 1] > np.repeat(s[:, 1], n)); P[:-1, 1] -= groove
    return res+[(P, Q, 4, 'jaw')]
