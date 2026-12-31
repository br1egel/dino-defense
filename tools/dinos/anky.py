"""Ankylosaurus. Axes: x sideways, y up, z forward; hip joint at 0.82. A low, very wide body under keeled bone plates."""
from common import *
NAME, TRIS, LEGZ = 'anky', 24000, .47
LEGS = {'hind': [(.300,.800,-.520), (.400,.500,-.395), (.380,.200,-.555), (.385,.060,-.490)], 'front': [(.345,.690,.480), (.455,.430,.385), (.410,.170,.475), (.410,.055,.520)]}
EYE, EYE_R = (.1360,.742,1.3260), .0185
def axes(q): return join_axis(np.arange(-.010*q, .30, .0048*q), np.arange(.30, .82, .0062*q)), np.arange(-.02, 1.36, .0056*q), join_axis(np.arange(-2.82, .92, .0072*q), np.arange(.92, 1.72, .0044*q))
# the barrel: z, middle height, half width, up, down
BZ = [-2.7,-1.60,-1.15,-.85,-.55,-.20,.15,.45,.70,.90,1.08]; BY = [.500,.560,.640,.700,.740,.745,.730,.705,.690,.700,.715]; BW = [.030,.085,.170,.340,.560,.660,.640,.520,.360,.250,.200]; BU = [.030,.075,.150,.270,.375,.420,.400,.340,.250,.190,.165]; BD = [.030,.080,.150,.230,.330,.390,.370,.320,.240,.185,.165]
ring = lambda z: [np.interp(z, BZ, q) for q in (BY, BW, BU, BD)]
# bone plates: angle from the ridge, first z, last z, count, half length, half width, height
ROWS = [(.16,-1.02,.42,9,.074,.056,.046),(.50,-.98,.46,8,.092,.074,.060),(.86,-.93,.50,8,.100,.082,.066),(1.20,-.86,.52,7,.108,.082,.070),(1.50,-.78,.50,6,.100,.070,.062)]
PL = []
for j, (th, a, e, n, l, w, h) in enumerate(ROWS):
    for i in range(n): z = a+(e-a)*i/(n-1)+(.035 if j % 2 else 0); q = .62+.38*np.sin(np.pi*np.clip((z+1.15)/1.95, 0, 1)); PL.append((z, th, l*q*1.12*(1+.16*np.sin(i*7.3+j*2.1)), w*q*.90*(1+.14*np.sin(i*5.1+j*4.7)), h*q*.62))
for z, k in ((.665,1.0),(.850,.82)):                                                                    # two half rings on the neck
    for th in (.24,.72,1.18): PL.append((z, th, .070*k, .064*k, .052*k))
for i in range(7): z = -1.20-i*.135; k = 1-i*.10; PL += [(z, .42, .050*k, .040*k, .034*k), (z, 1.30, .058*k, .036*k, .036*k)]
def plates(P):
    """Height of the nearest plate at P and how much it is plate (1) rather than skin (0), and the relative radius."""
    a = mirror(P); x, y, z = a.T; H = np.zeros(len(P)); M = np.zeros(len(P)); Rr = np.full(len(P), 9.); by, bw, bu, bd = ring(z); th = np.arctan2(x/bw, (y-by)/bu); wob = 1+.10*noise(P*9+3)
    for pz, pt, l, w, h in PL:
        i = np.where(np.abs(z-pz) < l*1.8)[0]
        if not len(i): continue
        _, w0, u0, _ = ring(pz); da = (th[i]-pt)*np.hypot(w0*np.cos(pt), u0*np.sin(pt)); dz = z[i]-pz; back = dz+l*.18; r = np.sqrt((dz/l)**2+(da/w)**2)*wob[i]; ok = np.hypot(x[i]/w0, (y[i]-by[i])/u0) > .72; r = np.where(ok, r, 9)
        keel = (.72*np.clip(1-np.abs(da)/(w*.34), 0, 1)+.28*np.clip(1-np.abs(da)/w, 0, 1))*np.clip(np.where(back < 0, 1+back/(l*.80), 1-back/(l*1.18)), 0, 1)**.55; e = h*(np.clip((1.02-r)/.10, 0, 1)*.34+.85*keel)*(r < 1.02); m = 1-ss(.92, 1.06, r); b = r < Rr[i]; H[i] = np.maximum(H[i], e); M[i] = np.maximum(M[i], m); Rr[i] = np.where(b, r, Rr[i])
    k = ss(.40, .52, y); return H*k, M*k, Rr
def shapes(f):
    L, C, H = f.loft, f.cap, f.chain
    L([(0,*[float(v) for v in (ring(z)[0], z, ring(z)[1], ring(z)[2], ring(z)[3])]) for z in (-1.15,-.85,-.55,-.20,.15,.45,.70,.90,1.08)], .06, n=2.25)
    L([(0,*[float(v) for v in (ring(z)[0], z, ring(z)[1]*1.05, ring(z)[2], ring(z)[3])]) for z in (-.95,-1.15,-1.40,-1.65,-1.95,-2.25,-2.42)], .05)
    # tail club: two big lobes, a small one behind
    C((.085,.512,-2.42),(.105,.508,-2.54), .098, .112, .05); C((0,.520,-2.36),(0,.512,-2.60), .085, .080, .05); C((.040,.508,-2.66),(.030,.508,-2.70), .058, .050, .04)
    H([(.250,.840,-.70,.13),(.330,.760,-.50,.15),(.330,.700,-.30,.12)], .10); H([(.300,.760,.35,.12),(.345,.690,.48,.13),(.260,.580,.58,.11)], .09); H([(.050,.470,.52,.10),(.110,.480,.62,.09)], .08)
    L([(.290,.900,-.560,.150,.170,.200),(.350,.740,-.510,.155,.200,.210),(.390,.600,-.430,.135,.165,.165),(.400,.490,-.395,.112,.125,.130)], .07, front=True)
    L([(.400,.500,-.390,.108,.112,.130),(.394,.390,-.450,.098,.094,.118),(.384,.270,-.525,.086,.080,.094),(.380,.190,-.555,.086,.080,.086),(.384,.100,-.525,.102,.108,.096),(.385,.030,-.505,.120,.130,.110)], .04, front=True)
    L([(.330,.760,.460,.125,.145,.160),(.400,.610,.440,.122,.130,.145),(.448,.490,.405,.106,.108,.122),(.455,.420,.385,.098,.098,.110)], .07, front=True)
    L([(.455,.440,.384,.096,.096,.108),(.440,.335,.410,.086,.082,.090),(.415,.220,.456,.076,.072,.076),(.410,.160,.476,.078,.074,.074),(.410,.085,.495,.094,.094,.082),(.410,.030,.505,.108,.114,.094)], .035, front=True)
    for (cx, cz, r, n, e) in ((.385,-.430,.036,3,.112), (.410,.555,.032,5,.100)):
        for i in range(n): a = np.radians(np.linspace(-52, 52, n)[i]); x, z = cx+e*np.sin(a), cz-.07+e*1.10*np.cos(a); C((x,.052,z-.012), (x+.010*np.sin(a),.034,z+.012), r, r*.86, .016)
    # head: a broad, flat triangle with a blunt beak
    L([(0,.725,.98,.170,.150,.150),(0,.735,1.12,.205,.120,.130),(0,.728,1.22,.208,.112,.118),(0,.712,1.32,.182,.104,.100),(0,.690,1.42,.142,.094,.082),(0,.665,1.51,.108,.078,.064),(0,.640,1.575,.078,.052,.046),(0,.625,1.610,.045,.026,.026)], .04, n=2.7)
    H([(.150,.805,1.12,.050),(.205,.830,1.055,.040),(.252,.852,.985,.024),(.280,.866,.935,.006)], .04); H([(.165,.660,1.17,.050),(.215,.625,1.12,.036),(.255,.592,1.070,.020),(.276,.575,1.035,.005)], .04)   # horns at the back corners
    H([(.120,.800,1.24,.036),(.142,.792,1.310,.030),(.128,.775,1.375,.022)], .035); H([(.130,.660,1.28,.040),(.105,.640,1.42,.034)], .035)
    keep = f.G; f.G = np.full_like(keep, 9)
    L([(0,.640,1.05,.150,.075,.085),(0,.600,1.18,.158,.055,.075),(0,.580,1.32,.136,.046,.060),(0,.570,1.44,.104,.040,.048),(0,.566,1.53,.074,.034,.038),(0,.566,1.580,.040,.020,.022)], .02, n=2.4); jaw = f.G; f.G = keep; f.join(jaw, .014)
    C((.185,.752,1.336),(.142,.742,1.327), .022, .019, .013, 'sub'); C(EYE, EYE, EYE_R-.002, EYE_R-.002, .001)
    ex, ey, ez = EYE; lid = lambda up: [(ex+EYE_R*.55*c, ey+EYE_R*np.sin(a), ez+s*EYE_R*1.1, r) for s, a, c, r in ((-1.15,.1*up,.4,.0066),(-.6,.62*up,1.1,.0074),(0,.88*up,1.2,.0078),(.6,.60*up,1.1,.0072),(1.2,-.1,.4,.0062))]; H(lid(1), .010); H(lid(-.95), .010)
    C((.088,.690,1.545),(.060,.682,1.550), .017, .013, .012, 'sub')
SPK = [(-.92,1.66,.105,.040),(-.70,1.66,.135,.048),(-.46,1.66,.150,.052),(-.20,1.66,.150,.054),(.06,1.66,.155,.054),(.30,1.66,.165,.054),(.50,1.62,.150,.048)]
def parts():
    out = []
    for z, th, l, r in SPK:                                                                             # flat spikes along the flank
        y, w, u, d = ring(z); p = np.array([w*np.sin(th)*.96, y+u*np.cos(th), z]); d = np.array([.86, -.02, -.42 if z < .2 else .10]); d /= np.linalg.norm(d); b = 'hips' if z < -.45 else 'spine1' if z < -.05 else 'spine2' if z < .28 else 'chest'
        P, T = tube([(*(p-d*.05), r), (*(p+d*l*.30), r*.86), (*(p+d*l*.70+[0,.006,0]), r*.50), (*(p+d*l+[0,.016,0]), r*.06)], 10, 3); c = p[2]+(P@d-p@d)*d[2]; P[:, 2] = c+(P[:, 2]-c)*1.45; P[:, 1] = p[1]+(P[:, 1]-p[1])*.62; out.append((P, T, 5, b))
    for (cx, cz, r, n, e, b) in ((.385,-.430,.034,3,.112,'toe_h'), (.410,.555,.028,5,.100,'toe_f')):
        for i in range(n): a = np.radians(np.linspace(-52, 52, n)[i]); s, c = np.sin(a), np.cos(a); x, z = cx+e*s, cz-.07+e*1.1*c; out.append((*tube([(x,.052,z-.004,r),(x+.020*s,.040,z+.020*c,r*.95),(x+.034*s,.022,z+.036*c,r*.62),(x+.038*s,.012,z+.040*c,r*.2)], 8, 1, 1.0), 2, b))
    out.append((*ball(EYE, EYE_R, 14, 8), 3, 'head')); return out
def part_paint(P, k, c, r):
    n = fbm(P*[34, 34, 12], 3); m = mirror(P); t = ss(.60, .80, m[:, 0]); horn = mix(np.array([.105,.082,.054])*(1+n*.8)[:, None], np.array([.300,.235,.150])*(1+n*.5)[:, None], t); c = np.where((k == 5)[:, None], horn, c); return c, np.where(k == 5, .52, r)
def imp(P): x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; w = np.where(z > 1.0, .28, .50); w = np.where(plates(P)[1] > .05, .30, w); w = np.where(np.linalg.norm(np.c_[x, y, z]-EYE, axis=1) < .05, .06, w); w = np.where(y < .16, .40, w); return np.where((y < .50) & (y > .30), .7, w)
def boost(c): return np.where((c[:, 2] > 1.0) & (c[:, 1] > .4), 1.6, 1.)
CUTS = [-1.7,-1.1,-.55,.0,.45,.98]
def folds(P):
    a = mirror(P); x, y, z = a.T; h, m, _ = plates(P); free = 1-m; body = ss(-1.1, -.8, z)*(1-ss(.8, .95, z)); head = ss(1.0, 1.08, z)
    h = h+(fbm(P*16, 2)*.0062-creases(P*[1,1,1], (0,.1,.99), 60, 9)*.0014)*m
    g = np.zeros(len(P)); g -= creases(P, (0,.2,.98), 15, 4)*.0060*body*free; g -= creases(P+4, (0,.8,.55), 20, 6)*.0030*body*free; g -= creases(P, (0,.1,.99), 20, 4)*.0060*ss(.62, .72, z)*(1-head)*free
    for c, d, r, k in ((LEGS['hind'][1],(0,.9,.4),.20,.0080),(LEGS['hind'][2],(0,.95,.3),.14,.0068),(LEGS['front'][1],(0,.9,.4),.17,.0074),(LEGS['front'][2],(0,.95,.3),.12,.0062),((.38,.55,-.15),(0,.4,.9),.24,.0085),((.36,.55,.25),(0,.4,.9),.20,.0080)): g -= creases(P, d, 19, 5)*k*near(a, c, r)
    leg = 1-ss(.40, .55, y); g -= creases(P+9, (0,.95,.2), 15, 5)*.0036*leg*(z < .95)*(z > -1.1); g -= creases(P, (0,.5,.85), 32, 11)*.0026*head*near(a, EYE, .10)
    # small studs between the plates
    s = P*17.0; c = np.floor(s)+.5; st = np.linalg.norm(s-c-.28*np.stack([noise(c*3.7+q) for q in (1, 9, 17)], 1), axis=1); g += (1-ss(.14, .34, st))*.0085*free*body*ss(.52, .66, y)
    return h+g+(fbm(P*9, 2)*.0055+fbm(P*24, 2)*.0028)*(1-.6*head)*free
def scale_size(P):
    a = mirror(P); x, y, z = a.T; m = plates(P)[1]; r = np.full(len(P), .0085); r = r*(1-.28*(1-ss(.3, .5, y))); head = ss(1.0, 1.10, z); top = ss(.70, .76, y+(z-1.3)*.18); r = r*(1-head)+head*(.0070+.0170*top)
    r = np.where(m > .3, .0050, r); r = np.where((z < -2.30), .012, r); return r*(1-.45*near(a, EYE, .05))
def paint(P, N, rnd):
    a = mirror(P); x, y, z = a.T; n1, n2, wob = fbm(P*3.0, 3), fbm(P*11.0+5, 2), noise(P*1.7+3); h, m, r = plates(P); head = ss(1.0, 1.10, z)
    by, bw, bu, bd = ring(z); k = np.clip((y-by+bd*.55)/(bu+bd*.55)+n1*.22, 0, 1.2); back, side, belly = np.array([.075,.056,.034]), np.array([.150,.112,.066]), np.array([.300,.240,.155]); dark = np.array([.026,.021,.016]); rust = np.array([.170,.074,.032])
    c = mix(belly, side, ss(.02, .30, k)); c = mix(c, back, ss(.45, .9, k)); c = mix(c, rust, (ss(.30, .5, k)*(.25+n1)).clip(0, .45)); st = np.sin(z*2*np.pi/.42+wob*4)*.5+.5+n2*.4; c = mix(c, dark, ss(.76, .95, st)*ss(.4, .6, k)*.45*(1-head))
    horn = mix(np.array([.118,.088,.054]), np.array([.270,.212,.132]), ss(.30, .95, h/.040+n2*.45)); horn = mix(horn, np.array([.080,.062,.042]), ss(.55, 1.0, r+n2*.12)*.75); horn = mix(horn, np.array([.075,.085,.040]), ss(.15, .45, noise(P*6+30))*.30); c = mix(c, horn, m)
    c = mix(c, dark, (1-m)*(1-ss(1.05, 1.28, r))*.45*ss(.40, .52, y))
    c = mix(c, np.array([.170,.135,.088]), head*ss(.70, .76, y+(z-1.3)*.18)*.7); c = mix(c, dark, head*near(a, EYE, .055)*.70); beak = ss(1.50, 1.56, z+n2*.02); c = mix(c, np.array([.070,.056,.040]), beak*.9); hr = head*ss(.205, .245, x); c = mix(c, np.array([.300,.245,.165]), hr)
    club = 1-ss(-2.36, -2.26, z+n2*.03); c = mix(c, np.array([.180,.145,.098])*(1+n1*.6)[:, None], club*.85); c = mix(c, np.array([.070,.055,.038]), (1-ss(.08, .32, y))*.7*(z > -1.2))
    v = 1+(rnd-.5)*.34*(1-.6*m); v = np.where((rnd > .96) & (m < .3), 1.35, v); return np.clip(c*(v*(1+n2*.34))[:, None], .004, .8)
GAP = ([1.10,1.20,1.32,1.44,1.53,1.60], [.640,.632,.620,.606,.596,.592])
def mouth(P, N): x, y, z = mirror(P).T; g = np.interp(z, *GAP); return ss(1.18, 1.22, z)*(1-ss(1.56, 1.59, z))*(1-ss(.008, .018, np.abs(y-g)))*ss(.25, .6, np.abs(N[:, 1]))*ss(.010, .025, np.interp(z, [1.18,1.32,1.45,1.57], [.165,.140,.105,.05])-x)
B = {}
def bones():
    b = lambda n, p, h, t, r: B.__setitem__(n, (p, np.array(h, float), np.array(t, float), r))
    b('hips', None, (0,.74,-.50), (0,.70,-.90), .30); b('spine1', 'hips', (0,.74,-.50), (0,.75,-.10), .42); b('spine2', 'spine1', (0,.75,-.10), (0,.72,.24), .42); b('chest', 'spine2', (0,.72,.24), (0,.69,.60), .32)
    b('neck1', 'chest', (0,.69,.66), (0,.71,.92), .18); b('head', 'neck1', (0,.72,.98), (0,.66,1.56), .13); b('jaw', 'head', (0,.625,1.10), (0,.560,1.57), .045)
    t = [(0,.655,-.98),(0,.615,-1.28),(0,.570,-1.58),(0,.535,-1.90),(0,.515,-2.22),(0,.510,-2.66)]
    for i in range(5): b(f'tail{i+1}', 'hips' if i == 0 else f'tail{i}', t[i], t[i+1], (.16,.10,.065,.045,.05)[i])
    legs(b, LEGS, (.14,.095,.085,.085), (.12,.088,.074,.074)); return B
def limit(D, ix, a): x, y, z = a.T; g = np.interp(z, *GAP); up = (y > g) | (z > 1.590); D[up | (z < 1.04), ix['jaw']] = 9; D[~up & (z > 1.16), ix['head']] = 9; D[(y <= g) & (z > 1.16), ix['neck1']] = 9
RIGID = lambda a: (a[:, 2] > 1.06) | (a[:, 2] < -2.30)
def partid(names, sm, V):
    x, y, z = V.T; p = np.zeros(len(V)); lg = {2: sm(lambda q: q.endswith('.R')), 3: sm(lambda q: q.endswith('.L'))}
    for q, w in lg.items(): k = w*ss(.74, .50, y); p = np.where(w > .05, q-(1-k)*.45, p)
    w = ss(.70, 1.0, z); p = np.where((w > 0) & (y > .35), 1-(1-w)*.45, p); return np.where((z < -.80) & (y > .38) & (np.maximum(lg[2], lg[3]) < .4), 4, p)
# ---- motion ----
def neck(R, a, turn=0, roll=0): R['neck1'] = dict(x=a*.5, y=turn*.5, z=roll*.4); R['head'] = dict(x=a*.5, y=turn*.5, z=roll*.6)
def tail(R, ph, amp, lift=0): [R.__setitem__(f'tail{i+1}', dict(y=amp*(.5+.2*i)*sin(ph-i*.6), x=lift/5)) for i in range(5)]
def walk(t): w = 2*pi*t; R = {}; loc = (.014*sin(w), -.014+.008*cos(2*w), 0); R['hips'] = dict(y=.05*sin(w), z=.040*sin(w)); R['spine2'] = dict(y=-.05*sin(w), z=-.03*sin(w)); neck(R, .08+.05*sin(2*w+.6), .07*sin(w+.5)); R['jaw'] = dict(x=-.02); tail(R, w, .14, -.10); gait(R, LEGS, loc, t, .36, .66, .08, {'hind.L':0,'front.L':.25,'hind.R':.5,'front.R':.75}); return R, loc
def run(t): w = 2*pi*t; R = {}; loc = (.010*sin(w), -.020+.034*cos(2*w+.4), .015*sin(2*w)); R['hips'] = dict(x=.02+.03*sin(2*w), y=.07*sin(w), z=.045*sin(w)); R['spine2'] = dict(x=-.03*sin(2*w), y=-.06*sin(w)); R['chest'] = dict(x=.02-.03*sin(2*w+.5), z=-.05*sin(w)); neck(R, .02+.06*sin(2*w+1), .05*sin(w), .03*sin(w)); R['jaw'] = dict(x=.03); tail(R, w, .15, -.30); gait(R, LEGS, loc, t, .50, .46, {'hind': .13, 'front': .12}, {'hind.L':0,'front.R':.06,'hind.R':.5,'front.L':.56}, .8); return R, loc
def idle(t): w = 2*pi*t; br = sin(2*w); R = {}; loc = (0, -.008+.004*br, 0); R['spine2'] = dict(x=.006*br); neck(R, .05*sin(w+1), .24*sin(w)+.08*sin(3*w), .04*sin(w)); R['jaw'] = dict(x=-.02+.02*br); tail(R, 2*w, .17); stand(R, LEGS, loc); return R, loc
def graze(t): w = 2*pi*t; R = {}; loc = (0, -.030, .01); R['chest'] = dict(x=.08); neck(R, .45+.04*sin(2*w), .24*sin(w), .05*sin(w)); R['jaw'] = dict(x=.03+.05*sin(12*w)); tail(R, 2*w+1, .16); stand(R, LEGS, loc); return R, loc
def daze(t): w = 2*pi*t; R = {}; loc = (.040*sin(w), -.030+.008*cos(2*w), 0); R['hips'] = dict(z=-.04*sin(w)); neck(R, .22+.05*sin(2*w), .16*sin(w+.8), .15*sin(w+.3)); R['jaw'] = dict(x=.03); tail(R, w, .10, .1); stand(R, LEGS, loc); return R, loc
def bite(t):
    """The weapon is the tail: the animal wheels round and lashes the club at whoever stands in front."""
    y = curve(t, (0,0),(.12,-.22),(.46,2.05),(.60,2.15),(1,0)); lag = curve(t, (0,0),(.14,.30),(.30,-1.30),(.42,-.50),(.52,1.75),(.64,1.30),(1,0)); R = {}; q = curve(t, (0,0),(.3,1),(.6,1),(1,0)); loc = (.38*q*sin(y)*.5, -.030*q, -.10*q); R['hips'] = dict(y=y, z=.05*q); R['spine2'] = dict(y=.10*q); neck(R, .10*q, -.35*curve(t, (0,0),(.2,1),(.7,1),(1,0))); R['jaw'] = dict(x=.06*q)
    for i in range(5): R[f'tail{i+1}'] = dict(y=lag*(.16+.03*i), x=-.05*q)
    gait(R, LEGS, loc, t*2, .10*q+1e-4, .5, .09*q, {'hind.L':0,'front.R':.1,'hind.R':.5,'front.L':.6}); return R, loc
def roar(t): r = curve(t, (0,0),(.20,1),(.70,1),(1,0)); q = sin(t*2*pi*11)*.012*r; R = {}; loc = (0, -.01*r, -.03*r); R['chest'] = dict(x=-.05*r); neck(R, -.26*r+q, .22*sin(t*4*pi)*r, .12*sin(t*4*pi)*r); R['jaw'] = dict(x=.30*r+q); tail(R, t*14, .30*r+.05, -.25*r); stand(R, LEGS, loc); return R, loc
def die(t): R = {}; neck(R, .20, .12); tail(R, .5, .15, .2); R['jaw'] = dict(x=.10); fold(R, .30); return R, (0, 0, 0)
CLIPS = {'idle': (idle, 120, 4), 'graze': (graze, 180, 3), 'walk': (walk, 32, 1), 'run': (run, 20, 1), 'bite': (bite, 40, 1), 'roar': (roar, 60, 2), 'die': (die, 1, 1), 'daze': (daze, 80, 4)}
CYC = (.50/.46, .36/.66)
VIEWS = {'side': ((6.6,.0,1.3),(0,.4,.55),56), 'front': ((2.4,-4.0,1.65),(0,-.10,.60),50), 'head': ((1.45,-2.75,1.25),(.03,-1.12,.70),62), 'back': ((3.4,3.6,2.4),(0,.5,.55),46)}
