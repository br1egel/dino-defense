"""The four clothings after the sheets H03 to H05 (artwork/blaetter): 4 winter, 5 desert, 6 night, 7 scales. Cloth falls in Blender, fur, scales and feathers share one small picture each (see mensch_bau.py, SHARE)."""
import numpy as np
from math import pi, sin, cos
from skin import noise, fbm, ss
from extras import tube; from scipy.spatial import cKDTree
nrm = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
class Fit:
    """how a part hangs on the bones (w: function of points, bone index, nearest skin weights), its own picture coordinates and normals"""
    def __init__(s, w=None, U=None, N=None): s.w, s.U, s.N = w, U, N
def grid(n, m, closed=False): F = [q for j in range(m-1) for i in range(n if closed else n-1) for q in ((j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n), (j*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n))]; return np.array(F)
def vnorm(P, F): f = np.cross(P[F[:, 1]]-P[F[:, 0]], P[F[:, 2]]-P[F[:, 0]]); N = np.zeros_like(P); [np.add.at(N, F[:, i], f) for i in range(3)]; return nrm(N)
def cuts(n, m, a, b, F):
    """picture coordinates of a cloth from a grid n by m, a by b metres; the inside lies next to it"""
    u = np.stack(np.meshgrid(np.linspace(0, a, n), np.linspace(0, b, m)), -1).reshape(-1, 2); q = np.vstack([u, u+[a*1.15, 0]]); return q[F]
def thick(P, F, t): N = vnorm(P, F); n = len(P); return np.vstack([P+N*t/2, P-N*t/2]), np.vstack([F, F[:, ::-1]+n])
# ---- cloth ----
def fall(P, F, col, pin, frames=50, gap=.008, bend=.4, mass=.25, air=2.5):
    """lets a cloth drop onto what is already worn; pin = 0..1 per point"""
    import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; z = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1); cv, ct, n = [], [], 0
    for v, t in col: cv.append(v); ct.append(t+n); n += len(v)
    def ob(nm, p, f): me = bpy.data.meshes.new(nm); me.from_pydata(z(p).tolist(), [], f.tolist()); o = bpy.data.objects.new(nm, me); sc.collection.objects.link(o); return o
    c = ob('c', np.vstack(cv), np.vstack(ct)); c.modifiers.new('x', 'COLLISION'); c.collision.thickness_outer = gap; c.collision.cloth_friction = 14; c.collision.damping = .6
    o = ob('p', P, F); g = o.vertex_groups.new(name='pin'); [g.add([int(i)], float(w), 'REPLACE') for i, w in enumerate(pin) if w > 0]
    m = o.modifiers.new('cl', 'CLOTH'); s = m.settings; s.quality = 7; s.mass = mass; s.tension_stiffness = 18; s.compression_stiffness = 12; s.shear_stiffness = 6; s.bending_stiffness = bend; s.air_damping = air; s.vertex_group_mass = 'pin'; m.collision_settings.collision_quality = 4; m.collision_settings.distance_min = .006; m.point_cache.frame_start = 1; m.point_cache.frame_end = frames; sc.frame_end = frames
    for f in range(1, frames+1): sc.frame_set(f)
    q = np.array([v.co[:] for v in o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices]); return np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1)
def torn(i, seed, a=.10, f=1.): return 1-a*np.abs(noise(np.c_[i*f*3.1, 0*i, 0*i+seed]))*1.6-a*np.abs(noise(np.c_[i*f*9.7, 0*i, 0*i+seed+4]))*1.5
def legs(top, k=.85, span=.34, mid=.075):
    """hangs on the hips, the lower the more it goes with the thighs"""
    def w(V, ix, near):
        f = ss(-.10, .04, V[:, 2]); k_ = np.maximum(k, .94); t = (k_+(1-k_)*f)*ss(top, top-span*(1-.62*f), V[:, 1]); l = ss(-1, 1, V[:, 0]/(mid+.05*(1-f))); W = np.zeros((len(V), len(ix))); W[:, ix['hips']] = 1-t; W[:, ix['thigh.L']] = t*l; W[:, ix['thigh.R']] = t*(1-l); return W
    return w
def caped(V, ix, near):
    """close to the body like the body, hanging free it follows the back, far down a little the legs"""
    W = np.zeros((len(V), len(ix))); y = V[:, 1]; at = [(1.45, 'chest'), (1.28, 'spine2'), (1.12, 'spine1'), (.98, 'hips')]
    for i, (a, b) in enumerate(at): up = at[i-1][0] if i else None; lo = at[i+1][0] if i < 3 else None; W[:, ix[b]] = np.minimum(1 if up is None else np.clip((up-y)/(up-a), 0, 1), 1 if lo is None else np.clip((y-lo)/(a-lo), 0, 1))
    W /= W.sum(1)[:, None]; L = legs(.95, .50, .40)(V, ix, near); W = W+(L-W)*ss(1.0, .9, y)[:, None]; n = near(V); k = ss(1.30, 1.44, y)*ss(-.16, -.09, V[:, 2])*.75; k = np.maximum(k, ss(1.48, 1.55, y)*.9); k = np.maximum(k, ss(.085, .040, cape.body.query(V)[0])*ss(1.15, 1.28, y)); return W+(n-W)*k[:, None]
_d = np.random.default_rng(3).normal(size=(40, 3)); _d = np.r_[np.zeros((4, 3)), _d/np.linalg.norm(_d, axis=1)[:, None]*(np.linspace(.15, 1, 40)**(1/3))[:, None]*.055]
def cape(V, ix, near):
    """the same for every cloth at one place, evened out over some centimetres: neighbouring points never follow different bones"""
    return sum(caped(V+d, ix, near) for d in _d)/len(_d)
# ---- many small things with one picture ----
def fur(m, n, l, flow=(0, -.35, 0), w=.0070, seed=1, lift=.75, one=True):
    """n tufts on a surface: bent cards with painted hairs, cut out between them, lit like the surface below"""
    P, F = m; r = np.random.default_rng(seed); a = np.linalg.norm(np.cross(P[F[:, 1]]-P[F[:, 0]], P[F[:, 2]]-P[F[:, 0]]), axis=1); t = r.choice(len(F), n, p=a/a.sum()); b = r.random((n, 2)); b = np.where(b.sum(1)[:, None] > 1, 1-b, b); A, B, C = (P[F[t, i]] for i in range(3)); o = A+(B-A)*b[:, :1]+(C-A)*b[:, 1:]; N = vnorm(P, F)[F[t]].mean(1); N = nrm(N)
    clump = np.c_[noise(o*34+3), noise(o*34+17), noise(o*34+31)]; d = nrm(N*lift+np.array(flow, float)+(1.3 if one else .65)*clump+.16*r.normal(size=(n, 3))); s = nrm(np.cross(d, N+.45*r.normal(size=(n, 3)))); s *= np.sign(np.einsum('ij,ij->i', np.cross(s, d), N))[:, None]+1e-9; L = l*(.65+.6*r.random(n))[:, None]; W = w*(.7+.6*r.random(n))[:, None]; g = np.array([0, -1., 0])
    R = [o-N*.005+s*W*x for x in (-.8, .8)]+[o+d*L*.5+g*L*.05+s*W*x for x in (-1., 1.)]+[o+d*L*.97+g*L*.24+s*W*x for x in (-1.05, 1.05)]; Q = np.stack(R, 1); T = np.array([(0, 1, 5), (0, 5, 4)] if one else [(0, 1, 3), (0, 3, 2), (2, 3, 5), (2, 5, 4)]); uv = np.array([(x, y) for y in (0., .5, 1.) for x in (.03, .97)]); nn = nrm(N*.8+d*.35+np.array([0, .25, 0]))
    V = Q.reshape(-1, 3); TT = (T[None]+np.arange(n)[:, None, None]*6).reshape(-1, 3); v = r.integers(0, 4, n); U = ((uv[T][None]+np.stack([v, 0*v], -1)[:, None, None])*[.34, 1]).reshape(-1, 3, 2); return V, TT, U, np.repeat(nn, 6, 0)
def scale(w, l, tip=1.6, nx=5, ny=6, ridge=.26, curl=.10):
    """one scale hanging from the origin: x sideways, y up, z outwards"""
    x, v = np.meshgrid(np.linspace(-1, 1, nx), np.linspace(0, 1, ny)); x, v = x.ravel(), v.ravel(); k = np.where(v < .30, .80+.67*v, np.maximum(1-((v-.30)/.70)**tip, .03)); P = np.c_[x*w*k, -v*l, w*ridge*(1-np.abs(x))**.8*(1-.6*v)-.35*w*x*x*k*k+curl*l*v*v]; F = grid(nx, ny); n = len(P); B = P-[0, 0, .004]; U = np.c_[(x*k*.5+.5)*.9, v]; return np.vstack([P, B]), np.vstack([F, F[:, ::-1]+n]), np.vstack([U, U])
def spread(L):
    """list of (points, triangles, uv per point) -> one part"""
    V, T, U, n = [], [], [], 0
    for p, f, u in L: V.append(p); T.append(f+n); U.append(u[f]); n += len(p)
    return np.vstack(V), np.vstack(T), np.vstack(U)
def turned(P, c, n, up=(0, 1., 0)): n = nrm(np.array(n, float)); u = np.array(up, float); u = nrm(u-n*(u@n)); return np.array(c)+P@np.stack([np.cross(u, n), u, n])
def ring(c, n, R, r, a=28, b=8, flat=1., wob=0.):
    """a ring round n; flat squeezes it in height"""
    P = []; F = []
    for i in range(a):
        t = i*2*pi/a; q = 1+wob*sin(t*9)
        for j in range(b): s = j*2*pi/b; P.append(((R+r*cos(s))*cos(t)*q, (R+r*cos(s))*sin(t)*flat*q, r*sin(s)))
    for i in range(a):
        for j in range(b): p = [i*b+j, ((i+1) % a)*b+j, ((i+1) % a)*b+(j+1) % b, i*b+(j+1) % b]; F += [(p[0], p[1], p[2]), (p[0], p[2], p[3])]
    return turned(np.array(P), c, n), np.array(F)
def dome(c, n, a, b, h, m=7, k=18):
    """a flat drop: stones, lenses"""
    P = [(0, 0, h)]; F = []
    for i in range(1, m): t = i/(m-1)*pi/2; P += [(a*sin(t)*cos(s), b*sin(t)*sin(s), h*cos(t)) for s in np.arange(k)*2*pi/k]
    F += [(0, 1+j, 1+(j+1) % k) for j in range(k)]
    for i in range(m-2):
        for j in range(k): p, q = 1+i*k+j, 1+i*k+(j+1) % k; F += [(p, p+k, q+k), (p, q+k, q)]
    return turned(np.array(P), c, n), np.array(F)
# ---- the clothings ----
def dress(W, M, Cast, wrap, A, K, sp):
    """A(name, (points, triangles), kind, bone or Fit); M: what is worn, K: joints of the plan, sp: module mensch"""
    SH, EL, WR, HIP, KN, AN = (K[k] for k in ('SH', 'EL', 'WR', 'HIP', 'KN', 'AN')); full = np.linspace(-pi, pi, 49); ray = sp.ray; trunk, both = Cast(M['shirt'], M['pants']), Cast(M['shirt'], M['pants'], M['boots']); mi = lambda p, s: np.array(p, float)*[s, 1, 1]; u, v = nrm(EL-SH), nrm(WR-EL); worn = [M[k] for k in ('shirt', 'pants', 'boots', 'body')]
    share = lambda n, p, kind, w=None, N=None: A(n, p[:2], kind, Fit(w, p[2], N if N is not None else p[3] if len(p) > 3 else None))
    def skirt(y, L, th, rows, out, bend, kind, t, seed, name='skirt', k=.85, torn_=.10, col=(), flare=.45, mass=.25):
        th = np.asarray(th); n = len(th); R = np.array([(ray(trunk, (0, y, .010), (sin(a), 0, cos(a)), .24)-[0, y, .010]) for a in th]); R = np.hypot(R[:, 0], R[:, 2])+out; l = np.array([L(a) for a in th])*torn(th*n/7, seed, torn_); P = np.array([(sin(a)*(r+flare*q*s), y-q*s*.9, .010+cos(a)*(r+flare*q*s)) for s in np.linspace(0, 1, rows) for a, r, q in zip(th, R, l)]); F = grid(n, rows); pin = np.zeros(len(P)); pin[:n] = 1
        P = fall(P, F, worn+list(col), pin, bend=bend, mass=mass); q, f_ = thick(P, F, t); A(name, (q, f_), kind, Fit(legs(y-.02, k), cuts(n, rows, 1.5, float(np.median(l)), f_))); return P.reshape(rows, n, 3)
    if W == 4:                                               # fur coat, goggles, boots with fur
        L = lambda a: .285+.03*cos(a*2); th = np.linspace(.10, 2*pi-.02, 49); S = skirt(1.012, L, th, 11, .012, 6., 'drape', .010, 3, torn_=.0, flare=.30, k=.70, mass=.5); e = S[-1]; edge = tube([(*p, .013) for p in e[::3]], 7, 1, 1.); A('hem', edge, 'furb', Fit(legs(.99, .70))); share('hemf', fur(edge, 800, .036, (0, -.5, 0), seed=2), 'fur', legs(.99, .70))
        f = S[::2, 0]; fr = tube([(*p, .012) for p in f], 7, 1, 1.); A('hem', fr, 'furb', Fit(legs(.99, .70))); share('hemf', fur(fr, 300, .031, (.2, -.4, .3), seed=3), 'fur', legs(.99, .70))
        ax = nrm(np.array([0, .93, .36])); c = np.array([0, 1.475, .020]); sh = Cast(M['shirt'], M['body']); col = wrap(sh, c-ax*.050, c+ax*.050, (0, 0, 1), full, lambda t: [(u_, h_*(1-.45*ss(.30, .0, abs(t)))) for u_, h_ in ((0, .004), (.008, .034), (.034, .046), (.066, .050), (.092, .037), (.106, .012))], far=.25, smooth=6); A('collar', col, 'furb', 'chest'); share('collarf', fur(col, 2100, .046, (0, -.45, .0), .0078, 5, .75, False), 'fur', lambda V, ix, near: sp.only(V, ix, 'chest'))
        nk = Cast(M['shirt'], M['body']); A('scarf', wrap(nk, (0,1.512,.030), (0,1.580,.040), (0,0,1), full, [(0,.002),(.006,.014),(.020,.020),(.034,.015),(.046,.018),(.060,.012),(.068,.002)], far=.14, smooth=5), 'band', 'chest')
        arm = Cast(M['body'], M['shirt'])
        for s, n in ((1, '.L'), (-1, '.R')):
            e, w = mi(EL, s), mi(v, s); cu = wrap(arm, e+w*.150, e+w*.222, (s, .5, 0), np.linspace(-pi, pi, 21), [(0,.004),(.008,.022),(.036,.034),(.064,.022),(.072,.004)], far=.09, smooth=3); A('cuff', cu, 'furb', 'forearm'+n); share('cufff', fur(cu, 350, .031, tuple(w*.25), seed=6+s), 'fur', lambda V, ix, near, n=n: sp.only(V, ix, 'forearm'+n))
            for o in (.060, .105): A('armb', wrap(arm, e+w*o, e+w*(o+.022), (s, .5, 0), np.linspace(-pi, pi, 21), [(0,.001),(.002,.006),(.020,.006),(.022,.001)], far=.09), 'leather', 'forearm'+n)
            k, d = mi(KN, s), nrm(mi(AN, s)-mi(KN, s)); lg = Cast(M['pants'], M['boots']); bo = wrap(lg, k+d*.150, k+d*.238, (.1*s, 0, 1), np.linspace(-pi, pi, 25), [(0,.004),(.012,.024),(.044,.033),(.074,.025),(.088,.004)], far=.13, smooth=3); A('bootfur', bo, 'furb', 'shin'+n); share('bootf', fur(bo, 520, .036, (0, -.45, 0), seed=9+s), 'fur', lambda V, ix, near, n=n: sp.only(V, ix, 'shin'+n))
        for s, n in ((1, '.L'), (-1, '.R')):                 # straps over the foot
            a, d = mi(AN, s), nrm(np.array([.10*s, -.42, 1.])); ft = Cast(M['boots'])
            for o, q in ((.040, .5), (.078, 0)): c = a+d*o+np.array([0, -.012, 0]); A('armb', wrap(ft, c, c+nrm(d+[0, q, 0])*.020, (0, 1, .3), np.linspace(-pi, pi, 25), [(0,.001),(.002,.0065),(.018,.0065),(.020,.001)], far=.11), 'leather', 'foot'+n); b_ = ray(ft, c+d*.01, nrm(np.array([.75*s, .65, 0])), .11); A('goggle', ring(b_+np.array([.006*s, .005, 0]), np.array([.75*s, .65, .1]), .0105, .0024, 12, 5, .8), 'gold', 'foot'+n)
        hd = Cast(M['body'], *([M['hair']] if 'hair' in M else [])); ax = nrm(np.array([0, .93, -.37])); c0 = np.array([0, 1.752, .045]); A('gstrap', wrap(hd, c0-ax*.011, c0+ax*.011, (0, .37, .93), full, [(0,.012),(.002,.0165),(.020,.0165),(.022,.012)], far=.17, smooth=3), 'leather', 'head')
        for s in (1, -1): n = nrm(np.array([.30*s, .52, 1.])); n = nrm(np.array([  .28*s, .46, 1.])); g = ray(hd, (.033*s, 1.768, .05), nrm(np.array([.20*s, .0, 1.])), .17)+n*.017; A('goggle', ring(g, n, .0305, .0046, 28, 8, .74), 'gold', 'head'); A('goggle', ring(g-n*.011, n, .0315, .0095, 28, 6, .76), 'leather', 'head'); A('lens', dome(g-n*.003, n, .0295, .0222, .012), 'lens', 'head')
        g = ray(hd, (0, 1.764, .05), (0, 0, 1.), .17)+np.array([0, .012, .022]); A('goggle', tube([(-.014, g[1]-.002, g[2]-.006, .010), (0, g[1]-.002, g[2]-.004, .0105), (.014, g[1]-.002, g[2]-.006, .010)], 10, 2, 1.), 'leather', 'head'); A('goggle', tube([(-.010, g[1]+.002, g[2]+.006, .0036), (0, g[1]+.004, g[2]+.008, .004), (.010, g[1]+.002, g[2]+.006, .0036)], 8, 2, 1.), 'gold', 'head')
    cape.body = cKDTree(M['body'][0])
    if W in (5, 6):                                          # shawl or cape round the shoulders
        nk = Cast(M['shirt'], M['body']); vest = [M['vest']]+M['straps']; n, m = 76, 27 if W == 6 else 18; gapf = .42 if W == 6 else 0.; th = np.linspace(gapf, 2*pi-gapf, n); L0 = (lambda a: .215+.62*((1-cos(a))/2)**3) if W == 6 else (lambda a: .255+.05*cos(a*2+.6)+.05*((1-cos(a))/2)); tr = torn(th*12, 7+W, .09 if W == 6 else .05); P = []
        for j in range(m):
            s = j/(m-1)
            for a, q in zip(th, tr): l = L0(a)*(q if s > .6 else 1+(q-1)*s/.6); r = .088+l*s; P.append((sin(a)*r, 1.575-.27*min(s*l, .35), .018+cos(a)*r*(1 if cos(a) < 0 else .92)))
        P = np.array(P); F = grid(n, m); pin = np.zeros(len(P)); pin[:n] = 1; P = fall(P, F, worn+vest, pin, frames=60, bend=.35 if W == 6 else .25, gap=.012); q = P.reshape(m, n, 3)
        for _ in range(4 if W == 5 else 2): q[3:-1, 1:-1] = .4*q[3:-1, 1:-1]+.15*(q[2:-2, 1:-1]+q[4:, 1:-1]+q[3:-1, :-2]+q[3:-1, 2:]); W == 5 and q[3:-1].__setitem__((slice(None), [0, -1]), ((q[3:-1, 1]+q[3:-1, -2])/2)[:, None])
        cp = (P, F); row = np.arange(len(F))//(2*(n-1)); top = row < (2 if W == 5 else 3); st = np.isin(row, (14, 15)) if W == 6 else np.zeros(len(F), bool); q, f_ = thick(P, F, .006); two = lambda m_: np.r_[m_, m_]; uv = cuts(n, m, 1.5, .30 if W == 5 else .65, f_); A('cape', (q, f_[two(~top & ~st)]), 'drape', Fit(cape, uv[two(~top & ~st)])); W == 6 and A('capeb', (q, f_[two(st)]), 'band', Fit(cape))
        rolls = lambda t: [(-.012,.004),(-.006,.024+.003*sin(2*t)),(.006,.034+.003*sin(2*t+1)),(.018,.034+.004*sin(t+1)),(.030,.022),(.038,.027+.003*cos(2*t+2)),(.052,.029+.003*sin(3*t)),(.064,.018),(.072,.020+.003*sin(2*t)),(.086,.015),(.094,.002)]; ax = nrm(np.array([0, .97, .24])); c = np.array([0, 1.535, .030]); cw = wrap(Cast(M['shirt'], M['body']), c-ax*.047, c+ax*.047, (0, 0, 1), np.linspace(-pi, pi, 57), rolls, far=.165, smooth=12); A('cowl', cw, 'drape', Fit(cape))
        col = worn+vest+[cp]; front = Cast(*worn[:2], *vest, cp)
        if W == 5:                                           # the long end over the left shoulder
            n, m = 9, 24; P = []; 
            for j in range(m):
                y = 1.492-.560*j/(m-1)
                for i in range(n): x = .085+(i/(n-1)-.5)*.115*(1+.25*j/m); z = ray(front, (x, max(y, 1.0), .01), (0, 0, 1.), .30)[2]+.014+.004*sin(i*1.6+j*.10); P.append((x, y-.03*abs(noise(np.array([[i*1.7, 0, j*0+3.]]))[0])*(j == m-1), z))
            P = np.array(P); q = P.reshape(m, n, 3); q[:, :, 2] = np.maximum(q[:, :, 2], np.stack([np.convolve(np.pad(q[:, :, 2].max(1), 3, 'edge'), np.ones(7)/7, 'valid')]*n, 1)); F = grid(n, m)[:, ::-1]; pin = np.zeros(len(P)); pin[:n*6] = 1; P = fall(P, F, col, pin, bend=.2, frames=45)
            def w(V, ix, near): c_ = cape(V, ix, near); l = np.zeros_like(c_); l[:, [ix['thigh.L'], ix['thigh.R']]] = .5; l[:, ix['hips']] = 0; t = .55*ss(1.10, .78, V[:, 1]); h = np.zeros_like(c_); h[:, ix['hips']] = 1; c_ = c_+(h-c_)*ss(1.16, .98, V[:, 1])[:, None]; return c_+(l-c_)*t[:, None]
            A('tailc', thick(P, F, .005), 'drape', Fit(w)); skirt(1.004, lambda a: .12+.34*((1-cos(a))/2)**.8, np.linspace(.55, 2*pi-.75, 62), 16, .010, .25, 'drape', .005, 11, 'skirt', .80, .13)
        else:                                                # torn strips over the hips, hood
            skirt(1.000, lambda a: .10+.24*((1-cos(a))/2)+.05*abs(sin(a*2.5)), np.linspace(.45, 2*pi-.45, 60), 13, .010, .25, 'drape', .005, 13, 'skirt', .85, .22); hood(M, Cast, A, sp)
        q = ray(Cast(cw, cp, (P, F)), (.080, 1.478, .02), (0, 0, 1.), .30)+[0, 0, .016]; n_ = nrm(np.array([.30, .22, 1.])); pinned = Fit(lambda V, ix, near: np.repeat(cape(q[None], ix, near), len(V), 0)); A('ring', ring(q, n_, .0235, .0042, 24, 8, .9, .02), 'gold', pinned); A('ring', dome(q-n_*.007, n_, .024, .022, .011), 'pad' if W == 5 else 'metal', pinned); A('claw', tube([(*(q+[-.033, .016, .004]), .0016), (*(q+[0, 0, .012]), .0032), (*(q+[.033, -.016, .002]), .0030)], 7, 2, 1.), 'gold', pinned)      # a brooch holds it, metal does not bend
    if W == 7: armour(M, Cast, wrap, A, share, skirt, sp, dict(SH=SH, EL=EL, WR=WR, KN=KN, AN=AN, u=u, v=v, mi=mi, trunk=trunk, full=full, worn=worn))
def hood(M, Cast, A, sp):
    """rings from the opening round the face to the back of the head, a fold along the edge"""
    C = np.array([0, 1.700, .030]); f = nrm(np.array([0, -.10, 1.])); up = nrm(np.array([0, 1., .10])); n, m = 44, 16; P = []; hd = Cast(M['body'], *([M['hair']] if 'hair' in M else []))
    for j in range(m):
        t = j/(m-1)                                                       # from the opening to a seam over the back of the head
        for i in range(n):
            a = i*2*pi/n; o = f*cos(1.)+(up*cos(a)+np.array([1., 0, 0])*sin(a))*sin(1.); b_ = a if a < pi else 2*pi-a; ph = .10+2.25*b_/pi; g = up*cos(ph)-f*sin(ph); d = nrm(o*cos(t*pi/2)+g*sin(t*pi/2)+np.array([.55, 0, 0])*sin(a)*sin(pi*t)); an = np.arccos(np.clip(d@f, -1, 1)); q = nrm(d/np.array([.122, .150, .150])); r = 1/np.linalg.norm(d/np.array([.113, .136, .134])); h = hd(C, d, .30); r = max(r, min(h if h else 0, .2)+.012)
            peak = .016*max(0, cos(a))**3*np.exp(-((an-1.9)/.6)**2); low = max(0, -cos(a)); r += peak+.030*low*t+.0030*sin(b_*7+3*t)*sin(pi*t)+.003*sin(b_*9+1)*(1-t); p = C+d*r; p = p+f*(.040*max(0, cos(a))**2+.012)*(1-t)**3; P.append(p)
    P = np.array(P); F = grid(n, m, True); nn = np.einsum('ij,ij->i', np.cross(P[F[:, 1]]-P[F[:, 0]], P[F[:, 2]]-P[F[:, 0]]), P[F].mean(1)-C).sum(); F = F if nn > 0 else F[:, ::-1]
    P[(m-1)*n:, 0] = 0; se = P[(m-1)*n:(m-1)*n+n//2+1]
    def w(V, ix, near): W = np.zeros((len(V), len(ix))); k = ss(1.60, 1.50, V[:, 1]); W[:, ix['head']] = 1-k; W[:, ix['neck1']] = k; return W
    A('hood', thick(P, F, .008), 'drape', Fit(w)); A('rim', tube([(*p, .0052) for p in se[::2]], 6, 1, 1.), 'drape', Fit(w)); rim = P[:n]; A('rim', tube([(*rim[i % n], .0075) for i in range(n+1)], 7, 1, 1.), 'drape', Fit(w))
def armour(M, Cast, wrap, A, share, skirt, sp, k):
    SH, EL, u, mi, trunk, ray = k['SH'], k['EL'], k['u'], k['mi'], k['trunk'], sp.ray; r = np.random.default_rng(4); at = lambda p, c, n, up: (turned(p[0], c, n, up), p[1], p[2])
    shift = lambda p, i: (p[0], p[1], p[2]+np.array([(i % 5)*1., 0]))
    arm = Cast(M['body'], M['shirt'])
    for s, n in ((1, '.L'), (-1, '.R')):                     # shoulders: four rows of pointed scales down the arm
        L = []
        for j, (o, w, l, cnt, h) in enumerate(((.060, .036, .105, 7, .010), (.022, .037, .100, 7, .018), (-.018, .037, .092, 6, .024), (-.056, .036, .080, 5, .029))):
            for i, a in enumerate(np.linspace(-1.25, 1.25, cnt)+.10*(j % 2)):
                ax = mi(u, s); d0 = nrm(np.array([.62*s, .78, 0])); d0 = nrm(d0-ax*(d0@ax)); d1 = np.cross(ax, d0); d = d0*cos(a)+d1*sin(a); c = mi(SH, s)+ax*o; q = ray(arm, c, d, .13); q = q if np.linalg.norm(q-c) < .115 else c+d*.10; L.append(at(shift(scale(w*(.9+.2*r.random()), l*(.92+.16*r.random()), 1.9), r.integers(5)), q+d*h, nrm(d+ax*-.10), -ax))
        def w_(V, ix, near, n=n): W = np.zeros((len(V), len(ix))); q = np.abs(V[:, 0]); t = ss(.15, .25, q); W[:, ix['upperarm'+n]] = .75*t; W[:, ix['clav'+n]] = .75*(1-t)+.25; return W
        share('pauld', spread(L), 'scale', w_)
        c = mi(SH, s)+mi(u, s)*-.062; d = np.array([0, 1., 0]); sh_ = Cast(M['shirt']); e_ = [ray(sh_, c+[dx*s, 0, 0], d, .16) for dx in (-.030, .030)]; t_ = e_[1]-e_[0]; d = nrm(np.array([-t_[1]*s, abs(t_[0]), .10*abs(t_[0])])); q = (e_[0]+e_[1])/2-d*.008; from krieger import block; P, Q = block((0, 0, 0), (.040, .052, .006), .45, 5); A('cap', (turned(P, q+d*.024, d, (-s, 0, 0)), Q), 'pad', 'clav'+n); P, Q = block((0, 0, 0), (.022, .032, .004), .4, 5); A('capb', (turned(P, q+d*.030, d, (-s, 0, 0)), Q), 'band', 'clav'+n)
        F = []                                               # feathers in front and behind the shoulder
        for i, (x, y, z, l) in enumerate(((.146, 1.470, -1, .150), (.162, 1.465, -1, .175), (.177, 1.455, -1, .150))): q = ray(trunk, (x*s, y, .01), (0, 0, z), .24)+[0, 0, .006*z]; lo = ray(trunk, (x*s-.02*s, y-l*.8, .01), (0, 0, z), .24); sl = (q[2]-lo[2])*z/(l*.8); F.append(at(shift(scale(.0135, l, 2.0, 3, 7, .12, .10), i), q, (.10*s, -sl, z), ((.16+.10*(i % 3))*s, 1, 0)))
        share('feather', spread(F), 'feather', lambda V, ix, near: sp.only(V, ix, 'chest'))
    L = []                                                   # back: broad plates
    for j, y in enumerate((1.205, 1.27, 1.335, 1.40, 1.465)):
        cnt = (3, 4, 5, 4, 3)[j]
        for a in np.linspace(-1, 1, cnt)*(.55+.05*cnt): d = np.array([sin(pi+a), 0, cos(pi+a)]); L.append(at(shift(scale(.058, .098, 3.2, 5, 5, .10, .05), r.integers(5)), ray(trunk, (0, y, .012), d, .24)+d*(-.005 if j == 4 else .007+.003*(j % 2)), d+np.array([0, .14 if j == 4 else .05, 0]), (0, 1, 0)))
    share('plates', spread(L), 'scale', None)
    L = []; R = {}                                           # hips: rows of scales, open in front
    for j, (y, l, cnt) in enumerate(((.765, .150, 17), (.815, .115, 17), (.865, .110, 17), (.912, .105, 17), (.960, .095, 18), (1.006, .080, 18))):
        h_ = np.linspace(.74 if j % 2 else .60, pi-(.36 if j % 2 else .52), 7)+r.uniform(-.03, .03, 7)
        for i, a in enumerate(np.r_[h_, pi, 2*pi-h_]):
            mid = a == pi; d = np.array([sin(a), 0, cos(a)]); q = ray(trunk, (0, max(y, .925), .012), d, .24); rad = np.hypot(q[0], q[2]-.012)+.014+(.965-y)*.26*(y < .965)-.004*j+.010+.012*mid+.003*(i % 2); back = (1-cos(a))/2; L.append(at(shift(scale(.088-.004*j if mid else (.042+.006*back)*r.uniform(.84, 1.2), l*(1.42 if mid else .88+.26*r.random())*(1+(.30 if j == 0 else .1)*back), r.uniform(1.25, 1.5) if j == 0 and not mid else r.uniform(1.4, 1.8), 9 if mid else 5), r.integers(5)), np.array([0, y+(0 if mid else r.uniform(-.010, .010)), .012])+d*rad, d+np.array([0, .16, 0]), (0, 1, 0)))
    share('tasset', spread(L), 'scale', legs(.97, .80)); F = []
    for i, a in enumerate((.70, .82, 1.2, 5.1, 5.46, 5.58)): d = np.array([sin(a), 0, cos(a)]); q = ray(trunk, (0, .925, .012), d, .24); rad = np.hypot(q[0], q[2]-.012)+.05; F.append(at(shift(scale(.017, .23+.05*(i % 3), 2.4, 3, 7, .2, .03), i), np.array([0, .845, .012])+d*rad, d, (0, 1, 0)))
    share('feather', spread(F), 'feather', legs(.97, .80))
    col = k['worn']; n, m = 9, 26                            # apron in front: leather with a woven strip
    for hw, y1, dz, kind, nm in ((.066, .545, .034, 'pad', 'apron'), (.047, .580, .040, 'band', 'apronb')):
        P = [];
        for j in range(m):
            t = j/(m-1); y = 1.005-(1.005-y1)*t; z = ray(trunk, (0, max(y, .90), .01), (0, 0, 1.), .24)[2]+dz-.02*ss(.3, 1, t)
            for i in range(n): x = (i/(n-1)*2-1); P.append((x*hw*(1+.12*t), y+.07*abs(x)*ss(.80, 1, t), z-.010*x*x+.004*sin(t*9)*t))
        P = np.array(P); F = grid(n, m)[:, ::-1]; F = F if vnorm(P, F)[:, 2].sum() > 0 else F[:, ::-1]; A(nm, thick(P, F, .005), kind, Fit(legs(.97, .55, .34, .30)))
    for y, big, bone in ((1.362, 1., 'chest'), (1.006, .82, 'hips')):   # stone with a bronze ring
        q = ray(trunk, (0, y, .012), (0, 0, 1.), .24); n_ = nrm(np.array([0, .10 if big == 1 else 0, 1.])); q = q+n_*(.016 if big == 1 else .048); A('ring', ring(q, n_, .038*big, .0075*big, 30, 8, 1., .012), 'gold', bone); A('ring', ring(q-n_*.004, n_, .028*big, .004*big, 26, 6), 'gold', bone); A('gem', dome(q-n_*.002, n_, .028*big, .028*big, .015*big), 'gem', bone); P, Q = dome(q-n_*.010, n_, .042*big, .042*big, .008); A('ring', (P, Q), 'pad', bone)
        if big == 1:
            for a in np.linspace(.30, pi*2-.30, 11)+pi/2: d = np.array([cos(a), sin(a), 0]); l = .050+.030*max(0, -sin(a)); s = [q+d*.040, q+d*(.040+l*.5)+[0, 0, .006], q+d*(.040+l)-[0, 0, .002]]; z = [max(p[2], ray(trunk, (p[0], p[1], .012), (0, 0, 1.), .24)[2]+.007) for p in s]; A('claw', tube([(s[0][0], s[0][1], z[0], .0092), (s[1][0], s[1][1], z[1]+.005, .0078), (s[2][0], s[2][1], z[2], .0010)], 7, 2, 1.), 'tooth', 'chest')
    for a in np.linspace(-.85, .85, 9): q = ray(Cast(M['shirt'], M['body']), (.088*sin(a*1.25), 1.535-.052*cos(a*1.3), .03), (0, 0, 1.), .2)+[0, 0, .006]; A('claw', tube([(*q, .0062), (q[0]*1.07, q[1]-.016, q[2]+.005, .0054), (q[0]*1.13, q[1]-.034, q[2]+.001, .0009)], 6, 2, 1.), 'tooth', 'chest')
    for y in (1.119, 1.082, 1.045): A('waist', wrap(trunk, (0, y, .012), (0, y+.040, .012), (0, 0, 1), k['full'], [(0, .001), (.003, .012), (.020, .010), (.038, .006), (.040, .001)], far=.23), 'band' if y == 1.082 else 'pad', None)
    vc = trunk                                               # belts across the belly
    for p, q in (((.150, 1.15), (-.150, 1.25)), ((-.150, 1.15), (.150, 1.25))): A('sling', sp.belt_over(wrap, vc, p, q, .018, .026, sp.STRAP), 'leather')
