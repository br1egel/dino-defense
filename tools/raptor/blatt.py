"""The painted sheets D01 and D01-2 laid over the raptor (tools/dinos/blattfarbe.py). Points: z, y of the sculpt -> picture."""
import os, sys, numpy as np
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dinos'))
from skin import ss, noise, near, mirror
from sculpt import EYE, UP_LIP, LO_LIP
BODY = [(.68,1.21,300,104),(.40,1.20,350,104),(0,1.235,440,95),(-.30,1.22,520,103),(-.70,1.185,620,112),(-1.2,1.16,740,120),(-1.8,1.145,890,116),(-2.3,1.13,1020,115),(-2.8,1.08,1128,120),
    (-.25,.90,520,190),(-.60,.95,610,176),(-1.0,1.0,710,161),(-1.5,1.07,830,141),(-2.2,1.09,1000,120),(.27,.81,392,209),(.47,.81,350,202),(.60,.86,322,189),(.78,1.0,290,157),(.92,1.15,257,126),(1.05,1.32,227,104),(1.05,1.50,250,42),(.90,1.37,282,78),
    (.17,.90,402,195),(-.17,.88,488,203),(.22,.645,400,225),(.02,.63,463,222),(-.07,.52,483,258),(-.16,.33,498,303),(.0,.42,459,285),(-.09,.31,470,315),(.04,.13,454,347),(.30,.04,415,371),(.0,.03,468,376)]
ARM = [(.56,.95,330,175),(.48,.80,350,203),(.73,.80,302,232),(.82,.75,293,248),(.90,.67,280,280)]
BACK = [(z, 0, px, 475) for z, px in ((1.05,265),(.68,324),(.40,374),(0,464),(-.3,544),(-.7,644),(-1.2,764),(-1.8,914),(-2.3,1044),(-2.8,1152))]+[(z, k*x, px, 475-k*h) for z, x, px, h in ((.85,.09,314,17),(.50,.15,360,44),(.10,.22,444,74),(-.3,.155,544,40),(-.7,.12,644,27),(-1.2,.065,764,18),(-1.8,.035,914,10),(-2.3,.017,1044,5)) for k in (1, -1)]
NAPE = [(1.235,1.42,268,206),(1.10,1.43,350,196),(1.04,1.42,410,196),(1.06,1.36,395,268),(1.02,1.31,395,335),(.93,1.20,435,395),(1.0,1.52,470,78),(.90,1.44,540,128)]
CRANIUM = NAPE+[(1.70,1.45,42,222),(1.69,1.418,48,242),(1.635,1.47,73,205),(1.50,1.41,120,243),(1.35,1.415,190,224),(EYE[2],EYE[1],281,136),(1.60,1.515,92,152),(1.45,1.54,167,121),(1.33,1.56,227,96),(1.22,1.58,295,74),(1.10,1.565,390,67)]
JAW = NAPE+[(1.65,1.315,68,260),(1.62,1.285,84,277),(1.45,1.305,170,277),(1.25,1.34,270,274),(1.12,1.355,340,272),(1.50,1.345,125,255),(1.35,1.385,195,238)]
CROWN = [(z, k*x, 416-k*h, py) for z, x, py, h in ((1.70,.012,903,8),(1.64,.035,868,28),(1.5,.05,790,43),(1.35,.058,710,61),(1.23,.082,645,82),(1.10,.09,560,89),(1.0,.07,480,66)) for k in (1, -1)]
S = {}
def stalker():
    """D05: the picture points follow from the bend itself, so the drawing lies undistorted on the finished form"""
    import shape; shape.BEND(np.zeros((1, 3))); from blattfarbe import View, Tile, grade; V = np.load(sys.argv[1]+'/low.npz')['V'].astype(float); rng = np.random.default_rng(4); V = V[(V[:, 0] > 0) & ~((V[:, 0] > .12) & (V[:, 2] > .42) & (V[:, 1] < 1.0))]
    i = [rng.integers(len(V))]; d = np.full(len(V), 9.)
    for _ in range(330): d = np.minimum(d, np.linalg.norm(V[:, 1:]-V[i[-1], 1:], axis=1)*np.where(V[:, 2] > 1.05, 2, 1)); i.append(int(np.argmax(d)))
    Q = V[i]; T = shape._B['w'](shape.own(Q)); low = Q[:, 1] < (np.interp(Q[:, 2], np.array(UP_LIP)[:, 2], np.array(UP_LIP)[:, 1])+np.interp(Q[:, 2], np.array(LO_LIP)[:, 2], np.array(LO_LIP)[:, 1]))/2; T[:, 1] += .17*np.maximum(T[:, 2]-1.46, 0)*low
    side = [(q[2], q[1], 510-233*t[2], 363-233*t[1]) for q, t in zip(Q, T)]; top = []
    for z in np.r_[np.arange(-2.8, 1.0, .16), np.arange(1.0, 1.7, .07)]:
        for x in (0, .06, .14): t = shape._B['w'](shape.own(np.array([[x, np.interp(z, [-2.8,-1,0,.6,.8,1.,1.2,1.7], [1.1,1.2,1.25,1.22,1.4,1.55,1.58,1.48]), z]]))) [0]; p = 510-233*t[2]; top += [(z, k*x, 57+(p-36)*1.0114, 462-k*t[0]*233) for k in ((1, -1) if x else (1,))]
    b = View('stalker-seite.jpg', side, 420, .03, origin=(25, 10)); t = View('stalker-oben.jpg', top, 420, .03, origin=(50, 370)); a = View('stalker-seite.jpg', [(.4,1.0,540,90),(.9,1.0,440,90),(.4,.65,540,175),(.9,.65,440,175)], 420, .03, origin=(25, 10))
    S.update(grade=grade, body=b, cran=b, jaw=b, arm=a, back=t, crown=t, skin=Tile('stalker-haut.jpg', (5,5,105,100), .15), dark=np.array([.50,.42,.38]))
# The other three of the raptor's family share its model, each has its own skin: D03 alpha, D04 spitter, D07 compy (VAR=...). Places on the drawing of the raptor -> places on theirs
KIN = np.array([(15,75, 27,92, 12,82, 22,62),(20,98, 40,118, 18,104, 25,86),(98,50, 141,58, 100,53, 108,40),(110,30, 150,34, 105,32, 120,18),(140,80, 208,88, 150,83, 150,68),(140,98, 200,125, 150,110, 150,88),(195,50, 262,68, 190,50, 190,55),(250,104, 345,115, 265,92, 255,110),
    (400,90, 490,104, 400,75, 410,97),(560,110, 660,123, 560,92, 560,107),(800,115, 1000,122, 800,112, 800,112),(1068,119, 1432,137, 1060,122, 1037,134),(500,180, 650,215, 560,160, 500,172),(440,195, 600,240, 530,180, 440,195),(740,145, 950,155, 740,140, 740,143),(190,140, 265,185, 215,140, 190,140),(235,180, 325,235, 255,180, 245,175),
    (320,213, 440,265, 350,200, 320,207),(340,215, 500,270, 375,220, 365,235),(365,260, 540,330, 410,260, 400,265),(443,310, 645,365, 460,305, 463,300),(415,360, 625,460, 425,350, 430,355),(325,375, 530,495, 345,372, 385,370),(415,375, 640,490, 435,370, 430,372),(285,200, 405,265, 305,195, 290,190),(215,260, 330,350, 240,245, 230,235),(220,300, 335,410, 245,285, 235,270),(280,165, 395,215, 310,170, 270,175)], float)
ROOF = dict(alpha=(28,1432,47,.37), spucker=(12,1060,81,1.), compy=(28,1037,86,1.))                                     # the drawing from above: px of snout and tail tip, middle line, size against the side view
FACE = [(1.70,1.43),(1.65,1.315),(EYE[2],EYE[1]),(1.235,1.42),(1.25,1.34),(1.50,1.52),(1.15,1.58)]                          # nose, chin, eye, corner of the mouth, jaw, bridge, skull
FACES = dict(alpha=[(26,95),(42,120),(141,58),(208,88),(200,124),(95,48),(235,30)], spucker=[(12,88),(20,104),(100,53),(150,83),(150,108),(68,48),(160,30)], compy=[(22,65),(28,86),(108,40),(148,66),(150,88),(70,35),(165,20)])
def kin(var):
    """points of the sculpt -> drawing of a relative: bend of the raptor, its sheet, landmarks KIN, then the outline (blattkleid.py)"""
    import shape, blattkleid as bk; from blattfarbe import View, Tile, grade; from scipy.interpolate import RBFInterpolator; from scipy.spatial import cKDTree; from PIL import Image
    L = np.load(sys.argv[1]+'/low.npz'); V = L['V'].astype(float); j = 2+2*['alpha', 'spucker', 'compy'].index(var); arm = (np.abs(V[:, 0]) > .11) & (V[:, 2] > .40) & (V[:, 1] < 1.02); B = np.array(BODY); b = shape.warp(np.c_[np.zeros(len(B))+.05, B[:, 1], B[:, 0]]); q = lambda p: p*[1, 1]
    ax = np.polyfit(b[:, 2], B[:, 2]-60, 1); ay = np.polyfit(b[:, 1], B[:, 3], 1); go = RBFInterpolator(KIN[:, :2], KIN[:, j:j+2], smoothing=1, kernel='linear'); near2 = lambda P: go(np.c_[np.polyval(ax, P[:, 2]), np.polyval(ay, P[:, 1])])
    rng = np.random.default_rng(4); U = V[(V[:, 0] > 0) & ~arm & (L['kind'][0] == 0 if False else True)]; i = [rng.integers(len(U))]; d = np.full(len(U), 9.)
    for _ in range(260): d = np.minimum(d, np.linalg.norm(U[:, 1:]-U[i[-1], 1:], axis=1)*np.where(U[:, 2] > 1.05, 2, 1)); i.append(int(np.argmax(d)))
    A = U[i][:, [2, 1]]; C = near2(shape.warp(U[i])); u = A[:, 0] < 1.02; A, C = np.r_[A[u], FACE], np.r_[C[u], np.array(FACES[var], float)]; pic = var+'-seite.jpg'; fg = bk.figure(bk.HERE+'/'+pic); S2 = fg.shape[::-1]; qp, qn = bk.outline(fg); tr = cKDTree(qp); T = L['tri']; T = T[~arm[T].any(1)]; zy = V[:, [2, 1]]; eA, eB = np.zeros((0, 2)), np.zeros((0, 2)); base = (A, C)
    for r in range(6):
        f = RBFInterpolator(np.r_[A, eA], np.r_[C, eB], smoothing=.002, kernel='linear', neighbors=60); g = f(zy); m = bk.raster(g, T, S2)
        if r == 5: break
        p, n = bk.outline(m); s = np.random.default_rng(r).permutation(len(p))[:600]; p, n = p[s], n[s]; dd, ii = tr.query(p, k=12, distance_upper_bound=22); best = np.full(len(p), -1)
        for k in range(len(p)):
            c = [(dd[k, a]*(2-n[k]@qn[ii[k, a]]), ii[k, a]) for a in range(12) if dd[k, a] < 22 and n[k]@qn[ii[k, a]] > .8]
            if c: best[k] = min(c)[1]
        h = best >= 0; _, v = cKDTree(g).query(p[h]); eA = zy[v]; eB = g[v]+(qp[best[h]]-p[h])*.8; w = [0]; [w.append(k) for k in range(1, len(eA)) if np.min(np.linalg.norm(eA[w]-eA[k], axis=1)) > .03]; eA, eB = eA[w], eB[w]; o = cKDTree(eA).query(A)[0] > .07; A, C = base[0], f(base[0])*.6+base[1]*.4
    e = bk.binary_dilation(m, iterations=1) & ~bk.binary_erosion(m, iterations=1); a = np.asarray(Image.open(bk.HERE+'/'+pic).convert('RGB')).copy(); a[e] = (255, 0, 0); Image.fromarray(a).save(sys.argv[1]+'/fit.png'); print(var, 'overlap', (m & fg).sum()/(m | fg).sum())
    pr = [(*a, *b) for a, b in zip(np.r_[A, eA], np.r_[C, eB])]; CL = [(165,10,242,152,95,0)] if var == 'spucker' else ()      # no frill painted on the neck
    body = View(pic, pr, 420, .03, clones=CL, mask=fg, kernel='linear'); K = np.array([(.48,.80,.17),(.56,.95,.17),(.73,.80,.2),(.82,.75,.2),(.90,.67,.2),(.40,.9,.17),(.95,.60,.2)]); R = np.array(ARM+[(.40,.90,362,188),(.95,.60,275,300)], float); Q = go(R[:, 2:]-[60, 0]); arms = View(pic, [(a, b, *c) for (a, b), c in zip(R[:, :2], Q)], 420, .03, mask=fg, kernel='linear')
    x0, x1, mid, k = ROOF[var]; top = []; im = Image.open(bk.HERE+'/'+var+'-oben.jpg'); roof = var+'-oben.jpg'
    if var == 'alpha': im.rotate(90, expand=True).resize((1400, 261), Image.LANCZOS).save(bk.HERE+'/alpha-oben-quer.jpg', quality=93); roof = 'alpha-oben-quer.jpg'
    for z in np.r_[np.arange(-2.8, 1.0, .16), np.arange(1.0, 1.7, .07)]:
        y = np.interp(z, [-2.8,-1,0,.6,.8,1.,1.2,1.7], [1.1,1.2,1.25,1.22,1.4,1.55,1.58,1.48]); px = f(np.array([[z, y]]))[0, 0]; sc = abs(ax[0])*(1432/1068 if var == 'alpha' else 1)
        if var == 'alpha': px = 24+(px-27)*(1352/1405); sc *= 1352/1405; my = 128
        else: my = mid
        for x in (0, .06, .14): top += [(z, s*x, px, my-s*x*1.1*sc) for s in ((1, -1) if x else (1,))]
    b2 = View(roof, top, 420, .03, clones=[(145,30,225,140,90,0)] if var == 'spucker' else (), mask=bk.figure(bk.HERE+'/'+roof)); x = dict(alpha=(450,140,560,200), spucker=(620,95,740,135), compy=(300,165,350,200))[var]; S.update(grade=grade, body=body, cran=body, jaw=body, arm=arms, back=b2, crown=b2, skin=Tile(pic, x, .3 if var != 'compy' else .18), dark=dict(alpha=np.array([.75,.42,.28]), spucker=np.array([.75,.85,.5]), compy=np.array([.95,1.,.75]))[var])
def sheets():
    if not S and os.environ.get('VAR') in ROOF: kin(os.environ['VAR'])
    if not S and os.environ.get('VAR') == 'stalker': stalker()
    if not S:
        from blattfarbe import View, Tile, grade
        S['grade'] = grade
        S.update(body=View('raptor-seite.jpg', BODY, 420, clones=[(254,166,300,215,42,-4)], origin=(60, 0)), arm=View('raptor-seite.jpg', ARM, 420, .03, origin=(60, 0)), back=View('raptor-oben.jpg', BACK, 420, origin=(60, 398)),
            cran=View('raptor-kopf.jpg', CRANIUM, 820, origin=(20, 60)), jaw=View('raptor-kopf.jpg', JAW, 820, origin=(20, 60)), crown=View('raptor-kopf-oben.jpg', CROWN, 820, origin=(310, 440)), skin=Tile('raptor-kehle.jpg', (0,0,97,145), .11))
    return S
def lay(P, N, get):
    V = sheets(); x, y, z = P.T; ax = np.abs(x); w = noise(P*14)*.06; Z = [-2.8,-1.65,-.9,-.45,.04,.47,.64,.785,.888,.975,1.07,1.215,1.43,1.68]; lip = lambda L: np.interp(z, np.array(L)[:, 2], np.array(L)[:, 1])
    yc = np.interp(z, Z, [1.080,1.108,1.075,1.07,1.06,1.02,1.055,1.145,1.275,1.39,1.465,1.485,1.475,1.455]); hh = np.interp(z, Z, [.006,.036,.085,.14,.165,.19,.17,.13,.10,.09,.085,.085,.065,.05]); hw = np.interp(z, Z, [.005,.030,.07,.115,.15,.15,.12,.09,.07,.06,.065,.078,.052,.034])
    jaw = (y < (lip(UP_LIP)+lip(LO_LIP))/2)*ss(1.06, 1.24, z); jt, jb = lip(LO_LIP), np.interp(z, [1.2,1.45,1.65], [1.345,1.305,1.285]); yc = yc+((jt+jb)/2-yc)*jaw; hh = hh+(np.maximum((jt-jb)/2, .012)-hh)*jaw; hw = hw+(np.interp(z, [1.2,1.45,1.64], [.05,.036,.018])-hw)*jaw
    u, v = ax/hw, (y-yc)/hh; L = np.hypot(u, v)+1e-6; v = v/L; leg = (1-ss(.72, .90, y))*ss(.08, .11, ax)*(z < .42)*(z > -.45); arm = ss(.125, .15, ax)*(1-ss(.90, .97, y))*ss(.42, .46, z); limb = np.maximum(leg, arm)
    up = ss(.76, .94, v+w)*(1-limb)*(1-jaw); dn = ss(.60, .88, -v+w)*(1-limb); hd = ss(.93, 1.03, z+(y-1.45)*.3+w*.4)
    side = get(V['body'], z, y, (2, 1)); a = get(V['arm'], z, y, (2, 1)); side = side+(a-side)*arm[:, None]; h = get(V['cran'], z, y, (2, 1)); h = h+(get(V['jaw'], z, y, (2, 1))-h)*jaw[:, None]; side = side+(h-side)*hd[:, None]
    top = get(V['back'], z, x, (2, 0)); h = get(V['crown'], z, x, (2, 0)); top = top+(h-top)*hd[:, None]; c = side+(top-side)*up[:, None]; return c, (1-dn)*(1-limb*(1-ss(.25, .6, np.abs(N[:, 0]))))
def relief(P, N):
    def get(v, a, b, axes): g = v.slope(a, b); out = np.zeros((len(a), 3)); out[:, axes[0]], out[:, axes[1]] = g[:, 0], g[:, 1]; return out
    g, k = lay(P, N, get); return (g*k[:, None]*.38+sheets()['skin'].slope(P, N)*(1-k)[:, None]*.30)*(1-near(mirror(P), EYE, .035))[:, None]
def colour(P, N, rnd, plain): d, k = lay(P, N, lambda v, a, b, _: v.colour(a, b)); from_sheet = S['grade'](d); c = plain*.85*S.get('dark', 1.)*sheets()['skin'].colour(P, N); return np.clip(c+(from_sheet*(1+(rnd-.5)*.16)[:, None]-c)*k[:, None], .004, .8)
