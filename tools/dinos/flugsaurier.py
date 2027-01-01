"""Azhdarchid flying reptile with a saddle, sculpted with spread wings. Axes: x sideways, y up, z forward; middle of the body at 0. One unit is one metre."""
from common import *
NAME, TRIS, LEGZ, HIP = 'flugsaurier', 24000, .45, 1.45
S, E, W, K, F1, F2 = (.23,.12,.46), (.92,.17,.14), (1.72,.21,.66), (2.70,.21,.40), (3.80,.18,-.20), (4.75,.13,-1.15)
LEG = [(.17,-.06,-.42), (.33,-.40,-.52), (.35,-.76,-.92), (.36,-.90,-.84), (.37,-.93,-.62)]
NK = [(0,.10,.70), (0,.26,1.10), (0,.44,1.46), (0,.62,1.80), (0,.74,2.10)]
EYE, EYE_R = (.0780,.8800,2.3300), .0200
LEAD = [(.0,.86), (.16,.80), (.60,.70), (1.15,.71), (1.72,.70), (2.25,.56), (2.70,.42), (3.25,.13), (3.80,-.18), (4.30,-.64), (4.75,-1.15)]     # front edge of the wing skin (x, z)
TRAIL = [(4.75,-1.15), (4.35,-1.02), (3.85,-.93), (3.20,-.92), (2.55,-.98), (1.90,-1.06), (1.25,-1.10), (.70,-1.05), (.34,-.88), (.0,-.80)]
def lead(x): return np.interp(x, *np.array(LEAD).T)
def trail(x): return np.interp(x, *np.array(TRAIL)[::-1].T)
def ymem(x, z):
    """height of the wing skin: hangs from the arm, billows a little, falls towards the rear edge"""
    top = np.interp(x, [0,.23,.92,1.72,2.70,3.80,4.75], [.09,.12,.165,.205,.205,.178,.13]); c = np.clip((lead(x)-z)/np.maximum(lead(x)-trail(x), .05), 0, 1); return top-.012+.050*np.sin(np.pi*np.clip(c*1.05, 0, 1))*np.clip(x/.6, 0, 1)*(1-x/6)-.05*c*np.clip(x, 0, 1)
def axes(q): return join_axis(np.arange(-.0085*q, .50, .0085*q), np.arange(.50, 4.86, .0165*q)), join_axis(np.arange(-1.02, -.02, .0120*q), np.arange(-.02, .34, .0056*q), np.arange(.34, 1.36, .0100*q)), join_axis(np.arange(-1.62, 1.95, .0120*q), np.arange(1.95, 3.72, .0085*q))
def shapes(f):
    L, C, H = f.loft, f.cap, f.chain
    L([(0,.02,-.98,.030,.030,.030),(0,.02,-.74,.110,.090,.090),(0,.02,-.45,.205,.170,.170),(0,.01,-.08,.250,.205,.215),(0,.02,.28,.290,.235,.270),(0,.05,.56,.255,.205,.250),(0,.09,.80,.160,.140,.160)], .06, n=2.2)
    H([(0,-.17,.40,.075),(0,-.235,.24,.055),(0,-.20,-.02,.035)], .10)                                                       # keel of the breast bone
    H([(.15,.13,.46,.115),(.10,.17,.20,.095),(.07,.17,-.15,.060)], .09); H([(.13,-.03,.48,.13),(.24,.02,.38,.095)], .09)      # flight muscles
    L([(*p, r, r*1.15, r*1.15) for p, r in zip([(0,.07,.62)]+NK+[(0,.80,2.24)], (.165,.145,.122,.112,.106,.100,.094))], .07)
    # long skull: high at the back, a blade of a beak in front, a crest above
    L([(0,.81,2.16,.070,.080,.080),(0,.84,2.28,.092,.098,.080),(0,.84,2.42,.084,.085,.062),(0,.828,2.60,.068,.080,.050),(0,.803,2.85,.052,.064,.036),(0,.774,3.12,.037,.046,.026),(0,.747,3.40,.021,.026,.015),(0,.730,3.62,.005,.007,.005)], .03, n=2.2)
    L([(0,.915,2.50,.014,.030,.040),(0,.965,2.36,.024,.070,.070),(0,1.020,2.18,.030,.088,.085),(0,1.085,1.95,.029,.074,.062),(0,1.160,1.70,.025,.056,.046),(0,1.230,1.42,.019,.037,.031),(0,1.280,1.16,.009,.013,.013)], .04)      # the long crest of D08
    keep = f.G; f.G = np.full_like(keep, 9); L([(0,.755,2.22,.074,.030,.036),(0,.748,2.36,.070,.022,.036),(0,.744,2.58,.052,.016,.030),(0,.738,2.85,.040,.013,.026),(0,.724,3.12,.029,.010,.020),(0,.708,3.38,.016,.007,.012),(0,.700,3.56,.005,.004,.004)], .01, n=2.2); jaw = f.G; f.G = keep; f.join(jaw, .012)
    H([(.074,.918,2.27,.020),(.083,.916,2.33,.021),(.072,.900,2.40,.016)], .022); C((.100,.880,2.332),(.083,.880,2.330), .0230, .0205, .010, 'sub'); C(EYE, EYE, EYE_R-.001, EYE_R-.001, .0008); C((.062,.846,2.62),(.046,.843,2.615), .016, .012, .012, 'sub')
    ex, ey, ez = EYE; lid = lambda up: [(ex+EYE_R*.5*c, ey+EYE_R*np.sin(a), ez+s*EYE_R*1.1, r) for s, a, c, r in ((-1.15,.1*up,.4,.0058),(-.6,.62*up,1.1,.0066),(0,.88*up,1.2,.0070),(.6,.60*up,1.1,.0064),(1.2,-.1,.4,.0056))]; H(lid(1), .010); H(lid(-.95), .010)
    # wing arm: strong upper arm, long palm, the fourth finger carries the outer wing
    L([(*S,.100,.090,.095),(.50,.155,.31,.082,.074,.074),(.78,.165,.20,.066,.060,.060),(*E,.070,.062,.062),(1.20,.185,.30,.066,.058,.058),(1.50,.200,.50,.046,.042,.042),(*W,.050,.046,.046)], .06, side=[-.3, 0, 1.])
    L([(1.70,.21,.655,.046,.044,.044),(2.10,.212,.55,.033,.031,.031),(2.50,.211,.45,.032,.031,.031),(*K,.043,.042,.042),(2.95,.205,.28,.030,.030,.030),(3.40,.193,.01,.022,.022,.022),(*F1,.027,.025,.025),(4.20,.160,-.54,.015,.015,.015),(4.56,.140,-.93,.010,.010,.010),(*F2,.005,.005,.005)], .03, side=[-.5, 0, 1.])
    for dz, dx, dy in ((.10,-.02,-.01),(.09,.05,-.03),(.055,.10,-.045)): H([(2.70,.200,.42,.024),(2.70+dx*.6,.185+dy*.5,.42+dz*.8,.017),(2.70+dx,.155+dy,.42+dz*1.25,.012)], .015)    # three small fingers
    # wing skin
    r, (x, y, z) = f.box((0,-.02,-1.2), (4.86,.33,.95)); X, Z = np.broadcast_arrays(x[:, 0], z[:, 0]); P = np.array(LEAD+dense_trail()); d = np.full(X.shape, 9., F); inside = np.zeros(X.shape, bool); P = np.vstack([P, [(-.4,-.80), (-.4,.86)]])
    for a, b in zip(P, np.roll(P, -1, 0)):
        e = b-a; k = np.clip(((X-a[0])*e[0]+(Z-a[1])*e[1])/max(e@e, 1e-9), 0, 1); d = np.minimum(d, np.hypot(X-a[0]-k*e[0], Z-a[1]-k*e[1])); c = ((a[1] <= Z) != (b[1] <= Z)); dv = np.where(b[1]-a[1] == 0, 1e-9, b[1]-a[1]); inside ^= c & (X < a[0]+(Z-a[1])/dv*e[0])
    sd = np.where(inside, -d, d)[:, None, :].astype(F); ym = ymem(X, Z)[:, None, :].astype(F); th = F(.0062)+F(.010)*np.clip(1-X/1.0, 0, 1)[:, None, :].astype(F); g = np.maximum(np.abs(y-ym)-th, sd); h = np.maximum(F(.030)-np.abs(f.G[r]-g), 0)/F(.030); f.G[r] = np.minimum(f.G[r], g)-h*h*F(.0075)
    # legs
    L([(*LEG[0],.105,.120,.110),(.26,-.23,-.47,.082,.090,.085),(*LEG[1],.056,.058,.056),(.34,-.55,-.69,.050,.048,.054),(*LEG[2],.032,.032,.032),(*LEG[3],.034,.030,.030)], .06, front=True)
    for dx in (-.055,-.015,.030,.070): H([(.362+dx*.35,-.905,-.82,.019),(.366+dx*.8,-.925,-.70,.015),(.372+dx*1.2,-.940,-.585,.011)], .018)
def dense_trail(): return [(x, z+.045*np.sin(x*2.9)**2*(x > .5)*(x < 4.5)) for x in np.linspace(4.75, 0, 70) for z in [float(trail(x))]]
LEA, LE2, BRS = 5, 6, 7
def around(cx, cy, z, n, x_max, dz=.035, lo=0, hi=2*pi):
    """outline of the finished sculpture at depth z seen from (cx, cy): angle from the top, distance"""
    P = np.load(sys.argv[2]+'/m.npz')['P']; P = P[(np.abs(P[:, 2]-z) < dz) & (np.abs(P[:, 0]) < x_max)]; a = np.arctan2(P[:, 0]-cx, P[:, 1]-cy); d = np.hypot(P[:, 0]-cx, P[:, 1]-cy); A = np.linspace(lo, hi, n); R = np.array([max(d[np.abs((a-q+pi) % (2*pi)-pi) < .16], default=np.nan) for q in A]); ok = ~np.isnan(R); R = np.interp(A, A[ok], R[ok]); return A, np.convolve(np.r_[R[-2], R, R[1]] if hi-lo > 6 else np.r_[R[0], R, R[-1]], [.2, .6, .2], 'valid')
def parts():
    out = [(*ball(EYE, EYE_R, 14, 8), 3, 'head')]; T = lambda st, k, b, n=8, sub=2, fl=1.: out.append((*tube(st, n, sub, fl), k, b))
    for dx in (-.055,-.015,.030,.070): T([(.372+dx*1.2,-.938,-.600,.0115),(.374+dx*1.25,-.944,-.560,.0080),(.376+dx*1.3,-.962,-.520,.0010)], 2, 'foot')
    for dz, dx, dy in ((.10,-.02,-.01),(.09,.05,-.03),(.055,.10,-.045)): T([(2.70+dx,.158+dy,.42+dz*1.22,.0130),(2.70+dx*1.15,.140+dy,.42+dz*1.55,.0090),(2.70+dx*1.1,.105+dy,.42+dz*1.70,.0010)], 2, 'hand')
    # saddle: a padded seat between the shoulders, high rim in front and behind, girths, grips
    TOP = {round(z, 3): np.interp(np.linspace(-1.5, 1.5, 61), *around(0, .03, z, 61, .30, lo=-1.5, hi=1.5)) for z in np.linspace(-.44, .56, 21)}; ZS = np.array(sorted(TOP)); TT = np.array([TOP[q] for q in ZS])
    def surf(z, a): j = np.interp(z, ZS, np.arange(len(ZS))); i = min(int(j), len(ZS)-2); q = TT[i]*(1-j+i)+TT[i+1]*(j-i); return float(np.interp(a, np.linspace(-1.5, 1.5, 61), q))
    def pad(k, prof, w, y0, th, b='spine1'):
        n = 11; P = []
        for i, (z, up, sc) in enumerate(prof):
            for j in range(n): a = (j/(n-1)-.5)*2*w*sc; q = surf(z, a)+up; P.append((np.sin(a)*q, .03+np.cos(a)*q, z))
        m = len(prof); P = np.array(P); Q = []
        for i in range(m-1):
            for j in range(n-1): a = i*n+j; Q += [(a, a+n, a+1), (a+1, a+n, a+n+1)]
        o = len(P); e = P-[0, .03, 0]; e[:, 2] = 0; P2 = P-e/np.linalg.norm(e, axis=1)[:, None]*th; Q2 = [(c+o, b_+o, a+o) for a, b_, c in Q]; rim = [j for j in range(n)]+[i*n+n-1 for i in range(1, m)]+[(m-1)*n+j for j in range(n-2, -1, -1)]+[i*n for i in range(m-2, 0, -1)]
        for a, b_ in zip(rim, rim[1:]+rim[:1]): Q2 += [(a, b_, b_+o), (a, b_+o, a+o)]
        P = np.vstack([P, P2]); Q = np.array(Q+Q2); v = np.einsum('ij,ij->', P[Q[:, 0]], np.cross(P[Q[:, 1]], P[Q[:, 2]])); out.append((P, Q if v > 0 else Q[:, ::-1], k, b))
    back = lambda z: np.interp(z, [-.45,-.08,.28,.56], [.190,.215,.255,.255])
    pad(LE2, [(z, .012, 1.) for z in np.linspace(-.42, .47, 14)], 1.30, back, .030)
    pad(LEA, [(z, .045+.075*abs((z-.04)/.34)**2.6, .82+.22*np.exp(-((z-.08)/.14)**2)) for z in np.linspace(-.30, .38, 17)], 1.05, back, .050)
    T([(-.15,.355,.395,.020),(-.09,.415,.410,.022),(0,.435,.415,.023),(.09,.415,.410,.022),(.15,.355,.395,.020)], LEA, 'spine1', 10, 4); T([(-.14,.330,-.31,.022),(-.08,.375,-.325,.026),(0,.390,-.33,.027),(.08,.375,-.325,.026),(.14,.330,-.31,.022)], LEA, 'spine1', 10, 4)
    for z in (.30, -.21):
        A, q = around(0, .03, z, 40, .31, lo=.55, hi=2*pi-.55); T([(np.sin(a)*(d+.012), .03+np.cos(a)*(d+.012), z, .0125) for a, d in zip(A, q)], LEA, 'spine1', 8, 1, 2.2)
    g = [surf(.10, a)+.018 for a in (.85, 1.15, 1.45)]; T([*[(np.sin(a)*q, .03+np.cos(a)*q, .10, .0095) for a, q in zip((.85, 1.15, 1.45), g)], (.345,-.10,.11,.0095), (.350,-.24,.11,.0095)], LEA, 'spine1', 6, 2); T([(.350,-.235,.11,.009),(.352,-.27,.045,.009),(.352,-.36,.030,.010),(.352,-.375,.11,.011),(.352,-.36,.190,.010),(.352,-.27,.175,.009),(.350,-.235,.11,.009)], BRS, 'spine1', 6, 3)      # stirrups
    T([(.05,.434,.418,.011),(.055,.490,.440,.012),(.058,.505,.450,.004)], BRS, 'spine1', 8, 2)
    # bridle with reins
    for z in (2.52, 2.70):
        A, q = around(0, .80, z, 24, .2, .018, -1.72, 1.72); T([(np.sin(a)*(d+.004), .80+np.cos(a)*(d+.004), z+(.0 if z > 2.6 else .03*np.cos(a)), .0075) for a, d in zip(A, q)], LEA, 'head', 6, 1)
    return out
def part_paint(P, k, c, r):
    n = fbm(P*[34, 34, 34], 3); m = fbm(P*90, 2); st = lambda q, col, rr: (np.where((k == q)[:, None], np.array(col)*(1+n*.55+m*.25)[:, None], c), np.where(k == q, rr, r)); c, r = st(LEA, (.115,.052,.022), .50); c, r = st(LE2, (.300,.215,.130), .85); c, r = st(BRS, (.330,.210,.080), .34); c, r = st(2, (.040,.034,.028), .35); return c, r
def imp(P):
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; w = np.where(z > 2.1, .20, .50); w = np.where(np.linalg.norm(np.c_[x, y, z]-EYE, axis=1) < .05, .06, w); sk = (x > .42) & (z < lead(x)-.09); w = np.where(sk, .62, w); return np.where((y < -.80), .30, w)
def boost(c): return np.where(c[:, 2] > 2.1, 1.9, np.where(np.abs(c[:, 0]) > .5, .72, 1.1))
CUTS = [-.9,-.4,.1,.6,1.0,1.45,1.9]
def skin(a): x, y, z = a.T; return ss(.30, .46, x)*ss(.035, .095, armgap(a))
def armgap(a):
    p = a[:, [0, 2]]; q = np.array([S, E, W, K, F1, F2])[:, [0, 2]]; r = np.array([.06,.05,.03,.02,.005,.0]); d = np.full(len(p), 9.)
    for i in range(5): e = q[i+1]-q[i]; k = np.clip((p-q[i])@e/(e@e), 0, 1); d = np.minimum(d, np.linalg.norm(p-q[i]-k[:, None]*e, axis=1)-(r[i]*(1-k)+r[i+1]*k))
    return d
def folds(P):
    a = mirror(P); x, y, z = a.T; sk = skin(a); body = ss(-.9, -.6, z)*(1-ss(.65, .85, z))*(1-ss(.26, .40, x)); nk = ss(.70, .85, z)*(1-ss(2.05, 2.15, z)); hd = ss(2.1, 2.2, z)
    h = -creases(P, (0,.1,.99), 7, 2.0)*.0060*body; h -= creases(P, (0,.3,.95), 11, 3)*.0070*nk; h -= creases(P, (.9,0,.45), 5.5, .8)*.0016*sk
    return h+(fbm(P*6, 2)*.0050+fbm(P*22, 2)*.0018)*(1-.8*hd)*(1-.92*sk)
def scale_size(P): a = mirror(P); r = np.full(len(P), .0150); r = r*(1-.4*ss(2.1, 2.25, a[:, 2])); r = r*(1+.9*skin(a)); return r*(1-.35*near(a, EYE, .06))
def smooth(P): a = mirror(P); return np.clip(1-.86*skin(a)-.75*ss(2.42, 2.55, a[:, 2]), 0, 1)
def plain(P, N, rnd):
    a = mirror(P); x, y, z = a.T; n1, n2, wob = fbm(P*2.6, 3), fbm(P*11+5, 2), noise(P*1.5+3); sk = skin(a); hd = ss(2.10, 2.22, z); mid = np.interp(z, [-.9,.3,.8,1.1,1.46,1.8,2.1,2.3], [.0,.0,.07,.24,.42,.60,.72,.82]); k = np.clip((y-mid)*3.0+.5+n1*.35, 0, 1.2); k = np.where(x > .30, np.clip(.5+.5*np.sign(N[:, 1])*ss(.05, .4, np.abs(N[:, 1]))+n1*.15, 0, 1), k)
    back, side, belly = np.array([.105,.070,.045]), np.array([.190,.130,.080]), np.array([.330,.245,.155]); dark = np.array([.018,.015,.016]); c = mix(belly, side, ss(.18, .48, k)); c = mix(c, back, ss(.55, .92, k)); fur = fbm(P*[46, 46, 11], 3); c = c*(1+fur*.55)[:, None]
    st = np.sin(z*2*np.pi/.42+wob*3)*.5+.5+n2*.4; c = mix(c, dark, ss(.70, .92, st)*ss(.45, .8, k)*(z > .75)*(1-hd)*0); c = mix(c, np.array([.420,.085,.040]), near(a, (0,.36,1.62), .36)*0)
    # wing skin: warm where light shines through, veins and stiffening fibres, dark bands towards the tip
    ch = np.clip((lead(x)-z)/np.maximum(lead(x)-trail(x), .05), 0, 1); up = ss(-.2, .4, N[:, 1]); w = mix(np.array([.430,.225,.105]), np.array([.260,.115,.062]), up); w = w*(1+n1*.35)[:, None]; q = np.c_[x*2.1+ch*.9, ch*1.5, x*0]; vein = np.zeros(len(P))
    for k_, (fr_, wd, am) in enumerate(((1.7, .030, 1.), (3.9, .045, .55), (8.5, .07, .30))): vein = np.maximum(vein, am*(1-ss(0, wd, np.abs(noise(q*fr_+k_*7.3+noise(P*7)[:, None]*.05)))))
    w = mix(w, np.array([.150,.030,.020]), vein*.62*(1-ch*.35)); fib = np.sin((x*.55+ch*(.6+x*.12))*210)*.5+.5; w = w*(1-.10*fib*ss(.15, .5, ch)+n2*.10)[:, None]; w = mix(w, np.array([.560,.330,.180]), ss(.35, .75, fbm(P*1.7+9, 3)+.35)*.35)
    band = np.sin(ch*9.0+n1*2.4+x*.6)*.5+.5; w = mix(w, dark*2.2, ss(.62, .95, band+n2*.2)*ss(1.6, 3.4, x)*.62); w = mix(w, dark*2, ss(.90, .99, ch+n2*.03)*.75); c = mix(c, w, sk)
    beak = ss(2.42, 2.60, z+n2*.02); bk = mix(np.array([.620,.400,.150]), np.array([.180,.060,.030]), ss(2.95, 3.50, z+n1*.12)); bk = mix(bk, np.array([.420,.130,.050]), ss(.03, .0, np.abs(y-np.interp(z, [2.4,3.6], [.79,.72])))*.35); c = mix(c, bk, beak*hd); cr = ss(.905, .935, y+n2*.006)*ss(2.08, 2.14, z)*(1-ss(2.72, 2.80, z)); c = mix(c, mix(np.array([.560,.060,.030]), np.array([.085,.025,.030]), ss(.3, .8, np.sin(z*26+n1*3)*.5+.5)), cr*hd); c = mix(c, dark, hd*near(a, EYE, .055)*.75)
    v = 1+(rnd-.5)*.22*(1-.8*sk); return np.clip(c*(v*(1+n2*.22))[:, None], .004, .8)
# ---- the painted sheets D08 and D08-2 laid over the sculpt (blattfarbe.py): head and neck from the side, the spread wing from above ----
SIDE = [(3.62,.725,8,193),(3.12,.82,112,143),(3.12,.70,112,174),(2.85,.87,190,113),(2.85,.71,190,164),(2.85,.76,190,143),(3.12,.741,126,160),(2.42,.7745,292,130),(2.30,.778,350,125),(EYE[2],EYE[1],313,93),(2.52,.95,270,78),(2.38,1.03,325,57),(1.16,1.28,530,20),(1.70,1.21,440,31),(1.70,1.115,440,50),(1.95,1.155,392,43),(1.97,1.02,402,74),
    (2.36,.72,300,155),(2.2,.715,345,160),(2.1,.86,402,104),(1.8,.74,425,150),(1.46,.57,460,167),(1.10,.41,495,167),(.8,.25,530,152),(1.8,.50,375,185),(1.46,.31,410,215),(1.1,.13,470,245),(.8,-.05,520,275),(.5,.27,600,152),(.4,-.24,560,282),(0,.24,700,180)]
WING = [(.70,.60,475,133),(.72,1.15,528,126),(.14,.92,505,160),(.66,1.72,566,120),(.40,2.70,622,103),(-.20,3.80,735,150),(-.70,4.35,790,190),(-1.15,4.75,836,246),(-.88,.34,458,272),(-1.05,.70,480,250),(-1.10,1.25,520,232),(-1.06,1.9,570,222),(-.98,2.55,627,218),(-.92,3.2,690,198),(-.95,3.85,745,200),(-1.02,4.35,800,222),(.46,.23,462,153)]
VIEWS_ = {}
def views():
    if not VIEWS_:
        from blattfarbe import View, Tile; import blattkleid as bk; m = lambda n: bk.figure(f'{bk.HERE}/{n}'); VIEWS_.update(side=View('flug-seite.jpg', SIDE, 260, mask=m('flug-seite.jpg')), wing=View('flug-oben.jpg', WING, 180, mask=m('flug-oben.jpg'), even=.2), vein=Tile('flug-haut.jpg', (100,55,310,185), 1.7), fur=Tile('flug-fell.jpg', (60,10,300,135), .42))
    return VIEWS_
def half(P, N): f = np.where(P[:, 0] < 0, -1., 1.)[:, None]*[1, 0, 0]+[0, 1, 1]; return P*f, N*f, f
def parts_of(p): x, y, z = p.T; w = ss(.26, .36, x)*ss(-.20, -.08, y)*(z < 1.0); return w, ss(.72, .95, z)*(1-w)
def paint(P, N, rnd):
    from blattfarbe import grade
    p, n, _ = half(P, N); V = views(); w, s = parts_of(p); x, y, z = p.T; c = plain(P, N, rnd)*V['fur'].colour(p, n); yy = y-.06*np.sign(n[:, 1])*ss(.4, .95, np.abs(n[:, 1])); c = c+(grade(V['side'].colour(z, yy))*(1+(V['fur'].colour(p, n)-1)*.3*(z < 2.1)[:, None])-c)*s[:, None]
    g = grade(V['wing'].colour(z, x))*(1+(V['vein'].colour(p, np.array([[0, 1., 0]])*np.ones_like(p))-1)*.5*skin(p)[:, None])*np.where(n[:, 1] > 0, .82, 1.)[:, None]*[1.06,.90,.82]; return np.clip(c+(g-c)*w[:, None], .004, .8)
def relief(P, N):
    p, n, f = half(P, N); V = views(); w, s = parts_of(p); a = V['side'].slope(p[:, 2], p[:, 1]); b = V['fur'].slope(p, n); v = V['vein'].slope(p, np.array([[0, 1., 0]])*np.ones_like(p))
    return (np.c_[np.zeros(len(p)), a[:, 1], a[:, 0]]*(s*ss(2.0, 2.2, p[:, 2])*(1-near(p, EYE, .06)))[:, None]*.35+b*((1-w)*(p[:, 2] < 2.15)*.5)[:, None]+v*(w*skin(p)*.35)[:, None])*f
GAP = ([2.30,2.42,2.60,2.85,3.12,3.38,3.58], [.778,.7745,.7670,.7600,.7415,.7215,.7090])
def mouth(P, N): x, y, z = mirror(P).T; return ss(2.34, 2.38, z)*(1-ss(3.54, 3.58, z))*(1-ss(.004, .010, np.abs(y-np.interp(z, *GAP))))*ss(.3, .7, np.abs(N[:, 1]))
B = {}
def bones():
    b = lambda n, p, h, t, r: B.__setitem__(n, (p, np.array(h, float), np.array(t, float), r)); b('hips', None, (0,.02,-.35), (0,.02,-.80), .17); b('spine1', 'hips', (0,.02,-.30), (0,.02,.25), .24); b('chest', 'spine1', (0,.03,.28), (0,.06,.66), .24)
    for i in range(4): b(f'neck{i+1}', 'chest' if i == 0 else f'neck{i}', NK[i], NK[i+1], (.13,.095,.082,.078)[i])
    b('head', 'neck4', (0,.80,2.18), (0,.79,3.50), .055); b('jaw', 'head', (0,.770,2.26), (0,.705,3.52), .02)
    for s, n in ((1, '.L'), (-1, '.R')):
        m = lambda p: (p[0]*s, p[1], p[2])
        for nm, pr, h, t, r in (('arm', 'chest', S, E, .07), ('fore', 'arm', E, W, .055), ('hand', 'fore', W, K, .035), ('fing1', 'hand', K, F1, .025), ('fing2', 'fing1', F1, F2, .012), ('thigh', 'hips', LEG[0], LEG[1], .08), ('shin', 'thigh', LEG[1], LEG[2], .045), ('foot', 'shin', LEG[2], LEG[4], .03)): b(nm+n, pr if pr in ('chest', 'hips') else pr+n, m(h), m(t), r)
        for j, u in enumerate(WEB):
            xs = SPAN[j+2][0]; ax = web_axis(xs)*np.array([s, 1, 1])*.12
            for l, c in ((1, .34), (2, .67)): h = np.array([xs*s, ymem(xs, lead(xs)-c*(lead(xs)-trail(xs))), lead(xs)-c*(lead(xs)-trail(xs))]); b(f'web{l}{u}'+n, (u if l == 1 else f'web1{u}')+n, h-ax, h+ax, .01)
    return B
WEB = ('fore', 'hand', 'fing1', 'fing2')
def web_axis(x): e = np.array([.4, 0, float(np.mean([lead(x+.2)-lead(x-.2), trail(x+.2)-trail(x-.2)]))]); return e/np.linalg.norm(e)
SPAN = [(.30,'chest'), (.62,'arm'), (1.25,'fore'), (2.20,'hand'), (3.25,'fing1'), (4.30,'fing2')]
def limit(D, ix, a):
    x, y, z = a.T; g = np.interp(z, *GAP); D[~((y < g) & (z > 2.27)), ix['jaw']] = 9; D[(y <= g) & (z > 2.36), ix['head']] = 9; D[z > 2.30, ix['neck4']] = 9; D[~((z > 2.12)), ix['head']] += .06; cr = (z > 1.05) & (z < 2.3) & (y > .87+(2.2-z)*.18); D[cr] = 9; D[cr, ix['head']] = 0      # the crest turns with the head
    for n, i in ix.items():
        if n[:-2] in ('thigh', 'shin', 'foot'): D[(y > -.02) | (x > .55), i] = 9
        elif x.max() and n[:-2] in ('arm', 'fore', 'hand', 'fing1', 'fing2'): D[y < -.30, i] = 9
    # wing skin follows the arm bones in wide, soft steps along the span; the inner rear corner belongs to the body
    sk = ss(.05, .12, armgap(a))*ss(.20, .32, x)*(np.abs(y-ymem(x, z)) < .06); xs = np.array([q[0] for q in SPAN]); w = np.zeros((len(a), len(SPAN))); u = np.interp(x, xs, np.arange(len(xs))); i0 = np.minimum(u.astype(int), len(xs)-2); fr = u-i0; fr = fr*fr*(3-2*fr); np.put_along_axis(w, i0[:, None], (1-fr)[:, None], 1); np.put_along_axis(w, i0[:, None]+1, fr[:, None], 1); ch = np.clip((lead(x)-z)/np.maximum(lead(x)-trail(x), .05), 0, 1)
    k = ss(.35, .95, ch)*(1-ss(.35, 1.5, x)); w = w*(1-k[:, None]); d = np.full(D.shape, 9.); s1 = np.sign(1.)
    for j, (_, n) in enumerate(SPAN):
        for t in ([''] if n == 'chest' else ['.L', '.R']): ok = np.ones(len(a), bool) if not t else (D[:, ix['arm'+t]] < 8.9) | (x > .2) & (D[:, ix['fing2'+t]] < 8.9); d[:, ix[n+t]] = np.where(ok, -.026*np.log(np.maximum(w[:, j], 1e-6)), 9)
    cw1, cw2 = ss(.28, .42, ch), ss(.60, .74, ch); L0, L1, L2 = 1-cw1, cw1-cw2, cw2
    for j, u in enumerate(WEB):
        for t in ('.L', '.R'):
            base = d[:, ix[u+t]].copy()
            for nm, ww in ((u, L0), ('web1'+u, L1), ('web2'+u, L2)): d[:, ix[nm+t]] = np.where(base < 8.9, base-.026*np.log(np.maximum(ww, 1e-6)), 9)
    for n, i in ix.items():
        if n.startswith('web'): D[:, i] = 9
    d[:, ix['hips']] = np.minimum(d[:, ix['hips']], -.026*np.log(np.maximum(k, 1e-6))); D[:] = np.where(sk[:, None] > .5, d, D)
RIGID = lambda a: a[:, 2] > 2.36
def partid(names, sm, V): return np.zeros(len(V))
# ---- motion ----
def neck(R, up=0, turn=0, head=0): [R.__setitem__(f'neck{i+1}', dict(x=-up*(.40,.32,.18,.10)[i], y=turn*.25)) for i in range(4)]; R['head'] = dict(x=up*.85+head, y=turn*.3); R['jaw'] = dict(x=-.012)
def wing(R, f):
    """f(side name, sign): angles of the five wing bones"""
    for s, m in (('.L', 1), ('.R', -1)):
        for n, (x, y, z) in f(m).items(): R[n+s] = dict(x=x, y=y*m, z=z*m)
def tuck(R, a=1.0, dy=0):
    for s, m in (('.L', 1), ('.R', -1)): R['thigh'+s] = dict(x=.95*a, z=.10*m*a); R['shin'+s] = dict(x=.35*a); R['foot'+s] = dict(x=.9*a)
def beat(R, w, amp, dih=.10, sweep=0, fold=.5):
    v, c = sin(w), cos(w); u = max(0, c)                   # u: on the way up the wing is drawn in a little
    wing(R, lambda m: {'arm': (-.10*c, sweep+.10*u*fold, dih+amp*v), 'fore': (-.05*c, -.16*u*fold, amp*.34*sin(w-.55)), 'hand': (0, .20*u*fold, amp*.30*sin(w-.95)), 'fing1': (-.10*c, .30*u*fold+sweep, amp*.40*sin(w-1.35)-.04), 'fing2': (-.10*c, .12*u*fold, amp*.38*sin(w-1.8)-.04)}); flut(R, lambda j: -.16*amp*cos(w-.5-.3*j)+.03*sin(w*3-j))
def flut(R, f):
    for s, m in (('.L', 1), ('.R', -1)):
        for j, u in enumerate(WEB):
            e = web_axis(SPAN[j+2][0])*np.array([m, 1, 1])
            for l in (1, 2): h = f(j+l*.6)*m*l/2; R[f'web{l}{u}'+s] = dict(q=[*(e*sin(h)), cos(h)])
def flap(t): w = 2*pi*t; R = {}; neck(R, -.52+.05*sin(w+2.2), 0, .02); beat(R, w, .62); tuck(R, 1); R['hips'] = dict(x=-.10+.05*cos(w)); return R, (0, -.13*sin(w-.35), 0)
def glide(t): w = 2*pi*t; R = {}; neck(R, -.54+.02*sin(w), .10*sin(w)); beat(R, w, .025, .13, 0, 0); tuck(R, 1); return R, (0, .02*sin(w), 0)
def dive(t): w = 2*pi*t; R = {}; neck(R, -.60, 0, .05); tuck(R, 1.1); q = .012*sin(w*3); wing(R, lambda m: {'arm': (0, -.34, .16+q), 'fore': (0, .42, .05), 'hand': (0, -.36, -.05+q), 'fing1': (0, -.62, -.06+q), 'fing2': (0, -.26, -.06)}); return R, (0, 0, 0)
def hover(t):      # flares: body steep, broad strokes, legs reaching down
    w = 2*pi*t; R = {}; neck(R, -.62, 0, -.10); beat(R, w, .56, .52, .10, .8); R['hips'] = dict(x=-.62)
    for s in ('.L', '.R'): R['thigh'+s] = dict(x=.25+.05*sin(w)); R['shin'+s] = dict(x=.10); R['foot'+s] = dict(x=.35)
    return R, (0, -.20*sin(w-.35), 0)
H0 = 1.50
def fold(R, a=1., l=0, r=0, up=(0, 0)):
    """stands on its knuckles, the flight finger laid back along the arm"""
    for s, m, st, li in (('.L', 1, l, up[0]), ('.R', -1, r, up[1])):
        arm_to(R, s, (.66, .055+li, .62+st), a)
        R['thigh'+s] = dict(x=-.10); R['shin'+s] = dict(x=.0); R['foot'+s] = dict(x=.10)
from krieger import frame, m2q, q2m, qm
def rot(axis, a): c, s = cos(a), sin(a); return {'x': np.array([[1,0,0],[0,c,-s],[0,s,c]]), 'y': np.array([[c,0,s],[0,1,0],[-s,0,c]]), 'z': np.array([[c,-s,0],[s,c,0],[0,0,1]])}[axis]
def arm_to(R, s, tip, a=1.):
    """upper arm out and back, forearm forward and down, palm down to the ground at `tip` (relative to the body, y from the ground)"""
    sg = 1 if s == '.L' else -1; mr = np.array([sg, 1, 1]); q = [np.array(p)*mr for p in (S, E, W, K, F1, F2)]; l = [np.linalg.norm(q[i+1]-q[i]) for i in range(5)]
    M = q2m(common.quat(R.get('hips', {})))@q2m(common.quat(R.get('spine1', {})))@q2m(common.quat(R.get('chest', {}))); LOC = R['_loc']; hp = B['hips'][1]+LOC; sh = hp+M@(q[0]-B['hips'][1]); T = np.array(tip)*mr
    wr = T+np.array([-.05*sg, l[2]*.985, -.14]); d = wr-sh; D = min(np.linalg.norm(d), (l[0]+l[1])*.995); e = d/np.linalg.norm(d); wr = sh+e*D; ca = (l[0]**2+D*D-l[1]**2)/(2*l[0]*D); pl = np.array([.55*sg, .25, -1.]); pl -= e*(pl@e); pl /= np.linalg.norm(pl); el = sh+e*l[0]*ca+pl*l[0]*np.sqrt(max(0, 1-ca*ca)); kn = wr+(T-wr)/np.linalg.norm(T-wr)*l[2]
    f1 = np.array([.10*sg, .80, -.60]); f1 /= np.linalg.norm(f1); f2 = np.array([-.05*sg, .30, -.95]); f2 /= np.linalg.norm(f2); pts = [sh, el, wr, kn, kn+f1*l[3], kn+f1*l[3]+f2*l[4]]; G = M; up0 = np.array([0, 1., 0])
    for i, n in enumerate(('arm', 'fore', 'hand', 'fing1', 'fing2')):
        a0 = q[i+1]-q[i]; a1 = pts[i+1]-pts[i]; nrm1 = np.array([1.*sg, .25, 0.]); U = frame(a1, nrm1)@frame(a0, up0).T; R[n+s] = dict(q=m2q(G.T@U)); G = U
import common
def pleat(R, a=1., only=None):
    """folds the skin like a fan: two hinges per wing section, one forward, one back"""
    for s, m in (('.L', 1), ('.R', -1)):
        for j, u in enumerate(WEB):
            e = web_axis(SPAN[j+2][0])*np.array([m, 1, 1]); f = a[j] if hasattr(a, '__len__') else a
            for l, g in ((1, 3.0), (2, -3.0)): h = g*f*m/2; R[f'web{l}{u}'+s] = dict(q=[*(e*sin(h)), cos(h)])
def ground(R, lo=0): R['_loc'] = np.array([0, H0-.55+lo, 0])
def stand_(up=0, turn=0, head=0, l=0, r=0, li=(0, 0), lo=0, legs=(0, 0), lift=(0, 0)):
    R = {}; ground(R, .46+lo); R['hips'] = dict(x=-.42); R['spine1'] = dict(x=-.10); neck(R, up+.10, turn, head+.30); fold(R, 1, l, r, li); pleat(R)
    for s, st, lf in (('.L', legs[0], lift[0]), ('.R', legs[1], lift[1])): hind(R, s, -.55+st, lf)
    loc = R.pop('_loc'); return R, tuple(loc)
def hind(R, s, fz, fy):
    """foot flat on the ground at fz"""
    sg = 1 if s == '.L' else -1; mr = np.array([sg, 1, 1]); J = [np.array(p)*mr for p in LEG]; M = q2m(common.quat(R['hips'])); hp = B['hips'][1]+R['_loc']+M@(J[0]-B['hips'][1]); an = np.array([.36*sg, .16+fy, fz-.10]); l1, l2 = np.linalg.norm(J[1]-J[0]), np.linalg.norm(J[2]-J[1]); d = an-hp; D = min(np.linalg.norm(d), (l1+l2)*.997); e = d/np.linalg.norm(d); an = hp+e*D
    pl = np.array([.3*sg, 0, 1.]); pl -= e*(pl@e); pl /= np.linalg.norm(pl); ca = (l1*l1+D*D-l2*l2)/(2*l1*D); kn = hp+e*l1*ca+pl*l1*np.sqrt(max(0, 1-ca*ca)); X = np.array([1., 0, 0]); U = frame(kn-hp, X)@frame(J[1]-J[0], X).T; V = frame(an-kn, X)@frame(J[2]-J[1], X).T; F_ = frame(np.array([0, -.42, 1.]), X)@frame(J[4]-J[2], X).T
    R['thigh'+s] = dict(q=m2q(M.T@U)); R['shin'+s] = dict(q=m2q(U.T@V)); R['foot'+s] = dict(q=m2q(V.T@F_))
def idle(t): w = 2*pi*t; lk = curve(t, (0,0),(.12,.8),(.34,.8),(.46,-.7),(.72,-.7),(.86,0),(1,0)); return stand_(.05+.03*sin(3*w), lk, .03*sin(2*w), lo=.008*sin(3*w))
def walk(t):
    w = 2*pi*t; f = lambda o: (lambda u: (.70*(.5-u/.65), 0) if u < .65 else (.70*((u-.65)/.35-.5), .20*sin(pi*(u-.65)/.35)))((t+o) % 1); a, b, c, d = f(0), f(.5), f(.72), f(.22); return stand_(-.30+.03*sin(2*w), .06*sin(w), 0, a[0], b[0], (a[1], b[1]), .018*sin(2*w), (c[0], d[0]), (c[1], d[1]))
def carry(t): w = 2*pi*t; return stand_(-.62+.03*sin(3*w), .22*sin(w), .02*sin(2*w), lo=.008*sin(3*w))       # with a rider: the neck low, so that the view is free
def crouch(t): w = 2*pi*t; return stand_(-.10, .25*sin(w), .05, .06, .06, (0, 0), -.40+.006*sin(3*w))       # kneels so that the rider can climb up
def roar(t): r = curve(t, (0,0),(.2,1),(.75,1),(1,0)); R, l = stand_(.05+.25*r, .15*sin(t*12)*r, -.35*r, lo=.05*r); R['jaw'] = dict(x=.50*r); return R, l
def snap(t): r = curve(t, (0,0),(.25,-.5),(.45,1),(.6,.8),(1,0)); R = {}; neck(R, -.30-.30*r, 0, .10*r); beat(R, 0, 0, .13, 0, 0); tuck(R, 1-.6*max(0, r)); R['jaw'] = dict(x=.45*curve(t, (0,0),(.25,1),(.40,1),(.50,0),(1,0))); return R, (0, 0, 0)
CLIPS = {'idle': (idle, 180, 4), 'walk': (walk, 40, 1), 'carry': (carry, 180, 4), 'crouch': (crouch, 120, 5), 'flap': (flap, 32, 1), 'glide': (glide, 90, 5), 'dive': (dive, 40, 4), 'hover': (hover, 26, 1), 'roar': (roar, 70, 2), 'snap': (snap, 30, 1)}
CYC = (8.0, 1.077)
VIEWS = {'side': ((11,-1.2,1.6),(0,-.6,.5),50), 'top': ((2.5,.4,13),(0,-.4,0),40), 'front': ((5,-9.5,3.0),(0,-.4,.6),46), 'back': ((3.5,6.0,3.4),(0,-.6,.6),36), 'head': ((1.6,-4.9,1.3),(0,-2.75,.8),60), 'saddle': ((1.6,1.2,1.4),(0,-.15,.15),50), 'stand': ((8.5,-7,2.4),(0,-.7,1.7),36)}
