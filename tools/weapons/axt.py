"""The war axe, traced from the side view of sheet W13 (blatt/W13.png). One pixel of the sheet is one millimetre.
Held upright: the hand is at the origin, the head above it, the edge towards the enemy (-z), the horn towards the player."""
import os, math
import numpy as np
import kit
from kit import *

S, PX0, ROW0 = .001, 793, 145.5                                          # the pixel (793, 145.5), in the middle of the grip, lies at the origin
Y = lambda px: (PX0-px)*S
Z = lambda row: (ROW0-row)*S
ZY = lambda L: [(Z(b), Y(a)) for a, b in L]
TAG = {}                                                                 # part number -> where its colours come from
# material of a sheet part: metal, roughness, strength of the relief
IRON, EDGE, GOLD, BONE, LEA, HORN, GEM, FEA = (.30, .46, 1.1), (.55, .34, .35), (.45, .36, .7), (0, .62, .3), (0, .66, 1.0), (0, .50, .6), (0, .12, .1), (0, .80, .3)

RIM = [(75, 171), (84, 190), (97, 210), (115, 228), (140, 247), (165, 262), (195, 273), (225, 280), (255, 282.5), (285, 280), (315, 274), (330, 270), (345, 266), (360, 261.5), (373, 257)]
BACK = [(75.6, 170.6), (88, 180), (104, 187), (122, 191.5), (142, 189), (152, 172), (185, 170), (212, 170), (240, 170), (271, 165), (281, 187), (292, 203), (315, 225), (345, 244), (373, 256.4)]
SLOT = [(176, 187.5), (190, 190), (219, 191), (240, 189.5), (256, 186.5), (263, 188), (262, 192.5), (245, 196.5), (219, 197.5), (192, 196.5), (179, 193)]
CHEEK = [(151, 110), (161, 100), (215, 97.5), (262, 100), (270, 111), (272, 160), (262, 177), (165, 177.5), (153, 169)]
# feathers: middle line and half width along it, then how far they stand off the shaft
FEATHERS = [([(298, 118), (320, 112), (345, 113), (370, 116), (392, 121.5)], 7.5, .020), ([(298, 119), (325, 121), (355, 131), (390, 149), (426, 173)], 15, .027),
            ([(298, 122), (325, 135), (355, 156), (385, 181), (417, 209)], 15, .023), ([(298, 124), (312, 141), (333, 161), (352, 178), (371, 195)], 11, .018)]


def curve(L, n):
    """n points evenly on a smooth curve through L"""
    L = np.array(L, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(L, axis=0).T))]; t = np.linspace(0, d[-1], n); m = np.gradient(L, d, axis=0); o = []
    for q in t:
        i = min(np.searchsorted(d, q, 'right')-1, len(L)-2); h = d[i+1]-d[i]; u = (q-d[i])/h
        o.append(L[i]*(2*u**3-3*u*u+1)+m[i]*h*(u**3-2*u*u+u)+L[i+1]*(3*u*u-2*u**3)+m[i+1]*h*(u**3-u*u))
    return np.array(o)


def axt():
    from neu import blade
    TAG.clear()
    def tag(name, mat):
        for i in range(len(W.parts)):
            if i not in TAG: TAG[i] = name; W.parts[i]['mat'] = SHEET; W.parts[i]['col'] = mat
    mid = lambda px: float(np.interp(px, [121, 296, 430, 690, 950], [141, 142, 143, 147, 147.5]))
    # shaft, its two ends, grip
    pipe([(0, Y(p), Z(mid(p))) for p in (130, 290, 430, 560, 700, 930)], .0202, n=32, sub=5); tag('shaft', BONE)
    lathe([(Y(a), r*S) for a, r in ((121, .5), (122, 7), (124, 11), (128, 15), (133, 17), (142, 17))], c=(0, Z(141.5)), axis='y', n=28); tag('end', BONE)
    lathe([(Y(a), r*S) for a, r in ((918, 25), (926, 26.5), (934, 26), (940, 23), (945, 17), (948, 9), (949, .5))], c=(0, Z(147.5)), axis='y', n=32); tag('end', BONE)
    prof = [(691, 20), (692, 23.5), (695, 25), (699, 24.5), (701, 23), (704, 26.5), (712, 27), (719, 26.5), (721, 25), (723, 27), (726, 25), (728, 24), (760, 23.2), (800, 23), (850, 23.5), (880, 24.3), (892, 25), (894, 29), (900, 30), (910, 30), (913, 28.5), (916, 30), (920, 29), (922, 25)]
    lathe([(Y(a), r*S) for a, r in prof], c=(0, Z(147.5)), axis='y', n=40, limit=70); tag('grip', LEA)
    for sg in (1, -1):        # the crossing straps, three turns each way
        n = 110; V, F = [], []
        for k in range(n+1):
            px = 727+(893-727)*k/n; a = sg*(k/n*3.0+.02)*TAU
            for w, r in ((-.0085, .0232), (-.0072, .0254), (.0072, .0254), (.0085, .0232)): V.append((math.cos(a)*r, Y(px)+w, Z(147.5)+math.sin(a)*r))
        for k in range(n):
            for q in range(3): F.append([k*4+q, k*4+q+1, k*4+q+5, k*4+q+4])
        kit._done(kit._mesh(V, F), SHEET, LEA, 0, 1, None, sharp=50); tag('strap', LEA)
    # head: collars of the shaft, the eight-sided block, the cutting part with its window
    lathe([(Y(a), r*S) for a, r in ((135, 18), (136.5, 25), (140, 27), (150, 27), (156, 27))], c=(0, Z(137)), axis='y', n=8, ph=.5, bevel=.002, segs=2); tag('iron', IRON)
    side(ZY(CHEEK), .0345, bevel=.0070, segs=3); tag('cheek', IRON)
    lathe([(Y(a), r*S) for a, r in ((268, 26), (272, 25.5), (274, 24), (276, 25.5), (281, 25), (283, 23), (285, 25), (290, 24.5), (293, 24), (295, 21))], c=(0, Z(135.5)), axis='y', n=32, limit=70); tag('wrap', LEA)
    for r, w in ((289, .0030), (294, .0026), (299, .0024)): pipe([(.0215, Y(r), Z(137)), (0, Y(r+1), Z(112.5)), (-.0215, Y(r), Z(137)), (0, Y(r+1), Z(160))], w, n=8, closed=True); tag('wrap', LEA)
    n = 49; u = np.linspace(0, 1, len(RIM)); f = lambda L: [(float(a), float(b)) for a, b in zip(*[np.interp(np.linspace(0, 1, n), u, np.array(L, float)[:, k]) for k in (0, 1)])]
    rim = curve(RIM, 400); R = f(RIM); R = [tuple(rim[np.argmin(np.hypot(*(rim-q).T))]) for q in R]
    b = blade(ZY(R), ZY(f(BACK)), .0105, SHEET, EDGE); W.parts.pop(); me = b.data.copy(); bpy.data.objects.remove(b)
    kit._done(me, SHEET, EDGE, 0, 1, [side(ZY(SLOT), .05, cut=True)], sharp=24); tag('blade', IRON)
    for s in (-1, 1): side(ZY([(x, y) for x, y in [(168, 196), (190, 200), (219, 201), (250, 199), (270, 195), (275, 201), (262, 209), (240, 213), (219, 214.5), (192, 212), (174, 207)]]), .0012, x=s*.0098, bevel=.0008, segs=1); tag('blade', IRON)
    # stone in its setting, on both cheeks
    for s in (-1, 1):
        c = (212, 142); dia = lambda w, h: ZY([(c[0]-w, c[1]), (c[0], c[1]-h), (c[0]+w, c[1]), (c[0], c[1]+h)])
        side(dia(26, 24), .0022, x=s*.0350, bevel=.0012, segs=2); side(dia(21, 19.5), .0018, x=s*.0368, bevel=.0008, segs=1); tag('cheek', GOLD)
        V = []; rings = ((17, .0375), (16, .0405), (11, .0432), (5, .0442))
        for w, x in rings: V += [(s*x, Y(c[0]+math.copysign(abs(math.cos(a))**1.5, math.cos(a))*w), Z(c[1]+math.copysign(abs(math.sin(a))**1.5, math.sin(a))*w*.94)) for a in [k/24*TAU for k in range(24)]]
        kit._done(kit._mesh(V, [[r*24+k, r*24+(k+1) % 24, r*24+24+(k+1) % 24, r*24+24+k] for r in range(3) for k in range(24)]+[[72+k for k in range(24)]]), SHEET, GEM, 0, 1, None, sharp=70); tag('cheek', GEM)
    # horn in its gold collar, which leans a little towards the grip
    base, tip = (184, 99), (181.5, 78); turned((0, Y(base[0]), Z(base[1]+5)), (0, Y(tip[0]), Z(tip[1])), [(0, .0335), (.06, .0365), (.16, .0372), (.22, .0350), (.30, .0345), (.66, .0320), (.72, .0325), (.84, .0330), (.94, .0315), (1, .0270)], n=40, limit=70); tag('collar', GOLD)
    H = [((181.5, 88), 23), ((181, 76), 22.6), ((183.5, 60), 20.8), ((191, 45), 18.6), ((205, 31), 15.2), ((228, 21), 10.4), ((253, 17), 5.2), ((277, 19.5), .4)]; d = np.linspace(0, 1, len(H))
    pipe([(0, Y(a), Z(b)) for (a, b), r in H], lambda t: float(np.interp(t, d, [r*S for p, r in H])), n=28, sub=6); tag('horn', HORN)
    # feathers on both sides, spread away from the shaft, and the loose end of the cord
    for s in (-1, 1):
        for i, (L, w, off) in enumerate(FEATHERS):
            n = 15; M = curve(L, n); t = np.linspace(0, 1, n); T = np.gradient(M, axis=0); T /= np.hypot(*T.T)[:, None]; N = np.stack([-T[:, 1], T[:, 0]], 1); h = w*np.minimum(1, t*3.2+.18)**.8*np.clip((1-t)*3.4, 0, 1)**.62+.25
            x = s*(off+.016*t**1.2+.004*np.sin(t*3)); V = []
            for k in range(n):
                for q, e in ((-1, -.0035), (-.5, -.0006), (0, .0010), (.5, -.0006), (1, -.0035)): a, b = M[k]+N[k]*h[k]*q*(1.08 if k % 2 else .94); V.append((x[k]+s*e*(h[k]/w), Y(a), Z(b)))
            F = [[k*5+q, k*5+q+1, k*5+q+6, k*5+q+5] for k in range(n-1) for q in range(4)]; z = len(V); V += [(a-s*.0009, b, c) for a, b, c in V]; F += [[z+e for e in f[::-1]] for f in F]
            kit._done(kit._mesh(V, F), SHEET, FEA, 0, 1, None, sharp=75); tag(f'feather{i}', FEA)
        pipe([(s*.022, Y(296), Z(157)), (s*.024, Y(303), Z(170)), (s*.023, Y(311), Z(181)), (s*.021, Y(319), Z(191))], .0017, n=6, sub=4); tag('wrap', LEA)


def paint_axt(P, N, part, bake):
    """colours of the sheet for every texel, stored as square roots; parts facing away from the viewer take the nearest drawn spot or a patch of the same material"""
    from PIL import Image, ImageDraw
    from scipy import ndimage as nd
    im = np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'blatt', 'W13.png')).convert('RGB'), np.float32)/255
    px, row = PX0-P[:, 1]/S, ROW0-P[:, 2]/S; out = np.zeros((len(P), 3), np.float32); names = np.array([TAG.get(i, '') for i in range(max(TAG)+1)])[part]
    def region(*polys):       # only the inside of these outlines counts, the rest is filled from the nearest spot inside
        m = Image.new('L', im.shape[1::-1]); d = ImageDraw.Draw(m); [d.polygon([tuple(p) for p in q], fill=255) for q in polys]
        k = nd.distance_transform_edt(np.array(m) == 0, return_distances=False, return_indices=True); return im[k[0], k[1]]
    def take(tex, a, b): return np.stack([nd.map_coordinates(tex[..., c], [b, a], order=1, mode='nearest') for c in range(3)], 1)
    def box(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    def put(name, tex, a=None, b=None): m = names == name; out[m] = take(tex, (px if a is None else a)[m], (row if b is None else b)[m]); return m
    # round parts: squeeze towards the middle, so that the outermost row of pixels does not smear
    sq = lambda c, k=.90: c+(row-c)*k
    put('shaft', region(box(434, 127, 690, 164)), np.where(px < 440, 880-px, px), sq(145.5)); put('end', region(box(126, 126, 137, 156), box(926, 126, 945, 168)), None, sq(145, .86))
    put('grip', region(box(693, 125, 921, 170)), None, sq(147.5, .88)); put('strap', region(box(693, 125, 921, 170)), None, sq(147.5, .84))
    put('wrap', region(box(271, 114, 291, 156), [(291, 112), (300, 112), (300, 128), (292, 150)]), None, sq(137, .88)); put('collar', region([(153, 91), (185, 90), (207, 84), (214, 93), (185, 101), (152, 104)]))
    put('horn', region([(160, 84), (162, 68), (174, 46), (198, 24), (232, 14.5), (262, 15.5), (272, 18.5), (250, 20), (222, 36), (207, 58), (202, 80)]))
    iron = region([(139, 114), (150, 110), (152, 158), (141, 160)]); put('iron', iron, None, sq(137, .9))
    plate = region([(155, 112), (164, 103), (262, 104), (268, 113), (269, 158), (260, 174), (168, 174), (156, 166)]); m = names == 'cheek'; out[m] = take(plate, px[m], row[m])
    # top, bottom and ends of the block: hammered iron from the band of the blade, laid on by the sides seen there
    ham = region([(158, 222), (215, 236), (270, 240), (300, 232), (290, 216), (222, 219), (170, 210)]); e = (names == 'cheek') & (np.abs(N[:, 0]) < .5) & (np.abs(P[:, 0]) < .0345)
    tri = lambda v, L: np.abs((v/L) % 2-1)*L; out[e] = take(ham, 200+tri(px[e]+np.where(np.abs(N[e, 1]) > .6, row[e], 0), 80), 217+tri(P[e, 0]/S+40, 20))*.95
    put('blade', region([(78, 173), (100, 188), (122, 194), (146, 191), (154, 178), (272, 178), (279, 190), (290, 205), (315, 228), (343, 246), (369, 257), (330, 268), (285, 277.5), (255, 280), (225, 277.5), (195, 270), (165, 259), (140, 244), (115, 225), (98, 207), (86, 190)]))
    for i, (L, w, off) in enumerate(FEATHERS):
        M = curve(L, 30); t = np.linspace(0, 1, 30); T = np.gradient(M, axis=0); T /= np.hypot(*T.T)[:, None]; n = np.stack([-T[:, 1], T[:, 0]], 1); h = (w*.80*np.minimum(1, t*3+.15)*np.clip((1-t)*3.2, 0, 1)**.7)[:, None]+.6
        put(f'feather{i}', region([*map(tuple, M+n*h), *map(tuple, (M-n*h)[::-1])]))
    b = (names == 'shaft') | (names == 'end'); g = out[b].mean(1, keepdims=True); out[b] = np.clip((g+(out[b]-g)*1.25-.70)*1.5+.60, .05, 1)*[.97, .93, .84]     # the grain of the bone drawn out
    lin = np.clip(out, 0, 1)**2.2; lin *= .55+.45*bake[:, :1]                # the drawing holds its own shading; the baked occlusion only ties the parts together
    return np.sqrt(np.clip(lin*1.06, 0, 1))
