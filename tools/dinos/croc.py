"""Giant crocodile. Axes: x sideways, y up, z forward; hip joint at 0.40. In the game one unit is 1.75 m. After the sheet D09-2."""
from common import *
NAME, TRIS, LEGZ, HIP = 'croc', 22000, .45, .40
LEGS = {'hind': [(.150,.300,-.500), (.315,.235,-.385), (.335,.110,-.535), (.350,.040,-.455)], 'front': [(.170,.270,.440), (.300,.205,.365), (.310,.095,.460), (.325,.036,.510)]}
EYE, EYE_R = (.0800,.4250,1.1050), .0165
def axes(q): return join_axis(np.arange(-.005*q, .22, .0040*q), np.arange(.22, .56, .0060*q)), np.arange(-.02, .54, .0036*q), join_axis(np.arange(-2.30, .90, .0068*q), np.arange(.90, 1.88, .0042*q))
TOP = ([-2.2,-1.75,-1.35,-1.0,-.70,-.45,-.10,.25,.52,.75,.92], [.262,.320,.362,.396,.428,.470,.500,.498,.480,.462,.450])
Zp = lambda px: 1.80-(px-70)/319
SCZ = [Zp(q) for q in (447,490,521,547,575,606,634,665,693,721,750,779,807,835,863,890)]      # the cross rows of armour where the sheet has them
def jaws(f, k):
    f.loft([(0,.352,.96,.176,.092,.050),(0,.350,1.08,.170,.086,.046),(0,.336,1.20,.140,.062,.036),(0,.322,1.34,.108,.046,.028),(0,.314,1.48,.088,.038,.024),(0,.313,1.60,.086,.040,.025),(0,.314,1.70,.080,.046,.026),(0,.314,1.775,.052,.034,.022)], k, n=2.5)
def shapes(f):
    L, C, H = f.loft, f.cap, f.chain
    L([(0,.300,-.80,.150,.120,.120),(0,.305,-.55,.230,.164,.168),(0,.305,-.20,.300,.192,.204),(0,.305,.15,.300,.190,.204),(0,.310,.45,.245,.170,.180),(0,.318,.68,.195,.146,.150),(0,.330,.86,.182,.122,.156),(0,.340,.98,.176,.100,.146)], .04, n=2.3)
    L([(0,.300,-.72,.158,.122,.125),(0,.285,-1.0,.112,.110,.110),(0,.265,-1.35,.070,.098,.092),(0,.245,-1.72,.036,.078,.068),(0,.232,-2.05,.014,.044,.034),(0,.230,-2.20,.007,.014,.012)], .04, n=2.2)
    H([(.150,.320,-.62,.105),(.170,.320,-.46,.110),(.150,.330,-.32,.095)], .07); H([(.150,.320,.30,.095),(.175,.300,.44,.100),(.140,.290,.56,.085)], .07)
    H([(.120,.250,1.02,.070),(.110,.250,.92,.075)], .05)                                                                    # jaw muscles
    for g, r in (('hind', (.105,.084,.056,.044)), ('front', (.094,.072,.050,.040))):
        q = LEGS[g]; H([(*q[0], r[0]), (*[(a+b)/2 for a, b in zip(q[0], q[1])], (r[0]+r[1])/2*1.05), (*q[1], r[1])], .045); H([(*q[1], r[1]), (*[(a*.6+b*.4) for a, b in zip(q[1], q[2])], r[1]*.92), (*q[2], r[2])], .03); H([(*q[2], r[2]), (*q[3], r[3])], .025)
        n = 4 if g == 'hind' else 5; e = .150 if g == 'hind' else .105; x, y, z = q[3]
        for a in np.radians(np.linspace(-32, 58, n)): s, c = np.sin(a), np.cos(a); H([(x,y,z,.024),(x+e*.5*s,.026,z+e*.5*c,.0170),(x+e*s,.018,z+e*c,.0125)], .018)
    jaws(f, .025); keep = f.G; f.G = np.full_like(keep, 9)
    L([(0,.262,.96,.170,.036,.060),(0,.256,1.08,.160,.032,.052),(0,.258,1.20,.128,.026,.040),(0,.264,1.34,.096,.020,.032),(0,.268,1.48,.074,.018,.027),(0,.271,1.60,.066,.017,.025),(0,.273,1.69,.054,.015,.021),(0,.274,1.735,.030,.010,.014)], .01, n=2.4); jaw = f.G; f.G = keep; f.join(jaw, .008)
    H([(.074,.418,1.045,.026),(.080,.430,1.085,.029),(.076,.420,1.140,.024),(.060,.392,1.200,.017)], .022); H([(.020,.350,1.68,.020),(.022,.358,1.715,.019)], .016); C((.022,.382,1.712),(.022,.368,1.708), .008, .006, .004, 'sub'); H([(.045,.375,1.20,.013),(.034,.350,1.36,.010)], .015)
    for z in np.arange(1.24, 1.74, .062): x = np.interp(z, [1.2,1.34,1.48,1.6,1.7,1.775], [.138,.106,.086,.084,.078,.050]); C((x*.985,.302,z),(x*.985,.300,z+.01), .013, .013, .012)      # swollen gum line
    C((.112,.427,1.106),(.094,.425,1.105), .018, .0165, .009, 'sub'); C(EYE, EYE, EYE_R-.001, EYE_R-.001, .001)
    ex, ey, ez = EYE; lid = lambda up: [(ex+EYE_R*.5*c, ey+EYE_R*np.sin(a), ez+s*EYE_R*1.1, r) for s, a, c, r in ((-1.15,.1*up,.4,.0050),(-.6,.62*up,1.1,.0058),(0,.80*up,1.2,.0066),(.6,.60*up,1.1,.0056),(1.2,-.1,.4,.0046))]; H(lid(1), .008); H(lid(-.95), .008)
    # keeled armour: rows along the back, two saw rows on the tail that meet in one
    for z in SCZ:
        for x, r in ((.042,.031),(.125,.033),(.200,.027)):
            w = np.interp(z, [-.8,-.55,-.2,.15,.45,.68], [.15,.225,.30,.30,.24,.188]); 
            if x > w*.80: continue
            h = np.interp(z, [-.80,-.55,-.20,.15,.45,.68], [.130,.164,.192,.190,.170,.146]); y = .306+h*(1-min(.999, x/w)**2.3)**(1/2.3); H([(x,y-.010,z-.034,r*.62),(x,y+.002,z,r*.72),(x,y+.011,z-.012,r*.34)], .010)
    for x, z in ((.042,.81),(.128,.815),(.042,.73),(.128,.715)): H([(x,.446-x*.15,z-.02,.022),(x,.466-x*.15,z,.018)], .010)
    for i, z in enumerate(np.arange(-2.12, -.80, .070)):
        x = np.interp(z, [-1.62,-1.45,-.9], [0,.026,.062]); y = np.interp(z, *TOP); h = np.interp(z, [-2.15,-1.7,-1.4,-.8], [.022,.052,.046,.018]); L([(x,y-.030,z+.020,.012,.034,.034),(x,y+h*.5,z-.004,.0075,.020,.020),(x*1.05,y+h,z-.022,.003,.005,.005)], .010)
    # last of all the slit between the jaws: without it the front teeth row grows shut and stretches like a curtain
    if f.Z[-1] > 1.10: y = f.Y[None, :, None]-np.interp(f.Z, *GAP)[None, None, :]; cut = np.minimum(.0062-np.abs(y), (f.Z-1.12)[None, None, :]); f.G = np.maximum(f.G, cut.astype(f.G.dtype))
def parts():
    out = [(*ball(EYE, EYE_R, 14, 8), 3, 'head')]; edge = lambda z: np.interp(z, [1.2,1.34,1.48,1.6,1.7,1.775], [.136,.104,.084,.083,.076,.050])
    for i, z in enumerate(np.arange(1.215, 1.765, .043)): big = (1.0, .62, .80, 1.25, .70)[i % 5]; x = edge(z); l = .038*big; out.append((*tube([(x*.965,.304,z,.0115*(.7+.3*big)),(x*1.01,.304-l*.5,z+.002,.0088*(.7+.3*big)),(x*1.0,.304-l,z-.002,.0014)], 7, 1), 4, 'head'))
    for i, z in enumerate(np.arange(1.237, 1.72, .043)): big = (.7, 1.1, .6, .9, 1.35)[i % 5]; x = np.interp(z, [1.2,1.34,1.48,1.6,1.69,1.735], [.124,.092,.070,.062,.050,.026]); l = .027*big; out.append((*tube([(x*.88,.278,z,.0105*(.7+.3*big)),(x*.92,.280+l*.5,z+.002,.0080*(.7+.3*big)),(x*.92,.280+l,z-.001,.0013)], 7, 1), 4, 'jaw'))
    for g, n, e, b in (('hind', 4, .150, 'toe_h'), ('front', 5, .105, 'toe_f')):
        x, y, z = LEGS[g][3]
        for a in np.radians(np.linspace(-32, 58, n)): s, c = np.sin(a), np.cos(a); q = lambda d, h, r: (x+(e+d)*s, h, z+(e+d)*c, r); out.append((*tube([q(-.010,.020,.0100),q(.012,.020,.0085),q(.034,.010,.0015)], 7, 1), 2, b))
    return out
def part_paint(P, k, c, r): t = k == 4; n = noise(P*[40, 14, 40]); return np.where(t[:, None], np.array([.46,.40,.27])*(1+n*.4)[:, None], c), np.where(t, .30, r)
def imp(P): x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; w = np.where(z > .95, .28, .50); w = np.where(np.linalg.norm(np.c_[x, y, z]-EYE, axis=1) < .05, .06, w); w = np.where((y < .07) & (x > .28), .34, w); return np.where((y > np.interp(z, *TOP)-.02) & (z < .85), .30, w)
def boost(c): return np.where(c[:, 2] > .95, 1.7, 1.)
CUTS = [-1.6,-1.1,-.6,-.1,.4,.9]
def folds(P):
    a = mirror(P); x, y, z = a.T; h = np.zeros(len(P)); body = ss(-1.1, -.8, z)*(1-ss(.75, .9, z)); low = 1-ss(.33, .42, y); h -= creases(P, (0,.15,.98), 15, 4)*.0050*body*low; h -= creases(P+3, (0,.9,.3), 24, 5)*.0036*body*low; h -= creases(P, (0,.1,.98), 22, 5)*.0055*ss(.62, .72, z)*(1-ss(.92, 1.0, z))*low
    h -= creases(P, (0,0,1), 13.5, 1.2, .1)*.0050*(1-ss(-.95, -.75, z)); hd = ss(1.05, 1.15, z); return h*(1-.9*hd)+(fbm(P*14, 2)*.0036+fbm(P*34, 2)*.0016)*(1-.5*hd)
def scale_size(P): a = mirror(P); x, y, z = a.T; r = np.full(len(P), .0100); r = r*(1+.35*(1-ss(.12, .18, y))*(x < .25)); r = r*(1-.35*((x > .24) & (y < .3))); r = r*(1-.35*ss(.98, 1.10, z)); return r*(1-.4*near(a, EYE, .05))
def plain(P, N, rnd):
    a = mirror(P); x, y, z = a.T; n1, n2, wob = fbm(P*4.0, 3), fbm(P*13.0+5, 2), noise(P*2.2+3); top = np.interp(z, [-2.2,-1.35,-.7,0,.5,1.0,1.3,1.8], [.29,.36,.42,.48,.46,.45,.37,.36]); lo = np.interp(z, [-2.2,-1.35,-.7,0,.5,1.0,1.3,1.8], [.19,.18,.18,.12,.14,.20,.24,.25]); k = np.clip((y-lo)/(top-lo)+n1*.20, 0, 1.2)
    back, side, belly = np.array([.034,.040,.022]), np.array([.098,.098,.046]), np.array([.390,.350,.215]); dark = np.array([.012,.015,.010]); c = mix(belly, side, ss(.10, .36, k)); c = mix(c, back, ss(.50, .90, k)); c = mix(c, np.array([.130,.100,.058])*(1+n1)[:, None], ((x > .24) & (y < .30))*.85); st = np.sin(z*2*np.pi/.27+wob*3.2)*.5+.5+n2*.40; c = mix(c, dark, ss(.62, .86, st)*ss(.22, .45, k)*(1-ss(.98, 1.10, z))*.80); c = mix(c, np.array([.190,.155,.060]), (1-ss(.12, .30, st))*ss(.25, .45, k)*(1-ss(.8, 1., k))*.45)
    c = mix(c, np.array([.060,.075,.030]), ss(.10, .45, n1)*ss(.4, .7, k)*.45); hd = ss(1.0, 1.12, z); c = mix(c, dark, hd*ss(.05, .32, noise(P*[20, 20, 13]+9)+n2*.2)*ss(.25, .5, k)*.65); c = mix(c, dark, hd*near(a, EYE, .05)*.5); v = 1+(rnd-.5)*.40; v = np.where(rnd > .95, 1.45, v); v = np.where(rnd < .05, .60, v); return np.clip(c*(v*(1+n2*.32))[:, None], .003, .8)
GAP = ([1.0,1.2,1.34,1.48,1.6,1.7,1.75], [.297,.291,.289,.288,.288,.288,.287])
def mouth(P, N): x, y, z = mirror(P).T; return ss(1.09, 1.12, z)*(1-ss(1.755, 1.77, z))*(1-ss(.007, .014, np.abs(y-np.interp(z, *GAP))))*ss(.3, .7, np.abs(N[:, 1]))*ss(.004, .014, np.interp(z, [1.1,1.34,1.5,1.7,1.76], [.150,.094,.074,.062,.03])-x)
# ---- the painted sheet D09-2 laid over the sculpt (blattfarbe.py) ----
SIDE = [(EYE[2],EYE[1],281,72),(1.79,.33,76,103),(1.71,.372,104,90),(1.34,.368,210,92),(1.20,.392,247,78),(.95,.458,335,52),(.68,.472,415,46),(.35,.505,530,35),(0,.52,644,29),(-.45,.49,788,34),(-.80,.44,899,50),(-1.35,.40,1075,78),(-1.75,.365,1202,99),(-2.17,.245,1340,149),
    (1.60,.246,132,128),(1.34,.236,215,131),(1.10,.205,280,139),(.95,.188,332,154),(.75,.175,402,141),(-2.0,.205,1288,156),(-1.35,.18,1075,157),(-.85,.19,920,157),(-.30,.11,740,169),(0,.10,645,172),(.40,.135,502,158),(0,.30,644,110),(-1.0,.30,965,105),(.75,.33,405,95),(1.0,.297,318,101),(1.15,.295,272,110),
    (.44,.27,498,100),(.365,.205,522,138),(.46,.095,458,173),(.62,.02,412,200),(-.385,.235,792,118),(-.535,.11,860,166),(-.31,.02,797,201)]+[(z, y, px, p) for z, px in ((1.72,98),(1.48,172),(1.25,243)) for y, p in ((.304,107),(.276,120))]
KLEID = dict(pic='croc-seite.jpg', origin=(60, 10), legs=[(335, 163, 840, 205)], more=[])
import blattkleid; WARP = blattkleid.bend(NAME, (), ((-3, 3), (1, 1)))      # the form bent into the outline of the sheet
ABOVE = [(Zp(px), x, px, c-h) for px, c, w, h in ((75,332,.045,14),(100,332,.078,23),(150,331,.084,21),(200,330,.104,29),(250,329,.145,42),(300,328,.172,53),(380,326,.170,46),(450,326,.22,62),(520,326,.27,76),(600,326,.295,84),(680,325,.29,82),(750,323,.24,66),(800,322,.24,50),(850,320,.20,40),(900,319,.14,33),(950,317,.108,28),(1050,317,.075,19),(1200,324,.040,10)) for x, h in ((0, 0), (w*.5, h*.5), (w, h))]+[(-2.19,0,1344,335)]
def mix_views(P, N, get):
    V = views(); x, y, z = P.T; top = np.interp(z, *TOP); w = noise(P*11)*.05; body = z < 1.0; Z = [-2.2,-1.72,-1.35,-1.0,-.72,-.20,.15,.45,.68,.98]; u, v = x/np.interp(z, Z, [.007,.036,.07,.112,.16,.30,.30,.245,.195,.17]), y-np.interp(z, Z, [.23,.245,.265,.285,.30,.305,.305,.31,.318,.34]); v = v/np.where(v > 0, np.interp(z, Z, [.014,.078,.098,.11,.125,.192,.19,.17,.146,.10]), np.interp(z, Z, [.012,.068,.092,.11,.125,.204,.204,.18,.15,.146])); v = v/(np.hypot(u, v)+1e-6)
    leg = ss(.02, .06, x-np.interp(z, Z, [.0,.03,.07,.15,.23,.30,.30,.25,.22,.3]))*(y < .30)*(z < .85)*(z > -.85); leg = np.maximum(leg, (1-ss(.07, .10, y))*(z > -.8)*(z < .8)); saw = (z < -.85) & (y > top+.005); c = get(V['side'], (2, 1)); t = get(V['top'], (2, 0))
    up = np.where(body, np.where(saw, 0, ss(.60, .80, v+w)), ss(.55, .85, N[:, 1]+w)*(y > .31))*(1-leg); c = c+(t-c)*up[:, None]; under = np.where(body, ss(.60, .86, -v+w), ss(.5, .85, -N[:, 1]))*(1-leg); return c, (1-under)*(1-leg*(1-ss(.15, .55, N[:, 0])))
VIEWS_, smooth = {}, lambda P: np.full(len(P), .34)
def views():
    if not VIEWS_: from blattfarbe import View; VIEWS_.update(side=View('croc-seite.jpg', SIDE, 420, origin=(60, 10)), top=View('croc-oben.jpg', ABOVE, 420, origin=(60, 230)))
    return VIEWS_
def hide():
    from blattfarbe import Hide, Tile
    if 'hide' not in views(): VIEWS_['hide'] = Hide(mix_views, Tile('croc-haut.jpg', (6,6,104,94), .22), plain, EYE)
    return VIEWS_['hide']
relief = lambda P, N: hide().relief(P, N)
paint = lambda P, N, rnd: hide().paint(P, N, rnd)
B = {}
def bones():
    b = lambda n, p, h, t, r: B.__setitem__(n, (p, np.array(h, float), np.array(t, float), r)); b('hips', None, (0,.31,-.48), (0,.31,-.78), .15); b('spine1', 'hips', (0,.31,-.48), (0,.31,-.18), .20); b('spine2', 'spine1', (0,.31,-.18), (0,.31,.16), .21); b('chest', 'spine2', (0,.31,.16), (0,.32,.56), .19)
    b('neck1', 'chest', (0,.325,.62), (0,.335,.90), .15); b('head', 'neck1', (0,.340,.96), (0,.335,1.72), .075); b('jaw', 'head', (0,.296,1.02), (0,.262,1.70), .050); t = [(0,.300,-.78),(0,.285,-1.05),(0,.268,-1.33),(0,.250,-1.62),(0,.238,-1.90),(0,.230,-2.2)]; [b(f'tail{i+1}', 'hips' if i == 0 else f'tail{i}', t[i], t[i+1], (.12,.095,.07,.05,.03)[i]) for i in range(5)]
    legs(b, LEGS, (.072,.052,.036,.030), (.062,.042,.031,.027)); return B
def limit(D, ix, a): x, y, z = a.T; g = np.interp(z, *GAP); D[~((y < g) & (z > 1.0)), ix['jaw']] = 9; D[(y <= g) & (z > 1.09), ix['head']] = 9; D[z > 1.09, ix['neck1']] = 9
RIGID = lambda a: a[:, 2] > 1.10
def partid(names, sm, V):
    x, y, z = V.T; p = np.zeros(len(V)); lg = {2: sm(lambda q: q.endswith('.R')), 3: sm(lambda q: q.endswith('.L'))}
    for q, w in lg.items(): p = np.where(w > .05, q-(1-w)*.45, p)
    w = ss(.70, .98, z); p = np.where((w > 0) & (z > .66), 1-(1-w)*.45, p); return np.where((z < -.80) & (np.maximum(lg[2], lg[3]) < .4), 4, p)
# ---- motion ----
J = -.015
def neck(R, a, turn=0, roll=0): R['neck1'] = dict(x=a*.5, y=turn*.5, z=roll*.4); R['head'] = dict(x=a*.5, y=turn*.5, z=roll*.6)
def tail(R, ph, amp, lift=0): [R.__setitem__(f'tail{i+1}', dict(y=amp*(.45+.22*i)*sin(ph-i*.75), x=lift/5)) for i in range(5)]
def snake(R, w, a): R['hips'] = dict(y=a*sin(w)); R['spine1'] = dict(y=-a*.9*sin(w+.3)); R['spine2'] = dict(y=-a*.7*sin(w+.6)); R['chest'] = dict(y=a*.6*sin(w+.9))
def walk(t): w = 2*pi*t; R = {}; loc = (0, .012+.006*cos(2*w), 0); snake(R, w, .13); neck(R, .02, -.05*sin(w)); R['jaw'] = dict(x=J); tail(R, w+2, .20); gait(R, LEGS, loc, t, .24, .62, .050, {'hind.L':0,'front.R':.10,'hind.R':.5,'front.L':.60}); return R, loc
def run(t): w = 2*pi*t; R = {}; loc = (0, .045+.030*cos(2*w), 0); snake(R, w, .20); neck(R, -.12+.04*sin(2*w), -.08*sin(w)); R['jaw'] = dict(x=.30+.06*sin(2*w)); tail(R, w+2, .26, -.2); gait(R, LEGS, loc, t, .34, .44, .090, {'hind.L':0,'front.R':.06,'hind.R':.5,'front.L':.56}); return R, loc
def swim(t):
    w = 2*pi*t; R = {}; snake(R, w, .10); neck(R, -.13, -.06*sin(w)); R['jaw'] = dict(x=J); [R.__setitem__(f'tail{i+1}', dict(y=(.12+.10*i)*sin(w-.6-i*.85))) for i in range(5)]
    for s, m in (('.L', 1), ('.R', -1)): R['up_h'+s] = dict(y=m*.95, z=m*.12); R['low_h'+s] = dict(y=m*.35, x=.25); R['foot_h'+s] = dict(x=.5); R['up_f'+s] = dict(y=m*1.0, z=m*.05); R['low_f'+s] = dict(y=m*.35, x=.45); R['foot_f'+s] = dict(x=.6)
    return R, (.012*sin(w), 0, 0)
def idle(t): w = 2*pi*t; br = sin(2*w); R = {}; loc = (0, -.075+.003*br, 0); R['spine2'] = dict(x=.004*br); neck(R, .02, .10*sin(w)); R['jaw'] = dict(x=J); tail(R, w, .10); stand(R, LEGS, loc); return R, loc
def graze(t): w = 2*pi*t; R = {}; loc = (0, -.080, 0); neck(R, -.16, .06*sin(w)); R['jaw'] = dict(x=.40+.03*sin(w)); tail(R, w, .08); stand(R, LEGS, loc); return R, loc      # basking with an open mouth
def bite(t): o = curve(t, (0,0),(.28,1),(.40,1),(.50,0),(1,0)); s = curve(t, (0,0),(.25,-.4),(.45,1),(.65,.5),(1,0)); sh = curve(t, (0,0),(.48,0),(.58,1),(.80,.8),(1,0))*sin(t*2*pi*5); R = {}; loc = (0, .020*s, .16*s); R['chest'] = dict(x=-.10*o); neck(R, -.30*o+.10*s, .36*sh, .30*sh); R['jaw'] = dict(x=J+.95*o); tail(R, t*14, .20); stand(R, LEGS, (0, loc[1]-.02, loc[2]), {}); return R, loc
def roar(t): r = curve(t, (0,0),(.20,1),(.75,1),(1,0)); q = sin(t*2*pi*14)*.010*r; R = {}; loc = (0, -.05*r, 0); R['chest'] = dict(x=-.10*r); neck(R, -.34*r+q); R['jaw'] = dict(x=J+.62*r+q); [R.__setitem__(f'tail{i+1}', dict(x=.10*r, y=.12*sin(t*10-i))) for i in range(5)]; stand(R, LEGS, loc); return R, loc
def die(t): R = {}; neck(R, .02, .15, .1); tail(R, .8, .22); R['jaw'] = dict(x=.16); [R.__setitem__('up_'+g+s, dict(x=(-.5 if g == 'h' else .5), z=(.35 if s == '.L' else -.35))) for g in 'hf' for s in ('.L', '.R')]; return R, (0, 0, 0)
CLIPS = {'idle': (idle, 120, 5), 'graze': (graze, 120, 5), 'walk': (walk, 32, 1), 'run': (run, 18, 1), 'swim': (swim, 36, 2), 'bite': (bite, 36, 1), 'roar': (roar, 60, 2), 'die': (die, 1, 1)}
CYC = (.34/.44, .24/.62)
VIEWS = {'side': ((5.6,.3,1.1),(0,.22,.25),58), 'front': ((2.4,-3.7,1.15),(0,-.20,.22),55), 'head': ((1.25,-2.45,.85),(.02,-1.30,.32),65), 'back': ((2.6,3.6,1.7),(0,.50,.20),50)}
