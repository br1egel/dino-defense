"""Attachments for the weapons of ../weapons, in the space of the weapon they belong to. python mods.py <output umbau.js> [weapon,...]
Groups: L_ barrel, V_ sight, M_ magazine, A_ ammunition, S_ its label where that stays on the weapon; 'bench' is the table of the workshop."""
import sys, os, json, time
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 'weapons'))
from kit import *
import kit
from guns import BLK, GUN, GREY, STL, OLV, TAN, WHT, CU, BRS, YEL, RED, cellmag

ICE, AMB = (.12, .62, .85), (.95, .42, .06)
FRAME = (.040, .042, .047)


def holo(y, z, base, glow):
    """wide window in a hooded frame, a ring with a dot in it"""
    group('V_holo'); o = octa(.0300, .0225, .0065, 0, y+.002); i = octa(.0265, .0190, .0050, 0, y+.002)
    extrude(o, z-.0250, z+.0040, mat=BLUED, col=FRAME, bevel=.0012, segs=2, cuts=[extrude(i, z-.05, z+.03, cut=True, mat=0, col=0)])
    side([(z-.028, base), (z+.046, base), (z+.046, y-.0190), (z+.036, y-.0150), (z+.006, y-.0165), (z-.028, y-.0170)], .0185, mat=PAINT, col=TAN, bevel=.0022, segs=2)
    for s in (-1, 1): box((s*.0190, base+.010, z+.026), (.0016, .0045, .0085), mat=RUBBER, col=BLK, bevel=.0008, segs=1); screw((s*.0186, base+.005, z-.016), (s, 0, 0), .0034)
    box((0, base+.0008, z+.010), (.0210, .0040, .0200), mat=BLUED, col=GUN, bevel=.0012)
    n = 28
    for k in range(4):   # broken ring round the dot
        a0 = (k+.10)/4*TAU; pipe([(math.cos(a0+j/6*TAU*.20)*.0086, y+math.sin(a0+j/6*TAU*.20)*.0086, z-.0100) for j in range(7)], .00042, n=5, sub=1, mat=GLOW, col=glow)
    lathe([(z-.0100, .0010), (z-.0094, .0010)], c=(0, y), n=10, mat=GLOW, col=glow)


def scope(y, z, base, col=FRAME):
    """rifle scope on two rings"""
    group('V_scope'); T = (0, y+.004)
    lathe([(z+.092, .0190), (z+.088, .0205), (z+.052, .0205), (z+.040, .0140), (z-.070, .0140), (z-.092, .0220), (z-.140, .0235), (z-.146, .0225), (z-.146, .0195), (z-.120, .0190), (z-.092, .0185), (z-.072, .0115), (z+.041, .0115), (z+.053, .0165), (z+.080, .0165), (z+.092, .0170)], c=T, n=44, closed=True, mat=BLUED, col=col, bevel=.0009, segs=1)
    lathe([(z+.0820, .0168), (z+.0835, .0120), (z+.0840, 0)], c=T, n=36, mat=GLASS, col=(.02, .05, .07)); lathe([(z-.1340, .0195), (z-.1370, .0120), (z-.1380, 0)], c=T, n=36, mat=GLASS, col=(.06, .03, .09))
    for q in (.064, .074): ring(z+q, .0195, .0214, .0024, c=T, n=44, mat=RUBBER, col=BLK)
    lathe([(y+.016, .0098), (y+.0260, .0098), (y+.0270, .0108), (y+.0360, .0108), (y+.0370, .0095)], c=(0, z-.012), axis='y', n=26, mat=BLUED, col=col, bevel=.0008, segs=1)
    lathe([(.012, .0092), (.0230, .0092), (.0240, .0102), (.0310, .0102), (.0320, .0090)], c=(y+.004, z-.012), axis='x', n=26, mat=BLUED, col=col, bevel=.0008, segs=1)
    text('4x32', (-.0142, y+.004, z+.004), .0062, col=(.45, .45, .42))
    for q in (.022, -.050):
        ring(z+q, .0138, .0172, .0080, c=T, n=36, mat=PAINT, col=TAN, bevel=.0010, segs=1); side([(z+q-.008, base), (z+q+.008, base), (z+q+.007, y-.0090), (z+q-.007, y-.0090)], .0095, mat=PAINT, col=TAN, bevel=.0012)
        box((0, base+.001, z+q), (.0145, .0040, .0100), mat=BLUED, col=GUN, bevel=.0012)
        for s in (-1, 1): screw((s*.0172, y+.004, z+q), (s, 0, 0), .0034)


def shifted(x, f, *a, **k):
    n = len(W.parts); f(*a, **k)
    for p in W.parts[n:]: p['ob'].matrix_world = Matrix.Translation((x, 0, 0)) @ p['ob'].matrix_world


def twin(z, y, glow, col):
    group('M_big'); shifted(.0400, cellmag, z, y, glow, col)
    for q in (-.030, -.074): side([(z+.0300, y+q), (z-.0300, y+q), (z-.0300, y+q-.013), (z+.0300, y+q-.013)], .0410, x=.0200, mat=PAINT, col=TAN, bevel=.0022, segs=2, cuts=[box((.0400, y+q, z), (.0172, .05, .0278), cut=True), box((0, y+q, z), (.0172, .05, .0278), cut=True)])


def shotgun():
    T = (0, .044)
    group('L_choke'); lathe([(-.762, .0195), (-.770, .0235), (-.800, .0235), (-.806, .0215), (-.842, .0195), (-.852, .0200), (-.856, .0185), (-.856, .0095), (-.800, .0119), (-.762, .0170)], c=T, n=36, closed=True, mat=STEEL, col=GREY, bevel=.0009, segs=1, cuts=[slots(-.812, -.842, 3, .044, .0075, gap=.45)])
    for i in range(16): a = i/16*TAU; box((0, 0, 0), (.0012, .0010, .0120), mat=STEEL, col=GREY, xf=rot((math.cos(a)*.0236, .044+math.sin(a)*.0236, -.785), z=math.degrees(a)))
    group('L_long'); lathe([(-.768, .0165), (-.772, .0225), (-.812, .0225), (-.818, .0170), (-.940, .0158), (-.944, .0184), (-.968, .0184), (-.972, .0170), (-.972, .0119), (-.800, .0120), (-.768, .0160)], c=T, n=36, closed=True, mat=BLUED, col=GUN, bevel=.0008, segs=1)
    side([(-.812, .0695), (-.962, .0695), (-.962, .0728), (-.812, .0728)], .0042, mat=BLUED, col=GUN, bevel=.0006, segs=1); [box((0, .0655, -.835-i*.040), (.0030, .0065, .0055), mat=BLUED, col=GUN) for i in range(4)]
    for s in (-1, 1): screw((s*.0224, .044, -.792), (s, 0, 0), .0040)
    holo(.0845, .060, .0655, (1.0, .30, .05))
    group('M_big'); U = (0, .002); lathe([(-.676, .0195), (-.684, .0215), (-.702, .0215), (-.708, .0180), (-.756, .0178), (-.760, .0195), (-.772, .0195), (-.778, .0150)], c=U, n=32, mat=PAINT, col=TAN, bevel=.0010, segs=1, limit=40)
    side([(-.720, .058), (-.720, -.018), (-.738, -.018), (-.738, .058)], .0120, mat=BLUED, col=GUN, bevel=.0030, cuts=[cyl((0, .044, -.70), (0, .044, -.76), .0165, cut=True)]); screw((.0118, .022, -.729), (1, 0, 0), .0036, sym=True)
    for g, c, b in (('A_slug', (.020, .045, .075), STL), ('A_fire', (.62, .20, .012), BRS)):
        group(g)
        for i in range(5):
            z = -.046+i*.0335; turned((-.0385, .0592, z), (-.0385, -.0215, z), [(0, .0070), (.02, .0106), (.72, .0106)], n=20, mat=PAINT, col=c); turned((-.0385, .0002, z), (-.0385, -.0222, z), [(0, .0108), (.86, .0108), (.88, .0122), (1, .0122)], n=20, mat=BRASS if b is BRS else STEEL, col=b)
            if g == 'A_slug': turned((-.0385, .0590, z), (-.0385, .0660, z), [(0, .0075), (.6, .0070), (1, .0030)], n=16, mat=STEEL, col=(.20, .20, .21))
            else: ring(0, .0102, .0109, .0025, n=20, mat=PAINT, col=(.02, .02, .02), xf=rot((-.0385, .044, z), x=90))


def minigun():
    group('L_heavy'); n = 12; cut = [cyl((math.cos((j+(i % 2)*.5)/n*TAU)*.04, math.sin((j+(i % 2)*.5)/n*TAU)*.04, -.300-i*.040), (math.cos((j+(i % 2)*.5)/n*TAU)*.09, math.sin((j+(i % 2)*.5)/n*TAU)*.09, -.300-i*.040), .0105, n=12, cut=True) for i in range(11) for j in range(n)]
    lathe([(-.244, .0655), (-.752, .0655), (-.752, .0622), (-.244, .0622)], n=60, closed=True, mat=BLUED, col=(.075, .078, .085), cuts=cut)
    for z in (-.252, -.480, -.745): ring(z, .0625, .0690, .0075, n=60, mat=PAINT, col=TAN, bevel=.0012, segs=1); [screw((math.cos((i+.5)/6*TAU)*.0688, math.sin((i+.5)/6*TAU)*.0688, z), (math.cos((i+.5)/6*TAU), math.sin((i+.5)/6*TAU), 0), .0038) for i in range(6)]
    lathe([(-.748, .0690), (-.790, .0740), (-.800, .0735), (-.792, .0700), (-.752, .0655)], n=60, closed=True, mat=HOT, col=(.10, .10, .11))
    holo(.140, .000, .1050, (1.0, .22, .04))
    group('M_big'); c = (0, -.146)
    lathe([(.020, .066), (.012, .0900), (-.148, .0900), (-.156, .066)], c=c, n=52, mat=PAINT, col=TAN, bevel=.0035, segs=2)
    for z in (-.006, -.068, -.130): ring(z, .0890, .0935, .0045, c=c, n=52, mat=BLUED, col=GUN, bevel=.0010, segs=1)
    lathe([(.019, .024), (.028, .024), (.030, .019)], c=c, n=24, mat=STEEL, col=GREY, bevel=.001); text('7,62 x 51', (0, -.114, .0206), .0125, 'back', (.05, .04, .03)); text('250', (0, -.186, .0206), .0190, 'back', (.05, .04, .03)); side([(-.004, -.098), (-.004, -.166), (-.098, -.166), (-.098, -.098)], .0150, x=-.0860, mat=PAINT, col=TAN, bevel=.0040, segs=2); ring(-.1010, .0115, .0140, .0020, c=(-.0860, -.130), n=20, mat=BLUED, col=GUN)
    for g, c, t in (('A_ap', (.02, .02, .022), 'HARTKERN'), ('A_fire', (.50, .07, .02), 'BRAND')):
        group(g); side([(-.014, .009), (-.014, -.040), (-.100, -.040), (-.100, .009)], .0108, x=-.0690, mat=PAINT, col=c, bevel=.0022); text(t, (-.0800, -.0155, -.057), .0135, col=(.70, .68, .60)); [screw((-.0797, y, z), (-1, 0, 0), .0028) for y in (.004, -.035) for z in (-.020, -.094)]


def rocket():
    T = (0, .020); group('L_long')
    lathe([(-.818, .0560), (-.822, .0690), (-.856, .0690), (-.862, .0600), (-1.000, .0585), (-1.006, .0650), (-1.030, .0650), (-1.034, .0620), (-1.034, .0510), (-.818, .0505)], c=T, n=52, closed=True, mat=PAINT, col=OLV, bevel=.0014, segs=1, cuts=[cyl((math.cos(a/10*TAU)*.03, .020+math.sin(a/10*TAU)*.03, z), (math.cos(a/10*TAU)*.09, .020+math.sin(a/10*TAU)*.09, z), .0085, n=12, cut=True) for a in range(10) for z in (-.905, -.940, -.975)])
    for i in range(8): a = (i+.5)/8*TAU; screw((math.cos(a)*.0688, .020+math.sin(a)*.0688, -.839), (math.cos(a), math.sin(a), 0), .0046)
    stripes(T, .0656, -1.008, -1.028, 14, YEL); scope(.135, -.050, .1055)
    group('S_he'); ring(-.585, .0540, .0554, .0300, c=T, n=48, mat=PAINT, col=RED); text('SPLITTER', (-.0557, .0200, -.585), .0110, col=(.75, .72, .62)); group('A_he'); lathe([(-.838, .0165), (-.866, .0150), (-.888, .0085), (-.892, 0)], c=T, n=28, mat=PAINT, col=RED)
    group('S_heat'); ring(-.585, .0540, .0554, .0300, c=T, n=48, mat=PAINT, col=(.020, .021, .022)); text('HOHLLADUNG', (-.0557, .0200, -.585), .0090, col=(.75, .60, .10)); group('A_heat'); lathe([(-.846, .0150), (-.890, .0085), (-.940, .0070), (-.944, .0105), (-.958, .0105), (-.964, .0060), (-.964, 0)], c=T, n=28, mat=BRASS, col=BRS, bevel=.0006, segs=1, limit=40)


def flame():
    T = (0, .020); group('L_wide'); A = octa(.0420, .0420, .0160, 0, .020); B = octa(.1050, .0230, .0100, 0, .020); C = octa(.0980, .0150, .0060, 0, .020); D = octa(.0330, .0330, .0130, 0, .020); n = 8
    V = [(x, y, -.716) for x, y in A]+[(x, y, -.742) for x, y in A]+[(x, y, -.830) for x, y in B]+[(x, y, -.848) for x, y in B]+[(x, y, -.848) for x, y in C]+[(x, y, -.760) for x, y in D]+[(x, y, -.716) for x, y in D]
    F = [[(j % 7)*n+i, (j % 7)*n+(i+1) % n, ((j+1) % 7)*n+(i+1) % n, ((j+1) % 7)*n+i] for j in range(7) for i in range(n)]; kit._done(kit._mesh(V, F), HOT, (.120, .115, .110), .0016, 2, None)
    for x in (-.066, -.033, 0, .033, .066): box((x, .020, -.838), (.0016, .0170, .0080), mat=HOT, col=(.13, .11, .10))
    ring(-.728, .0410, .0465, .0085, c=T, n=40, mat=BLUED, col=GUN, bevel=.0012, segs=1); [screw((s*.0800, .0405, -.838), (0, 1, 0), .0040) for s in (-1, 1)]
    group('L_lance'); lathe([(-.712, .0410), (-.716, .0445), (-.744, .0445), (-.768, .0230), (-.930, .0200), (-.934, .0245), (-.960, .0265), (-.964, .0250), (-.964, .0170), (-.760, .0160), (-.712, .0360)], c=T, n=40, closed=True, mat=HOT, col=(.120, .115, .110), bevel=.0010, segs=1, limit=35)
    for i in range(7): ring(-.790-i*.0185, .0200, .0300-.0006*i, .0024, c=T, n=36, mat=STEEL, col=GREY)
    pipe([(0, -.0265, -.730), (0, -.034, -.760), (0, -.022, -.800), (0, -.016, -.930)], .0040, mat=BRASS, col=CU)
    # second tank slung under the first one
    group('M_big'); c = (0, -.1435); turned((0, -.1435, .012), (0, -.1435, -.212), [(0, .008), (.03, .0190), (.09, .0245), (.86, .0245), (.94, .0170), (.965, .0080), (1, .0080)], n=36, mat=PAINT, col=(.30, .070, .012), bevel=.0008, segs=1)
    for z in (-.008, -.1625): ring(z, .0242, .0272, .0075, c=c, n=36, mat=BLUED, col=GUN, bevel=.0009, segs=1); ring(z, .0400, .0432, .0075, c=(0, -.076), n=40, mat=BLUED, col=GUN, bevel=.0009, segs=1); [box((x, -.1175, z), (.0030, .0085, .0060), mat=BLUED, col=GUN, bevel=.001) for x in (-.016, .016)]; screw((-.0192, -.1175, z), (-1, 0, 0), .0036)
    text('BRENNSTOFF 2', (-.0247, -.1395, -.092), .0110, col=(.75, .70, .55)); cyl((0, -.1435, -.204), (0, -.1435, -.222), .0100, n=6, mat=BRASS, col=BRS, bevel=.0008, segs=1); pipe([(0, -.1435, -.220), (0, -.1430, -.246), (0, -.120, -.262), (0, -.092, -.258), (0, -.078, -.240)], .0052, mat=RUBBER)
    group('A_napalm'); turned((-.0440, -.0290, .030), (-.0440, -.0290, -.130), [(0, .005), (.05, .0110), (.12, .0125), (.90, .0125), (.96, .0070), (1, .0055)], n=26, mat=PAINT, col=(.018, .019, .020), bevel=.0006, segs=1)
    for z in (-.005, -.085): ring(z, .0123, .0142, .0050, c=(-.0440, -.0290), n=26, mat=PAINT, col=YEL, bevel=.0006, segs=1); box((-.0300, -.0260, z), (.0070, .0050, .0050), mat=BLUED, col=GUN, bevel=.001)
    pipe([(-.0440, -.0290, -.128), (-.043, -.026, -.170), (-.034, .000, -.215), (-.022, .014, -.240)], .0036, mat=BRASS, col=CU)


def tesla():
    arc = (.16, .52, 1.0); T = (0, .020); group('L_focus')
    for i in range(3): a = (i/3+.0833)*TAU; c, s = math.cos(a), math.sin(a); pipe([(c*r, .020+s*r, z) for r, z in ((.0290, -.574), (.0370, -.610), (.0385, -.700), (.0300, -.768))], .0042, n=10, mat=STEEL, col=GREY)
    for z, r in ((-.680, .0390), (-.735, .0350), (-.782, .0275)): ring(z, r-.0040, r+.0040, .0055, c=T, n=44, mat=BRASS, col=CU, bevel=.0014, segs=2); ring(z-.0060, r-.0020, r+.0015, .0012, c=T, n=44, mat=GLOW, col=arc)
    group('L_arc')
    for i in range(6):
        a = i/6*TAU; c, s = math.cos(a), math.sin(a); e = .050 if s > .5 else .074; pipe([(c*r, .020+s*r, z) for r, z in ((.0290, -.572), (min(e, .0480)-.004*(e < .06), -.600), (min(e, .0570)-.001*(e < .06), -.670), (e, -.752))], lambda t: .0050-.0022*t, n=10, mat=BRASS, col=CU); ball((c*e, .020+s*e, -.7540), .0072, n=16, mat=STEEL, col=STL); q = lambda r, z: (c*r, .020+s*r, z); cyl(q(min(e, .0522)-.004*(e < .06), -.632), q(min(e, .0568)-.001*(e < .06), -.668), .0090, n=16, mat=CERAMIC, col=(.225, .205, .165), bevel=.001, segs=1)
    ring(-.574, .0290, .0345, .0060, c=T, n=40, mat=STEEL, col=GREY, bevel=.001, segs=1)
    holo(.092, .015, .056, (.35, .7, 1.0)); twin(-.110, -.032, arc, (.026, .036, .050))


def railgun():
    glow = (.10, .55, .95); group('L_long')
    for s in (-1, 1):
        extrude([(s*.0088, .012), (s*.0200, .009), (s*.0200, .043), (s*.0088, .040)][::s], -1.010, -.850, mat=BRASS, col=CU, bevel=.0014); extrude([(s*.0205, .006), (s*.0330, .010), (s*.0330, .042), (s*.0205, .046)][::s], -.996, -.856, mat=PAINT, col=TAN, bevel=.0022, cuts=[slots(-.875, -.985, 3, .026, .0075, gap=.55)])
    for z in (-.866, -.990): extrude(octa(.0415, .0320, .0095, 0, .026), z-.0140, z+.0140, mat=BLUED, col=GUN, bevel=.0018, cuts=[extrude(octa(.0322, .0212, .003, 0, .026), z-.02, z+.02, cut=True, mat=0, col=0)]); [screw((.0413, y, z), (1, 0, 0), .0042, sym=True, col=(.30, .30, .31)) for y in (.041, .011)]
    extrude(octa(.0370, .0275, .009, 0, .026), -1.026, -1.002, mat=STEEL, col=GREY, bevel=.0026, cuts=[box((0, .026, -1.02), (.0088, .0135, .05), cut=True)])
    group('L_fast')
    for i in range(4):
        z = -.505-i*.0780; w = extrude(octa(.0530, .0430, .0140, 0, .026), z-.0170, z+.0170, mat=BRASS, col=CU, bevel=.0040, segs=2, cuts=[extrude(octa(.0408, .0313, .0095, 0, .026), z-.03, z+.03, cut=True, mat=0, col=0)]+[extrude(octa(.060, .050, .016, 0, .026), z+q-.0010, z+q+.0010, cut=True, mat=0, col=0) for q in ()])
        for q in (-.0185, .0185): extrude(octa(.0550, .0450, .0150, 0, .026), z+q-.0022, z+q+.0022, mat=POLY, col=BLK, bevel=.0008, segs=1, cuts=[extrude(octa(.0408, .0313, .0095, 0, .026), z-.03, z+.03, cut=True, mat=0, col=0)])
        box((-.0533, .026, z), (.0010, .0110, .0050), mat=GLOW, col=glow)
    pipe([(-.040, -.012, -.480), (-.050, -.022, -.520), (-.050, -.024, -.700), (-.042, -.012, -.745)], .0046, mat=RUBBER, col=(.10, .028, .012))
    scope(.090, .000, .058)
    group('M_big'); side([(-.058, -.108), (-.060, -.178), (-.140, -.170), (-.140, -.104)], .0190, mat=PAINT, col=TAN, bevel=.0035, segs=3, cuts=[slots(-.074, -.126, 3, -.142, .018, gap=.45)]); box((0, -.142, -.100), (.0160, .024, .030), mat=BLUED, col=BLK)
    for i in range(3): cyl((0, -.160, -.0826-i*.0173), (0, -.124, -.0826-i*.0173), .0055, n=12, mat=BRASS, col=CU)
    side([(-.056, -.172), (-.056, -.185), (-.144, -.178), (-.144, -.165)], .0205, mat=RUBBER, col=BLK, bevel=.0025)


def grenade():
    T = (0, .020); D = (0, -.035); group('L_long')
    lathe([(-.636, .0290), (-.640, .0335), (-.668, .0335), (-.674, .0280), (-.788, .0272), (-.792, .0320), (-.822, .0320), (-.828, .0300), (-.828, .0208), (-.640, .0206)], c=T, n=44, closed=True, mat=BLUED, col=(.050, .052, .056), bevel=.0010, segs=1, cuts=[slots(-.798, -.818, 2, .020, .0080, gap=.45)])
    for i in range(6): ring(-.692-i*.0150, .0270, .0300, .0034, c=T, n=40, mat=PAINT, col=TAN)
    holo(.115, -.100, .0880, (1.0, .45, .06))
    for g, c in (('A_frost', (.10, .42, .62)), ('A_impact', RED)):
        group(g)
        for z in (-.1090, -.2310): ring(z, .0694, .0716, .0065, c=D, n=60, mat=PAINT, col=c, bevel=.0006, segs=1)
        for i in range(6):
            q = (math.cos((i+.5)/6*TAU+TAU/6)*.0480, -.035+math.sin((i+.5)/6*TAU+TAU/6)*.0480); lathe([(-.1900, .0203), (-.1970, .0203), (-.2150, .0192), (-.2310, .0118), (-.2355, .004 if g == 'A_impact' else 0)], c=q, n=24, mat=PAINT, col=c)
            if g == 'A_impact': lathe([(-.2340, .0045), (-.2430, .0040), (-.2440, 0)], c=q, n=12, mat=BRASS, col=BRS)
            ring(-.0972, .0135, .0190, .0010, c=q, n=24, mat=PAINT, col=c)


def cryo():
    T = (0, .020); group('L_focus')
    lathe([(-.764, .0195), (-.770, .0250), (-.800, .0270), (-.846, .0310), (-.856, .0310), (-.860, .0290), (-.850, .0250), (-.800, .0190), (-.764, .0180)], c=T, n=44, closed=True, mat=CERAMIC, col=WHT, bevel=.0012, segs=1); lathe([(-.8440, .0252), (-.8500, .0160), (-.8520, 0)], c=T, n=40, mat=GLASS, col=(.03, .20, .28)); ring(-.8560, .0255, .0275, .0014, c=T, n=44, mat=GLOW, col=ICE)
    for i in range(3): a = (i/3+.0833)*TAU; c, s = math.cos(a), math.sin(a); side([(-.772, .0245), (-.800, .0360), (-.872, .0360), (-.884, .0300), (-.862, .0285), (-.850, .0310), (-.800, .0268)], .0034, mat=BLUED, col=GUN, bevel=.0012, segs=1, xf=Matrix.Translation((0, .020, 0)) @ Matrix.Rotation(a, 4, 'Z'))
    holo(.095, -.020, .0585, (.20, .85, 1.0)); scope(.095, -.020, .0585, (.20, .21, .215)); twin(-.120, -.052, ICE, (.030, .034, .040))
    group('A_spike'); z, y = -.120, -.052; side([(z+.0290, y-.034), (z+.0296, y-.056), (z-.0290, y-.056), (z-.0290, y-.034)], .0185, mat=PAINT, col=(.115, .040, .190), bevel=.0025, segs=2)
    for s in (-1, 1): flat([(0, .0080), (-.0060, 0), (0, -.0080), (.0060, 0)], (s*.0187, y-.045, z), 'left' if s < 0 else 'right', (.72, .66, .85))


NDL = (.20, .95, .30)


def nadel():
    T = (0, .020); hull = (.105, .115, .085); group('L_long')
    lathe([(-.696, .0190), (-.702, .0215), (-.722, .0215), (-.728, .0175), (-.780, .0170), (-.784, .0205), (-.812, .0195), (-.820, .0165), (-.820, .0080), (-.700, .0076)], c=T, n=36, closed=True, mat=BLUED, col=(.045, .047, .050), bevel=.0010, segs=1, cuts=[box((math.cos(a/4*TAU)*.0190, .020+math.sin(a/4*TAU)*.0190, -.798), (.0036, .0036, .010), cut=True) for a in range(4)])
    for i in range(3): ring(-.736-i*.0140, .0168, .0192, .0030, c=T, n=32, mat=CERAMIC, col=(.30, .29, .26))
    ring(-.7825, .0170, .0190, .0012, c=T, n=32, mat=GLOW, col=[c*.35 for c in NDL])
    scope(.098, -.030, .0712, (.040, .043, .040))
    group('M_big')   # a longer box: the clear part goes on below the old floor plate
    side([(-.0175, -.149), (-.0885, -.149), (-.0885, -.1560), (-.0175, -.1560)], .0212, mat=BLUED, col=GUN, bevel=.0014, segs=1); side([(-.016, -.2060), (-.090, -.2060), (-.090, -.2190), (-.016, -.2190)], .0225, mat=RUBBER, col=BLK, bevel=.0025, segs=2)
    for x in (-1, 1): side([(-.019, -.1555), (-.085, -.1555), (-.085, -.2065), (-.019, -.2065)], .0012, x=x*.0180, mat=GLASS, col=(.016, .050, .022), bevel=.0006, segs=1); [side([(z-.0025, -.1555), (z+.0025, -.1555), (z+.0025, -.2065), (z-.0025, -.2065)], .0016, x=x*.0184, mat=BLUED, col=GUN) for z in (-.021, -.083)]
    box((0, -.181, -.0515), (.0100, .0250, .0290), mat=BLUED, col=BLK)
    for i in range(5):
        for x in (-1, 1): cyl((x*.0128, -.1605-i*.0100, -.024), (x*.0128, -.1605-i*.0100, -.079), .0026, .0010, n=8, mat=GLOW, col=[c*.34 for c in NDL])
    group('A_burst')
    side([(-.0175, -.1230), (-.0885, -.1230), (-.0885, -.1330), (-.0175, -.1330)], .0200, mat=PAINT, col=RED, bevel=.0012, segs=1)
    for x in (-1, 1): flat([(0, .0040), (-.0060, 0), (0, -.0040), (.0060, 0)], (x*.0202, -.1280, -.052), 'left' if x < 0 else 'right', (.70, .62, .40))


def bohrer():
    ang = [math.radians(a) for a in (90, 210, 330)]; R = .0480; group('L_long')
    for b in ang:
        c = (math.cos(b)*R, math.sin(b)*R); lathe([(-.612, .0300), (-.616, .0372), (-.640, .0372), (-.646, .0318), (-.760, .0318), (-.766, .0350), (-.786, .0350), (-.790, .0330), (-.790, .0268), (-.616, .0268)], c=c, n=40, closed=True, mat=BLUED, col=(.050, .052, .056), bevel=.0010, segs=1); ring(-.700, .0316, .0336, .0070, c=c, n=36, mat=PAINT, col=(.40, .215, .020))
    V = []
    for i in range(48): a = i/48*TAU; k = max(math.cos((a-b+math.pi) % TAU-math.pi) for b in ang); r = .066+.020*max(0, k)**2.2; V.append((math.cos(a)*r, math.sin(a)*r))
    extrude(V, -.748, -.734, mat=PAINT, col=(.40, .215, .020), bevel=.0022, segs=2, cuts=[lathe([(-.80, .0319), (-.70, .0319)], c=(math.cos(b)*R, math.sin(b)*R), n=36, cut=True) for b in ang])
    for g, col, n in (('S_deep', (.030, .115, .300), 2), ('S_split', RED, 1)):   # coloured bands on the cage tell what is loaded
        group(g)
        for b in ang:
            c = (math.cos(b)*R, math.sin(b)*R)
            for i in range(n): ring(-.385-i*.022, .0308, .0326, .0062, c=c, n=40, mat=PAINT, col=col)
        flat([(0, .0110), (-.0095, 0), (0, -.0110), (.0095, 0)], (-.0334, -.022, .010), 'left', col)


def bench():
    """table top with mat and tools; the weapon hovers over it. y = 0 is the surface, long side along x"""
    wd = (.105, .058, .030)
    for i in range(13): k = .62+.13*((i*7) % 4); box((((i*5) % 3-1)*.012, -.022-.0012*((i*3) % 2), -1.425+i*.150), (1.25, .022, .0738), mat=WOOD, col=[c*k for c in wd], bevel=.0045, segs=2)
    box((0, -.062, .455), (1.25, .034, .018), mat=WOOD, col=[c*.7 for c in wd], bevel=.004); box((0, .0022, .02), (.60, .0022, .21), mat=RUBBER, col=(.022, .030, .026), bevel=.0015, segs=1)
    for x in (-1.05, .02, 1.05): [screw((x+((i*5) % 3-1)*.012, .0005, -1.425+i*.150+q), (0, 1, 0), .0065) for i in range(13) for q in (-.045, .045) if not (abs(x) < .6 and i in (9, 10))]
    # ammunition tin
    box((-.30, .075, -.46), (.130, .075, .070), mat=PAINT, col=OLV, bevel=.006, segs=2); box((-.30, .158, -.46), (.134, .010, .074), mat=PAINT, col=OLV, bevel=.004, segs=2); text('MUNITION', (-.30, .075, -.3895), .026, 'back', (.55, .50, .30)); pipe([(-.36, .168, -.46), (-.35, .190, -.46), (-.25, .190, -.46), (-.24, .168, -.46)], .0045, mat=STEEL, col=GREY)
    # screwdriver, spanner, shells, oil can, vice
    cyl((-.70, .014, .16), (-.60, .014, .10), .0140, n=16, mat=PAINT, col=RED, bevel=.004, segs=2); cyl((-.60, .014, .10), (-.47, .010, .022), .0040, n=12, mat=STEEL, col=STL)
    sp = [(.075, .010), (.100, .024), (.128, .020), (.112, .006), (.112, -.006), (.128, -.020), (.100, -.024), (.075, -.010), (-.075, -.008), (-.100, -.022), (-.126, -.016), (-.126, .016), (-.100, .022), (-.075, .008)]
    extrude(sp, 0, .007, 'y', mat=STEEL, col=GREY, bevel=.0014, xf=Matrix.Translation((.66, .001, .20)) @ Matrix.Rotation(.5, 4, 'Y'))
    for i, (x, z) in enumerate(((.60, .02), (.635, .035), (.615, -.015), (.68, .01))): turned((x, 0, z), (x, .062, z), [(0, .0122), (.10, .0122), (.12, .0106), (1, .0100)], n=18, mat=PAINT if i % 2 else BRASS, col=(.36, .022, .014) if i % 2 else BRS)
    lathe([(0, .034), (.062, .034), (.070, .028), (.088, .010), (.120, .005), (.150, .0035)], c=(-.66, -.16), axis='y', n=30, mat=PAINT, col=OLV, bevel=.0015, segs=1)
    side([(-.29, .001), (-.13, .001), (-.15, .030), (-.17, .034), (-.17, .110), (-.25, .110), (-.25, .034), (-.27, .030)], .050, x=.74, mat=PAINT, col=(.045, .070, .085), bevel=.006, segs=2); box((.74, .100, -.115), (.050, .020, .022), mat=PAINT, col=(.045, .070, .085), bevel=.005); cyl((.74, .085, -.10), (.74, .085, -.02), .010, n=16, mat=STEEL, col=GREY); cyl((.69, .085, -.028), (.79, .085, -.028), .0055, n=12, mat=STEEL, col=STL)

    for p in kit.W.parts: p['ob'].matrix_world = Matrix.Rotation(math.pi/2, 4, 'Y') @ p['ob'].matrix_world   # the shader draws the grain along z
    kit.bpy.context.view_layer.update()


ORDER = ['shotgun', 'minigun', 'rocket', 'flame', 'tesla', 'railgun', 'grenade', 'cryo', 'nadel', 'bohrer', 'bench']
if __name__ == '__main__':
    tmp = os.environ.get('W', '/tmp/umbau'); os.makedirs(tmp, exist_ok=True)
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else ORDER):
        t = time.time(); kit.reset(); globals()[n](); d = kit.export(n, 512 if n != 'bench' else 1024, samples=12); json.dump(d, open(f'{tmp}/{n}.json', 'w')); print(n, round(time.time()-t, 1), 's', flush=True)
    if sys.argv[1] != '-':
        D = {n: json.load(open(f'{tmp}/{n}.json')) for n in ORDER if os.path.exists(f'{tmp}/{n}.json')}
        open(sys.argv[1], 'w').write('// attachments, built by tools/umbau\nwindow.TK_MODS=' + json.dumps(D, separators=(',', ':')) + ';\n'); print('MB', round(os.path.getsize(sys.argv[1])/1e6, 2))
