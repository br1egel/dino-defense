"""Plesiosaur of the lakes. Axes: x sideways, y up, z forward; middle of the body at 0.30. In the game one unit is 2.0 m."""
from common import *
NAME, TRIS, LEGZ, HIP = 'plesio', 17000, .45, .40
LEGS = {'hind': [(.150,.270,-.430), (.300,.245,-.480), (.480,.225,-.580), (.660,.210,-.700)], 'front': [(.185,.265,.430), (.360,.240,.380), (.580,.215,.270), (.800,.195,.110)]}
NK = [(0,.320,.640),(0,.340,.850),(0,.362,1.060),(0,.385,1.265),(0,.408,1.460),(0,.430,1.650),(0,.450,1.830),(0,.462,1.960)]
EYE, EYE_R = (.0480,.4950,2.0500), .0110
def axes(q): return join_axis(np.arange(-.005*q, .11, .0036*q), np.arange(.11, .92, .0062*q)), np.arange(.04, .58, .0040*q), join_axis(np.arange(-1.52, 1.86, .0070*q), np.arange(1.86, 2.36, .0036*q))
def shapes(f):
    L, C, H = f.loft, f.cap, f.chain
    L([(0,.295,-.82,.085,.085,.085),(0,.298,-.62,.165,.130,.130),(0,.300,-.35,.250,.168,.170),(0,.302,-.05,.285,.182,.185),(0,.305,.22,.275,.175,.182),(0,.312,.46,.215,.150,.160),(0,.320,.66,.140,.118,.130),(0,.330,.80,.104,.098,.106)], .05, n=2.15)
    L([(*p, r, r*1.06, r*1.10) for p, r in zip(NK, (.128,.092,.076,.066,.058,.052,.048,.046))], .05)
    L([(0,.296,-.72,.115,.105,.105),(0,.294,-.95,.070,.076,.076),(0,.296,-1.18,.042,.048,.048),(0,.300,-1.42,.010,.014,.014)], .05)      # no tail fin, as on the sheet
    H([(0,.440,-.50,.030),(0,.462,-.10,.034),(0,.452,.25,.034),(0,.420,.55,.030)], .07); H([(.130,.300,.36,.085),(.190,.275,.42,.070)], .08); H([(.110,.290,-.38,.080),(.160,.272,-.42,.062)], .08)
    # flippers: long blades, thick in front and thin behind
    for g, st in (('front', [(.150,.268,.430,.095,.062,.060),(.270,.254,.410,.092,.044,.042),(.400,.236,.362,.094,.030,.028),(.540,.220,.296,.086,.021,.020),(.680,.206,.212,.066,.014,.013),(.800,.196,.120,.040,.009,.008),(.860,.192,.064,.012,.005,.005)]), ('hind', [(.120,.272,-.420,.085,.056,.054),(.220,.256,-.448,.082,.038,.036),(.330,.242,-.496,.082,.026,.024),(.450,.228,-.562,.074,.018,.017),(.570,.216,-.640,.056,.012,.011),(.670,.208,-.715,.034,.008,.007),(.715,.205,-.752,.010,.005,.005)])): L([(*q[:3], q[3]*w, *q[4:]) for q, w in zip(st, (1.1, 1.15, 1.25, 1.4, 1.5, 1.4, 1.))], .05, side=[-.45, 0, 1.])      # broad blades
    # small flat head
    L([(0,.465,1.930,.045,.044,.048),(0,.478,1.995,.055,.040,.036),(0,.480,2.060,.057,.038,.026),(0,.470,2.130,.049,.031,.020),(0,.458,2.200,.040,.024,.017),(0,.449,2.262,.031,.018,.015),(0,.444,2.302,.016,.010,.010)], .025, n=2.35)
    keep = f.G; f.G = np.full_like(keep, 9); L([(0,.436,1.960,.048,.018,.030),(0,.428,2.030,.052,.016,.024),(0,.425,2.110,.044,.012,.018),(0,.423,2.190,.036,.010,.015),(0,.421,2.248,.027,.009,.013),(0,.420,2.282,.014,.006,.008)], .01, n=2.4); jaw = f.G; f.G = keep; f.join(jaw, .008)
    H([(.040,.514,2.005,.014),(.046,.512,2.045,.014),(.040,.500,2.095,.010)], .014); C((.066,.497,2.053),(.054,.496,2.051), .0140, .0125, .008, 'sub'); C(EYE, EYE, EYE_R-.001, EYE_R-.001, .0008)
    ex, ey, ez = EYE; lid = lambda up: [(ex+EYE_R*.5*c, ey+EYE_R*np.sin(a), ez+s*EYE_R*1.1, r) for s, a, c, r in ((-1.15,.1*up,.4,.0036),(-.6,.62*up,1.1,.0041),(0,.88*up,1.2,.0044),(.6,.60*up,1.1,.0040),(1.2,-.1,.4,.0034))]; H(lid(1), .006); H(lid(-.95), .006); C((.024,.486,2.160),(.014,.482,2.158), .0065, .005, .005, 'sub')
def parts():
    out = [(*ball(EYE, EYE_R, 14, 8), 3, 'head')]; e = lambda z: np.interp(z, [2.02,2.13,2.20,2.262,2.295], [.053,.046,.038,.029,.014])
    for i, z in enumerate(np.arange(2.070, 2.295, .0225)): b = (1, .7, 1.25)[i % 3]*(1+.35*(z > 2.18)); x = e(z); out.append((*tube([(x*.90,.440,z,.0044),(x*1.14,.431,z+.007,.0034),(x*1.30,.440-.017*b,z+.015,.0006)], 6, 1), 4, 'head'))
    for i, z in enumerate(np.arange(2.081, 2.272, .0225)): b = (.8, 1.2, .7)[i % 3]*(1+.35*(z > 2.18)); x = e(z)*.93; out.append((*tube([(x*.88,.430,z,.0042),(x*1.15,.439,z+.007,.0032),(x*1.32,.430+.0175*b,z+.015,.0006)], 6, 1), 4, 'jaw'))
    return out
def part_paint(P, k, c, r): t = k == 4; return np.where(t[:, None], np.array([.40,.34,.23]), c), np.where(t, .26, r)
def imp(P): x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; w = np.where(z > 1.90, .16, .50); w = np.where(np.linalg.norm(np.c_[x, y, z]-EYE, axis=1) < .04, .06, w); return np.where((z > .75) & (w > .4), .32, np.where(x > .30, .42, w))
def boost(c): return np.where(c[:, 2] > 1.9, 2.8, np.where(c[:, 2] > .8, 1.25, 1.))
CUTS = [-.9,-.4,.1,.6,1.0,1.45,1.9]
def folds(P):
    a = mirror(P); x, y, z = a.T; body = ss(-.9, -.6, z)*(1-ss(.6, .75, z)); nk = ss(.62, .78, z)*(1-ss(1.88, 1.95, z)); hd = ss(1.92, 2.0, z); fl = ss(.28, .36, x); h = -creases(P, (0,.1,.99), 9, 2.2)*.0038*body*(1-fl); h -= creases(P, (0,.2,.98), 21, 4)*.0032*nk; h -= creases(P+2, (.35,0,.95), 26, 3)*.0026*fl
    for g in LEGS: h -= creases(P, (1,.1,.2), 24, 6)*.0050*near(a, (LEGS[g][0][0]+.09, LEGS[g][0][1], LEGS[g][0][2]), .13)
    return h+(fbm(P*8, 2)*.0034+fbm(P*24, 2)*.0010)*(1-.9*hd)*(1-.6*fl)
def scale_size(P): a = mirror(P); x, y, z = a.T; r = np.full(len(P), .0068); r = r*(1-.22*ss(.28, .5, x)); r = r*(1-.45*ss(1.88, 1.98, z)); return r*(1-.35*near(a, EYE, .035))
def plain(P, N, rnd):
    a = mirror(P); x, y, z = a.T; n1, n2, wob = fbm(P*3.4, 3), fbm(P*12.0+5, 2), noise(P*1.8+3); mid = np.interp(z, [-1.4,.3,.8,1.3,1.9,2.3], [.30,.30,.33,.385,.455,.445]); half = np.interp(z, [-1.4,-.9,-.3,.3,.8,1.9,2.3], [.03,.09,.17,.17,.10,.050,.030]); fl = ss(.28, .36, x); k = np.clip((y-mid)/half*.5+.5+n1*.20, 0, 1.2); k = k*(1-fl)+fl*(.5+.5*np.sign(N[:, 1])*ss(.1, .5, np.abs(N[:, 1])))
    back, side, belly = np.array([.014,.034,.044]), np.array([.045,.090,.095]), np.array([.460,.450,.360]); dark = np.array([.008,.016,.020]); c = mix(belly, side, ss(.22, .44, k)); c = mix(c, back, ss(.48, .86, k)); sp = noise(P*[9, 9, 6]+21)+n2*.25; c = mix(c, np.array([.150,.200,.165]), ss(.20, .34, sp)*ss(.42, .60, k)*.60); st = np.sin(z*2*np.pi/.19+wob*3.5)*.5+.5+n2*.35; c = mix(c, dark, ss(.66, .90, st)*ss(.36, .60, k)*(z > .5)*.70); c = mix(c, dark, fl*ss(.45, .80, x)*.45*(k > .4))
    hd = ss(1.92, 2.0, z); c = mix(c, np.array([.260,.130,.030]), hd*ss(.505, .515, y+n2*.004)*(1-ss(2.08, 2.16, z))*.35); c = mix(c, dark, hd*near(a, EYE, .035)*.65); v = 1+(rnd-.5)*.26; v = np.where(rnd > .97, 1.3, v); return np.clip(c*(v*(1+n2*.28))[:, None], .003, .8)
# ---- the painted sheet laid over the sculpt, the form bent into its outline (blattkleid.py) ----
SIDE = [(2.3, 0.436, 22, 78), (2.053, 0.498, 107, 50), (2.0, 0.52, 170, 28), (1.796, 0.494, 250, 18), (1.4, 0.465, 370, 50), (1.016, 0.441, 560, 150), (0.8, 0.448, 680, 167), (0.392, 0.491, 860, 128), (0.008, 0.508, 960, 112), (-0.52, 0.472, 1130, 140), (-0.808, 0.4, 1250, 180), (-1.424, 0.28, 1597, 255), (-1.0, 0.237, 1400, 272), (-0.52, 0.167, 1250, 290), (0.008, 0.119, 950, 327), (0.392, 0.136, 820, 318), (0.8, 0.22, 680, 300), (1.016, 0.268, 560, 245), (1.4, 0.34, 380, 120), (1.796, 0.4, 220, 75), (2.288, 0.412, 30, 88), (2.024, 0.407, 140, 82), (2.18, 0.431, 75, 70)]
KLEID = dict(pic='plesio-seite.jpg', legs=[(560,240,935,378),(1085,225,1380,378)])
import blattkleid;  _K = []               # the form stays: the swimming neck is raised by the motion _K = []
def kleid():
    if not _K: _K.append(blattkleid.Kleid(NAME, KLEID['pic'], 'plesio-haut.jpg', (4,4,86,76), .30, plain, EYE, roll=.18, clones=[(735,245,890,345,140,0),(1095,240,1300,330,-170,0)],
        flat=('plesio-oben.jpg', [(.063,.866,394,20),(.37,.6,322,50),(.15,.54,372,60),(.56,.185,300,90),(.27,.27,343,78),(-.753,.715,586,16),(-.56,.588,520,28),(-.68,.49,552,55),(-.36,.27,468,72),(-.58,.216,508,84),(2.31,0,8,127),(2,0,60,127),(2,.05,60,114),(1,0,245,127),(1,.06,245,106),(.56,0,300,127),(0,0,400,127),(0,.28,400,68),(-.5,0,500,127),(-.9,0,580,127),(-.9,.08,570,108),(-1.42,0,715,127)], lambda p, n: np.maximum(ss(.25, .30, p[:, 0])*ss(-.4, .2, n[:, 1]), ss(.45, .8, n[:, 1])))))
    return _K[0]
paint = lambda P, N, rnd: kleid().paint(P, N, rnd)
relief = lambda P, N: kleid().relief(P, N)
# ---- end of sheet ----
GAP = ([1.98,2.05,2.13,2.20,2.25,2.29], [.447,.4455,.4425,.4365,.4315,.4300])
def mouth(P, N): x, y, z = mirror(P).T; return ss(2.02, 2.04, z)*(1-ss(2.284, 2.292, z))*(1-ss(.005, .010, np.abs(y-np.interp(z, *GAP))))*ss(.3, .7, np.abs(N[:, 1]))*ss(.002, .008, np.interp(z, [2.03,2.13,2.25,2.29], [.050,.042,.026,.012])-x)
B = {}
def bones():
    b = lambda n, p, h, t, r: B.__setitem__(n, (p, np.array(h, float), np.array(t, float), r)); b('hips', None, (0,.30,-.42), (0,.297,-.74), .13); b('spine1', 'hips', (0,.30,-.42), (0,.302,-.10), .18); b('spine2', 'spine1', (0,.302,-.10), (0,.305,.22), .19); b('chest', 'spine2', (0,.305,.22), (0,.318,.58), .16)
    for i in range(7): b(f'neck{i+1}', 'chest' if i == 0 else f'neck{i}', NK[i], NK[i+1], (.110,.084,.070,.062,.055,.050,.046)[i])
    b('head', 'neck7', (0,.468,1.975), (0,.455,2.26), .038); b('jaw', 'head', (0,.442,1.990), (0,.422,2.265), .016); t = [(0,.296,-.76),(0,.294,-.98),(0,.297,-1.20),(0,.330,-1.40)]; [b(f'tail{i+1}', 'hips' if i == 0 else f'tail{i}', t[i], t[i+1], (.08,.05,.04)[i]) for i in range(3)]
    for s, n in ((1, '.L'), (-1, '.R')):
        for g, p, r in (('hind', 'hips', (.045,.035,.028)), ('front', 'chest', (.055,.040,.030))):
            q = [(a[0]*s, a[1], a[2]) for a in LEGS[g]]; t = '_h' if g == 'hind' else '_f'; b('up'+t+n, p, q[0], q[1], r[0]); b('low'+t+n, 'up'+t+n, q[1], q[2], r[1]); b('foot'+t+n, 'low'+t+n, q[2], q[3], r[2])
    return B
def limit(D, ix, a): x, y, z = a.T; g = np.interp(z, *GAP); D[~((y < g) & (z > 1.985)), ix['jaw']] = 9; D[(y <= g) & (z > 2.03), ix['head']] = 9; D[z > 2.01, ix['neck7']] = 9; [D.__setitem__((x > .33, i), 9) for n, i in ix.items() if not n[:2] in ('up', 'lo', 'fo')]
RIGID = lambda a: a[:, 2] > 2.02
def partid(names, sm, V):
    x, y, z = V.T; p = np.zeros(len(V)); lg = {2: sm(lambda q: q.endswith('.R')), 3: sm(lambda q: q.endswith('.L'))}
    for q, w in lg.items(): p = np.where(w > .05, q-(1-w)*.45, p)
    w = ss(.66, .95, z); p = np.where((w > 0) & (z > .6), 1-(1-w)*.45, p); return np.where((z < -.80) & (np.maximum(lg[2], lg[3]) < .4), 4, p)
# ---- motion: the flippers fly through the water, front and hind pair half a beat apart ----
J = -.055
def neck(R, up, turn=0, head=0, w=None, a=0):
    """up: how far the neck rises out of the water; the head stays level."""
    for i in range(7): R[f'neck{i+1}'] = dict(x=-up*(.30,.24,.16,.08,-.12,-.30,-.36)[i]*1.4, y=turn/7+(a*sin(w-i*.5) if w is not None else 0))
    R['head'] = dict(x=head, y=turn/7)
def flap(R, w, amp, sweep=0):
    for s, m in (('.L', 1), ('.R', -1)):
        for t, p, k in (('_f', 0, 1), ('_h', 2.4, .75)):
            v = sin(w-p); R['up'+t+s] = dict(z=m*(amp*k*v-.05), x=-.55*amp*k*cos(w-p), y=m*sweep); R['low'+t+s] = dict(z=m*amp*k*.55*sin(w-p-.7), x=-.25*amp*k*cos(w-p-.5)); R['foot'+t+s] = dict(z=m*amp*k*.55*sin(w-p-1.3))
def tail(R, w, a): [R.__setitem__(f'tail{i+1}', dict(y=a*(.6+.3*i)*sin(w-i*.8))) for i in range(3)]
def idle(t): w = 2*pi*t; R = {}; neck(R, 1+.05*sin(w), .55*sin(w), .06*sin(w+1)); R['jaw'] = dict(x=J); flap(R, w, .22); tail(R, w, .10); return R, (0, .010*sin(w), 0)
def walk(t): w = 2*pi*t; R = {}; neck(R, .85+.04*sin(w), .10*sin(w), .04); R['jaw'] = dict(x=J); flap(R, w, .50); tail(R, w, .08); R['spine1'] = dict(x=.02*sin(w)); return R, (0, .020*sin(w+.6), .02*cos(w))
def run(t): w = 2*pi*t; R = {}; neck(R, .05, 0, .02, w, .025); R['jaw'] = dict(x=J); flap(R, w, .78, .10); tail(R, w, .10); R['spine1'] = dict(x=.035*sin(w)); return R, (0, .028*sin(w+.6), .03*cos(w))
def graze(t): w = 2*pi*t; d = curve(t, (0,0),(.18,1),(.62,1),(.78,0),(1,0)); R = {}; neck(R, 1-1.75*d, .30*sin(2*w)*d, -.10*d); R['jaw'] = dict(x=J+.25*d*max(0, sin(5*w))); flap(R, w, .24); tail(R, w, .10); return R, (0, .010*sin(w), 0)      # dips for fish
def bite(t):
    o = curve(t, (0,0),(.30,1),(.46,1),(.56,0),(1,0)); s = curve(t, (0,0),(.30,-1),(.50,1),(.68,.5),(1,0)); R = {}
    for i in range(7): R[f'neck{i+1}'] = dict(x=(-(.52,.40,.22,-.05,-.40,-.50,-.35)[i] if s < 0 else (.08,.06,.03,.0,-.02,-.05,-.04)[i])*abs(s)+(-(.30,.24,.16,.08,-.12,-.30,-.36)[i])*(1-abs(s)))
    R['head'] = dict(x=-.10*o, z=.25*sin(t*2*pi*5)*curve(t, (0,0),(.55,0),(.62,1),(.85,.5),(1,0))); R['jaw'] = dict(x=J+.85*o); flap(R, t*4*pi, .5); tail(R, t*9, .15); return R, (0, .02*s, .10*s)
def roar(t): r = curve(t, (0,0),(.22,1),(.72,1),(1,0)); q = sin(t*2*pi*12)*.010*r; R = {}; neck(R, 1+.35*r, .35*sin(t*2*pi)*r, -.10*r+q); R['jaw'] = dict(x=J+.62*r); flap(R, t*2*pi, .3); tail(R, t*8, .12); return R, (0, .02*r, 0)
def die(t): R = {}; neck(R, .10, .9); R['head'] = dict(x=.2, y=.2); R['jaw'] = dict(x=.18); tail(R, 1, .3); [R.__setitem__('up'+g+s, dict(z=(-.12 if s == '.L' else .12), y=(1.05 if s == '.L' else -1.05))) for g in ('_f', '_h') for s in ('.L', '.R')]; return R, (0, 0, 0)
CLIPS = {'idle': (idle, 120, 4), 'graze': (graze, 240, 4), 'walk': (walk, 48, 2), 'run': (run, 32, 2), 'bite': (bite, 40, 1), 'roar': (roar, 80, 2), 'die': (die, 1, 1)}
CYC = (1.50, 1.05)
VIEWS = {'side': ((6.2,-.4,1.3),(0,-.40,.40),58), 'front': ((3.0,-4.6,1.7),(0,-.45,.35),50), 'head': ((.95,-2.75,.80),(.0,-2.03,.45),60), 'back': ((2.6,3.0,2.6),(0,-.30,.30),42)}
