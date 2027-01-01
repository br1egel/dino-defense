"""Echsenkrieger: an upright lizard that carries weapons. Axes: x sideways (left is +), y up, z forward; one unit is one metre, hip joint at 0.97.
Both hands are sculpted as fists round a grip; the arms are solved so that the fists stay on the weapon. Skin, straps and wraps are taken from the sheet E01."""
from common import *
import common
NAME, TRIS = 'krieger', 22000
LEG = [(.112,.970,-.045), (.170,.590,.150), (.160,.275,-.130), (.168,.058,.005)]
SH, EL, WR = np.array([.205,1.455,.085]), np.array([.300,1.195,.025]), np.array([.325,1.020,.195])
FD = (WR-EL)/np.linalg.norm(WR-EL); FG = np.array([0, FD[2], -FD[1]]); FG /= np.linalg.norm(FG); FX = np.cross(FG, FD)      # along the forearm, along the grip, away from the body
if FX[0] < 0: FX = -FX
GC = WR+FD*.092                                              # middle of the grip
fist = lambda a, r, g=0.: GC+(FD*np.cos(np.radians(a))+FX*np.sin(np.radians(a)))*r+FG*g
EYE, EYE_R = (.0560,1.8120,.3650), .0150
def axes(q): return join_axis(np.arange(-.005*q, .20, .0038*q), np.arange(.20, .43, .0042*q)), join_axis(np.arange(-.02, 1.62, .0056*q), np.arange(1.62, 2.02, .0034*q)), join_axis(np.arange(-1.62, -.25, .0080*q), np.arange(-.25, .20, .0052*q), np.arange(.20, .66, .0036*q))
TAIL = [(0,.985,-.130,.100), (0,.900,-.330,.082), (0,.780,-.600,.060), (0,.665,-.900,.040), (0,.590,-1.200,.024), (0,.560,-1.540,.008)]
def shapes(f):
    L, C, H = f.loft, f.cap, f.chain
    # trunk: pelvis, narrow waist, deep rib cage, sloping shoulders
    L([(0,.930,-.080,.112,.100,.105),(0,1.010,-.055,.128,.112,.108),(0,1.110,-.015,.114,.092,.088),(0,1.220,.025,.130,.106,.100),(0,1.340,.062,.154,.122,.118),(0,1.440,.088,.150,.110,.116),(0,1.520,.118,.095,.080,.086)], .05, n=2.3, front=True)
    H([(.055,1.420,.185,.052),(.105,1.415,.150,.050),(.160,1.440,.105,.046)], .05)                                          # breast muscle
    H([(.040,1.330,.175,.034),(.043,1.230,.128,.030),(.040,1.130,.082,.028)], .035)                                        # belly muscles
    H([(.052,1.500,.030,.050),(.075,1.400,-.040,.052),(.060,1.260,-.070,.044),(.048,1.120,-.100,.046)], .05); H([(.172,1.390,.020,.050),(.150,1.320,.005,.046),(.120,1.210,-.005,.038)], .05)    # back
    L([(0,1.470,.110,.088,.080,.090),(0,1.580,.155,.074,.072,.078),(0,1.680,.215,.066,.066,.072),(0,1.765,.265,.064,.066,.070)], .05, front=True)
    H([(.030,1.640,.120,.040),(.100,1.545,.075,.046),(.165,1.490,.070,.044)], .06)                                          # neck to shoulder
    L([(x,y,z,r*.82,r*1.05,r*1.1) for x, y, z, r in TAIL], .07)
    # leg
    L([(.085,1.030,-.075,.080,.090,.110),(.118,.900,-.030,.092,.112,.116),(.148,.760,.050,.083,.092,.104),(.168,.640,.118,.066,.064,.080),(.170,.580,.140,.058,.050,.066)], .06, front=True)
    H([(.125,.930,.055,.055),(.158,.780,.120,.056),(.170,.650,.160,.040)], .05)
    L([(.170,.600,.135,.054,.052,.062),(.168,.500,.058,.052,.044,.076),(.164,.390,-.035,.041,.036,.058),(.160,.290,-.115,.037,.036,.040),(.160,.262,-.130,.040,.040,.042),(.163,.170,-.075,.037,.036,.034),(.167,.080,-.012,.044,.044,.036),(.168,.045,.004,.047,.046,.040)], .028, front=True)
    for a, e, r in zip(np.radians([-27,3,33]), (.145,.170,.140), (.026,.029,.025)): s, c = np.sin(a), np.cos(a); H([(.168+.018*s,.052,.005,.034),(.168+e*.5*s,.046,.005+e*.5*c,r),(.168+e*.72*s,.040,.005+e*.72*c,r*1.04),(.168+e*s,.026,.005+e*c,r*.78)], .016)
    H([(.150,.060,-.020,.024),(.140,.030,-.075,.017)], .016)
    # arm
    H([(.150,1.480,.085,.060),(.205,1.468,.082,.068),(.238,1.400,.070,.060)], .05)
    p = lambda k, o=(0, 0, 0): SH+(EL-SH)*k+np.array(o)
    H([(*p(.05), .062),(*p(.35, (.006,0,.012)), .056),(*p(.65, (.002,0,.012)), .049),(*p(1), .040)], .035); H([(*p(.25, (0,0,-.030)), .040),(*p(.60, (.002,0,-.026)), .038),(*p(.95, (0,0,-.012)), .030)], .035)
    q = lambda k, o=0: EL+(WR-EL)*k+FX*o
    H([(*q(0), .040),(*q(.25, .008), .047),(*q(.55, .003), .040),(*q(.85), .030),(*q(1), .028)], .03)
    # fist: palm behind and outside the grip, three fingers round its front, thumb over the top
    f.loft([(*(WR-FD*.01),.026,.030,.030),(*(WR+FD*.030+FX*.010),.024,.042,.040),(*fist(140, .038, -.002),.022,.046,.044),(*fist(80, .040, -.004),.018,.042,.040)], .022, side=tuple(FX))
    for g, r in ((.026,.0150),(-.004,.0156),(-.034,.0146)): H([(*fist(96, .042, g), r*1.1),(*fist(52, .043, g), r*1.12),(*fist(4, .037, g), r*1.02),(*fist(-44, .035, g), r),(*fist(-92, .033, g), r*.94),(*fist(-128, .032, g), r*.84)], .008)
    H([(*fist(165, .042, .026), .021),(*fist(210, .038, .046), .0180),(*fist(258, .035, .050), .0165),(*fist(300, .034, .046), .0135)], .010)
    # head: wedge with heavy brow, deep cheeks and a blunt snout
    L([(0,1.770,.235,.060,.058,.064),(0,1.792,.300,.074,.060,.056),(0,1.798,.365,.072,.055,.050),(0,1.784,.430,.058,.044,.038),(0,1.768,.495,.047,.036,.028),(0,1.757,.548,.038,.030,.022),(0,1.752,.578,.022,.017,.014)], .02, n=2.4)
    keep = f.G; f.G = np.full_like(keep, 9); L([(0,1.726,.275,.064,.034,.036),(0,1.722,.345,.063,.024,.032),(0,1.722,.420,.050,.017,.025),(0,1.722,.490,.040,.013,.019),(0,1.724,.545,.029,.010,.013),(0,1.727,.563,.018,.007,.008)], .01, n=2.4); jaw = f.G; f.G = keep; f.join(jaw, .008)
    H([(.050,1.742,.262,.034),(.056,1.735,.305,.030)], .03)                                                                  # jaw muscle
    H([(.030,1.852,.330,.013),(.052,1.844,.362,.014),(.054,1.828,.402,.012),(.036,1.812,.440,.009)], .014)                   # brow
    H([(0,1.838,.360,.014),(0,1.822,.440,.011),(0,1.798,.520,.009)], .02)
    H([(.044,1.838,.270,.016),(.040,1.846,.225,.013),(.034,1.846,.190,.006)], .016); H([(.066,1.800,.262,.016),(.068,1.800,.215,.012),(.064,1.797,.182,.005)], .014)     # swept back horns of the skull
    H([(0,1.690,.330,.030),(0,1.640,.290,.030),(0,1.560,.240,.026)], .035)                                                    # throat skin
    C((.076,1.813,.367),(.058,1.812,.365), .0180, .0168, .008, 'sub'); C(EYE, EYE, EYE_R-.001, EYE_R-.001, .0008)
    ex, ey, ez = EYE; lid = lambda up: [(ex+EYE_R*.45*c, ey+EYE_R*np.sin(a), ez+s*EYE_R*1.1, r) for s, a, c, r in ((-1.15,.1*up,.4,.0042),(-.6,.62*up,1.1,.0048),(0,.86*up,1.2,.0052),(.6,.60*up,1.1,.0046),(1.2,-.1,.4,.0040))]; H(lid(1), .006); H(lid(-.95), .006)
    C((.034,1.772,.560),(.020,1.770,.556), .0068, .0055, .005, 'sub')
# ---- what they wear: bands raised out of the hide, painted by the same masks ----
def seg(P, a, b): d = np.array(b)-a; k = (P-a)@d/(d@d); return k, np.linalg.norm(P-np.array(a)-np.clip(k, 0, 1)[:, None]*d, axis=1)
class Bulk(common.Warp):
    """the strong build of the sheets E01 and E12: thicker arms, thighs and calves, a broader chest; the joints and the fists stay"""
    def __init__(s): pass
    def __call__(s, P):
        P = np.asarray(P, float); a = mirror(P); x, y, z = a.T; d = np.zeros_like(a)
        for L, K, lim in (([LEG[0], LEG[1], LEG[2], LEG[3]], [.10,.34,.20,.34,.30,.34,.22], (x > .0)*ss(1.02, .86, y)*(z > -.24)), ([SH, EL, WR], [.12,.30,.16,.34,.02], ss(.17, .215, x+(1.46-y)*.10)*(y > 1.0)*(y < 1.56))):
            L = np.array(L, float); D, R, Q = [], [], []
            for i, (p, q) in enumerate(zip(L[:-1], L[1:])): v = q-p; k = np.clip((a-p)@v/(v@v), 0, 1); r = a-p-k[:, None]*v; D.append(np.linalg.norm(r, axis=1)); R.append(r); Q.append(i+k)
            D = np.array(D); w = np.exp(-(D-D.min(0))/.015); w /= w.sum(0); r = (np.array(R)*w[..., None]).sum(0); t = (np.array(Q)*w).sum(0); g = np.interp(t, np.arange(len(K))/2, K); d += r*(g*lim*(1-ss(.13, .19, D.min(0))))[:, None]
        d[:, 0] += x*.10*ss(1.10, 1.25, y)*ss(1.60, 1.48, y)*(x < .24); d[:, 0] *= np.where(P[:, 0] < 0, -1, 1); return P+d
WARP = Bulk()
def gear(P):
    """masks 0..1: strap, belt, hide skirt, bracers and shin wraps; and the height they add"""
    a = mirror(P); x, y, z = a.T; ka, da = seg(a, SH, EL); arm = ss(.085, .070, da)*ss(.180, .200, x+(1.46-y)*.10); tr = (1-arm)*ss(.88, .95, y)*ss(1.56, 1.50, y+(z-.1)*.3)*(z > -.21)
    band = lambda v, w: ss(w, w-.006, np.abs(v)); s1 = band((y-1.255)-.95*P[:, 0]+.10*(z-.03), .026)*tr*ss(1.075, 1.095, y); s2 = band((y-1.335)+.42*P[:, 0]+.02, .016)*tr*(1-s1)*ss(1.1, 1.12, y)*0
    torn = 1.0*(fbm(P*[34, 9, 34], 2))*.030+.018*np.sin(np.arctan2(P[:, 0], P[:, 2]+.02)*9); low = .800+torn; skirt = ss(low-.004, low+.004, y)*ss(1.050, 1.040, y)*(z > -.150-.0*y)*(1-arm)*(x < .26); belt = band(y-1.052-.12*(z+.02), .024)*(1-arm)*(x < .22)*(z > -.20)
    kf, df = seg(a, EL, WR); cuff = ss(.22, .24, kf)*ss(.93, .91, kf)*(df < .075)*(x > .24); ks, dk = seg(a, LEG[1], LEG[2]); shin = ss(.42, .44, ks)*ss(1.0, .985, ks)*(dk < .085)*(y < .5); km, dm = seg(a, LEG[2], LEG[3]); foot = ss(.10, .12, km)*ss(.66, .64, km)*(dm < .07); wrap = np.maximum(shin, foot*(ks > 1))
    lace = np.abs(np.sin(kf*np.pi*6)); turn = np.abs(np.sin((y-.10+.25*z)*np.pi/.030)); h = .0055*s1+.0060*np.maximum(belt, 0)+skirt*(1-belt)*(.0075+.0035*fbm(P*[70, 12, 70], 2))+cuff*(.0055+.0018*ss(.25, .10, lace))+wrap*(.0035+.0028*turn**.5)
    e = lambda m: m*(1-m)*4; h -= .0016*(s1*ss(.013, .018, np.abs((y-1.255)-.95*P[:, 0]+.10*(z-.03)))*ss(.023, .020, np.abs((y-1.255)-.95*P[:, 0]+.10*(z-.03))))
    return s1, belt, skirt*(1-belt), cuff, wrap, h
def plate(c, u, v, n, w, l, bow, t=.006, m=9):
    """a curved shield-shaped scute: c middle, u sideways, v along, n outwards"""
    c, u, v, n = map(np.array, (c, u, v, n)); P, Q = [], []
    for sd in (0, 1):
        for i in range(m):
            for j in range(m):
                a, b = i/(m-1)*2-1, j/(m-1)*2-1; wd = w*(1-.42*max(0, b)**2.2)*(1-.10*max(0, -b)**2); edge = max(abs(a), abs(b))**6; P.append(c+u*a*wd+v*b*l+n*(-bow*(a*a)-.30*bow*b*b+(t*(1-edge*.9) if sd else 0)+.10*w*(1-abs(a))**2*sd))
    k = lambda s, i, j: s*m*m+i*m+j
    for i in range(m-1):
        for j in range(m-1): Q += [(k(1,i,j),k(1,i+1,j),k(1,i+1,j+1)),(k(1,i,j),k(1,i+1,j+1),k(1,i,j+1)),(k(0,i,j),k(0,i+1,j+1),k(0,i+1,j)),(k(0,i,j),k(0,i,j+1),k(0,i+1,j+1))]
    for i in range(m-1):
        for A, B in (((i,0),(i+1,0)),((i+1,m-1),(i,m-1)),((0,i+1),(0,i)),((m-1,i),(m-1,i+1))): Q += [(k(0,*A),k(0,*B),k(1,*B)),(k(0,*A),k(1,*B),k(1,*A))]
    return np.array(P), np.array(Q)
def block(c, h, r=.35, n=5):
    """soft box, for pouches"""
    P, Q = [], []; c, h = np.array(c), np.array(h)
    for ax in range(3):
        for s in (-1, 1):
            o = len(P)
            for i in range(n):
                for j in range(n): v = np.zeros(3); v[ax] = s; v[(ax+1) % 3] = i/(n-1)*2-1; v[(ax+2) % 3] = j/(n-1)*2-1; w = v/np.linalg.norm(v)*1.28; P.append(c+h*(v*(1-r)+w*r))
            for i in range(n-1):
                for j in range(n-1): a, b, d, e = o+i*n+j, o+(i+1)*n+j, o+(i+1)*n+j+1, o+i*n+j+1; Q += [(a, b, d), (a, d, e)] if s > 0 else [(a, d, b), (a, e, d)]
    return np.array(P), np.array(Q)
def parts():
    out = [(*ball(EYE, EYE_R, 16, 9), 3, 'head')]; T = lambda st, k, b, n=8, fl=1.: out.append((*tube(st, n, 2, fl), k, b))
    for a, e, r in zip(np.radians([-27,3,33]), (.145,.170,.140), (.021,.024,.020)): s, c = np.sin(a), np.cos(a); x, z = .168+e*s, .005+e*c; T([(x-.022*s,.032,z-.022*c,r*.9),(x+.006*s,.036,z+.006*c,r*.92),(x+.030*s,.024,z+.030*c,r*.60),(x+.044*s,.006,z+.044*c,r*.10)], 2, 'toe3')
    for g in (.026, -.004, -.034): T([(*fist(-120, .033, g), .0112),(*fist(-144, .035, g), .0100),(*fist(-168, .034, g-.002), .0058),(*fist(-186, .030, g-.004), .0012)], 2, 'hand', 7)
    for i in range(9): z = .545-i*.0205; x = np.interp(z, [.36,.43,.495,.548,.575], [.060,.050,.040,.030,.014]); y = np.interp(z, [.36,.43,.495,.548], [1.751,1.747,1.741,1.736]); l = .013+.006*(i % 3 == 1); T([(x,y+.006,z,.0052),(x+.001,y-l*.5,z,.0040),(x,y-l,z-.003,.0008)], 1, 'head', 6, .8)
    for i in range(8): z = .535-i*.0205; x = np.interp(z, [.36,.43,.495,.548], [.052,.043,.033,.022]); y = 1.735; l = .010+.004*(i % 3 == 0); T([(x,y-.006,z,.0046),(x,y+l*.6,z,.0032),(x,y+l,z-.002,.0007)], 1, 'jaw', 6, .8)
    # keratin spines over head, neck and back: a crest that a cap or a banner can be tied to
    for y, z, l, b in ((1.858,.300,.052,'head'),(1.848,.235,.098,'head'),(1.806,.185,.090,'neck2'),(1.735,.138,.078,'neck2'),(1.660,.092,.066,'neck1'),(1.590,.050,.056,'chest'),(1.505,-.010,.042,'chest'),(1.420,-.045,.036,'chest')): out.append((*tube([(0,y-.012,z+.006,.0125),(0,y+l*.45,z-l*.45,.0095),(0,y+l*.70,z-l*.95,.0045),(0,y+l*.74,z-l*1.25,.0008)], 7, 2, .5), 7, b))
    T([(.040,1.842,.245,.0120),(.043,1.862,.195,.0170),(.048,1.884,.135,.0130),(.052,1.893,.075,.0080),(.054,1.888,.020,.0010)], 7, 'head', 9); T([(.066,1.799,.235,.0110),(.070,1.806,.190,.0150),(.076,1.816,.140,.0110),(.080,1.816,.095,.0060),(.082,1.806,.055,.0008)], 7, 'head', 9)
    # shoulder scutes, tied one over the other
    for k, w, l, o in ((-.02,.074,.060,.064),(.25,.068,.054,.064),(.50,.058,.048,.056)): c = SH+(EL-SH)*k; v = (EL-SH)/np.linalg.norm(EL-SH); n = np.array([.93,.30,-.05]); n -= v*(n@v); n /= np.linalg.norm(n); u = np.cross(v, n); out.append((*plate(c+n*(o+.012), u, v, n, w, l, .040, .008), 4, 'upperarm'))
    out.append((*plate((.165,1.552,.080), (0,0,1), (.93,-.36,0), (.36,.93,0), .066, .058, .026, .008), 4, 'clav'))
    for sg, y, z in ((1,1.005,.075),): out.append((*block((.118,y,z), (.030,.036,.020)), 5, 'hips')); out.append((*block((.118,y+.024,z+.004), (.032,.014,.021)), 5, 'hips'))
    out.append((*block((.150,1.004,-.030), (.018,.034,.034)), 5, 'hips'))
    P, Q = plate((0,1.052,.098), (1,0,0), (0,-1,0), (0,.1,.99), .036, .030, .007, .008, 7); out.append((P, Q, 6, 'hips'))
    for w, l, y, z in ((.078,.125,.925,.098),(.058,.165,.890,.110)): P, Q = plate((0,y,z), (1,0,0), (0,-1,.06), (0,.06,1), w, l, .022, .006, 9); P[:, 1] += np.where(P[:, 1] < y-l*.55, .016*np.sin(P[:, 0]*150), 0); out.append((P, Q, 8, 'hips'))      # loincloth, two torn layers
    c = [(0,1.500,.216),(.050,1.512,.198),(.088,1.530,.150),(.090,1.545,.090)]; T([(*p, .0036) for p in c], 5, 'chest', 5)
    for i, k in enumerate(np.linspace(0, .66, 5)): p = np.array([np.interp(k, [0,.33,.66,1], [q[j] for q in c]) for j in range(3)])+[0,-.004,.004]; T([(*p,.0062),(p[0]*1.02,p[1]-.014,p[2]+.004,.0056),(p[0]*1.03,p[1]-.032-.006*(i % 2),p[2]+.004,.0010)], 1, 'chest', 6)
    return out
def imp(P): x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; w = np.where(y > 1.68, .22, .50); w = np.where(np.linalg.norm(np.c_[x, y, z]-EYE, axis=1) < .045, .06, w); w = np.where(np.linalg.norm(np.c_[x, y, z]-GC, axis=1) < .10, .16, w); w = np.where(y < .10, .30, w); return np.where(z < -.6, .75, w)
def boost(c): return np.where((c[:, 2] > .2) & (c[:, 1] > 1.70), 2.4, np.where(np.linalg.norm(np.c_[np.abs(c[:, 0]), c[:, 1:]]-GC, axis=1) < .11, 1.3, 1.))
CUTS = [-1.1,-.7,-.3,.0,.22,.40]
def folds(P):
    a = mirror(P); x, y, z = a.T; s1, belt, sk, cuff, wrap, h = gear(P); worn = np.clip(s1+belt+sk+cuff+wrap, 0, 1); k = np.zeros(len(P)); head = ss(1.70, 1.76, y)*(z > .18)
    k -= creases(P, (0,.45,.9), 26, 5)*.0036*ss(1.50, 1.56, y)*(1-head); k -= creases(P+3, (0,.97,.2), 24, 6)*.0022*ss(1.06, 1.12, y)*ss(1.36, 1.28, y)*(x < .2)
    for c, d, r, q in ((LEG[1],(0,.9,.4),.11,.0036),(LEG[2],(0,.95,.3),.07,.0030),(EL,(0,.95,.3),.08,.0030),(SH,(.6,.8,0),.10,.0028),((.10,.95,.06),(0,.4,.9),.10,.0030)): k -= creases(P, d, 34, 6)*q*near(a, c, r)
    k -= creases(P, (0,0,1), 22, 3)*.0020*(z < -.3); return k*(1-worn)*(1-.7*head)+h+(fbm(P*14, 2)*.0020+fbm(P*34, 2)*.0010)*(1-.8*head)*(1-worn)
def scale_size(P): a = mirror(P); x, y, z = a.T; r = np.full(len(P), .0052); r = r*(1-.42*ss(1.60, 1.74, y)); r = np.where((noise(P*9.0+11) > .30) & (y < 1.65), r*1.7, r); back = ss(.02, -.06, z-(y-1.0)*.25)*(y > .9); r = r*(1+.6*back*(z > -.6)); r = np.where(np.linalg.norm(a-GC, axis=1) < .11, .0036, r); r = np.where(y < .12, .0042, r); return r*(1-.3*near(a, EYE, .05))
def smooth(P): return .55*(1-np.clip(sum(gear(P)[:5]), 0, 1))       # no scales on leather and hide
def plain(P, N, rnd):
    a = mirror(P); x, y, z = a.T; n1, n2, wob = fbm(P*4, 3), fbm(P*14+5, 2), noise(P*2.6+3); s1, belt, sk, cuff, wrap, h = gear(P); hd = ss(1.66, 1.74, y)*(z > .12)
    ax = np.interp(y, [.9,1.1,1.35,1.52,1.7,1.8], [-.06,-.01,.065,.12,.215,.33]); fr = np.where(z < -.2, -(y-np.interp(-z, [.13,.33,.6,.9,1.2,1.54], [.985,.90,.78,.665,.59,.56]))*9, (z-ax)*9)+n1*.35    # + is the front
    leg = ss(.90, .75, y)*(z > -.25); arm = ss(.19, .24, x+(1.46-y)*.10)*(y > .85); fr = np.where(leg > .5, .1+n1*.3+(.13-x)*4, fr); fr = np.where(arm > .5, n1*.3-.1-(x-.28)*4, fr)
    back, side, belly = np.array([.036,.050,.040]), np.array([.115,.120,.070]), np.array([.330,.270,.165]); dark = np.array([.016,.020,.018]); c = mix(back, side, ss(-.75, -.05, fr)); c = mix(c, belly, ss(.30, .95, fr)*(1-.75*hd))
    st = np.sin((y+z*.55)*2*np.pi/.115+wob*2.6)*.5+.5+n2*.35; c = mix(c, dark, ss(.60, .84, st)*ss(.45, -.10, fr)*(1-hd)*.75); c = mix(c, np.array([.030,.036,.030]), hd*ss(1.77, 1.84, y+n1*.02)*.8); c = mix(c, np.array([.290,.085,.030]), near(a, (.03,1.63,.30), .11)*ss(.0, .6, fr)*.85)      # rust red throat
    c = mix(c, dark, hd*near(a, EYE, .040)*.85); c = mix(c, np.array([.060,.050,.038]), hd*ss(.525, .555, z)*.7); c = mix(c, dark*1.5, (1-ss(.06, .20, y))*.55); c = mix(c, dark*1.6, near(a, GC, .10)*.35)
    # war paint: a chalk band over eyes and snout, three finger strokes on the cheek, rings on the upper arm; worn off at the edges
    w = ss(-.10, .28, n2+fbm(P*30, 2)*.7+.30); chalk = np.array([.560,.520,.430]); q = np.zeros(len(P)); u = z-.02*np.sin(y*40); q = np.maximum(q, hd*ss(.016, .011, np.abs(y-1.812-(z-.365)*.55))*(z > .318)*(z < .470)*ss(.030, .042, np.hypot(y-EYE[1], z-EYE[2])*1.9))
    for i in range(3): q = np.maximum(q, hd*ss(.0062, .0040, np.abs((z-.262-i*.022)+(y-1.75)*.5))*ss(1.700, 1.708, y)*ss(1.782-i*.004, 1.772-i*.004, y)*(x > .035))
    och = ss(-.05, .12, n2*.8+n1*.35+.10)*np.maximum(arm*ss(1.30, 1.34, y)*ss(1.50, 1.46, y), ss(1.33, 1.37, y)*ss(1.56, 1.52, y)*ss(.05, -.02, z-(y-1.30)*.30)*ss(.03, .05, x))*(1-hd); c = mix(c, np.array([.600,.330,.075]), och*.85)          # ochre rubbed over shoulders and upper back: the sign one sees from afar
    fro = ss(-.02, .10, n2*.8+n1*.35+.12)*(1-hd); bar = lambda v, w: ss(w, w*.75, np.abs(v)); q2 = np.maximum(np.maximum(bar(y-1.375+x*.55, .034), bar(y-1.265+x*.55, .030))*ss(.0, .10, z-ax)*(x < .19)*(arm < .5), np.maximum(bar(y-.80-x*.3, .032), bar(y-.70-x*.3, .030))*(z > -.02)*(leg > .3)); c = mix(c, np.array([.600,.330,.075]), q2*fro*.85)      # the same in broad strokes on chest and thighs
    kk, dd = seg(a, SH, EL)
    for i in range(2): q = np.maximum(q, arm*ss(.022, .016, np.abs(kk-.80-i*.10))*(dd < .09))
    c = mix(c, chalk, np.clip(q, 0, 1)*w*.90*(1-hd)); v = 1+(rnd-.5)*.36; v = np.where(rnd > .96, 1.35, v); v = np.where(rnd < .04, .65, v); c = c*(v*(1+n2*.30))[:, None]
    g3, g4 = fbm(P*[60, 20, 60], 2), fbm(P*40, 3); lea = np.array([.085,.045,.022])*(1+g4*.7)[:, None]; hide = mix(np.array([.200,.135,.075]), np.array([.060,.036,.020]), ss(-.25, .35, fbm(P*[9, 5, 9]+7, 3)))*(1+g3*.9)[:, None]; cloth = np.array([.200,.170,.120])*(1+g4*.5+.35*(np.abs(np.sin((y-.10+.25*z)*np.pi/.030))-.6))[:, None]
    c = mix(c, hide, sk); c = mix(c, lea, np.clip(s1, 0, 1)); c = mix(c, lea*.75, belt); c = mix(c, lea*1.1*(.55+.45*ss(.10, .30, np.abs(np.sin(seg(a, EL, WR)[0]*np.pi*6))))[:, None], cuff); c = mix(c, cloth*(.6+.4*ss(.05, .3, y))[:, None], wrap); return np.clip(c, .004, .8)
def part_paint(P, k, c, r):
    n = fbm(P*[70, 18, 18], 3); m = fbm(P*30, 3); g = lambda q, col, rr: (np.where((k == q)[:, None], np.array(col)*(1+m*.7)[:, None], c), np.where(k == q, rr, r))
    c, r = g(1, [.430,.350,.230], .38); c, r = g(2, [.050,.040,.032], .32); c, r = g(5, [.090,.048,.024], .62); c, r = g(8, [.120,.066,.036], .70); c = np.where((k == 8)[:, None], c*(.75+.5*ss(-.3, .4, fbm(P*[90, 14, 30], 3)))[:, None], c); c, r = g(6, [.200,.150,.085], .36); c, r = g(7, [.082,.055,.036], .36); c = np.where((k == 3)[:, None], c*[1.5,3.0,1.0], c)
    pl = np.array([.400,.315,.205])*(1+n*.5)[:, None]; pl = mix(pl, np.array([.060,.045,.030]), ss(.25, .6, noise(P*22)+n*.6)*.45); c = np.where((k == 4)[:, None], pl, c); r = np.where(k == 4, .50, r); return c, r
GAP = ([.30,.36,.43,.495,.548,.575], [1.750,1.746,1.742,1.737,1.735,1.735])
def mouth(P, N): x, y, z = mirror(P).T; return ss(.345, .365, z)*(1-ss(.560, .572, z))*(1-ss(.005, .009, np.abs(y-np.interp(z, *GAP))))*ss(.3, .7, np.abs(N[:, 1]))*(y > 1.70)
# ---- the painted sheet E01 laid over the sculpt (blattfarbe.py); not mirrored, strap and bracers differ left and right ----
both = lambda mid, c, s, L: [(0, y, c, q) for y, q in mid]+[(k*x, y, c+s*k*h, q) for x, y, h, q in L for k in (1, -1)]
FRONT = both([(1.69,66),(1.50,104),(1.40,128),(1.25,165),(1.10,193),(1.052,207),(.90,250),(.78,285)], 921, 1, [(.065,1.62,17,82),(.205,1.50,54,108),(.255,1.38,65,137),(.20,1.38,50,137),(.30,1.215,82,166),(.25,1.215,69,166),(.15,1.30,36,155),(.125,1.12,30,190),(.17,1.0,41,225),(.15,.74,42,285),(.23,.75,57,280),(.08,.72,24,290),(.17,.59,46,322),(.165,.40,54,372),(.165,.12,57,440),(.168,.035,57,463),(.25,.035,84,464),(.09,.035,36,464)])
BACK = both([(1.74,55),(1.60,80),(1.50,103),(1.30,150),(1.12,190),(1.04,203),(.95,228)], 1250, -1, [(.060,1.68,15,70),(.205,1.50,52,110),(.255,1.38,65,137),(.20,1.38,50,137),(.30,1.215,82,166),(.25,1.215,69,166),(.15,1.30,36,155),(.125,1.12,31,186),(.17,1.0,41,225),(.15,.74,42,285),(.23,.75,56,280),(.08,.72,26,290),(.17,.59,46,325),(.165,.40,48,370),(.165,.12,50,440),(.168,.035,52,463),(.24,.035,78,464),(.10,.035,32,464)])
SIDE = [(-.33,.978,296,229),(-.33,.822,296,279),(-.6,.836,360,258),(-.6,.724,360,295),(-.9,.702,433,276),(-.9,.628,433,303),(-1.2,.612,506,291),(-1.2,.568,506,307),(-1.54,.56,586,302),(-.15,1.03,272,214),(-.13,.85,274,272),(.07,1.46,243,125),(.22,1.42,197,140),(-.10,1.30,270,160),(.06,1.60,249,96),(.11,1.72,233,66),(.33,1.66,190,82),(.25,1.53,204,108),(.05,1.25,240,175),
    (.15,.59,222,330),(.19,.60,210,328),(.07,.60,250,328),(-.035,.39,257,375),(-.13,.275,276,397),(-.07,.17,264,420),(-.012,.08,250,447),(.10,.05,215,462),(.19,.03,185,465),(-.06,.03,259,465)]
HEAD = [(EYE[2],EYE[1],230,585),(.592,1.757,62,638),(.575,1.735,70,663),(.495,1.737,125,659),(.43,1.742,180,646),(.36,1.746,235,631),(.557,1.771,92,620),(.54,1.712,92,683),(.42,1.695,180,677),(.30,1.690,262,680),(.33,1.862,245,532),(.44,1.822,162,565),(.52,1.803,112,600),(.235,1.742,325,640),(.18,1.84,345,550),(.12,1.72,392,622),(.33,1.655,252,712),(.22,1.66,320,702)]
def mix_views(P, N, get):
    V = views(); a = np.abs(P[:, 0]); y, z = P[:, 1], P[:, 2]; w = noise(P*16)*.06; kf, df = seg(np.c_[a, y, z], EL, WR); fore = ss(-.02, .14, kf)*(a > .22)*(y < 1.30)*(y > .85); tail = ss(-.15, -.21, z)*(y > .5); hd = ss(1.64, 1.72, y-(z-.2)*.35+w*.3)*(z > .10)
    f, b, s = np.maximum(N[:, 2], 0)**5, np.maximum(-N[:, 2], 0)**5, np.abs(N[:, 0])**5; trunk = ss(.58, .68, y)*ss(1.60, 1.50, y)*(1-tail); s = s*(1-trunk*(1-ss(.20, .24, a)*ss(1.27, 1.33, y))); t = f+b+s+1e-3; f, b = np.where(trunk > .5, np.where(f+b+s < .02, ss(-.05, .05, N[:, 2]), f/t), f/t), b/t; b = np.where((trunk > .5) & (f+b < .5), 1-f, b)
    sd = get(V['side'], (2, 1)); c = sd+(get(V['front'], (0, 1))-sd)*(f*(1-tail))[:, None]; q = b/np.maximum(1-f, 1e-3); c = c+(get(V['back'], (0, 1))-c)*(q*(1-f)*(1-tail))[:, None]; c = c+(get(V['head'], (2, 1))-c)*hd[:, None]
    flat = ss(.80, .97, np.abs(N[:, 1]))*(1-hd)*(1-tail)*(y < 1.35); crown = hd*ss(.50, .80, N[:, 1])*ss(.54, .48, z)*.9; return c, (1-fore)*(1-flat)*(1-crown)
VIEWS_ = {}
def views():
    if not VIEWS_: from blattfarbe import View; VIEWS_.update(side=View('krieger-seite.jpg', SIDE, 420, origin=(100, 5)), front=View('krieger-vorn.jpg', FRONT, 420, .1, origin=(790, 5)), back=View('krieger-hinten.jpg', BACK, 420, .1, origin=(1125, 5)), head=View('krieger-kopf.jpg', HEAD, 1000, origin=(20, 505)))
    return VIEWS_
def hide():
    from blattfarbe import Hide, Tile
    if 'hide' not in views(): VIEWS_['hide'] = Hide(mix_views, Tile('krieger-haut.jpg', (15,15,85,85), .12), plain, EYE, skin=.18, under=1.); VIEWS_['hide'].half = lambda P, N: (P, N, 1.)
    return VIEWS_['hide']
relief = lambda P, N: hide().relief(P, N)
paint = lambda P, N, rnd: hide().paint(P, N, rnd)
B = {}
def bones():
    b = lambda n, p, h, t, r: B.__setitem__(n, (p, np.array(h, float), np.array(t, float), r))
    b('hips', None, (0,.985,-.060), (0,.950,-.090), .115); b('spine1', 'hips', (0,1.050,-.040), (0,1.170,.005), .105); b('spine2', 'spine1', (0,1.170,.005), (0,1.300,.050), .120); b('chest', 'spine2', (0,1.300,.050), (0,1.460,.100), .140)
    b('neck1', 'chest', (0,1.520,.125), (0,1.640,.190), .070); b('neck2', 'neck1', (0,1.640,.190), (0,1.745,.250), .064); b('head', 'neck2', (0,1.765,.262), (0,1.785,.540), .050); b('jaw', 'head', (0,1.742,.282), (0,1.722,.560), .018)
    t = [p[:3] for p in TAIL]; [b(f'tail{i+1}', 'hips' if i == 0 else f'tail{i}', t[i], t[i+1], (.095,.070,.050,.030,.014)[i]) for i in range(5)]
    for s, n in ((1, '.L'), (-1, '.R')):
        m = lambda p: (p[0]*s, p[1], p[2]); q = [m(p) for p in LEG]; b('thigh'+n, 'hips', q[0], q[1], .085); b('shin'+n, 'thigh'+n, q[1], q[2], .045); b('foot'+n, 'shin'+n, q[2], q[3], .034); b('toe3'+n, 'foot'+n, q[3], (q[3][0], .035, .165), .030)
        b('clav'+n, 'chest', m((.045,1.500,.105)), m((.165,1.478,.085)), .050); b('upperarm'+n, 'clav'+n, m(SH), m(EL), .052); b('forearm'+n, 'upperarm'+n, m(EL), m(WR), .036); b('hand'+n, 'forearm'+n, m(WR), m(GC), .040)
    return B
def limit(D, ix, a):
    x, y, z = a.T; g = np.interp(z, *GAP); hd = (z > .30) & (y > 1.69); D[~((y < g) & (z > .290) & (y > 1.68)), ix['jaw']] = 9; D[hd & (y <= g) & (z > .345), ix['head']] = 9; D[hd & (z > .34), ix['neck2']] = 9
    for s in ('.L', '.R'):
        arm = np.linalg.norm(a-GC, axis=1) < .115; D[arm] = np.where(np.arange(D.shape[1]) == ix['hand'+s], D[arm], np.maximum(D[arm], 1.)) if False else D[arm]
        D[y < 1.30, ix['clav'+s]] = 9; D[x < .13, ix['upperarm'+s]] += .25; D[(x > .24) & (y < 1.12), ix['thigh'+s]] = 9
        kf = (a-WR)@FD; D[kf > .030, ix['forearm'+s]] += .3; D[(x > .24) & (y < 1.35) & (y > .85)] += 0
    D[(x > .235) & (y > .85) & (y < 1.42)][:, [ix[n] for n in ('hips', 'spine1', 'spine2', 'chest')]] += .4; far = (x > .235) & (y > .85) & (y < 1.40)
    for n in ('hips', 'spine1', 'spine2', 'chest'): D[far, ix[n]] += .4
    D[(y > .80) & (y < 1.0) & (x < .16), ix['hips']] -= .012
RIGID = lambda a: ((a[:, 2] > .36) & (a[:, 1] > 1.69)) | (np.linalg.norm(a-GC, axis=1) < .068)
def partid(names, sm, V):
    x, y, z = V.T; p = np.zeros(len(V)); lg = {2: sm(lambda q: q.endswith('.R') and q[:2] in ('th','sh','fo','to') and q[:4] != 'fore'), 3: sm(lambda q: q.endswith('.L') and q[:2] in ('th','sh','fo','to') and q[:4] != 'fore')}
    for q, w in lg.items(): k = w*ss(.90, .66, y); p = np.where(w > .05, q-(1-k)*.45, p)
    w = sm(lambda q: q in ('neck1', 'neck2', 'head', 'jaw'))*ss(1.54, 1.66, y+(z-.15)*.3); p = np.where(w > .02, 1-(1-w)*.45, p); return np.where((z < -.20) & (y > .4) & (np.maximum(lg[2], lg[3]) < .4), 4-(1-ss(-.20, -.42, z))*.45, p)
# ---- motion ----
from math import radians as rad
qm = lambda p, q: np.array([p[3]*q[0]+p[0]*q[3]+p[1]*q[2]-p[2]*q[1], p[3]*q[1]-p[0]*q[2]+p[1]*q[3]+p[2]*q[0], p[3]*q[2]+p[0]*q[1]-p[1]*q[0]+p[2]*q[3], p[3]*q[3]-p[0]*q[0]-p[1]*q[1]-p[2]*q[2]])
qc = lambda q: q*[-1, -1, -1, 1]
def m2q(m):
    w = np.array([m[2, 1]-m[1, 2], m[0, 2]-m[2, 0], m[1, 0]-m[0, 1], 0]); t = np.trace(m)
    if t > -.5: q = np.r_[w[:3], 1+t]
    else: i = int(np.argmax(np.diag(m))); q = np.zeros(4); j, k = (i+1) % 3, (i+2) % 3; q[i] = 1+m[i, i]-m[j, j]-m[k, k]; q[j] = m[j, i]+m[i, j]; q[k] = m[k, i]+m[i, k]; q[3] = m[k, j]-m[j, k]
    return q/np.linalg.norm(q)
def q2m(q): x, y, z, w = q; return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
frame = lambda a, b: (lambda u, v: np.stack([u, v, np.cross(u, v)], 1))(np.array(a)/np.linalg.norm(a), (lambda w: w/np.linalg.norm(w))(np.array(b)-np.array(a)*(np.dot(a, b)/np.dot(a, a))))
def fk(R, loc, upto):
    """rotation and head position of one bone"""
    ch = []; n = upto
    while n: ch.append(n); n = B[n][0]
    M, p, ph = np.eye(3), None, None
    for n in ch[::-1]: h = B[n][1]; p = h+np.array(loc) if p is None else p+M@(h-ph); M = M@q2m(common.quat(R.get(n, {}))); ph = h
    return M, p
def arm(R, loc, s, target, barrel, up, pole, clav=0.):
    """Put the fist of side s on `target` (chest space offsets already applied), the fist's forearm axis turned to `barrel` and its grip axis to `up`."""
    sg = 1 if s == '.L' else -1; mr = np.array([sg, 1, 1]); R['clav'+s] = dict(z=clav*sg)
    M, p = fk(R, loc, 'clav'+s); sh = p+M@((SH-np.array([.045,1.500,.105]))*mr); F0 = frame(FG*mr, FD*mr); F1 = frame(up, barrel); H = F1@F0.T; wr = np.array(target)-H@((GC-WR)*mr)
    l1, l2 = np.linalg.norm(EL-SH), np.linalg.norm(WR-EL); d = wr-sh; D = np.linalg.norm(d)
    if D > (l1+l2)*.998: wr = sh+d/D*(l1+l2)*.998; d = wr-sh; D = np.linalg.norm(d)
    D = max(D, abs(l1-l2)+.02); e = d/D; ca = (l1*l1+D*D-l2*l2)/(2*l1*D); pl = np.array(pole)-e*np.dot(pole, e); pl /= np.linalg.norm(pl); el = sh+e*l1*ca+pl*l1*np.sqrt(max(0, 1-ca*ca))
    n0 = np.cross((EL-SH)*mr, (WR-EL)*mr); n1 = np.cross(el-sh, wr-el); U = frame(el-sh, n1)@frame((EL-SH)*mr, n0).T; V = frame(wr-el, n1)@frame((WR-EL)*mr, n0).T
    # let the forearm share the twist of the wrist
    rel = V.T@H; q = m2q(rel); ax = (WR-EL)*mr/l2; tw = 2*np.arctan2(q[:3]@ax, q[3]); tw = (tw+np.pi) % (2*np.pi)-np.pi; half = np.r_[ax*np.sin(tw*.3), np.cos(tw*.3)]; V = V@q2m(half)
    R['upperarm'+s] = dict(q=m2q(M.T@U)); R['forearm'+s] = dict(q=m2q(U.T@V)); R['hand'+s] = dict(q=m2q(V.T@H)); return np.linalg.norm(np.array(target)-H@((GC-WR)*mr)-wr)
def gun(R, loc, at, fwd, up, sup, pole=((-.7,-.8,-.3), (.55,-.9,.0)), left=None):
    """Rifle in chest space: `at` is the pistol grip, sup the distance to the left hand on the fore end; the right fist holds the grip, the left one the fore end from below."""
    M, p = fk(R, loc, 'chest'); w = lambda v: M@np.array(v, float); P = lambda v: p+M@(np.array(v, float)-B['chest'][1]); f = np.array(fwd, float); f /= np.linalg.norm(f); u = np.array(up, float); u -= f*(u@f); u /= np.linalg.norm(u)
    e1 = arm(R, loc, '.R', P(at), w(f-.25*u), w(u*.97+f*.25), w(pole[0]), .06); r = np.cross(u, f)                      # r: to the left
    if left is None: g = np.array(at)+f*sup+u*.045; e2 = arm(R, loc, '.L', P(g), w(-r*.55+u*.75+f*.25), w(f+.25*u), w(pole[1]), -.05)
    else: g, b, q = left; e2 = arm(R, loc, '.L', P(g), w(b), w(q), w(pole[1]), 0)
    return e1, e2
def leg(R, loc, s, fy, fz, pitch, out=0., fx=None):
    """ball of the foot at a point of the ground, sole pitched; the knee points forward and a little out"""
    sg = 1 if s == '.L' else -1; mr = np.array([sg, 1, 1]); J = [np.array(p)*mr for p in LEG]; M, p0 = fk(R, loc, 'hips'); hp = p0+M@(J[0]-B['hips'][1]); ft = np.array([(LEG[3][0]+out if fx is None else fx)*sg, fy, fz])
    c, q = np.cos(pitch), np.sin(pitch); F = np.array([[1, 0, 0], [0, c, -q], [0, q, c]]); an = ft+F@(J[2]-J[3]); l1, l2 = np.linalg.norm(J[1]-J[0]), np.linalg.norm(J[2]-J[1]); d = an-hp; D = np.linalg.norm(d); e = d/D
    if D > (l1+l2)*.997: D = (l1+l2)*.997; an = hp+e*D
    pl = np.array([.16*sg, 0, 1.])+M[:, 2]*.3; pl -= e*(pl@e); pl /= np.linalg.norm(pl); ca = (l1*l1+D*D-l2*l2)/(2*l1*D); kn = hp+e*l1*ca+pl*l1*np.sqrt(max(0, 1-ca*ca)); X = np.array([1., 0, 0])
    U = frame(kn-hp, X)@frame(J[1]-J[0], X).T; V = frame(an-kn, X)@frame(J[2]-J[1], X).T; Fr = frame(ft-an, X)@frame(J[3]-J[2], X).T
    R['thigh'+s] = dict(q=m2q(M.T@U)); R['shin'+s] = dict(q=m2q(U.T@V)); R['foot'+s] = dict(q=m2q(V.T@Fr)); R['toe3'+s] = dict(x=-pitch)
MY, MZ = LEG[3][1], LEG[3][2]
def feet(R, loc, l=(.05, 0), r=(-.05, 0), out=.06):
    for s, (z, y) in (('.L', l), ('.R', r)): leg(R, loc, s, MY+y, MZ+z, -y*2.2, out); R['toe3'+s]['x'] += 0
def gait(R, loc, t, stride, duty, lift, lead=.5, out=.02, base=0):
    for s, o in (('.L', 0), ('.R', .5)):
        u = (t+o) % 1
        if u < duty: e = u/duty; lf = max(0, (e-.60)/.40); fy, fz, pt = MY+.045*lf**1.6, MZ+base+stride*(lead-e), .10*(1-e)-.75*lf**1.4; toe = .75*lf**1.4
        else: e = (u-duty)/(1-duty); m = e*e*(3-2*e); fy, fz, pt = MY+.045*(1-e)**2+lift*sin(pi*e)**1.15*(1-.25*e), MZ+base+stride*(lead-1+m)+stride*.10*sin(pi*e)*e, -.75*(1-m)-.60*sin(pi*e)+.10*m; toe = .75*(1-e)**2+.30*sin(pi*e)
        leg(R, loc, s, fy, fz, pt, out); R['toe3'+s]['x'] = R['toe3'+s]['x']+toe
def tail(R, ph, amp, lift=0): [R.__setitem__(f'tail{i+1}', dict(y=amp*(.35+.22*i)*sin(ph-i*.7), x=lift*(.5 if i == 0 else .14))) for i in range(5)]
def body(R, lean, turn=0, head=0, look=0, roll=0):
    R['spine1'] = dict(x=lean*.35, y=turn*.3); R['spine2'] = dict(x=lean*.35, y=turn*.3); R['chest'] = dict(x=lean*.30, y=turn*.4); R['neck1'] = dict(x=-lean*.45+head*.5, y=(look-turn)*.35, z=roll*.4); R['neck2'] = dict(x=-lean*.35+head*.5, y=(look-turn)*.35, z=roll*.3); R['head'] = dict(x=-lean*.20, y=(look-turn)*.30, z=roll*.3)
SUP = .275                                                   # grip to fore end of the rifle
def carry(R, loc, sw=0, dn=0): return gun(R, loc, (-.120-.012*sw, 1.185+dn, .235), (.62+.05*sw, -.36+.05*sw, .70), (.10,.90,.42), .250, ((-.8,-.6,-.45), (.75,-.75,-.1)))
def idle(t):
    w = 2*pi*t; br = sin(3*w); R = {}; loc = (.006*sin(w), -.030+.004*br, 0); R['hips'] = dict(x=.05, y=.05*sin(w)); lk = curve(t, (0,0),(.10,.55),(.34,.60),(.46,-.55),(.72,-.60),(.86,0),(1,0)); body(R, .05+.012*br, lk*.25, .02, lk, .10*sin(w*2)*abs(lk)); R['jaw'] = dict(x=.03+.02*br); tail(R, 2*w, .10); feet(R, loc); carry(R, loc, 0, .004*br); return R, loc
def walk(t): w = 2*pi*t; b = 2*w; R = {}; loc = (.014*sin(w+.4), -.050+.016*cos(b+.6), 0); R['hips'] = dict(x=.10, y=.10*sin(w+.3), z=.035*sin(w)); body(R, .10+.02*sin(b), -.16*sin(w+.3), .02, 0); R['jaw'] = dict(x=.02); tail(R, w, .10); gait(R, loc, t, .62, .62, .10); carry(R, loc, .5*sin(w)); return R, loc
def run(t): w = 2*pi*t; b = 2*w+1.2; R = {}; loc = (0, -.085+.045*cos(b), .015*sin(b)); R['hips'] = dict(x=.30+.05*sin(b), y=.12*sin(w), z=.04*sin(w)); body(R, .28+.05*sin(b+.6), -.24*sin(w), -.06, 0); R['jaw'] = dict(x=.10+.05*sin(b)); tail(R, w, .10, .46+.10*sin(b+2)); gait(R, loc, t, .92, .36, .30, .44); carry(R, loc, sin(w), .012*sin(b+1)); return R, loc
def crouch(t): w = 2*pi*t; br = sin(3*w); R = {}; loc = (0, -.375+.005*br, -.045); R['hips'] = dict(x=.42); body(R, .36+.012*br, .05*sin(w), .0, .30*sin(w)); R['jaw'] = dict(x=.03+.02*br); tail(R, 2*w, .10, .42); feet(R, loc, (.21, 0), (-.15, .060), .24); carry(R, loc, 0, -.02+.004*br); return R, loc
def sneak(t):
    """the walk of the crouched body: same step as walk, so both can be mixed"""
    w = 2*pi*t; b = 2*w; R = {}; loc = (.012*sin(w+.4), -.300+.012*cos(b+.6), -.035); R['hips'] = dict(x=.40, y=.12*sin(w+.3), z=.03*sin(w)); body(R, .34+.02*sin(b), -.16*sin(w+.3), .0, 0); R['jaw'] = dict(x=.03); tail(R, w, .10, .40); gait(R, loc, t, .62, .62, .12, .56, .05); carry(R, loc, .4*sin(w), -.02); return R, loc
def side(t):
    """cross steps to the left with the gun up; backwards it goes to the right"""
    w = 2*pi*t; b = 2*w; R, loc = aim(0); loc = (.012*sin(w), -.095+.014*cos(b+.6), -.01); R['hips'] = dict(x=.12, y=-.16, z=.03*sin(w)); tail(R, w, .10, .12); S, D = .50, .60
    for s, o, z, x0 in (('.L', 0, .15, .165), ('.R', .5, -.13, .165)):
        sg = 1 if s == '.L' else -1; u = (t+o) % 1
        if u < D: e = u/D; x, y, p = x0*sg+S*(.5-e), .02*max(0, (e-.7)/.3)**1.5, 0
        else: e = (u-D)/(1-D); m = e*e*(3-2*e); x, y, p = x0*sg+S*(m-.5), .02*(1-e)**2+.10*sin(pi*e), -.30*sin(pi*e)
        leg(R, loc, s, MY+y, MZ+z, p, 0, x*sg); R['toe3'+s]['x'] += .25*sin(pi*e) if u >= D else 0
    aimed(R, loc); return R, loc
STOCK, LOB = np.array([-.070,1.495,.360]), np.array([-.110,1.420,.310])
def aimed(R, loc, kick=0, rise=0, at=STOCK):
    """stock in the right shoulder, sight line past the right eye"""
    M, _ = fk(R, loc, 'chest'); return gun(R, loc, at+np.array([0, .010*kick, -.045*kick]), M.T@np.array([0, .10*kick+rise, 1.]), M.T@np.array([0, 1., 0]), SUP, ((-.9,-.55,-.2), (.45,-.95,.1)))      # the barrel points where the warrior faces, however the trunk is turned
def aim(t): w = 2*pi*t; R = {}; loc = (0, -.055, -.01); R['hips'] = dict(x=.10, y=-.30); body(R, .08, -.10, .10, .34, -.20); R['neck1'] = dict(x=.55, y=.40, z=.21); R['neck2'] = dict(x=.14, y=.10, z=.23); R['head'] = dict(x=-.54, y=.25, z=-.29); R['jaw'] = dict(x=.0); tail(R, w, .05); feet(R, loc, (.17, 0), (-.16, 0), .10); aimed(R, loc, 0, .004*sin(w)); return R, loc
def fire(t): k = curve(t, (0,0),(.12,1),(1,0)); R, loc = aim(0); R['chest']['x'] -= .06*k; R['head']['x'] += .05*k; aimed(R, loc, k); return R, loc
def lob(t):
    """the thick tube stays lower: he looks over it, the pot flies in a high arc"""
    R, loc = aim(t); R['neck1'] = dict(x=.42, y=.14, z=-.13); R['neck2'] = dict(x=.05, y=.18, z=.14); R['head'] = dict(x=-.46, y=.12, z=0.); aimed(R, loc, 0, .004*sin(2*pi*t), LOB); return R, loc
def lobfire(t): k = curve(t, (0,0),(.12,1),(1,0)); R, loc = lob(0); R['chest']['x'] -= .10*k; R['head']['x'] += .08*k; aimed(R, loc, 1.6*k, 0, LOB); return R, loc
def reload(t):
    """gun lowered, left hand takes a cell from the belt and drives it in"""
    R = {}; loc = (0, -.045, 0); R['hips'] = dict(x=.10); d = curve(t, (0,0),(.12,1),(.86,1),(1,0)); body(R, .10+.10*d, .10*d, .22*d, .10*d); tail(R, 6*t, .06); feet(R, loc); at, f = np.array([-.115,1.250,.255]), np.array([.30,.18,.93]); g = curve(t, (0,0),(.20,1),(.30,1),(.48,2),(.56,2),(.72,3),(.78,3.25),(.84,3),(1,4)); f /= np.linalg.norm(f)
    M = [at+f*.250+[0,.045,0], at+f*.120+[.02,-.060,0], np.array([.150,1.020,.130]), at+f*.120+[.02,-.050,0], at+f*.250+[0,.045,0]]; i = min(3, int(g)); u = g-i; u = u*u*(3-2*u); gun(R, loc, at, f, (.20,1,-.1), .25, left=(M[i]*(1-u)+M[i+1]*u, (-.5,.7,.45), (.2,.35,1) if g < 3.5 else (.3,.3,1))); return R, loc
def shield(R, loc, up=0, back=0, sw=0):
    """left forearm carries the shield across the body, right hand the cleaver"""
    M, p = fk(R, loc, 'chest'); w = lambda v: M@np.array(v, float); P = lambda v: p+M@(np.array(v, float)-B['chest'][1])
    arm(R, loc, '.L', P((.010+.02*sw, 1.270+.090*up, .375)), w((-1,.05,.10)), w((0,1,.0)), w((.9,-.45,.35)), 0); return lambda at, blade, kn, pole=(-.9,-.6,-.3): arm(R, loc, '.R', P(at), w(kn), w(blade), w(pole), .05)
def guard(t): w = 2*pi*t; R = {}; loc = (0, -.120+.006*sin(3*w), 0); R['hips'] = dict(x=.20, y=-.22); body(R, .16, -.10, .02, .30); R['jaw'] = dict(x=.06); tail(R, w, .08, .35); feet(R, loc, (.18, 0), (-.14, 0), .14); shield(R, loc, .75)((-.260, 1.330+.01*sin(3*w), .110), (-.10,.90,-.35), (.1,.35,.9)); return R, loc
def charge(t): w = 2*pi*t; R, loc = run(t); shield(R, loc, .45+.12*sin(2*w+1), 0, sin(w))((-.300, 1.260+.03*sin(2*w), .070-.05*sin(w)), (-.25,.55,.75), (.05,-.45,.85)); return R, loc
def swing(t):
    """winds up over the shoulder, steps in and brings the blade down across the body"""
    R = {}; r = curve(t, (0,0),(.30,1),(.42,1),(.56,0),(1,0)); s = curve(t, (0,0),(.40,0),(.58,1),(.70,1),(1,0)); st = curve(t, (0,0),(.32,0),(.54,1),(.76,1),(1,0)); up = sin(pi*np.clip((t-.32)/.22, 0, 1)); loc = (0, -.105-.05*s, .16*st-.04*r); R['hips'] = dict(x=.18+.12*s, y=-.22-.15*r+.45*s); body(R, .14-.22*r+.34*s, -.10-.38*r+.62*s, .0, .30-.1*s); R['jaw'] = dict(x=.10+.35*max(r*.4, s)); tail(R, t*6, .08, .35); feet(R, loc, (.18+.22*st, .06*up), (-.14, .03*st), .12)
    a, b, c = np.array([-.260,1.330,.110]), np.array([-.280,1.610,-.030]), np.array([.060,1.090,.430]); q = np.array; e = 1-r-s if r+s < 1 else 0; k = r+s+e; mixv = lambda u, v, z: (u*e+v*r+z*s)/k; shield(R, loc, .75-.9*s-.25*r)(mixv(a, b, c)+q([-.10,.05,.10])*sin(pi*min(1, max(0, (t-.42)/.14)))*(1 if .42 < t < .56 else 0), mixv(q([-.10,.90,-.35]), q([-.15,.35,-.95]), q([.35,-.45,.85])), mixv(q([.1,.35,.9]), q([.1,1.,.25]), q([.45,-.80,.15]))); return R, loc
def roar(t):
    """war cry: chest out, weapon thrust up"""
    r = curve(t, (0,0),(.18,1),(.76,1),(1,0)); q = sin(t*2*pi*11)*.012*r; R = {}; loc = (0, -.050-.03*r, -.02*r); R['hips'] = dict(x=.06-.10*r); body(R, .05-.38*r+q, .10*r, -.12*r, .05*sin(t*9)*r); R['jaw'] = dict(x=.50*r+q*2); tail(R, t*8, .12, .3*r); feet(R, loc, (.10+.06*r, 0), (-.08-.06*r, 0), .12)
    M, p = fk(R, loc, 'chest'); w = lambda v: M@np.array(v, float); P = lambda v: p+M@(np.array(v, float)-B['chest'][1]); carry(R, loc); K = {k: dict(R[k]) for k in R}; a = np.array([-.120,1.185,.235]); b = np.array([-.330,1.830,.170]); m = lambda u, v: np.array(u, float)*(1-r)+np.array(v, float)*r
    arm(R, loc, '.R', P(m(a, b)), w(m((.55,-.60,.60), (-.10,.80,.60))), w(m((.25,.80,.55), (-.10,-.60,.80)) if False else m((.25,.80,.55), (.25,.75,-.60))), w((-.9,-.2,-.2)), .05+.35*r); arm(R, loc, '.L', P(m((.035,1.140,.410), (.360,1.200,.260))), w(m((-.5,.6,.5), (.35,-.15,.9))), w(m((.6,-.2,.7), (0,.95,.2))), w((.9,-.6,-.2)), 0); return R, loc
def hit(t): j = curve(t, (0,0),(.14,1),(.55,.30),(1,0)); s = curve(t, (0,0),(.28,1),(.62,.5),(1,0)); st = curve(t, (0,0),(.02,0),(.24,1),(.58,1),(.84,0),(1,0)); up = sin(pi*np.clip((t-.02)/.24, 0, 1)); R = {}; loc = (.05*s, -.055-.10*s, -.09*j); R['hips'] = dict(x=.05-.16*j+.12*s, y=.22*j, z=.10*s); body(R, .08-.34*j+.30*s, .34*j, -.30*j+.1*s, .1*j, -.25*j); R['jaw'] = dict(x=.05+.40*max(j, .5*s)); tail(R, t*6, .10, .4*j); feet(R, loc, (.05+.05*st, 0), (-.05-.22*st, .06*up), .10); carry(R, loc, .5*j, -.05*j); return R, loc
def die(t): R = {}; loc = (0, 0, 0); body(R, .10, .10, .25, .3, .25); R['jaw'] = dict(x=.22); tail(R, .6, .22, .1); [R.__setitem__('thigh'+s, dict(x=-.35-.25*(s == '.L'))) for s in ('.L', '.R')]; [R.__setitem__('shin'+s, dict(x=.55+.4*(s == '.L'))) for s in ('.L', '.R')]; [R.__setitem__('foot'+s, dict(x=.15)) for s in ('.L', '.R')]; R['upperarm.L'] = dict(x=-.35, z=.55); R['forearm.L'] = dict(x=-.35); R['upperarm.R'] = dict(x=.25, z=-.75); R['forearm.R'] = dict(x=-.25); return R, loc
def shut(f):
    def g(t): R, loc = f(t); R['jaw'] = dict(x=R.get('jaw', {}).get('x', 0)-.075); return R, loc
    return g
CLIPS = {k: (shut(f), n, st) for k, (f, n, st) in {'idle': (idle, 240, 4), 'walk': (walk, 28, 1), 'run': (run, 18, 1), 'crouch': (crouch, 180, 6), 'sneak': (sneak, 28, 1), 'side': (side, 28, 1), 'aim': (aim, 60, 6), 'fire': (fire, 8, 1), 'lob': (lob, 60, 6), 'lobfire': (lobfire, 8, 1), 'reload': (reload, 66, 2), 'guard': (guard, 60, 4), 'charge': (charge, 18, 1), 'bite': (swing, 28, 1), 'roar': (roar, 54, 2), 'hit': (hit, 18, 1), 'die': (die, 1, 1)}.items()}
CYC = (.92/.36, .62/.62)                                     # way of one run and one walk cycle; side: .50/.60, known to the game
VIEWS = {'side': ((5.6,.25,1.15),(0,.30,.93),62), 'front': ((2.6,-4.9,1.45),(0,0,.95),62), 'head': ((.85,-1.25,1.92),(.0,-.30,1.72),85), 'back': ((3.4,4.8,1.8),(0,.3,.92),62), 'hand': ((1.1,-1.2,1.15),(.30,-.2,1.0),85), 'fr': ((0,-5.6,1.1),(0,0,.95),62), 'left': ((-5.6,-.3,1.2),(0,.25,.95),62), 'chest': ((.9,-2.2,1.45),(0,-.1,1.2),70)}
