"""Stegosaurus. Axes: x sideways, y up, z forward; hip joint at 0.82. In the game one unit is 2.5 m."""
from common import *
NAME, TRIS, LEGZ = 'stego', 18500, .40
LEGS = {'hind': [(.190,.880,-.420), (.252,.540,-.285), (.240,.205,-.430), (.245,.058,-.370)], 'front': [(.205,.620,.340), (.295,.375,.245), (.262,.150,.325), (.262,.048,.360)]}
EYE, EYE_R = (.0560,.5480,1.0200), .0095
def axes(q): return join_axis(np.arange(-.006*q, .09, .0032*q), np.arange(.09, .50, .0052*q)), join_axis(np.arange(-.02, .38, .0060*q), np.arange(.38, .66, .0036*q), np.arange(.66, 1.38, .0066*q)), join_axis(np.arange(-2.06, .88, .0075*q), np.arange(.88, 1.36, .0034*q))
SPINE = ([-2.0,-1.62,-1.38,-1.12,-.85,-.52,-.25,.05,.32,.52,.70,.90], [.755,.800,.860,.945,1.085,1.215,1.265,1.180,.985,.815,.700,.632])       # height of the back
def shapes(f):
    L, C, H = f.loft, f.cap, f.chain
    L([(0,.905,-.98,.095,.125,.120),(0,.930,-.78,.165,.185,.190),(0,.945,-.52,.255,.265,.300),(0,.930,-.24,.325,.330,.385),(0,.855,.05,.335,.320,.390),(0,.725,.32,.275,.255,.300),(0,.620,.52,.190,.190,.205),(0,.575,.68,.122,.130,.140)], .05, n=2.1)
    L([(0,.600,.58,.140,.150,.160),(0,.565,.76,.098,.110,.118),(0,.545,.90,.072,.084,.088),(0,.540,.98,.060,.066,.070)], .05)
    L([(0,.900,-.88,.115,.140,.140),(0,.860,-1.12,.078,.092,.096),(0,.800,-1.38,.054,.064,.066),(0,.758,-1.62,.038,.044,.044),(0,.735,-1.88,.018,.020,.020),(0,.732,-1.97,.008,.008,.008)], .05)
    H([(.130,1.080,-.60,.085),(.150,1.080,-.36,.095),(.150,1.020,-.08,.090)], .09); H([(.160,.790,.22,.090),(.215,.680,.34,.105),(.170,.560,.44,.085)], .08); H([(.050,.420,.44,.075),(.100,.450,.50,.065)], .07)
    # hind leg, a tall column
    L([(.150,.980,-.450,.105,.190,.190),(.195,.810,-.410,.120,.205,.190),(.232,.650,-.335,.108,.165,.150),(.250,.535,-.290,.086,.112,.108)], .07, front=True)
    L([(.252,.545,-.288,.085,.104,.114),(.247,.420,-.345,.072,.078,.096),(.242,.290,-.405,.061,.062,.070),(.240,.200,-.426,.062,.064,.066),(.243,.105,-.398,.074,.084,.074),(.245,.032,-.378,.086,.100,.084)], .035, front=True)
    # front leg, short with the elbow out
    L([(.170,.700,.320,.085,.130,.130),(.235,.560,.320,.092,.110,.118),(.285,.430,.275,.080,.086,.100),(.296,.365,.248,.070,.074,.084)], .06, front=True)
    L([(.296,.380,.250,.070,.074,.084),(.283,.285,.280,.061,.061,.066),(.266,.195,.312,.053,.054,.055),(.262,.135,.330,.055,.058,.056),(.262,.070,.348,.066,.074,.062),(.262,.026,.356,.074,.086,.068)], .03, front=True)
    for (cx, cz, r, n, e) in ((.245,-.370,.028,3,.082), (.262,.352,.024,4,.072)):
        for a in np.radians(np.linspace(-46, 46, n)): x, z = cx+e*np.sin(a), cz-.02+e*1.10*np.cos(a); C((x,.044,z-.010), (x+.008*np.sin(a),.028,z+.010), r, r*.86, .014)
    # small, narrow head with a beak
    L([(0,.540,.930,.060,.062,.070),(0,.545,.985,.062,.056,.066),(0,.535,1.045,.057,.050,.056),(0,.512,1.115,.044,.042,.040),(0,.488,1.180,.033,.034,.026),(0,.466,1.235,.026,.027,.020),(0,.446,1.272,.014,.014,.014)], .02, n=2.3)
    keep = f.G; f.G = np.full_like(keep, 9); L([(0,.476,.970,.050,.028,.036),(0,.466,1.045,.046,.026,.030),(0,.450,1.115,.036,.018,.022),(0,.434,1.180,.027,.013,.017),(0,.420,1.228,.018,.009,.012)], .01, n=2.4); jaw = f.G; f.G = keep; f.join(jaw, .009)
    H([(.036,.584,.985,.013),(.047,.580,1.020,.013),(.040,.560,1.062,.010)], .014); C((.074,.549,1.024),(.062,.548,1.021), .0125, .0115, .007, 'sub'); C(EYE, EYE, EYE_R-.001, EYE_R-.001, .0007)
    ex, ey, ez = EYE; lid = lambda up: [(ex+EYE_R*.5*c, ey+EYE_R*np.sin(a), ez+s*EYE_R*1.1, r) for s, a, c, r in ((-1.15,.1*up,.4,.0032),(-.6,.62*up,1.1,.0037),(0,.88*up,1.2,.0040),(.6,.60*up,1.1,.0036),(1.2,-.1,.4,.0030))]; H(lid(1), .005); H(lid(-.95), .005)
    C((.030,.494,1.205),(.018,.493,1.203), .0070, .0055, .005, 'sub')
    for i in range(46):                                                                                                      # throat armour
        z = .50+.42*((i*.618) % 1); a = -.9+1.5*((i*.371) % 1); r = np.interp(z, [.5,.7,.92], [.150,.112,.064]); y = np.interp(z, [.5,.7,.92], [.60,.565,.54]); p = np.array([r*np.cos(a)*.86, y-r*abs(np.sin(a-.4)), z]); C(tuple(p), tuple(p+[.004,-.003,0]), .0105, .007, .008)
def plate(z, side, h, l, lean=.26):
    """One bony plate: a leaf with a sharp edge, thick at its foot."""
    y = np.interp(z, *SPINE)-.030; sl = np.interp(z+.05, *SPINE)-np.interp(z-.05, *SPINE); up = np.array([side*np.sin(lean), np.cos(lean), 0]); up = up+np.array([0, 0, -sl*4.0-.10]); up /= np.linalg.norm(up); fw = np.array([0, sl*10, 1.]); fw -= up*(fw@up); fw /= np.linalg.norm(fw); sd = np.cross(up, fw); P, T = [], []; n = 16
    us, a, th = [0,.10,.24,.42,.58,.72,.84,.93,1.], [.46,.60,.84,1.,.94,.74,.48,.24,.03], [.075,.055,.040,.032,.026,.021,.016,.010,.003]
    for j, (u, w, t) in enumerate(zip(us, a, th)):
        for i in range(n): b = 2*np.pi*i/n; c, s = np.cos(b), np.sin(b); q = 1+.030*np.sin(i*2.4+j*1.7+z*31)*(j > 1); P.append(np.array([side*np.interp(z, [-1.7,-1.2,-.4,.3,.8], [.012,.022,.045,.040,.020]), y, z])+up*u*h+fw*c*w*l*.5*q-up*0+sd*np.sign(s)*abs(s)**1.5*t*l*.62+fw*(-.06*l*u))
    for j in range(len(us)-1):
        for i in range(n): p, r = j*n+i, j*n+(i+1) % n; T += [(p, r, r+n), (p, r+n, p+n)]
    P.append(np.mean(P[-n:], 0)); T += [((len(us)-1)*n+i, (len(us)-1)*n+(i+1) % n, len(P)-1) for i in range(n)]; P, T = np.array(P), np.array(T); v = P[T]; m = np.einsum('ij,ij->i', np.cross(v[:, 1]-v[:, 0], v[:, 2]-v[:, 0]), v.mean(1)-(P.mean(0))).sum(); return P, (T if m > 0 else T[:, ::-1])
ROW = [(.80,.075,.075),(.68,.110,.100),(.55,.155,.130),(.41,.210,.170),(.255,.280,.215),(.085,.350,.265),(-.10,.415,.310),(-.295,.455,.345),(-.50,.450,.345),(-.70,.395,.310),(-.885,.320,.255),(-1.05,.245,.205),(-1.20,.185,.160),(-1.335,.135,.125),(-1.455,.095,.095)]
def bone_at(z): return 'neck2' if z > .74 else 'neck1' if z > .56 else 'chest' if z > .20 else 'spine2' if z > -.06 else 'spine1' if z > -.40 else 'hips' if z > -.80 else 'tail1' if z > -1.12 else 'tail2' if z > -1.38 else 'tail3'
def parts():
    out = [(*ball(EYE, EYE_R, 14, 8), 3, 'head')]
    for i, (z, h, l) in enumerate(ROW): out.append((*plate(z, 1 if i % 2 else -1, h, l), 6, bone_at(z)))                    # two rows, one side ahead of the other
    for z, k in ((-1.60, 1.), (-1.80, .92)): out.append((*tube([(.018,.770,z,.034*k),(.085*k,.835,z-.045,.030*k),(.190*k,.905,z-.130,.021*k),(.280*k,.955,z-.225,.012*k),(.335*k,.980,z-.300,.002)], 10, 3), 2, 'tail4'))
    for (cx, cz, r, n, e, b) in ((.245,-.370,.026,3,.082,'toe_h'), (.262,.352,.022,4,.072,'toe_f')):
        for a in np.radians(np.linspace(-46, 46, n)): s, c = np.sin(a), np.cos(a); x, z = cx+e*s, cz-.02+e*1.1*c; out.append((*tube([(x,.044,z-.002,r),(x+.014*s,.034,z+.014*c,r*.95),(x+.026*s,.019,z+.028*c,r*.62),(x+.029*s,.010,z+.031*c,r*.2)], 8, 1, 1.0), 2, b))
    return out
LEAF = []
def leaf(P):
    """the big plate of the sheet D14 on every plate: place on the plate (forward, up) -> picture"""
    from scipy.ndimage import map_coordinates
    from blattfarbe import picture, grade
    if not LEAF: LEAF.append(picture('stego-seite.jpg', even=.1)[5:150, 410:550])
    best = np.full(len(P), 9.); px = np.zeros((len(P), 2))
    for i, (z, h, l) in enumerate(ROW):
        sd = 1 if i % 2 else -1; sl = np.interp(z+.05, *SPINE)-np.interp(z-.05, *SPINE); up = np.array([sd*np.sin(.26), np.cos(.26), -sl*4.0-.10]); up /= np.linalg.norm(up); fw = np.array([0, sl*10, 1.]); fw -= up*(fw@up); fw /= np.linalg.norm(fw)
        d = P-np.array([sd*np.interp(z, [-1.7,-1.2,-.4,.3,.8], [.012,.022,.045,.040,.020]), np.interp(z, *SPINE)-.030, z]); u = d@up/h; w = (d@fw+.06*l*u)/(l*.5); o = np.abs(d@np.cross(up, fw))/h*3+np.maximum(np.abs(w)-1, 0)+np.maximum(-u, 0)+np.maximum(u-1, 0); m = o < best; best = np.where(m, o, best)
        px[m] = np.stack([5+2+(1-np.clip(u, 0, 1))*128, 70-w*56+np.clip(u-.5, 0, 1)*22], 1)[m]
    return grade(np.stack([map_coordinates(LEAF[0][..., i], [px[:, 0]-3, px[:, 1]], order=1, mode='nearest') for i in range(3)], 1))
def part_paint(P, k, c, r):
    """Plates: horn-brown foot, warm flush towards the edge, grooves; tail spikes pale."""
    pl = k == 6; base = np.interp(P[:, 2], *SPINE); h = np.clip((P[:, 1]-base)/np.interp(P[:, 2], [-1.5,-1.2,-.4,.2,.8], [.10,.20,.46,.30,.08]), 0, 1.1); n = fbm(P*[9, 9, 9], 3); g = noise(P*[30, 5, 46]); ve = 1-ss(0, .10, np.abs(noise(P*[6, 7, 15]+3)))
    q = mix(np.array([.105,.085,.050]), np.array([.300,.100,.034]), ss(.15, .75, h+n*.25)); q = mix(q, np.array([.480,.260,.085]), ss(.74, 1.02, h+n*.18)*.85); q = mix(q, np.array([.120,.030,.018]), ve*ss(.10, .35, h)*(1-ss(.8, 1, h))*.55); q = q*(1+g*.40)[:, None]
    if pl.any(): q[pl] = leaf(P[pl])*1.1
    sp = (k == 2) & (P[:, 1] > .6); t = ss(.05, .30, np.abs(P[:, 0])); s = mix(np.array([.140,.110,.070]), np.array([.520,.450,.320]), t)*(1+noise(P*[14, 60, 60])*.5)[:, None]
    c = np.where(pl[:, None], q, np.where(sp[:, None], s, c)); return np.clip(c, .004, .8), np.where(pl, .52+.10*g, r)
def part_bump(P, k):
    e = .004; f = lambda p: noise(p*[30, 5, 46])*.0030+fbm(p*[22, 14, 22], 2)*.0040-(1-ss(0, .10, np.abs(noise(p*[6, 7, 15]+3))))*.0022; f0 = f(P); g = np.stack([(f(P+np.eye(3)[i]*e)-f0)/e for i in range(3)], 1); return -g*np.where(k == 6, 1.5, 0)[:, None]
def imp(P): x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; w = np.where(z > .90, .22, .50); w = np.where(np.linalg.norm(np.c_[x, y, z]-EYE, axis=1) < .035, .06, w); w = np.where(y < .13, .36, w); return np.where(z < -1.2, .7, w)
def boost(c): return np.where(c[:, 2] > .90, 2.6, 1.)
CUTS = [-1.4,-.95,-.45,.05,.45,.90]
def folds(P):
    a = mirror(P); x, y, z = a.T; h = np.zeros(len(P)); body = ss(-1.0, -.7, z)*(1-ss(.45, .65, z)); neck = ss(.48, .60, z)*(1-ss(.86, .94, z)); head = ss(.90, .98, z)
    h -= creases(P, (0,.25,.97), 10, 2.7)*.0062*body*ss(.35, .55, y); h -= creases(P+4, (0,.3,.95), 19, 5)*.0034*body; h -= creases(P, (0,.2,.98), 22, 5)*.0056*neck
    for c, d, r, k in ((LEGS['hind'][1],(0,.9,.4),.18,.0068),(LEGS['hind'][2],(0,.95,.3),.11,.0056),(LEGS['front'][1],(0,.9,.4),.14,.0060),(LEGS['front'][2],(0,.95,.3),.10,.0050),((.18,.74,-.14),(0,.4,.9),.22,.0075),((.19,.62,.20),(0,.4,.9),.17,.0070)): h -= creases(P, d, 21, 5)*k*near(a, c, r)
    h -= creases(P+9, (0,.95,.2), 17, 6)*.0030*(1-ss(.42, .58, y)); h -= creases(P, (0,0,1), 15, 3)*.0036*(1-ss(-1.25, -.95, z))
    return h*(1-.8*head)+(fbm(P*9, 2)*.0052+fbm(P*25, 2)*.0026)*(1-.85*head)
def scale_size(P): a = mirror(P); x, y, z = a.T; r = np.full(len(P), .0066); r = r*(1-.28*(1-ss(.35, .55, y))*(z < .5)); r = r*(1-.50*ss(.86, .96, z)); big = noise(P*7.5+11); r = np.where((big > .26) & (y > .55) & (z < .6), r*1.95, r); return r*(1-.35*near(a, EYE, .035))
def plain(P, N, rnd):
    a = mirror(P); x, y, z = a.T; n1, n2, wob = fbm(P*3.0, 3), fbm(P*10.0+5, 2), noise(P*1.6+3); hd = ss(.88, .98, z)
    k = np.clip((y-np.interp(z, [-1.9,-1.2,-.6,0,.4,.7,1.], [.70,.78,.66,.50,.42,.46,.46]))/np.interp(z, [-1.9,-1.2,-.6,0,.4,.7,1.], [.06,.18,.52,.66,.46,.24,.14])+n1*.24, 0, 1.2)
    back, side, belly = np.array([.044,.050,.024]), np.array([.150,.118,.052]), np.array([.330,.262,.150]); dark = np.array([.022,.022,.014]); c = mix(belly, side, ss(.06, .38, k)); c = mix(c, back, ss(.55, 1.0, k))
    sp = noise(P*[7.5, 7.5, 7.5]+21)+n2*.18; c = mix(c, dark, ss(.16, .27, sp)*ss(.30, .55, k)*(1-hd)*.75); c = mix(c, np.array([.340,.215,.075]), ss(.07, .13, sp)*(1-ss(.15, .20, sp))*ss(.30, .50, k)*(1-hd)*.70)       # dark patches with an ochre edge
    c = mix(c, np.array([.215,.095,.034]), ss(.80, 1.05, k+n2*.2)*.45); c = mix(c, np.array([.150,.130,.075]), hd*.5); c = mix(c, dark, hd*near(a, EYE, .032)*.6); c = mix(c, np.array([.055,.045,.032]), ss(1.165, 1.215, z+n2*.01)*.9)
    c = mix(c, np.array([.066,.054,.036]), (1-ss(.08, .28, y))*.65); v = 1+(rnd-.5)*.36; v = np.where(rnd > .96, 1.4, v); v = np.where(rnd < .04, .62, v); return np.clip(c*(v*(1+n2*.34))[:, None], .004, .8)
# ---- the painted sheet laid over the sculpt, the form bent into its outline (blattkleid.py) ----
SIDE = [(1.283, 0.438, 21, 355), (1.013, 0.602, 100, 305), (0.801, 0.667, 173, 293), (0.598, 0.794, 257, 243), (0.358, 1.016, 307, 193), (-0.013, 1.213, 400, 153), (-0.252, 1.252, 497, 141), (-0.623, 1.191, 600, 160), (-0.798, 1.121, 687, 187), (-1.06, 0.968, 767, 230), (-1.278, 0.898, 840, 267), (-1.518, 0.826, 933, 283), (-1.976, 0.735, 1125, 283), (-1.627, 0.711, 1000, 315), (-1.234, 0.757, 800, 325), (-0.776, 0.75, 693, 330), (-0.471, 0.608, 620, 357), (-0.187, 0.51, 483, 388), (0.179, 0.467, 383, 393), (0.402, 0.347, 280, 397), (0.576, 0.427, 237, 377), (0.936, 0.456, 100, 361), (1.209, 0.412, 37, 360), (-0.39, 1.655, 498, 12), (-0.608, 1.61, 595, 27), (-0.815, 1.477, 701, 78), (-0.994, 1.326, 762, 142), (-1.136, 1.171, 810, 183), (-1.256, 1.06, 825, 221), (-1.372, 0.968, 868, 231), (-1.474, 0.898, 903, 254), (-0.117, 1.592, 392, 57), (0.125, 1.461, 311, 105), (0.293, 1.269, 252, 176), (0.45, 1.077, 283, 160), (0.572, 0.914, 253, 212), (0.686, 0.787, 217, 252), (-0.165, 1.426, 418, 100), (-0.506, 1.437, 541, 87), (-0.285, 1.241, 480, 140), (-0.602, 1.296, 595, 117), (-0.903, 1.274, 715, 130), (-0.754, 1.117, 673, 180), (0.227, 1.285, 283, 157), (-0.023, 1.296, 365, 143), (0.206, 1.154, 307, 197), (-1.9, 0.979, 1033, 223), (-1.601, 0.75, 973, 282), (-2.096, 0.979, 1103, 207), (-1.801, 0.755, 1007, 293), (0.326, 0.39, 320, 400), (0.166, 0.39, 380, 403), (0.374, 0.183, 313, 467), (0.262, 0.205, 363, 467), (0.441, 0.019, 291, 532), (0.302, -0.013, 363, 532), (0.413, 0.576, 293, 353), (0.201, 0.576, 373, 353), (-0.263, 0.434, 550, 397), (-0.42, 0.51, 610, 373), (-0.364, 0.205, 590, 460), (-0.486, 0.248, 640, 453), (-0.263, 0.026, 567, 532), (-0.453, -0.013, 648, 530), (-0.181, 0.619, 527, 353), (0.031, 0.837, 400, 267), (-0.296, 0.837, 527, 267)]
KLEID = dict(pic='stego-seite.jpg', legs=[(222,390,388,552),(470,390,655,552),(120,120,310,300)], ground=535)
import blattkleid; WARP = blattkleid.bend(NAME, (), ([-2,-1,-.4,0,.3,.6,.9,1.3],[1,1,1.05,1.05,1.05,1.05,1,1])); _K = []
def kleid():
    if not _K: _K.append(blattkleid.Kleid(NAME, KLEID['pic'], 'stego-haut.jpg', (4,4,86,166), .26, plain, EYE))
    return _K[0]
paint = lambda P, N, rnd: kleid().paint(P, N, rnd)
relief = lambda P, N: kleid().relief(P, N)
# ---- end of sheet ----
GAP = ([.98,1.05,1.12,1.18,1.235], [.487,.478,.464,.449,.434])
def mouth(P, N): x, y, z = mirror(P).T; return ss(1.03, 1.05, z)*(1-ss(1.228, 1.238, z))*(1-ss(.005, .010, np.abs(y-np.interp(z, *GAP))))*ss(.3, .7, np.abs(N[:, 1]))*ss(.002, .008, np.interp(z, [1.05,1.23], [.040,.016])-x)
B = {}
def bones():
    b = lambda n, p, h, t, r: B.__setitem__(n, (p, np.array(h, float), np.array(t, float), r)); b('hips', None, (0,.93,-.44), (0,.92,-.84), .22); b('spine1', 'hips', (0,.93,-.42), (0,.90,-.10), .32); b('spine2', 'spine1', (0,.90,-.10), (0,.78,.18), .31); b('chest', 'spine2', (0,.78,.18), (0,.64,.48), .22)
    b('neck1', 'chest', (0,.61,.54), (0,.57,.74), .13); b('neck2', 'neck1', (0,.57,.74), (0,.545,.92), .085); b('head', 'neck2', (0,.545,.94), (0,.485,1.21), .046); b('jaw', 'head', (0,.480,.985), (0,.424,1.225), .017); t = [(0,.90,-.92),(0,.86,-1.12),(0,.80,-1.38),(0,.76,-1.60),(0,.735,-1.95)]
    b('tail1', 'hips', (0,.91,-.82), t[1], .11); [b(f'tail{i+1}', f'tail{i}', t[i], t[i+1], (0,.07,.05,.035)[i]) for i in range(1, 4)]; legs(b, LEGS, (.120,.074,.062,.064), (.092,.064,.052,.054)); return B
def limit(D, ix, a): x, y, z = a.T; g = np.interp(z, *GAP); D[~((y < g) & (z > .985)), ix['jaw']] = 9; D[(y <= g) & (z > 1.05), ix['head']] = 9; D[z > 1.00, ix['neck2']] = 9
RIGID = lambda a: a[:, 2] > 1.04
def partid(names, sm, V):
    x, y, z = V.T; p = np.zeros(len(V)); lg = {2: sm(lambda q: q.endswith('.R')), 3: sm(lambda q: q.endswith('.L'))}
    for q, w in lg.items(): k = w*ss(.74, .50, y); p = np.where(w > .05, q-(1-k)*.45, p)
    w = ss(.56, .84, z); p = np.where((w > 0) & (z > .5) & (y > .3), 1-(1-w)*.45, p); return np.where((z < -.72) & (y > .45) & (np.maximum(lg[2], lg[3]) < .4), 4, p)
# ---- motion ----
def neck(R, a, turn=0, roll=0, head=0): R['neck1'] = dict(x=a*.55, y=turn*.4, z=roll*.3); R['neck2'] = dict(x=a*.45, y=turn*.35, z=roll*.3); R['head'] = dict(x=head, y=turn*.25, z=roll*.4)
def tail(R, ph, amp, lift=0): [R.__setitem__(f'tail{i+1}', dict(y=amp*(.6+.25*i)*sin(ph-i*.8), x=lift/4)) for i in range(4)]
def walk(t): w = 2*pi*t; R = {}; loc = (.014*sin(w), -.018+.009*cos(2*w), 0); R['hips'] = dict(y=.05*sin(w), z=.040*sin(w)); R['spine2'] = dict(y=-.05*sin(w), z=-.035*sin(w)); neck(R, .06+.05*sin(2*w+.6), .10*sin(w+.5)); R['jaw'] = dict(x=.0); tail(R, w, .17); gait(R, LEGS, loc, t, .38, .68, {'hind': .085, 'front': .065}, {'hind.L':0,'front.L':.25,'hind.R':.5,'front.R':.75}, .7); return R, loc
def run(t): w = 2*pi*t; R = {}; loc = (0, -.022+.030*cos(2*w+.4), .012*sin(2*w)); R['hips'] = dict(x=.02+.035*sin(2*w), y=.05*sin(w), z=.03*sin(w)); R['spine2'] = dict(x=-.03*sin(2*w), y=-.04*sin(w)); neck(R, -.10+.06*sin(2*w+1), .06*sin(w), .03*sin(w), .05); R['jaw'] = dict(x=.08); tail(R, w, .20, -.30); gait(R, LEGS, loc, t, .48, .48, {'hind': .14, 'front': .095}, {'hind.L':0,'front.R':.06,'hind.R':.5,'front.L':.56}, .8); return R, loc
def idle(t): w = 2*pi*t; br = sin(2*w); R = {}; loc = (0, -.010+.004*br, 0); R['spine2'] = dict(x=.006*br); neck(R, -.02+.06*sin(w+1), .45*sin(w)+.12*sin(3*w), .05*sin(w)); R['jaw'] = dict(x=.01+.01*br); tail(R, 2*w, .20); stand(R, LEGS, loc); return R, loc
def graze(t): w = 2*pi*t; R = {}; loc = (0, -.030, .01); R['chest'] = dict(x=.06); neck(R, .62+.05*sin(2*w), .34*sin(w), .05*sin(w), .02); R['jaw'] = dict(x=.07+.06*sin(12*w)); tail(R, 2*w+1, .20); stand(R, LEGS, loc); return R, loc
def sweep(t):
    """The whole hind end swings round: wind up to one side, then the spikes cut through a half circle."""
    a = curve(t, (0,0),(.30,-1),(.40,-1),(.62,1.25),(.76,.9),(1,0)); lo = curve(t, (0,0),(.30,1),(.62,.7),(1,0)); R = {}; loc = (.05*a, -.05*lo, 0); R['hips'] = dict(y=.26*a, z=-.06*a); R['spine1'] = dict(y=-.12*a); R['spine2'] = dict(y=-.12*a, z=.03*a); neck(R, .10*lo, .45*a, .1*a); R['jaw'] = dict(x=.22*lo)
    lag = [curve(t-.035*i, (-.2,0),(0,0),(.30,-1),(.40,-1),(.62,1.25),(.76,.9),(1,0)) for i in range(4)]; [R.__setitem__(f'tail{i+1}', dict(y=(.40,.44,.46,.42)[i]*lag[i], x=(-.10,-.05,-.03,.0)[i]*lo)) for i in range(4)]; stand(R, LEGS, loc, {'front.L': (.03*max(0, a), 0), 'front.R': (.03*max(0, -a), 0)}); return R, loc
def roar(t): r = curve(t, (0,0),(.20,1),(.70,1),(1,0)); q = sin(t*2*pi*10)*.012*r; R = {}; loc = (0, -.02*r, -.02*r); R['chest'] = dict(x=.04*r); neck(R, -.30*r+q, .24*sin(t*4*pi)*r, .08*sin(t*4*pi)*r, .12*r); R['jaw'] = dict(x=.28*r+q); [R.__setitem__(f'tail{i+1}', dict(y=(.20+.10*i)*sin(t*8*pi-i*.8)*r, x=-.10*r)) for i in range(4)]; stand(R, LEGS, loc, {'front.R': (.06*max(0, sin(t*6*pi))*r, -.07*sin(t*6*pi)*r)}); return R, loc
def die(t): R = {}; loc = (0, 0, 0); neck(R, .22, .25, .1); tail(R, .5, .20, -.25); R['jaw'] = dict(x=.12); fold(R, .32); return R, loc
def shut(f):
    """The mouth is sculpted a little open, so that it can be painted; clips close it."""
    def g(t): R, loc = f(t); R['jaw'] = dict(x=R['jaw']['x']-.12); return R, loc
    return g
CLIPS = {'idle': (idle, 150, 5), 'graze': (graze, 180, 3), 'walk': (walk, 36, 1), 'run': (run, 24, 1), 'bite': (sweep, 40, 1), 'roar': (roar, 70, 2), 'die': (die, 1, 1)}
CLIPS = {k: (shut(f), n, st) for k, (f, n, st) in CLIPS.items()}
CYC = (.48/.48, .38/.68)
VIEWS = {'side': ((6.0,.3,1.25),(0,.38,.80),60), 'front': ((2.6,-3.8,1.45),(0,-.10,.75),55), 'head': ((.95,-2.00,.95),(.02,-.96,.55),75), 'back': ((3.1,3.4,2.1),(0,.45,.75),50), 'top': ((.5,.6,7),(0,.4,.6),48)}
