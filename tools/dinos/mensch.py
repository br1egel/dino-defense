"""The hunter: player and team mates. Body, face, basic clothes from MakeHuman (CC0, see mhdata.py), the equipment from here. Axes: x sideways (left is +), y up, z forward; metres."""
from common import *
import common
from gestalt import *
NAME, TALL, HAIR, SHIRT, PANTS = FIG, 1.80, HAIR_M[WEAR], 'outfit_male_casualsuit0'+('3' if WEAR in (3, 4, 6) else '4'), 'outfit_male_casualsuit04'
MIX = {"macrodetails/universal-male-young-maxmuscle-averageweight": .62, "macrodetails/caucasian-male-young": .33, "macrodetails/asian-male-young": .34, "macrodetails/african-male-young": .12, "macrodetails/caucasian-male-old": .21, "head/head-rectangular": .45, "chin/chin-width-incr": .5, "chin/chin-prominent-incr": .35, "chin/chin-bones-incr": .4, "cheek/l-cheek-bones-incr": .55, "cheek/r-cheek-bones-incr": .55, "cheek/l-cheek-volume-decr": .35, "cheek/r-cheek-volume-decr": .35, "eyebrows/eyebrows-trans-down": .5, "eyebrows/eyebrows-trans-forward": .45, "nose/nose-hump-incr": .35, "nose/nose-width2-incr": .3}
K = dict(skin=0, shirt=1, pants=2, boots=3, eyes=4, hair=5, vest=6, web=7, metal=8, leather=9, wrap=10, pad=11, band=12, roll=13, tooth=14, sole=15, hat=16, shirt2=17, scalp=18, drape=19, fur=20, furb=21, scale=22, feather=23, gem=24, gold=25, lens=26); TEAM = [12, 24]; UNCUT = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 19, 21, 24, 25, 26]; SHARE = [20, 22, 23]
SH, EL, WR = np.array([.194,1.436,.018]), np.array([.367,1.238,.016]), np.array([.506,1.106,.214])
HIP, KN, AN, TO = np.array([.113,.956,-.008]), np.array([.158,.522,.028]), np.array([.204,.074,.016]), np.array([.206,.030,.105])
def bone_of(n):
    s = n[-2:] if n[-2:] in ('.L', '.R') else ''; q = n[:-2] if s else n
    for a, b in (('spine05','hips'),('spine04','spine1'),('spine03','spine2'),('spine02','spine2'),('spine01','chest'),('breast','chest'),('root','hips'),('pelvis','hips'),('neck01','neck1'),('neck02','neck1')):
        if q == a: return b
    for a, b in (('clavicle','clav'),('shoulder','clav'),('upperarm','upperarm'),('lowerarm','forearm'),('wrist','hand'),('metacarpal','hand'),('finger1-1','thumb1'),('finger1','thumb2'),('finger2-1','index1'),('finger2','index2'),('upperleg','thigh'),('lowerleg','shin'),('foot','foot'),('toe','toe3')):
        if q.startswith(a): return b+s
    if q.startswith('finger'): return ('fing1' if q.endswith('-1') else 'fing2')+s
    return 'head'
GAUGE = [SH, EL, WR, HIP, KN, AN, TO]+[np.array(p, float) for p in ((0,.961,0),(0,1.053,-.03),(0,1.125,-.021),(0,1.329,-.052),(0,1.545,.012),(0,1.607,.026),(.024,1.467,.023),(.55,1.055,.31),(.507,1.099,.264),(.483,1.090,.289),(.463,1.056,.350),(.537,1.063,.323),(.541,1.047,.348),(.537,1.007,.388),(.563,1.045,.293),(.571,1.014,.312),(.575,.972,.344),(.21,.02,.20))]
def bend():
    from mhdata import body; return Bend(*(metres(body(m)[3], t)[:13380] for m, t in ((MIX, 1.80), (MIX_W, TALL_W))), GAUGE) if WOMAN else Same
BEND = bend()
if WOMAN: MIX, TALL, HAIR = MIX_W, TALL_W, HAIR_W[WEAR]
PLAN = dict(SH=SH, EL=EL, WR=WR, HIP=HIP, KN=KN, AN=AN, TO=TO); OWN = {k: BEND.to_own(v) for k, v in PLAN.items()}
def frame_of(d): globals().update(d)
B = {}
def bones():
    frame_of(PLAN); b = lambda n, p, h, t: B.__setitem__(n, (p, np.array(h, float), np.array(t, float), .05))
    b('hips', None, (0,.961,0), (0,1.053,-.03)); b('spine1', 'hips', (0,1.053,-.030), (0,1.125,-.021)); b('spine2', 'spine1', (0,1.125,-.021), (0,1.329,-.052)); b('chest', 'spine2', (0,1.329,-.052), (0,1.545,.012)); b('neck1', 'chest', (0,1.545,.012), (0,1.607,.026)); b('head', 'neck1', (0,1.622,.034), (0,1.80,.043))
    for s, n in ((1, '.L'), (-1, '.R')):
        m = lambda p: (p[0]*s, p[1], p[2]); c = lambda k, p, h, t: b(k+n, p if p in ('hips', 'chest') else p+n, m(h), m(t))
        c('clav', 'chest', (.024,1.467,.023), SH); c('upperarm', 'clav', SH, EL); c('forearm', 'upperarm', EL, WR); c('hand', 'forearm', WR, (.55,1.055,.31))
        c('thumb1', 'hand', (.507,1.099,.264), (.483,1.090,.289)); c('thumb2', 'thumb1', (.483,1.090,.289), (.463,1.056,.350)); c('index1', 'hand', (.537,1.063,.323), (.541,1.047,.348)); c('index2', 'index1', (.541,1.047,.348), (.537,1.007,.388)); c('fing1', 'hand', (.563,1.045,.293), (.571,1.014,.312)); c('fing2', 'fing1', (.571,1.014,.312), (.575,.972,.344))
        c('thigh', 'hips', HIP, KN); c('shin', 'thigh', KN, AN); c('foot', 'shin', AN, TO); c('toe3', 'foot', TO, (.21,.02,.20))
    Q = BEND.to_own(np.array([v[1:3] for v in B.values()])); frame_of(OWN)
    for n, q in zip(list(B), Q): B[n] = (B[n][0], q[0], q[1], B[n][3])
    return B
# ---- cutting the clothes ----
def split(T, n):
    import scipy.sparse as sp; return sp.csgraph.connected_components(sp.coo_matrix((np.ones(2*len(T)), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), (n, n)), directed=False)[1]
def tailor(V, lab, up):
    """trouser legs go into the boots, cloth hangs a little wider at the thigh"""
    V = V.copy(); p = up[lab] < 1.0; a = mirror(V); s = np.sign(V[:, 0]); k = np.clip((KN[1]-V[:, 1])/(KN[1]-AN[1]), -1, 1); ax = np.where(k[:, None] > 0, KN+(AN-KN)*k[:, None], KN+(HIP-KN)*-k[:, None]); d = a-ax; d[:, 1] = 0
    f = 1+.10*ss(.88, .74, V[:, 1])*ss(.40, .52, V[:, 1])-.30*ss(.345, .285, V[:, 1]); q = ax+d*f[:, None]; q[:, 1] = V[:, 1]; V = np.where((p & (V[:, 1] < .90))[:, None], q*np.c_[s, s*0+1, s*0+1], V); return V
def band_h(P): return (P-np.array([0,1.722,.045]))@np.array([0,.966,-.259])
def press_hair(V):
    """the bandana flattens the hair below it"""
    if HAIR != 'hair_short02' or WEAR == 3: return V
    from scipy.spatial import cKDTree; h = band_h(V); k = ss(.050, .026, h)*ss(-.075, -.030, h); c = np.array([0,1.72,.050]); return V-(V-c)*[1,.2,1]*(k*.13)[:, None]
def trim_hair(V, T, U):
    """no hair over the forehead, no triangles that are only the thin ends of the cards"""
    from PIL import Image; from mhdata import MHC; al = np.asarray(Image.open(f'{MHC}/textures/{HAIR}.png').convert('RGBA'), 'f')[..., 3]/255; h, w = al.shape
    def cover(U, n): g = np.array([(i, j, n-i-j) for i in range(n+1) for j in range(n+1-i)])/n; u = np.einsum('ab,nbc->nac', g, U); return al[np.clip((1-u[..., 1])*(h-1), 0, h-1).astype(int), np.clip(u[..., 0]*(w-1), 0, w-1).astype(int)].mean(1)
    if NAME == 'mensch': m = cover(U, 6)
    else:                                                    # cards that are partly empty are cut finer, so that the hair line is no saw
        if HAIR == 'hair_braid01': V, T, U = even_sides(V, T, U)
        g = np.array([(1,0,0),(0,1,0),(0,0,1),(.5,.5,0),(0,.5,.5),(.5,0,.5)]); S4 = ((0,3,5),(3,1,4),(5,4,2),(3,4,5))
        for _ in range(2):
            m = cover(U, 8); part = (m > .06) & (m < .97); P = np.einsum('ab,nbc->nac', g, V[T[part]]); Q = np.einsum('ab,nbc->nac', g, U[part]); n = len(V); ids = n+np.arange(len(P)*6).reshape(-1, 6); V = np.vstack([V, P.reshape(-1, 3)]); T = np.vstack([T[~part]]+[ids[:, q] for q in S4]); U = np.vstack([U[~part]]+[Q[:, q] for q in S4])
        m = cover(U, 6)
    c = V[T].mean(1); hb = band_h(c); k = m > (.72 if NAME == 'mensch' else .50)
    if HAIR == 'hair_short02': k &= ~((hb < -.004) & (c[:, 2] > .060)) & ~((hb < .020) & (c[:, 2] > .125))
    if HAIR == 'hair_braid01': k &= ~((hb < .006) & (c[:, 2] > .100) & (c[:, 1] > 1.56))    # no fringe over the eye, the band holds it back
    if NAME != 'mensch': e = V[T]; k &= np.maximum(np.linalg.norm(e[:, 0]-e[:, 1], axis=1), np.linalg.norm(e[:, 1]-e[:, 2], axis=1)) < .16
    if NAME == 'mensch': return V, T[k], U[k]
    q, a, b = np.unique(np.round(V, 5), axis=0, return_index=True, return_inverse=True); V, T, U = V[a], b.ravel()[T[k]], U[k]; k = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])
    if HAIR == 'hair_braid01': x, hb = np.abs(V[:, 0]), band_h(V); V[:, 0] = np.sign(V[:, 0])*np.where(x > .078, x+(.078+.35*(x-.078)-x)*ss(.045, .0, hb)*ss(-.03, .03, V[:, 2])*(V[:, 1] > 1.5), x)
    T, U = T[k], U[k]
    if HAIR == 'hair_braid01': V, T, U, _ = clip(V, T, U, np.zeros((len(V), 1)), lambda v: np.where(v[:, 1] > 1.66, band_h(v)-.002, -1.))      # above the band the painted scalp shows its strands
    return V, T, U
def even_sides(V, T, U):
    """the tidy left side of the hair for both sides; the braid itself stays"""
    hd = lambda c: (c[:, 1] > 1.56) & (c[:, 2] > -.045); c = V[T].mean(1); h = hd(c); W0 = np.zeros((len(V), 1)); L = clip(V, T[h], U[h], W0, lambda v: -v[:, 0]); V2 = np.vstack([V, L[0], L[0]*[-1, 1, 1]]); n, m = len(V), len(V)+len(L[0]); return V2, np.vstack([T[~h], L[1]+n, L[1][:, ::-1]+m]), np.vstack([U[~h], L[2], L[2][:, ::-1]])
def set_hat(V):
    """deep on the head, with a broad brim"""
    c = np.array([0, 1.735, .045]); d = V-c; r = np.hypot(d[:, 0]/.083, d[:, 2]/.108); o = d*[1, 0, 1]; o /= np.maximum(np.linalg.norm(o, axis=1), 1e-6)[:, None]; w = ss(1.04, 1.30, r)*ss(.032, .020, d[:, 1]); return c+d*[1.08, 1.07, 1.06]+[0, -.018, 0]+o*(.022*w)[:, None]
def scalp(c): a = mirror(c); x, y, z = a.T; return BRAID*(band_h(c) > -.004)*(y > 1.66) | (z-(y-1.70)*.45 < .045) & (y+z*.1 > (1.580 if WEAR > 3 else 1.612)) & (x < .079) & (np.linalg.norm(a-[.088,1.665,.040], axis=1) > .030)
def strands(P):
    """hair combed back: fine lines that run together at the back of the head"""
    d = P-np.array([0, 1.70, .045]); an = np.arctan2(d[:, 0], d@np.array([0, .97, -.26])); al = d@np.array([0, -.26, -.97]); return (.45 if WEAR == 1 else .8)*fbm(np.c_[an*26, al*1.3, 0*an], 2)+.5*noise(np.c_[an*80, al*1.7, 0*an+5])+.5*noise(np.c_[an*170, al*2.1, 0*an+9])
TIE = 1.688
def tied(V): k = (V[:, 2] < -.064) & (V[:, 1] < 1.76); q = V[k & (np.abs(V[:, 1]-TIE) < .012)]; c = (q.min(0)+q.max(0))/2; w = k*np.exp(-((V[:, 1]-TIE)/.026)**2); return c*[1, 0, 1]+V*[0, 1, 0]+(V-c)*[1, 0, 1]*(1-.45*w)[:, None]
def small_bun(V): c = np.array([0, 1.757, -.056]); w = ss(-.052, -.068, V[:, 2])*(V[:, 1] > 1.69); return c+(V-c)*(1-.36*w)[:, None]
def under_hat(c, H):
    """above the brim, whatever its curve"""
    from scipy.spatial import cKDTree; d, i = cKDTree(H[:, [0, 2]]).query(c[:, [0, 2]], k=6); return c[:, 1] > H[i, 1].min(1)-.003
def covered(c):
    a = mirror(c); k = (a[:, 1] < .33) & (a[:, 1] > .0) & (a[:, 0] < .30) & (a[:, 0] > .05)
    return k | ((np.linalg.norm(a-[.094,1.665,.038], axis=1) < .042) & (a[:, 0] > .079)) if HAIR == 'hair_braid01' else k      # the hair lies over the ears
LESS = dict(skin=.50, hair=.70, boots=.42)
def imp(P): a = mirror(P); x, y, z = a.T; w = np.where(y > 1.56, .35, .9); w = np.where((y > 1.56) & (z > .10), .06, w); w = np.where((x > .44) & (y < 1.2), .10, w); return w
def ray(c, o, d, far=.5): h = c(o, d, far); return np.array(o, float)+np.array(d, float)*(h if h is not None else far*.4)
def turned(P, c, n, up=(0, 1., 0)):
    """a part modelled at the origin (x sideways, y up, z outwards) set on the skin"""
    n = np.array(n, float); n /= np.linalg.norm(n); u = np.array(up, float); u -= n*(u@n); u /= np.linalg.norm(u); return np.array(c)+P@np.stack([np.cross(u, n), u, n])
def belt_over(wrap, cast, p, q, zc, w, prof, far=.36):
    """a strap round the trunk in the slanting plane through p and q (front view)"""
    p, q = np.array((*p, zc)), np.array((*q, zc)); d = (q-p)/np.linalg.norm(q-p); n = np.array([d[1], -d[0], 0]); n *= np.sign(n[1]) or 1; c = (p+q)/2; return wrap(cast, c-n*w/2, c+n*w/2, (0,0,1), np.linspace(-pi, pi, 49), [(u*w, h) for u, h in prof], far=far, smooth=3)
STRAP = [(0,.001),(.04,.005),(.5,.007),(.96,.005),(1,.001)]
def extras(M, Cast, wrap, A, trunk, full):
    from krieger import block
    if WEAR == 2:                                            # crossed straps, quiver, sash
        s1 = belt_over(wrap, trunk, (.165,1.02), (-.115,1.47), .018, .040, STRAP); A('sling', s1, 'leather'); t2 = Cast(M['shirt'], M['pants'], s1); A('sling', belt_over(wrap, t2, (-.165,1.02), (.115,1.47), .018, .034, STRAP), 'leather')
        zb = min(ray(trunk, (0, y, .012), (0,0,-1.), .24)[2] for y in (1.18, 1.30, 1.42))-.052; a, b = np.array([.095,1.120,zb]), np.array([-.120,1.500,zb-.004]); d = b-a; P, Q = tube([(*(a+d*t), r) for t, r in ((-.012,.006),(0,.036),(.04,.043),(.5,.046),(.93,.049),(.95,.054),(1.,.054),(1.005,.048),(.97,.044))], 14, 2, 1.); A('quiver', (P, Q), 'leather', 'chest')
        for t in (.10, .52, .90): A('quiverb', tube([(*(a+d*(t+e)), r) for e, r in ((0,.046),(.002,.0525),(.040,.0535),(.042,.047))], 14, 2, 1.), 'wrap', 'chest')
        u = d/np.linalg.norm(d); sx = np.cross(u, [0,0,1.]); sx /= np.linalg.norm(sx); rng = np.random.default_rng(5)
        for i in range(7):
            an = i*2*pi/6; r = 0 if i == 6 else .026; o = b+sx*r*np.cos(an)+np.array([0,0,1.])*r*np.sin(an); l = .105+.035*rng.random(); A('arrow', tube([(*(o-u*.02), .0034), (*(o+u*l), .0034), (*(o+u*(l+.006)), .0010)], 5, 2, 1.), 'tooth', 'chest')
            for j in range(3): f = np.cos(an+j*2.094)*sx+np.sin(an+j*2.094)*np.array([0,0,1.]); w = np.cross(f, u)*.0009; p0, p1, p2, p3 = o+u*(l-.068), o+u*(l-.058)+f*.0125, o+u*(l-.012)+f*.0135, o+u*(l-.008); q = np.array([p0+w,p1+w,p2+w,p3+w,p0-w,p1-w,p2-w,p3-w]); A('fletch', (q, np.array([(0,1,2),(0,2,3),(4,6,5),(4,7,6)])), 'band', 'chest')
        for x, w, l in ((.120, .034, .30), (.088, .028, .22)):   # the ends of the sash hang over the left thigh
            z = ray(Cast(M['pants']), (x, .93, .01), (0,0,1.), .22)[2]; rows = np.linspace(0, 1, 7); V = []; 
            for t in rows: y = 1.012-l*t; zz = max(ray(Cast(M['pants']), (x+.02*t, max(y, .62), .01), (0,0,1.), .22)[2], z-.05)+.014; hw = w*(1+.25*t)*(1 if t < 1 else .7); V += [(x+.02*t-hw, y, zz-.004), (x+.02*t, y, zz+.006*np.cos(t*9)), (x+.02*t+hw, y, zz-.004)]
            V = np.array(V); F = [q for i in range(6) for j in range(2) for q in ((i*3+j, (i+1)*3+j, (i+1)*3+j+1), (i*3+j, (i+1)*3+j+1, i*3+j+1))]; n = len(V); F = np.array(F); A('sash', (np.vstack([V, V-[0,0,.005]]), np.vstack([F, F[:, ::-1]+n])), 'band', 'thigh.L')
    if WEAR in (2, 3, 4, 5, 6): A('sashb', wrap(Cast(M['shirt'], M['pants']), (0,1.030,.010), (0,1.078,.010), (0,0,1), full, [(0,.001),(.006,.012),(.018,.017),(.030,.015),(.044,.010),(.048,.001)], far=.23), 'band', 'hips')
    if WEAR == 3:                                            # scarf, satchel, field glasses, canteen
        A('hatband', wrap(Cast(M['hat']), (0,1.742,.045), (0,1.774,.045), (0,0,1), full, [(0,.000),(.002,.003),(.016,.0042),(.030,.003),(.032,.000)], far=.20, smooth=1), 'band', 'head')
        nk = Cast(M['shirt'], M['body']); A('scarf', wrap(nk, (0,1.512,.030), (0,1.580,.040), (0,0,1), full, lambda t: [(0,.002),(.006,.016),(.020,.022+.004*np.sin(t*3)),(.034,.016+.003*np.sin(t*5)),(.046,.019+.004*np.cos(t*4)),(.060,.013),(.068,.002)], far=.14, smooth=5), 'band', 'chest')
        zf = ray(nk, (0,1.50,.03), (0,0,1.), .2)[2]; P, Q = block((0,1.522,zf+.022), (.021,.018,.014), .8); A('scarfk', (P, Q), 'band', 'chest')
        for s, l in ((1, .135), (-1, .11)):
            V = [];
            for t in np.linspace(0, 1, 6): y, x = 1.518-l*t, s*(.010+.030*t); z = ray(trunk, (x, y, .02), (0,0,1.), .24)[2]+.012; hw = .016+.016*t; V += [(x-hw, y, z-.003), (x, y-.004*t, z+.006), (x+hw, y, z-.003)]
            V = np.array(V); F = np.array([q for i in range(5) for j in range(2) for q in ((i*3+j, (i+1)*3+j, (i+1)*3+j+1), (i*3+j, (i+1)*3+j+1, i*3+j+1))]); A('scarfe', (np.vstack([V, V-[0,0,.004]]), np.vstack([F, F[:, ::-1]+len(V)])), 'band', 'chest')
        st = belt_over(wrap, trunk, (.170,1.00), (-.120,1.47), .018, .036, STRAP); A('sling', st, 'leather'); P, Q = block((0,0,0), (.100,.078,.036), .35, 6); e = ray(trunk, (0,1.0,.012), (.93,0,-.36), .26); n = np.array([.93,0,-.36]); A('satchel', (turned(P, e+n*.042+[0,-.075,0], n), Q), 'leather', 'hips')
        P, Q = block((0,0,0), (.104,.046,.041), .35, 6); A('flap', (turned(P, e+n*.043+[0,-.038,0], n), Q), 'pad', 'hips')
        for x in (-.055, .055): P, Q = block((0,0,0), (.010,.034,.005), .3, 4); A('satchb', (turned(P+[x,0,0], e+n*.084+[0,-.075,0], n), Q), 'web', 'hips')
        A('maproll', tube([(*(e+n*.030+np.array([-.36,0,-.93])*t+[0,.022,0]), r) for t, r in ((-.125,.004),(-.124,.017),(.124,.017),(.125,.004))], 9, 2, 1.), 'tooth', 'hips')
        zc = max(ray(Cast(M['shirt'], st), (x, 1.285, .02), (0,0,1.), .24)[2] for x in (-.03, 0, .03))+.030
        for s in (1, -1): A('glass', tube([(.034*s,1.335,zc,.010),(.034*s,1.333,zc,.0165),(.034*s,1.312,zc,.0170),(.034*s,1.302,zc,.0215),(.036*s,1.262,zc,.0240),(.037*s,1.236,zc,.0265),(.037*s,1.232,zc,.0225),(.037*s,1.238,zc,.006)], 12, 2, 1.), 'metal', 'chest'); q = [(.040*s,1.325,zc-.004),(.066*s,1.40,None),(.078*s,1.475,None),(.072*s,1.520,None)]; A('glassc', tube([(x, y, z or ray(nk, (x, y, .03), (0,0,1.), .2)[2]+.004, .0034) for x, y, z in q], 5, 2, 1.), 'leather', 'chest')
        P, Q = block((0,1.285,zc), (.030,.014,.010), .5, 4); A('glassb', (P, Q), 'metal', 'chest')
        c = ray(Cast(M['shirt'], M['pants']), (0,.96,.012), (-.97,0,-.25), .26); n = np.array([-.97,0,-.25]); th = np.linspace(0, pi, 7); P, Q = tube([(0,0,z,r) for z, r in ((-.034,.008),(-.033,.040),(-.022,.056),(0,.062),(.022,.056),(.033,.040),(.034,.008))], 14, 2, 1.); A('canteen', (turned(P, c+n*.040+[0,-.055,0], n), Q), 'web', 'hips'); P, Q = tube([(0,.055,0,.013),(0,.078,0,.013),(0,.080,0,.018),(0,.094,0,.018),(0,.095,0,.004)], 9, 2, 1.); A('canteenk', (turned(P, c+n*.040+[0,-.055,0], n), Q), 'metal', 'hips')
def only(V, ix, n): W = np.zeros((len(V), len(ix))); W[:, ix[n]] = 1; return W
def shell(m): P, F = m; n = len(P); N = np.zeros_like(P); f = np.cross(P[F[:, 1]]-P[F[:, 0]], P[F[:, 2]]-P[F[:, 0]]); [np.add.at(N, F[:, i], f) for i in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None]+1e-9; return np.vstack([P, P-N*.003]), np.vstack([F, F[:, ::-1]+n])     # thin plates have an inside
def gear(M, Cast, wrap):
    from krieger import block, plate
    out = []; A = lambda n, m, k, b=None: out.append((n, *m, K[k], b)); trunk = Cast(M['shirt'], M['pants']); legs, shirt = Cast(M['pants'], M['boots']), Cast(M['shirt']); arm, head = Cast(M['body'], M['shirt']), Cast(M['body']) if HAIR == 'hair_short02' else Cast(M['body'], (M['hair'][0], M['hair'][1][np.abs(band_h(M['hair'][0][M['hair'][1]].mean(1))) < .04])); full = np.linspace(-pi, pi, 41); Y = np.array([0, 1., 0]); lr = ((1, '.L'), (-1, '.R')); mi = lambda p, s: np.array(p, float)*[s, 1, 1]
    # vest: carrier with armholes, higher in front and at the back
    def pv(t): c = abs(np.cos(t)); top = .255+.165*ss(.62, .90, c); lo = .012+.020*ss(.2, .9, c); r = np.linspace(lo, top, 9); return [(lo, .002)]+[(u, .015+.004*np.sin(pi*min(1, (u-lo)/(top-lo)))) for u in r]+[(top, .002)]
    hunt, wild, field = (WEAR == i for i in (1, 2, 3)); winter, desert, night, scales = (WEAR == i for i in (4, 5, 6, 7)); vest = M['shirt']; armed = hunt or desert or night
    if armed: vest = wrap(trunk, (0,1.055,.018), (0,1.555,.018), (0,0,1), full, pv, far=.205, smooth=3); A('vest', vest, 'vest')
    vc = Cast(M['shirt'], M['pants'], vest)
    for s in (1, -1)*armed: A('strap', wrap(shirt, (.070*s,1.385,.020), (.118*s,1.385,.020), (0,0,1), np.linspace(.35, -pi-.45, 22)*s, [(0,.004),(.002,.018),(.024,.021),(.046,.018),(.048,.004)], far=.30, smooth=2), 'web')
    if hunt or desert or night: A('chestbelt', wrap(vc, (0,1.204,.018), (0,1.276,.018), (0,0,1), full, [(0,.0),(.001,.005),(.018,.0065),(.036,.005),(.054,.0065),(.071,.005),(.072,0)], far=.23), 'band' if hunt else 'leather')
    A('belt', wrap(vc, (0,.985,.010), (0,1.030,.010), (0,0,1), full, [(0,.001),(.002,.011),(.022,.012),(.043,.011),(.045,.001)], far=.23), 'leather', 'hips')
    extras(M, Cast, wrap, A, trunk, full)
    if winter: A('chestbelt', wrap(vc, (0,1.262,.018), (0,1.296,.018), (0,0,1), full, [(0,.0),(.001,.006),(.033,.006),(.034,0)], far=.23), 'leather')
    if WOMAN and field: q = M['hair'][0]; q = q[(q[:, 2] < -.066) & (np.abs(q[:, 1]-TIE) < .007)]; c, h = (q.min(0)+q.max(0))/2, (q.max(0)-q.min(0))/2+.002; A('tie', tube([(c[0], TIE+t, c[2], r*h.max()) for t, r in ((.009,.9),(.007,1.08),(0,1.14),(-.007,1.08),(-.009,.9))], 14, 2, 1.), 'band', 'head'); V, F, *_ = out.pop()[1:]; V = np.array(V); V[:, [0, 2]] = c[[0, 2]]+(V[:, [0, 2]]-c[[0, 2]])*h[[0, 2]]/h.max(); A('tie', (V, F), 'band', 'head')
    bc = Cast(M['shirt'], M['pants'], vest, *[(o[1], o[2]) for o in out if o[0] in ('belt', 'chestbelt')])
    def put(name, ang, y, half, kind, bone='', r=.42, depth=.5, lid=True, n=4):
        d = np.array([np.sin(ang), 0, np.cos(ang)]); c = ray(bc, (0, y, .012), d, .24)+d*(.026 if WEAR > 3 and name == 'pouch' else 0); e = ray(bc, (0, y+.03, .012), d, .24); nr = d+Y*.0-Y*np.clip((e-c)@d/.03, -.5, .5); P, Q = block((0, 0, 0), half, r, n); A(name, (turned(P+[0, 0, half[2]*depth], c, nr), Q), kind, bone if bone else tuple(c))
        if lid: P, Q = block((0, half[1]*.62, half[2]*(depth+.10)), (half[0]*1.06, half[1]*.42, half[2]*1.06), r, n); A(name+'k', (turned(P, c, nr), Q), 'web' if kind != 'web' else 'leather', bone if bone else tuple(c))
    for a in (-.52, -.17, .18, .53)*armed: put('mag', a, 1.150, (.030,.050,.017), 'web')
    for a in (-.50, .50)*winter: put('mag', a, 1.215, (.038,.048,.022), 'web')
    if hunt: put('radio', .60, 1.350, (.024,.045,.016), 'metal', lid=False); put('medi', -.55, 1.345, (.034,.032,.014), 'band')
    for a, h in ((1.15, (.040,.050,.026)), (-1.95, (.036,.046,.024)), (2.6, (.040,.044,.026))) if wild or scales else ((-1.10, (.040,.048,.024)), (-2.2, (.044,.046,.026))) if field else ((1.15, (.040,.050,.026)), (-1.20, (.045,.050,.028))) if night else ((1.15, (.040,.050,.026)), (1.85, (.034,.044,.022)), (-1.95, (.045,.050,.028)), (2.75, (.050,.040,.026)), *(((.62, (.030,.046,.024)), (-.62, (.030,.046,.024))) if winter else ())): put('pouch', a, .985, h, 'leather' if a > 1.5 else 'web', 'hips')
    P, Q = block((0,0,0), (.024,.020,.005), .3); c = ray(bc, (0,1.008,.012), (0,0,1.), .24); A('buckle', (P+c+[0,0,.004], Q), 'metal', 'hips')
    # flat pack with a rolled blanket in the colour of the team
    if hunt or winter: put('pack', pi, 1.300, (.125,.150,.045), 'vest', 'chest', .45, .80, False, 7); put('packt', pi, 1.235, (.085,.065,.074), 'web', 'chest', .45, .85, False, 6); zb = ray(bc, (0,1.44,.012), (0,0,-1.), .24)[2]-.055; A('roll', tube([(-.165,1.455,zb,.004),(-.162,1.455,zb,.050),(-.10,1.457,zb-.003,.054),(0,1.458,zb-.004,.053),(.10,1.457,zb-.003,.054),(.162,1.455,zb,.050),(.165,1.455,zb,.004)], 14, 2, 1.), 'band', 'chest')
    for x in (-.075, .075)*(hunt or winter): A('rollb', tube([(x-.012,1.456,zb-.003,.0545),(x-.011,1.456,zb-.003,.0580),(x+.011,1.456,zb-.003,.0580),(x+.012,1.456,zb-.003,.0545)], 14, 2, 1.), 'leather', 'chest')
    # bandana over the hair, knotted behind
    c0 = np.array([0,1.722,.045])
    if not field:
      ax = np.array([0,.966,-.259]); A('bandana', wrap(head, c0-ax*.024, c0+ax*.024, (0,.26,.97), full, [(0,.002),(.003,.0090),(.013,.0118),(.024,.0108),(.036,.0122),(.045,.0105),(.048,.004)], far=.16, smooth=2), 'band', 'head'); kz = ray(head, c0, (0,-.26,-.97), .16); P, Q = block((0,0,0), (.017,.014,.012), .7); night or A('knot', (P+kz+[0,-.004,-.012], Q), 'band', 'head')
    for s, l in ((1, .135), (-1, .105))*(not field and not night): st = [(.006*s, 0, -.012, .010), (.020*s, -.030, -.024, .015), (.026*s, -l*.55, -.022, .017), (.030*s, -l*.85, -.012, .015), (.034*s, -l, -.010, .004)]; V, T = tube([(kz[0]+x, kz[1]+y, kz[2]+z, r) for x, y, z, r in st], 8, 2, 1.); m = np.array([np.interp(-(v[1]-kz[1]), [0, .03, l*.55, l], [-.012, -.024, -.022, -.010]) for v in V])+kz[2]; V = V.copy(); V[:, 2] = m+(V[:, 2]-m)*.18; A('tail', (V, T), 'band', 'neck1')
    # arms: band in the team colour, leather bracer right, cloth wrap left, shoulder plates left
    u = (EL-SH)/np.linalg.norm(EL-SH); v = (WR-EL)/np.linalg.norm(WR-EL)
    for s, n in lr:
        a, b, w = mi(SH, s), mi(u, s), mi(v, s)
        if s > 0 or not field: A('armband', wrap(arm, a+b*.128, a+b*.170, (s, .6, 0), np.linspace(-pi, pi, 21), [(0,.001),(.003,.006),(.021,.008),(.039,.006),(.042,.001)], far=.09), 'band', 'upperarm'+n)
        if field or winter: continue
        e = mi(EL, s); hw = [(0,.001),(.004,.006)]+[(x, .006+.0015*(i % 2)) for i, x in enumerate(np.linspace(.02, .13, 7))]+[(.146,.006),(.150,.001)]; A('bracer', wrap(arm, e+w*.075, e+w*.225, (s, .5, 0), np.linspace(-pi, pi, 21), hw, far=.08), 'wrap' if s > 0 and not wild else 'leather', None)
    for i, (o, hh, s) in enumerate(((-.055,.014,1),(-.005,.011,1),(.045,.009,1)) if hunt else ((-.050,.012,1),(.000,.009,1),(-.050,.012,-1),(.000,.009,-1)) if wild else ()): A('plate', shell(wrap(arm, mi(SH+u*o, s), mi(SH+u*(o+.078), s), (.62*s,.78,0), np.linspace(-1.15, 1.15, 13), [(0,hh-.006),(.002,hh),(.030,hh+.006),(.060,hh+.006),(.076,hh+.001),(.078,hh-.006)], far=.12, smooth=2)), 'pad', 'upperarm.L' if s > 0 else 'upperarm.R')
    # legs: knee pads, boot shafts with straps, holster right, knife left
    for s, n in lr:
        k, an, hp = mi(KN, s), mi(AN, s), mi(HIP, s); d = (an-k)/np.linalg.norm(an-k); f = (.10*s, 0, 1)
        if not wild and not field: A('knee', shell(wrap(legs, k-d*.062, k+d*.085, f, np.linspace(-1.12, 1.12, 13), lambda t: [(0,.004)]+[(x, .012+.016*np.sin(pi*(x-.0)/.147)**.8*np.cos(t*1.1)**.6) for x in np.linspace(.004, .143, 8)]+[(.147,.004)], far=.13, smooth=3)), 'pad', None)
        for o in (-.045, .050)*(not wild and not field): A('kneeb', wrap(legs, k+d*o, k+d*(o+.020), f, np.linspace(-pi, pi, 21), [(0,.001),(.002,.006),(.018,.006),(.020,.001)], far=.13), 'web', 'shin'+n)
        A('shaft', wrap(legs, k+d*.205, k+d*.385, f, np.linspace(-pi, pi, 25), [(0,-.004),(.002,.006),(.010,.0105),(.020,.010),(.060,.0085),(.105,.0085),(.145,.009),(.178,.006),(.180,-.002)], far=.12, smooth=3), 'web' if field else 'sole', None); sc = Cast(M['pants'], M['boots'], (out[-1][1], out[-1][2]))
        for o in (.225, .275, .325): A('shaftb', wrap(sc, k+d*o, k+d*(o+.020), f, np.linspace(-pi, pi, 21), [(0,.0),(.002,.0045),(.018,.0045),(.020,.0)], far=.13), 'leather', None); P, Q = block((0,0,0), (.011,.012,.004), .3, 4); c = ray(sc, k+d*(o+.010), (.8*s,0,.6), .13); A('snap', (turned(P, c+np.array([.8*s,0,.6])*.005, (.8*s,0,.6)), Q), 'metal', 'shin'+n)
        if WEAR > 3: continue                                # a skirt hangs there
        t = (k-hp)/np.linalg.norm(k-hp)
        for o in (.145, .235): A('thighb', wrap(legs, hp+t*o, hp+t*(o+.024), (s,0,0), np.linspace(-pi, pi, 25), [(0,.001),(.002,.007),(.022,.007),(.024,.001)], far=.17), 'web', 'thigh'+n)
        c = ray(legs, hp+t*.195, (s,0,.10), .17); P, Q = block((0,0,0), (.036,.088,.016), .35, 6); A('case', (turned(P, c+np.array([s*.014,0,0]), (s,0,.10), -t), Q), 'leather', 'thigh'+n)
        if s < 0: P, Q = block((0,0,0), (.015,.045,.014), .45, 5); A('grip', (turned(P, c+np.array([s*.018,.098,.022]), (s,0,.10), (0,1,-.35)), Q), 'metal', 'thigh'+n)
        else: P, Q = tube([(0,.080,0,.010),(0,.088,0,.021),(0,.095,0,.012),(0,.130,0,.0125),(0,.170,0,.0140),(0,.184,0,.006)], 9, 2, 1.); A('knife', (turned(P*[1,1,.7], c+np.array([s*.018,0,0]), (s,0,.10), -t), Q), 'tooth', 'thigh'+n)
    if WEAR > 3: import tracht; out[:] = [o for o in out if not (scales and o[0] in ('buckle',))]; tracht.dress(WEAR, dict(M, vest=vest, straps=[(o[1], o[2]) for o in out if o[0] == 'strap']), Cast, wrap, A, dict(SH=SH, EL=EL, WR=WR, HIP=HIP, KN=KN, AN=AN), sys.modules[__name__])
    if field or winter or night or scales: return out
    # claws on a cord
    q = [ray(Cast(M['shirt'], M['body']), (x, y, .04), (0,0,1.), .2)+[0,0,.004] for x, y in ((-.062,1.525),(-.045,1.480),(-.022,1.452),(0,1.443),(.022,1.452),(.045,1.480),(.062,1.525))]; nk = Cast(M['shirt'], M['body'])
    def on(t): a = abs(t); d = np.array([np.sin(t), 0, np.cos(t)]); return ray(nk, (0, np.interp(a, (.9, 1.5, 2.2, pi), (1.508, 1.540, 1.552, 1.556)), .030), d, .16)+d*.003
    A('cord', tube([(*p, .0028) for p in q[1:6]]+[(*on(t), .0028) for t in np.linspace(.95, 2*pi-.95, 19)]+[(*q[1], .0028)], 5, 2, 1.), 'leather', 'chest')
    for i in (1, 2, 3, 4, 5): p = q[i]+[0,0,.004]; l = .034+.012*(i == 3); A('claw', tube([(*p, .0055),(p[0]*1.02,p[1]-l*.5,p[2]+.004,.0050),(p[0]*1.05,p[1]-l,p[2]-.001,.0008)], 6, 2, 1.), 'tooth', 'chest')
    return out
# ---- colours ----
def boost(c, k): a = mirror(c); x, y, z = a.T; b = np.where(k == 0, np.where((y > 1.56) & (z > .03), 2.3, np.where((x > .44) & (y < 1.2), 1.5, 1.1)), 1.); b = np.where(k == K['eyes'], 3.0, b); b = np.where(k == K['hair'], 1.25, b); return np.where(k == K['boots'], .95, b)
def shade(k, ao): return np.where(k == K['eyes'], .75+.25*ao, np.where(k == 0, .42+.58*ao, .30+.70*ao))
lum = lambda c: c@np.array([.2126,.7152,.0722])
def grime(P): return ss(-.05, .42, fbm(P*7+3, 4))
_cc = {}
def cells(P, s):
    """scales of a hide: distance to the nearest and the second nearest middle, a number per cell"""
    from scipy.spatial import cKDTree
    if s not in _cc: r = np.random.default_rng(3); g = np.stack(np.meshgrid(*[np.arange(-.34, .34, s), np.arange(.9, 1.62, s), np.arange(-.24, .26, s)], indexing='ij'), -1).reshape(-1, 3); _cc[s] = cKDTree(g+r.uniform(-.42, .42, g.shape)*s), r.random(len(g))
    t, h = _cc[s]; d, i = t.query(P, k=2); return d[:, 0]/s, d[:, 1]/s, h[i[:, 0]], (P-t.data[i[:, 0]])[:, 1]/s
def snow(P, N): y = P[:, 1]; d = .95*ss(.058, .010, y)+.34*ss(.2, .9, N[:, 1])*ss(.30, .03, y)+.10*ss(.40, .1, y)*(N[:, 1] > .6); return ss(.42, .62, d+.55*fbm(P*150, 3)+.22*fbm(P*[40, 30, 40], 2))*.62       # caked at the sole, grains further up
def dye(k, P, N, u, tex):
    """colour, roughness, normal from a texture, relief"""
    a = mirror(P); x, y, z = a.T; one = np.ones(len(P)); g = grime(P)[:, None]; fine = fbm(P*160, 2); mud = np.array([.105,.070,.042]); low = ss(.52, .05, y+.10*fbm(P*9, 2)); weave = lambda s: lambda q: .00045*fbm(q*[420, 420, 420], 2)+.0022*fbm(q*22, 3)
    if k == K['fur']:                                        # a card of single hairs; roughness 0 = nothing there
        q = u[:, 0]/.34; i = np.clip(np.floor(q), 0, 3); x, v = q-i, u[:, 1]; c, r = np.tile(np.array([.20,.155,.105]), (len(P), 1)), 0*v; rng = np.random.default_rng(8)
        for t in range(4):
            for j in range(17):
                x0, b1, b2, l, w_, h_ = (j+.5)/17*.80+.10, rng.normal()*.10, rng.normal()*.10, rng.uniform(.62, 1.), rng.uniform(.020, .034), rng.uniform(.75, 1.2); p = np.clip(v/l, 0, 1); d = np.abs(x-(x0+b1*p+b2*p*p)); m_ = (i == t) & (v < l) & (d < w_*(1-p**2.2)+.004); c[m_] = (mix(np.array([.16,.12,.080]), np.array([.74,.65,.52]), ss(.05, .80, v))*(h_*(1-.35*d/w_))[:, None])[m_]; r[m_] = .92
        r[v < .10] = .92; return c, r, None, None
    if k in (K['scale'], K['feather']):
        i, v = np.floor(u[:, 0]), u[:, 1]; w_ = (u[:, 0]-i)/.9*2-1; e = np.maximum(np.abs(w_)/np.maximum(np.where(v < .30, .80+.67*v, 1-((np.maximum(v, .3)-.30)/.70)**1.6), .05), ss(.80, 1., v)); q = np.c_[w_*1.3+i*9, v*3, 0*v]
        if k == K['scale']: c = np.array([.158,.112,.070])*(1+.55*fbm(q*2.2, 4)+.14*np.sin(e*17+2*fbm(q, 2)))[:, None]; c = mix(c, np.array([.036,.024,.015]), ss(.035, .010, np.abs(fbm(q*1.7+4, 3)))*.75); c = mix(c, np.array([.36,.275,.17]), ss(.80, .99, e+.10*fbm(q*5, 2))*ss(.15, .4, v)*.8); c = mix(c, np.array([.055,.062,.022]), ss(.10, .35, fbm(q*1.1+11, 3))*.45); return c*(.32+.68*ss(.05, .60, v))[:, None], .55+.2*fbm(q*4, 2), None, None
        c = np.array([(.045,.165,.155), (.17,.066,.030), (.26,.205,.13), (.035,.130,.130), (.125,.052,.028)])[np.clip(i, 0, 4).astype(int)]*(1+.25*np.sin((v*60-np.abs(w_)*26))+.3*fbm(q*3, 2))[:, None]; c = mix(c, np.array([.05,.035,.025]), ss(.55, .8, v+.1*fbm(q*6, 2))*.7); return mix(c, np.array([.45,.38,.26]), ss(.07, .03, np.abs(w_))*.55), .80*one, None, None
    nt = lambda f, s=1.: (lambda t: nrmz(np.c_[(t[:, :2]*2-1)*s, np.maximum(t[:, 2]*2-1, .2)]))(tex(f, u, False)[:, :3])
    if k == K['skin']:
        c = tex('skin_young_caucasian_female.jpg' if WOMAN else 'skin_middleage_caucasian_male.jpg', u)[:, :3]; c = c*np.array([.60,.515,.425]); hd = ss(1.55, 1.60, y); c = c*(1+.10*fbm(P*22, 3))[:, None]; red = near(a, (0,1.635,.175), .030)+near(a, (.050,1.640,.120), .035)+near(a, (.085,1.66,.045), .03); c = mix(c, c*[1.12,.86,.80], np.clip(red, 0, 1)*hd*.35)
        L_ = 1.622+.32*np.maximum(0, .115-z); beard = 0*y if WOMAN else ss(L_+.004, L_-.018, y)*ss(.026, .050, z)*ss(1.515, 1.550, y-.35*np.maximum(0, .12-z))*(1-ss(1.6, .8, np.hypot(a[:, 0]/.024, (y-1.598)/.0085))); c = mix(c, c*[.80,.83,.87], beard); dirt = hd*ss(.02, .34, fbm(P*26+9, 3))*ss(-.02, .03, np.abs(y-1.63)-.03); c = mix(c, np.array([.115,.082,.056]), dirt*(.20 if WOMAN else .30)); stub = np.clip(beard, 0, 1)*(.55+.45*noise(P*520)); c = mix(c, np.array([.036,.028,.024]), stub*.60)
        # hunting paint: two dark bars over cheek bones, one light line
        e = z > .07; q = hd*e*ss(.0072, .0052, np.abs(y-1.6640+(x-.05)*.22))*ss(.018, .024, x)*ss(.082, .070, x); wear = .72+.28*ss(-.30, .15, fbm(P*110, 3)); c = mix(c, np.array([.018,.016,.015]), q*wear*.96*(WEAR != 3))
        h = near(a, WR, .001)*0; f = (a-WR)@((np.array([.55,1.055,.31])-WR)/np.linalg.norm(np.array([.55,1.055,.31])-WR)); gl = ss(-.012, -.008, f)*(ss(.118, .112, f) if WEAR != 4 else 1)*(x > .44)*(y < 1.2); ta = np.array([.463,1.056,.350])-np.array([.507,1.099,.264]); tk = (a-np.array([.507,1.099,.264]))@ta/(ta@ta); td = np.linalg.norm(a-np.array([.507,1.099,.264])-tk[:, None]*ta, axis=1); gl = gl*np.where((td < .019) & (tk > .25) & (WEAR != 4), ss(.50, .46, tk), 1); lea = np.array([.060,.040,.026])*(1+.5*fine+.5*fbm(P*30, 3))[:, None]; c = mix(c, mud, g[:, 0]*.30*(x > .28)); c = mix(c, lea, gl)
        sk = hd*ss(.072, .052, z-(y-1.70)*.45-.012*fbm(P*30, 2))*ss(1.602, 1.630, y+(z-.0)*.10)*(1-ss(.079, .083, x))*(1-near(a, (.086,1.665,.045), .022)); sk = sk*(.45 if HAIR != 'hair_short02' else 1)
        if WOMAN: lip = ss(1.25, .8, np.hypot(a[:, 0]/.027, (y-1.598)/.0100))*(z > .1); c = mix(c, c*[.92,.66,.64], lip*.8)
        c = mix(c, np.array([.040,.029,.022])*(1+.5*noise(P*700))[:, None], sk*.90); br = brow(P); br = np.minimum(1.3*br*ss(.34, .60, br), .97) if WOMAN else br; c = c*(1+(0 if WOMAN else .9)*near(a, (0,1.690,.165), .016))[:, None]; c = mix(c, np.array([.022,.016,.012]), br); r = .50+.10*fbm(P*30, 2)-.08*near(a, (0,1.66,.17), .04)*hd; r = r+(.62-r)*gl
        return c, r, None, lambda q: (.00035*fbm(q*[180, 180, 180], 2)+.0004*fbm(q*[60, 60, 60], 2))*np.where(q[:, 1] > 1.55, .4, 1)
    if k == K['eyes']:
        c = tex('eyes_brown.png', u)[:, :3]*.62; f = np.array([.706, .702]), np.array([.290, .292]); q = np.minimum(*(np.hypot(*(u-p).T) for p in f)); l = lum(c); l = np.clip(l/.012, .55, 1.9); iris = np.array([.135, .068, .027])*l[:, None]*(1-.75*ss(.088, .112, q))[:, None]
        c = mix(c, iris, ss(.117, .109, q)); c = mix(c, np.array([.004, .003, .003]), ss(.046, .038, q)); g = np.minimum(*(np.hypot(*(u-p-[.028, .034]).T) for p in f)); return np.clip(mix(c, np.array([.80, .80, .78]), ss(.017, .010, g)), 0, .85), .08*one, None, None
    if k == K['scalp']: s_ = strands(P); return np.array([.034, .021, .013])*np.clip(1+1.1*s_, .35, 2.0)[:, None], .64*one, None, lambda q: .0013*strands(q)
    if k == K['hair']:
        t = tex(HAIR+'.png', u); l = lum(t[:, :3]); l = l/np.median(l); c = np.array([.030,.021,.015])*np.clip(l, .55 if HAIR == 'hair_braid01' else .5 if WOMAN and WEAR == 1 else .15, 3.2 if NAME == 'mensch' else 1.3 if HAIR == 'hair_braid01' else 1.9)[:, None]**1.25; c = mix(c, np.array([.045,.033,.025]), ss(.75, .35, t[:, 3])); cap = ss(1.60, 1.63, y)*ss(-.062, -.050, z)*WOMAN; hole = (ss(.018, .007, np.hypot(x, y-1.7625))*ss(-.060, -.068, z) if WOMAN and WEAR == 1 else 0*y); return c*((1+cap*np.clip(.9*strands(P), -.55, .8))*(1-.3*hole))[:, None], .50*one, None, lambda q: .0010*fbm(q*[260, 60, 60], 2)+(.0007*strands(q)*ss(1.60, 1.63, q[:, 1])*ss(-.062, -.050, q[:, 2]) if WOMAN else 0)
    if k == K['shirt']:
        l = lum(tex(SHIRT+'_solid.jpg', u)[:, :3]); l = l/np.median(l); c = np.array({1: (.165,.140,.092), 2: (.120,.078,.046), 3: (.300,.250,.165), 4: (.190,.155,.100), 5: (.330,.275,.180), 6: (.085,.090,.078), 7: (.150,.102,.060)}[WEAR])*np.clip(l, .5, 1.5)[:, None]*(1+.22*fine+.18*fbm(P*12, 3))[:, None]; sweat = ss(.0, .5, near(a, (.0,1.46,.10), .11)+near(a, (.19,1.33,.02), .10)+.35*fbm(P*10, 2)); c = c*(1-.35*sweat)[:, None]; c = mix(c, mud*1.1, g[:, 0]*(.35 if WEAR != 6 else .12))
        if WEAR == 7: d1, d2, h_, v_ = cells(P, .022); e = d2-d1; c = c*((.70+.6*h_)*(1-.85*np.clip(v_, -.55, .6)))[:, None]*(1+.35*fbm(P*60, 3))[:, None]; c = mix(c, np.array([.030,.022,.014]), ss(.14, .03, e)*(.45+.55*ss(-.2, .3, v_))); c = mix(c, np.array([.36,.26,.15]), ss(.10, .18, e)*ss(.40, .22, e)*ss(-.05, -.35, v_)*.6); return c, .58+.25*ss(.3, .1, e), None, lambda q: .0036*(lambda a_, b_, _, v: ss(.0, .35, b_-a_)*(1-.7*np.clip(v, -.6, .6)))(*cells(q, .022))
        return c, .92*one-.15*sweat, nt(SHIRT+'_normal.jpg', 1.3), weave(2600)
    if k == K['pants']:
        l = lum(tex('outfit_male_casualsuit04.jpg', u)[:, :3]); l = l/np.median(l); c = np.array({1: (.150,.118,.074), 2: (.105,.072,.044), 3: (.165,.140,.098), 4: (.165,.135,.088), 5: (.250,.205,.135), 6: (.070,.075,.064), 7: (.110,.080,.050)}[WEAR])*np.clip(l, .25, 1.7)[:, None]**.55*np.ones(3)*(1+.18*fine+.22*fbm(P*[9, 5, 9], 3))[:, None]; cm = fbm(P*[8, 6, 8]+7, 3); c = mix(c, np.array([.070,.072,.040]), ss(.05, .16, cm)*.80*(WEAR == 1)); c = mix(c, np.array([.055,.040,.026]), ss(.20, .27, fbm(P*[10, 7, 10]+31, 3))*.8*(WEAR == 1)); c = mix(c, mud, np.clip(low*.75+g[:, 0]*.28, 0, .85)*(.4 if WEAR == 6 else 1)); return c, .93*one, nt('outfit_male_casualsuit04_normal.jpg', 1.4), lambda q: weave(2300)(q)+.0050*(near(mirror(q), KN, .13)+near(mirror(q), HIP+[0,-.06,.05], .13))*creases(mirror(q), (0, .95, .3), 34, 5)
    if k == K['boots']:
        t = tex('outfit_shoes01.jpg', u)[:, :3] if np.ptp(u) > 0 else None; l = lum(t)/.10 if t is not None else one; l = np.where((np.abs(u).sum(1) < 1e-9), 1., l); c = np.array([.062,.040,.026])*np.clip(l, .25, 2.4)[:, None]*(1+.3*fbm(P*40, 3))[:, None]; sole = ss(.026, .020, y); c = mix(c, np.array([.020,.018,.017]), sole); c = mix(c, mud*1.15, np.clip(ss(.13, .02, y+.05*fbm(P*24, 2))*.85+.25*g[:, 0], 0, .9)); c = c*(.35 if WEAR == 6 else 1); sn = snow(P, N) if WEAR == 4 else 0*y; c = mix(c, np.array([.50,.53,.57]), sn); return c, .62-.10*fbm(P*20, 2), None, lambda q: .0016*fbm(q*70, 3)+.0030*creases(mirror(q), (0, 1., .2), 40, 4)*ss(.08, .14, q[:, 1])
    tone = {K['vest']: (.105,.110,.066), K['web']: (.150,.128,.080), K['metal']: (.052,.052,.054), K['leather']: (.078,.044,.024), K['wrap']: (.24,.205,.150), K['pad']: (.088,.054,.032), K['band']: (.62,.60,.56), K['roll']: (.2,.2,.2), K['tooth']: (.46,.38,.25), K['sole']: (.062,.040,.026), K['hat']: (.135,.098,.058), K['shirt2']: (.085,.052,.030), K['drape']: {4: (.175,.142,.092), 5: (.470,.400,.275), 6: (.074,.079,.068)}.get(WEAR, (.2,.2,.2)), K['furb']: (.25,.20,.14), K['gem']: (.62,.62,.60), K['gold']: (.34,.215,.085), K['lens']: (.010,.022,.036)}[k]
    if WEAR == 6 and k in (K['wrap'], K['vest'], K['web'], K['leather'], K['pad'], K['sole']): tone = np.array(tone)*.25+np.array([.026,.026,.022])
    if WEAR == 5 and k in (K['vest'], K['web']): tone = np.array(tone)*[1.9, 1.7, 1.5]
    c = np.array(tone)*(1+.25*fine+.25*fbm(P*18, 3))[:, None]; r = .85*one; h = weave(1700)
    if k in (K['leather'], K['pad'], K['sole']): c = c*(1+.35*fbm(P*70, 3))[:, None]; scr = ss(.30, .42, fbm(P*[60, 14, 60]+9, 3)); c = mix(c, c*2.1+.012, scr*.55); r = .56+.14*fbm(P*24, 2); h = lambda q: .0007*fbm(q*85, 3)+.0006*fbm(q*260, 2)
    if k == K['drape']: f_ = fbm(P*[26, 7, 26], 3); c = c*(1+.30*f_)[:, None]; w_ = weave(1300); h = lambda q: w_(q)+.0030*fbm(q*[30, 9, 30], 3); r = .93*one; spot = ss(.24, .34, fbm(P*[34, 30, 34]+5, 3)); c = mix(c, c*.45, spot*.5); c = mix(c, c*.55+(mud*.35 if WEAR != 6 else .02), ss(.95, .60, y)*(0 if WEAR == 4 else .2 if WEAR == 6 else .55))
    if k == K['gem']: vein = ss(.030, .010, np.abs(fbm(P*85, 3))); c = np.array([.62,.62,.60])*(1+.35*fbm(P*120+2, 2))[:, None]; c = mix(c, np.array([.10,.075,.04]), vein*.7); return c, .16+.3*vein, None, None
    if k == K['gold']: c = c*(1+.5*fbm(P*130, 3))[:, None]; c = mix(c, np.array([.05,.035,.02]), ss(.05, .3, fbm(P*90+7, 3))*.7); return c, .36+.2*fbm(P*60, 2), None, lambda q: .0009*fbm(q*210, 3)
    if k == K['lens']: c = c*(1+1.6*ss(-.3, .6, fbm(P*[40, 90, 40], 2)))[:, None]; scr = ss(.42, .5, noise(P*[900, 260, 400])); return mix(c, np.array([.25,.28,.30]), scr*.35), .07+.2*scr, None, None
    if k == K['furb']: return c*(1+.5*fbm(P*[160, 60, 160], 3))[:, None], .95*one, None, lambda q: .004*fbm(q*[170, 70, 170], 3)
    if k == K['hat']: r = .92*one; h = lambda q: .0006*fbm(q*[300, 300, 300], 2)+.0012*fbm(q*30, 3); c = c*(1+.3*fbm(P*14, 3))[:, None]
    if k == K['pad']: st = ss(.0035, .0020, np.abs(((P-SH)@((EL-SH)/np.linalg.norm(EL-SH))) % .050-.012))*(y > 1.1); c = mix(c, np.array([.32,.27,.18]), st*.55*ss(-.2, .15, fbm(P*60, 2)))
    if WEAR == 7 and k == K['pad']: d1, d2, h_, v_ = cells(P+[0, .9, 0], .026); m_ = (y > .36)*(y < .72)*(z > .03); cc = np.array([.20,.137,.080])*((.70+.6*h_)*(1-.8*np.clip(v_, -.55, .6)))[:, None]*(1+.5*fbm(P*50, 3))[:, None]; c = mix(c, mix(cc, np.array([.030,.022,.014]), ss(.20, .05, d2-d1)), m_*1.)
    if WEAR == 7 and k == K['band']: t_ = ((y+np.abs(P[:, 0])*1.1)*17) % 1; m_ = (y < .99)*(z > .05)*(x < .08); pat = np.maximum(ss(.34, .40, t_)*ss(1., .94, t_)*(x > .004), np.maximum(ss(.040, .043, x), ss(.030, .032, x)*ss(.036, .034, x))); c = mix(c, np.array([.07,.05,.032]), m_*pat*.92)
    if k == K['metal']: r = .42+.12*fbm(P*30, 2); c = mix(c, np.array([.16,.15,.14]), ss(.25, .4, fbm(P*60, 3))*.6); h = lambda q: .0006*fbm(q*90, 2)
    if k == K['wrap']: h = lambda q: .0040*np.abs(np.sin(((mirror(q)-EL)@((WR-EL)/np.linalg.norm(WR-EL))+.18*q[:, 1])*pi/.018))**.5+.0008*fbm(q*140, 2); c = c*(.62+.38*np.abs(np.sin(((a-EL)@((WR-EL)/np.linalg.norm(WR-EL))+.18*y)*pi/.018))**.6)[:, None]; c = mix(c, mud*1.4, g[:, 0]*.5)
    if k == K['tooth']: c = mix(c, np.array([.12,.08,.045]), ss(-.1, .4, fbm(P*[90, 30, 90], 3))*.6); r = .40*one; h = lambda q: .0006*fbm(q*[200, 40, 200], 2)
    if k in (K['vest'], K['web']): lo = np.abs((y % .032)-.016); c = c*(1-.35*ss(.0150, .0158, lo)*(k == K['vest']))[:, None]; h0 = weave(1500); h = (lambda q: h0(q)+.0022*ss(.0040, .0052, np.abs((q[:, 1] % .032)-.016))) if k == K['vest'] else h0
    if k == K['band']: h = lambda q: .0030*fbm(q*[14, 60, 14], 3)+.0004*fbm(q*400, 2); c = c*(1-.25*g)
    else: c = mix(c, mud if WEAR != 6 else np.array([.10,.095,.080]), np.clip(g[:, 0]*.30+low*.6, 0, .85)*(1 if WEAR != 6 else .5))
    if WEAR == 4: c = mix(c, np.array([.62,.66,.72]), snow(P, N)*(k in (K['sole'], K['leather'], K['metal']))*(y < .5))
    return c, r, None, h
nrmz = lambda v: v/np.maximum(np.linalg.norm(v, axis=1), 1e-9)[:, None]
_brow, BROW = None, 'eyebrows_eyebrow003' if WOMAN else 'eyebrows_eyebrow010'
def brow(P):
    """the hair cards of the eyebrows, laid onto the skin"""
    global _brow
    from mhdata import fit, body, MHC; from PIL import Image; from scipy.spatial import cKDTree; from scipy.ndimage import map_coordinates
    if _brow is None:
        m, A, P0, Q = body(MIX); y0 = Q[:13380, 1].min(); k = TALL/(Q[:13380, 1].max()-y0); V, T, U, _, _ = fit(Q, BROW); V = BEND.to_man((V-[0, y0, 0])*k); g = np.array([(i, j, 12-i-j) for i in range(13) for j in range(13-i)])/12.; _brow = (cKDTree(np.einsum('ab,nbc->nac', g, V[T]).reshape(-1, 3)), np.einsum('ab,nbc->nac', g, U).reshape(-1, 2), np.asarray(Image.open(MHC+'/textures/'+BROW+'.png').convert('RGBA'), 'f')[..., 3]/255)
    d, i = _brow[0].query(P, distance_upper_bound=.012, k=3); ok = np.isfinite(d); i = np.where(ok, i, 0); w = np.where(ok, 1/(d+1e-4)**2, 0); u = (_brow[1][i]*w[..., None]).sum(1)/np.maximum(w.sum(1), 1e-9)[:, None]; al = _brow[2]; h, wd = al.shape; return np.where(ok[:, 0], map_coordinates(al, [(1-u[:, 1])*(h-1), u[:, 0]*(wd-1)], order=1, mode='constant'), 0)**.8*.97*(1 if WOMAN else ss(.007, .017, np.abs(P[:, 0])))
def soften(w, V, names):
    """behind the armpit the cloth bends over a wider strip, otherwise it folds into itself when the arm comes forward"""
    from scipy.spatial import cKDTree; c = SH+np.array([-.022, -.085, -.050]); k = ss(.16, .07, np.linalg.norm(mirror(V)-c, axis=1)); i = np.flatnonzero(k > 0); d, j = cKDTree(V).query(V[i], k=40, distance_upper_bound=.040); ok = np.isfinite(d); j = np.where(ok, j, 0); g = np.where(ok, 1.0, 0); g /= g.sum(1)[:, None]
    for _ in range(5): m = np.einsum('ij,ijk->ik', g, w[j]); w = w.copy(); w[i] = w[i]+(m-w[i])*k[i, None]
    return w
# ---- motion: the arms are solved in the game on the weapon, clips carry legs, trunk, fingers and the arms of the poses without one ----
import krieger as kr
bones(); PT = lambda *p: BEND.to_own(np.array(p, float)); HY = B['hips'][1][1]
kr.B = B; kr.LEG = [tuple(p) for p in (HIP, KN, AN, TO)]; kr.MY, kr.MZ = float(TO[1]), float(TO[2]); m2q, q2m, fk, frame, leg = kr.m2q, kr.q2m, kr.fk, kr.frame, kr.leg
HD = PT(.565,1.043,.290)-WR; HD /= np.linalg.norm(HD); HU = PT(.537,1.063,.323)-PT(.566,1.030,.262); HU -= HD*(HU@HD); HU /= np.linalg.norm(HU); HN = np.cross(HD, HU)     # along the hand, across it to the index finger, out of the palm (left hand)
if HN@np.array([-1, 0, .2]) < 0: HN = -HN
def turn(ax, a): ax = np.array(ax, float)/np.linalg.norm(ax); return np.r_[ax*np.sin(a/2), np.cos(a/2)]
def fingers(R, s, idx=(.5, .7), rest=(1.25, 1.55), thumb=(.35, .55)):
    """curl round the knuckle line towards the palm"""
    sg = 1 if s == '.L' else -1; ax = np.cross(HD, HN)*[1, sg, sg]                            # turns HD into HN
    for n, (a, b) in (('index', idx), ('fing', rest)): R[n+'1'+s] = dict(q=turn(ax, a)); R[n+'2'+s] = dict(q=turn(ax, b))
    t = PT(.463,1.056,.350)-PT(.507,1.099,.264); t /= np.linalg.norm(t); ax = np.cross(t, HN*.55-HU*.55+HD*.2)*[1, sg, sg]; R['thumb1'+s] = dict(q=turn(ax, thumb[0])); R['thumb2'+s] = dict(q=turn(ax, thumb[1]))
def grips(R): fingers(R, '.R', (.55, .75)); fingers(R, '.L', (1.0, 1.25), (1.1, 1.35), (.2, .3))
def loose(R): [fingers(R, s, (.25, .35), (.35, .50), (.1, .1)) for s in ('.L', '.R')]
def arm(R, loc, s, target, pole, hd=None, hn=None, clav=0.):
    """wrist to a point of the body space; the hand follows the forearm unless told otherwise"""
    sg = 1 if s == '.L' else -1; mr = np.array([sg, 1, 1.]); R['clav'+s] = dict(z=clav*sg); M, p = fk(R, loc, 'clav'+s); sh = p+M@((SH-B['clav.L'][1])*mr); l1, l2 = np.linalg.norm(EL-SH), np.linalg.norm(WR-EL); d = np.array(target, float)-sh; D = np.linalg.norm(d); e = d/D; D = min(max(D, .12), (l1+l2)*.997); wr = sh+e*D
    pl = np.array(pole, float); pl -= e*(pl@e); pl /= np.linalg.norm(pl); ca = (l1*l1+D*D-l2*l2)/(2*l1*D); el = sh+e*l1*ca+pl*l1*np.sqrt(max(0, 1-ca*ca)); n0 = np.cross((EL-SH)*mr, (WR-EL)*mr); n1 = np.cross(el-sh, wr-el); n1 = n1 if np.linalg.norm(n1) > 1e-6 else n0
    U = frame(el-sh, n1)@frame((EL-SH)*mr, n0).T; V = frame(wr-el, n1)@frame((WR-EL)*mr, n0).T; R['upperarm'+s] = dict(q=m2q(M.T@U)); H = V
    if hd is not None: H = frame(hd, hn)@frame(HD*mr, HN*mr).T; rel = V.T@H; q = m2q(rel); ax = (WR-EL)*mr/l2; tw = 2*np.arctan2(q[:3]@ax, q[3]); tw = (tw+np.pi) % (2*np.pi)-np.pi; V = V@q2m(np.r_[ax*np.sin(tw*.32), np.cos(tw*.32)])
    R['forearm'+s] = dict(q=m2q(U.T@V)); R['hand'+s] = dict(q=m2q(V.T@H))
def arms(R, loc, sw=0.):
    """hands before the body, as if round a weapon; the game replaces this"""
    M, p = fk(R, loc, 'chest'); P = lambda v: p+M@(PT(*v)-B['chest'][1]); arm(R, loc, '.R', P((-.16, 1.20, .24)), (-.7, -.8, -.4)); arm(R, loc, '.L', P((.02, 1.24, .42)), (.7, -.8, -.1)); grips(R)
def body(R, lean, turn=0, head=0, look=0, side=0):
    R['spine1'] = dict(x=lean*.30, y=turn*.3, z=side*.4); R['spine2'] = dict(x=lean*.35, y=turn*.35, z=side*.3); R['chest'] = dict(x=lean*.35, y=turn*.35, z=side*.3); R['neck1'] = dict(x=-lean*.40+head*.5, y=(look-turn)*.4, z=-side*.5); R['head'] = dict(x=-lean*.45+head*.5, y=(look-turn)*.6, z=-side*.4)
def feet(R, loc, l=(.06, 0), r=(-.08, 0), out=-.085, turn=.0):
    for s, (z, y) in (('.L', l), ('.R', r)): leg(R, loc, s, kr.MY+y, kr.MZ+z, -y*2.2, out)
def gait(R, loc, t, stride, duty, lift, lead=.5, out=-.115, push=.07, heel=.16, tuck=.0):
    """human step: heel first, roll over the ball, push off with the toes, the foot folds up behind"""
    MY, MZ = kr.MY, kr.MZ
    for s, o in (('.L', 0), ('.R', .5)):
        u = (t+o) % 1
        if u < duty: e = u/duty; hs = max(0, 1-e/.22); lf = max(0, (e-.55)/.45); pt = heel*hs**1.3-.95*lf**1.5; fy = MY+heel*.105*hs**1.3+push*.12*lf; fz = MZ+stride*(lead-e); toe = .80*lf**1.5
        else: e = (u-duty)/(1-duty); m = e*e*(3-2*e); fy = MY+push*.12*(1-e)**3+lift*sin(pi*min(1, e*1.12))**1.3*(1-.35*e)+heel*.105*e**4; fz = MZ+stride*(lead-1+m)-tuck*sin(pi*e)*(1-e); pt = -.95*(1-m)**1.2-(.25+1.4*tuck)*sin(pi*e)*(1-e)+heel*m**3; toe = .80*(1-e)**3
        leg(R, loc, s, fy, fz, pt, out); R['toe3'+s]['x'] = max(-pt, 0)*0+toe
def idle(t): w = 2*pi*t; br = sin(3*w); R = {}; loc = (.010*sin(w), -.022+.002*br, 0); R['hips'] = dict(y=.10+.02*sin(w), z=.015*sin(w)); lk = curve(t, (0,0),(.12,.35),(.36,.40),(.48,-.35),(.74,-.38),(.88,0),(1,0)); body(R, .06+.010*br, -.08, .02, lk); feet(R, loc, (.10, 0), (-.13, 0), -.070); arms(R, loc); return R, loc
def walk(t): w = 2*pi*t; b = 2*w; R = {}; loc = (.020*sin(w+.5), -.036+.016*cos(b+.5), 0); R['hips'] = dict(x=.04, y=.11*sin(w+.2), z=.045*sin(w+.3)); body(R, .09+.015*sin(b), -.24*sin(w+.2), .0, 0, -.03*sin(w+.3)); gait(R, loc, t, .76, .60, .085); arms(R, loc); return R, loc
def sprint(t): w = 2*pi*t; b = 2*w; R = {}; loc = (.008*sin(w+.8), -.080+.040*cos(b+2.2), 0); R['hips'] = dict(x=.26+.03*sin(b), y=.21*sin(w+.2), z=.05*sin(w)); body(R, .22+.03*sin(b+.6), -.52*sin(w+.2), -.05, 0, -.03*sin(w)); gait(R, loc, t, .86, .20, .42, .48, -.13, .10, .05, .30); arms(R, loc); return R, loc
def run(t): w = 2*pi*t; b = 2*w; R = {}; loc = (.010*sin(w+.8), -.070+.034*cos(b+2.2), 0); R['hips'] = dict(x=.17+.03*sin(b), y=.17*sin(w+.2), z=.05*sin(w)); body(R, .16+.03*sin(b+.6), -.44*sin(w+.2), -.05, 0, -.03*sin(w)); gait(R, loc, t, .84, .30, .30, .49, -.13, .10, .10, .22); arms(R, loc); return R, loc
def side(t):
    """steps to the left, without crossing"""
    w = 2*pi*t; b = 2*w; R = {}; loc = (0, -.062+.014*cos(b), 0); R['hips'] = dict(x=.06); body(R, .10, 0, 0, 0)
    for s, o in (('.L', 0), ('.R', .5)):
        u = (t+o) % 1; st = .46; hw = .105
        if u < .6: e = u/.6; x, y = st*(.5-e), 0
        else: e = (u-.6)/.4; m = e*e*(3-2*e); x, y = st*(m-.5), .06*sin(pi*e)
        leg(R, loc, s, kr.MY+y, kr.MZ+(.05 if s == '.L' else -.05), -y*2.0, 0, (hw+x) if s == '.L' else (hw-x))
    arms(R, loc); return R, loc
def jump(t): w = 2*pi*t; R = {}; loc = (0, 0, 0); R['hips'] = dict(x=.12, y=.06*sin(w)); body(R, .16, 0, .05); leg(R, loc, '.L', .30+.02*sin(w), .30, -.25, -.10); leg(R, loc, '.R', .20-.02*sin(w), -.22, -.75, -.10); arms(R, loc); return R, loc
def ride(t):
    """in the saddle: seat on the origin height of the hips, thighs forward and apart, heels down"""
    w = 2*pi*t; R = {}; loc = (0, .008*sin(w), 0); R['hips'] = dict(x=.04+.02*sin(w)); body(R, .08+.03*sin(w+.6), 0, .02)
    for s, sg in (('.L', 1), ('.R', -1)):
        l1, l2 = np.linalg.norm(KN-HIP), np.linalg.norm(AN-KN); M, p = fk(R, loc, 'hips'); mr = np.array([sg, 1, 1.]); hp = p+M@(HIP*mr-B['hips'][1]); d1 = np.array([.50*sg, -.50, .66]); d1 /= np.linalg.norm(d1); d2 = np.array([-.10*sg, -.90, -.36]); d2 /= np.linalg.norm(d2); ax = np.cross(d1, d2); ax /= np.linalg.norm(ax); f0 = np.array([.02*sg, -.18, .98]); X0 = np.cross(kr.LEG[1]*mr-kr.LEG[0]*mr, (0, 0, 1.)); X = np.array([-1., 0, 0])
        fr = lambda a, z: frame(a, np.cross(np.array(z, float), np.array(a, float))); U = fr(d1, (.35*sg, .5, 1))@fr((KN-HIP)*mr, (0, 0, 1)).T; V = fr(d2, (.18*sg, 0, 1))@fr((AN-KN)*mr, (0, 0, 1)).T; F = fr((.10*sg, -.28, .95), (.12*sg, 1, .2))@fr((TO-AN)*mr, (0, 1, .2)).T; R['thigh'+s] = dict(q=m2q(M.T@U)); R['shin'+s] = dict(q=m2q(U.T@V)); R['foot'+s] = dict(q=m2q(V.T@F)); R['toe3'+s] = dict(x=0)
    arms(R, loc); return R, loc
def lie(t, sit=1.):
    """hurt on the ground: half on the side, propped on the right elbow, the left hand on the belly"""
    w = 2*pi*t; br = sin(2*w); R = {}; loc = (0, .111-HY, -.10); R['hips'] = dict(q=qmul(turn((0,0,1), .22), turn((1,0,0), -1.36))); R['spine1'] = dict(x=.20*sit, z=.05); R['spine2'] = dict(x=.30*sit+.02*br, z=.08); R['chest'] = dict(x=.26*sit+.02*br, z=.06); R['neck1'] = dict(x=.18*sit); R['head'] = dict(x=.12*sit+.03*sin(w), y=.18*sin(w))
    M, p = fk(R, loc, 'hips')
    for s, sg, f, kd in (('.L', 1, (.17, .060, .62), (.35, 1., .1)), ('.R', -1, (-.20, .055, .72), (-.9, .55, .1))): legto(R, loc, s, f, kd)
    arm(R, loc, '.R', (-.36, .045, -.42), (-.5, -.75, -.7), (-.25, -.12, .95), (.0, -1., -.05)); M, p = fk(R, loc, 'spine2'); arm(R, loc, '.L', p+M@np.array([.10, .06, .19]), (.9, -.1, -.5), M@np.array([-.95, .05, .15]), M@np.array([-.05, 0, -1.])); loose(R); return R, loc
def qmul(p, q): return kr.qm(p, q)
def legto(R, loc, s, an, pole, toe=(0, .55, .85), tw=0):
    """ankle to a point, knee towards `pole`"""
    sg = 1 if s == '.L' else -1; mr = np.array([sg, 1, 1.]); M, p = fk(R, loc, 'hips'); hp = p+M@(HIP*mr-B['hips'][1]); l1, l2 = np.linalg.norm(KN-HIP), np.linalg.norm(AN-KN); d = np.array(an, float)-hp; D = np.linalg.norm(d); e = d/D; D = min(D, (l1+l2)*.997); an = hp+e*D; pl = np.array(pole, float); pl -= e*(pl@e); pl /= np.linalg.norm(pl); ca = np.clip((l1*l1+D*D-l2*l2)/(2*l1*D), -1, 1); kn = hp+e*l1*ca+pl*l1*np.sqrt(max(0, 1-ca*ca)); fr = lambda a, z: frame(a, np.cross(np.array(z, float), np.array(a, float))); z = pl if ca < .995 else np.array(pole, float)
    U = fr(kn-hp, z)@fr((KN-HIP)*mr, (0, 0, 1)).T; V = fr(an-kn, z)@fr((AN-KN)*mr, (0, 0, 1)).T; ft = np.array(toe, float); F = fr(ft/np.linalg.norm(ft), -(an-kn))@fr((TO-AN)*mr, (0, 1, .15)).T; R['thigh'+s] = dict(q=m2q(M.T@U)); R['shin'+s] = dict(q=m2q(U.T@V)); R['foot'+s] = dict(q=m2q(V.T@F)); R['toe3'+s] = dict(x=0)
def die(t):
    """flat on the back, one leg bent, arms thrown out"""
    R = {}; loc = (0, .206-HY, -.10); R['hips'] = dict(q=qmul(turn((0,0,1), .06), turn((1,0,0), -1.53))); R['spine1'] = dict(x=-.03); R['spine2'] = dict(x=.02, z=.03); R['chest'] = dict(x=.05); R['neck1'] = dict(x=.05); R['head'] = dict(x=-.10, y=.55)
    legto(R, loc, '.L', (.22, .065, .78), (.6, .8, .2), (.75, .55, .35)); legto(R, loc, '.R', (-.34, .060, .52), (-.8, .7, .5), (-.65, .35, .65)); arm(R, loc, '.L', (.62, .050, -.55), (.4, -.5, .8), (.75, -.05, -.6), (0, 1., 0)); arm(R, loc, '.R', (-.55, .050, -.18), (-.7, -.3, -.6), (-.35, -.05, .9), (0, 1., 0)); loose(R); return R, loc
def mixpose(a, b, k):
    (Ra, la), (Rb, lb) = a, b; R = {}
    for n in B: p, q = common.quat(Ra.get(n, {})), common.quat(Rb.get(n, {})); q = -q if p@q < 0 else q; r = p*(1-k)+q*k; R[n] = dict(q=r/np.linalg.norm(r))
    return R, tuple(np.array(la)*(1-k)+np.array(lb)*k)
def kneel(t=0.):
    R = {}; loc = (.02, .531-HY, -.05); R['hips'] = dict(x=.25, z=.05); body(R, .55, .15, -.10, -.1); legto(R, loc, '.L', (.15, .074, .22), (.15, .3, 1), (.05, -.35, .95)); legto(R, loc, '.R', (-.12, .110, -.40), (-.1, -1, .7), (0, -.95, .35)); arm(R, loc, '.R', (-.30, .10, .38), (-.7, -.2, -.6), (-.05, -.55, .85), (.1, -1, -.3)); M, p = fk(R, loc, 'spine2'); arm(R, loc, '.L', p+M@np.array([.09, .02, .19]), (.9, -.3, -.4), M@np.array([-.95, .05, .15]), M@np.array([-.05, 0, -1.])); loose(R); return R, loc
def fall(t):
    """to the knees, then over to the side"""
    s = [idle(0), kneel(), lie(0)]; e = lambda x: x*x*(3-2*x); return mixpose(s[0], s[1], e(min(1, t/.42))) if t < .46 else mixpose(s[1], s[2], e(min(1, (t-.46)/.54)))
def rise(t): s = [lie(0), kneel(), idle(0)]; e = lambda x: x*x*(3-2*x); return mixpose(s[0], s[1], e(min(1, t/.55))) if t < .58 else mixpose(s[1], s[2], e(min(1, (t-.58)/.42)))
def drop(t): e = lambda x: x*x*(3-2*x); return mixpose(idle(0), kneel(), e(min(1, t/.40))) if t < .36 else mixpose(mixpose(idle(0), kneel(), e(min(1, t/.40))), die(0), e((t-.36)/.64)**.8)
def hit(t): k = curve(t, (0,0),(.16,1),(.42,.55),(1,0)); R, loc = idle(0); body(R, .06-.30*k, -.08+.40*k, .12*k, -.1*k, .10*k); loc = (0, -.022-.05*k, -.03*k); R['hips'] = dict(y=.10, x=-.05*k); feet(R, loc, (.10, 0), (-.13, 0), -.070); arms(R, loc); return R, loc
CLIPS = dict(idle=(idle, 48, 1), walk=(walk, 32, 1), run=(run, 32, 1), sprint=(sprint, 32, 1), side=(side, 24, 1), jump=(jump, 8, 1), ride=(ride, 16, 1), down=(lie, 24, 1), fall=(fall, 24, 1), rise=(rise, 24, 1), drop=(drop, 20, 1), hit=(hit, 16, 1)); CYC = (.84/.30, .76/.60)
def partid(names, sm, V):
    import sys, os; f = sys.argv[2]+'/team.npy'; return np.load(f)/50. if os.path.exists(f) else np.zeros(len(V))
VIEWS = dict(vorn=((1.6,1.25,5.2),(0,.93,0),84), hinten=((-1.9,1.45,-5.1),(0,.93,0),84), front=((1.3,1.30,6.0),(0,.92,0),62), back=((-1.7,1.45,-5.9),(0,.92,0),62), side=((6.2,1.2,.3),(0,.92,0),62), face=((.24,1.70,1.05),(0,1.66,.06),78), prof=((1.0,1.70,.25),(0,1.66,.06),78), chest=((.5,1.45,1.75),(0,1.25,.05),62), rear=((-.7,1.5,-1.7),(0,1.28,0),62), legs=((.8,.6,2.0),(.05,.45,.05),62), hand=((.95,1.15,.95),(.50,1.09,.25),80), shoulder=((1.3,1.55,.75),(.22,1.36,.02),70), low=((3.5,2.0,3.5),(0,.25,0),62), hands=((.1,1.35,1.5),(-.05,1.22,.3),80))
VIEWS = {k: ((p[0], -p[2], p[1]), (q[0], -q[2], q[1]), f) for k, (p, q, f) in VIEWS.items()}
