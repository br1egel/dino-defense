"""Weapons of the lizard warriors, built with the kit of ../weapons. python gear.py <output krieger-waffen.js> [part,...]
x right, y up, muzzle towards -z; the middle of the grip lies at (0, -.078, .095), the fore end round (0, -.033, -.18)."""
import sys, os, json, time
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 'weapons'))
from kit import *
import kit
BONE, BONE2, HIDE, WD, IRON, RUST, BRZ, AMB = (.42, .35, .24), (.30, .24, .155), (.090, .048, .024), (.110, .062, .030), (.060, .060, .062), (.150, .075, .040), (.32, .19, .075), (1.0, .42, .06)


def lash(z0, z1, r, c, n, sx=1.0, col=HIDE):
    """leather thong wound round a part along z"""
    for i in range(n): z = z0+(z1-z0)*(i+.5)/n; ring(z, r*.80, r+.0042, abs(z1-z0)/n*.44, c=c, n=18, mat=CLOTH, col=col)


def grip():
    turned((0, -.030, .082), (0, -.136, .110), [(0, .0175), (.12, .0190), (.5, .0205), (.85, .0190), (.96, .0230), (1, .0180)], n=18, mat=WOOD, col=WD, bevel=.001, segs=1)
    for i in range(6): t = .16+i*.115; turned((0, -.030-.106*t, .082+.028*t), (0, -.030-.106*(t+.09), .082+.028*(t+.09)), [(0, .0200), (.5, .0228), (1, .0200)], n=16, mat=CLOTH, col=HIDE)
    pipe([(0, -.026, .056), (0, -.066, .046), (0, -.074, .018), (0, -.028, -.006)], .0036, n=8, sub=5, mat=STEEL, col=RUST); pipe([(0, -.026, .042), (0, -.046, .036), (0, -.058, .026)], .0034, n=8, sub=4, mat=STEEL, col=IRON)


def jawstock(k=1.0):
    """shoulder stock from a lower jaw, teeth left in along the comb"""
    side([(.060, .024), (.060, -.028), (.120, -.030), (.200, -.046), (.300, -.078*k), (.334, -.082*k), (.350, -.040), (.350, .020), (.336, .032), (.260, .012), (.160, .014), (.100, .030)], .0155, mat=CERAMIC, col=BONE, bevel=.0072, segs=3)
    for i in range(7): z = .175+i*.0225; cyl((0, .010+max(0, i-3)*.003, z), (0, .0275+max(0, i-3)*.004+.004*(i % 2), z-.005), .0055, .0012, n=9, mat=CERAMIC, col=BONE)
    side([(.334, -.086*k), (.354, -.086*k), (.360, -.040), (.360, .022), (.340, .036)], .0190, mat=RUBBER, col=(.045, .026, .015), bevel=.0060, segs=2)
    lash(.080, .128, .030, (0, -.004), 5); [screw((.0152, y, z), (1, 0, 0), .0050, sym=True, col=BRZ) for y, z in ((-.010, .150), (-.040, .270))]


def rifle():
    """bolt thrower: salvaged iron barrel, bone stock, a glowing amber cell on the left"""
    jawstock(); grip()
    side([(.078, .034), (.078, -.030), (-.010, -.034), (-.090, -.030), (-.112, -.012), (-.112, .034), (-.060, .044), (.050, .044)], .0215, mat=BLUED, col=IRON, bevel=.0045, segs=2); side([(.060, .046), (-.085, .046), (-.070, .058), (.040, .058)], .0110, mat=STEEL, col=RUST, bevel=.002)
    for y, z in ((.026, .064), (-.018, .064), (.026, -.096), (-.018, -.096)): screw((.0212, y, z), (1, 0, 0), .0052, sym=True, col=BRZ)
    lathe([(-.105, .0215), (-.120, .0190), (-.470, .0155), (-.476, .0225), (-.500, .0240), (-.560, .0225), (-.590, .0290), (-.602, .0290), (-.602, .0165), (-.560, .0125), (-.105, .0120)], c=(0, .012), n=28, closed=True, mat=HOT, col=(.090, .080, .072), bevel=.0010, segs=1)
    for i in range(4): ring(-.508-i*.0135, .0215, .0268-.0004*i, .0030, c=(0, .012), n=24, mat=BRASS, col=BRZ)
    side([(-.104, -.006), (-.104, -.052), (-.330, -.046), (-.372, -.020), (-.372, -.004)], .0190, mat=WOOD, col=WD, bevel=.0085, segs=3)      # fore end
    for a, b in ((-.120, -.146), (-.306, -.352)): lash(a, b, .0290, (0, -.012), 4 if b < -.2 else 3)
    # the cell: amber behind bronze ribs
    turned((-.040, .006, .020), (-.040, .006, -.090), [(0, .010), (.06, .0200), (.94, .0200), (1, .010)], n=22, mat=BRASS, col=BRZ, bevel=.0008, segs=1); turned((-.0455, .006, .004), (-.0455, .006, -.074), [(0, .0165), (.5, .0178), (1, .0165)], n=20, mat=GLOW, col=AMB)
    for i in range(4): ring(.000-i*.0235, .0160, .0236, .0028, c=(-.043, .006), n=20, mat=BRASS, col=BRZ)
    pipe([(-.040, .006, -.088), (-.044, .012, -.120), (-.036, .022, -.150), (-.016, .022, -.168)], .0050, mat=BRASS, col=BRZ)
    pipe([(0, .058, .020), (0, .080, .012), (0, .084, -.004), (0, .058, -.018)], .0030, n=8, mat=CERAMIC, col=BONE); cyl((0, .034, -.485), (0, .070, -.478), .0050, .0014, n=10, mat=CERAMIC, col=BONE)
    for i, (x, l) in enumerate(((-.012, .070), (0, .095), (.011, .062))): pipe([(x, -.018, -.352), (x*1.6, -.050, -.356+.004*i), (x*1.8, -.030-l, -.350)], lambda t: .0024*(1-t*.3), n=6, sub=3, mat=CLOTH, col=(.16, .05, .025)); cyl((x*1.8, -.028-l, -.350), (x*1.9, -.056-l, -.348), .0065, .0010, n=8, mat=CERAMIC, col=BONE)


def launcher():
    """fire pot thrower: a short wide tube fed from a drum of embers"""
    jawstock(1.05); grip()
    side([(.078, .040), (.078, -.030), (-.010, -.034), (-.070, -.030), (-.070, .040), (-.040, .052), (.050, .052)], .0260, mat=BLUED, col=IRON, bevel=.0050, segs=2)
    lathe([(-.060, .0560), (-.072, .0610), (-.430, .0540), (-.436, .0600), (-.462, .0600), (-.470, .0560), (-.520, .0680), (-.534, .0680), (-.534, .0520), (-.470, .0440), (-.060, .0420)], c=(0, .040), n=36, closed=True, mat=HOT, col=(.085, .075, .068), bevel=.0014, segs=1)
    for z in (-.110, -.250, -.395): ring(z, .0560, .0660, .0085, c=(0, .040), n=36, mat=BRASS, col=BRZ, bevel=.0014, segs=1); [screw((math.cos(a)*.066, .040+math.sin(a)*.066, z), (math.cos(a), math.sin(a), 0), .0048, col=IRON) for a in (0, TAU/2, TAU/4)]
    for i in range(9): a = i/9*TAU; cyl((math.cos(a)*.0660, .040+math.sin(a)*.0660, -.500), (math.cos(a)*.0760, .040+math.sin(a)*.0760, -.578), .0085, .0012, n=9, mat=CERAMIC, col=BONE)
    side([(-.104, -.010), (-.104, -.056), (-.290, -.050), (-.330, -.020), (-.330, -.008)], .0210, mat=WOOD, col=WD, bevel=.0085, segs=3); lash(-.120, -.150, .0300, (0, -.016), 3); lash(-.262, -.310, .0290, (0, -.014), 4)
    # ember drum underneath the breech, slits glow
    turned((-.072, -.004, .036), (-.072, -.004, -.104), [(0, .030), (.05, .0470), (.95, .0470), (1, .030)], n=30, mat=BLUED, col=IRON, bevel=.0014, segs=1); turned((-.072, -.004, .014), (-.072, -.004, -.082), [(0, .0474), (1, .0474)], n=30, mat=GLOW, col=(1.0, .24, .03))
    for i in range(10): a = i/10*TAU; box((0, 0, 0), (.0052, .0100, .052), mat=STEEL, col=RUST, bevel=.0012, segs=1, xf=rot((-.072+math.cos(a)*.0480, -.004+math.sin(a)*.0480, -.034), z=math.degrees(a)))
    for z in (.022, -.090): ring(z, .0440, .0515, .0060, c=(-.072, -.004), n=30, mat=BRASS, col=BRZ, bevel=.0012, segs=1)


def cleaver():
    """heavy chopper: a slab of iron on a bone haft; the edge looks towards -z"""
    c = Matrix.Translation((0, -.078, .095)); f = lambda L: [(z, y) for z, y in L]
    turned((0, -.200, .095), (0, .060, .095), [(0, .016), (.05, .0215), (.10, .0170), (.5, .0165), (.95, .0185), (1, .0190)], n=18, mat=CERAMIC, col=BONE2, bevel=.001, segs=1); [ring(0, .0155, .0215, .0060, n=16, mat=CLOTH, col=HIDE, xf=rot((0, -.150+i*.0125, .095), x=90)) for i in range(12)]
    side(f([(.120, .050), (.128, .200), (.118, .360), (.098, .455), (.030, .470), (-.012, .430), (.012, .404), (-.020, .360), (-.034, .240), (-.020, .110), (.030, .052)]), .0062, mat=STEEL, col=(.105, .095, .085), bevel=.0010, segs=1)
    side(f([(-.012, .426), (.016, .404), (-.016, .360), (-.030, .240), (-.016, .112), (.000, .120), (-.012, .240), (.002, .356), (.030, .404), (.004, .432)]), .0030, mat=STEEL, col=(.40, .38, .35), bevel=.0012, segs=1)
    side(f([(.066, .020), (.126, .020), (.128, .110), (.070, .120)]), .0140, mat=BRASS, col=BRZ, bevel=.0030, segs=2); [screw((.0138, y, z), (1, 0, 0), .0055, sym=True, col=IRON) for y, z in ((.040, .096), (.090, .098))]
    for y in (.200, .260, .320): lathe([(-.0075, .0100), (-.0075, .0150), (.0075, .0150), (.0075, .0100)], c=(y, .096), axis='x', n=16, closed=True, mat=BRASS, col=BRZ)
    for i, (z, l) in enumerate(((.090, .075), (.100, .100))): pipe([(0, -.195, z), (.008, -.230, z), (.004, -.200-l, z+.01*i)], .0026, n=6, sub=3, mat=CLOTH, col=(.16, .05, .025))


def shield():
    """the frill of a horned dinosaur, bound with iron; front towards -z, the arm runs along x behind it"""
    N, M = 20, 22; V, F = [], []
    def out(a): return 1+.055*max(0, math.cos(a*11))**3*(math.sin(a) > -.55)-.10*max(0, -math.sin(a))**3          # scalloped rim, blunt lower end
    for sd in (0, 1):
        for j in range(M+1):
            r = j/M
            for i in range(N*3):
                a = i/(N*3)*TAU; k = 1+(out(a)-1)*r**4; x, y = math.cos(a)*r*k*.285, math.sin(a)*r*k*.390+.020; zz = .115*r*r*(.55+.45*math.cos(a)**2)-.016*math.exp(-(x/.030)**2)*(1-r**3)+.0045*math.sin(a*11)*r**2-.010*math.exp(-((r-.62)/.10)**2)*abs(math.sin(a*2.5)); V.append((x, y, zz-.050+(.012*(1-r**8*.5) if sd else 0)))
    n = N*3
    for sd in (0, 1):
        for j in range(M):
            for i in range(n): q = [sd*(M+1)*n+j*n+i, sd*(M+1)*n+j*n+(i+1) % n, sd*(M+1)*n+(j+1)*n+(i+1) % n, sd*(M+1)*n+(j+1)*n+i]; F.append(q if j else [q[0], q[2], q[3]])
    o = (M+1)*n; F += [[M*n+i, M*n+(i+1) % n, o+M*n+(i+1) % n, o+M*n+i] for i in range(n)]
    kit._done(kit._mesh(V, F), CERAMIC, BONE, 0, 2, None, sharp=50)
    zf = lambda x, y: .115*((x/.285)**2+((y-.02)/.39)**2)*(.55+.45*(x/.285)**2/max(1e-6, (x/.285)**2+((y-.02)/.39)**2))-.058
    for y0, w in ((.150, .24), (-.130, .235)): pipe([(x, y0+.02*(x/.25)**2, zf(x, y0)-.004) for x in [w*(i/6-1) for i in range(13)]], .0105, n=8, sub=2, mat=BLUED, col=IRON); [ball((s*w*q, y0, zf(w*q, y0)-.012), .013, n=12, mat=BRASS, col=BRZ) for s in (-1, 1) for q in (.35, .85)]
    lathe([(-.120, .004), (-.112, .030), (-.090, .052), (-.066, .066), (-.050, .066)], c=(0, .015), n=28, mat=BLUED, col=(.085, .078, .072), bevel=.002, segs=1); [cyl((math.cos(a)*.052, .015+math.sin(a)*.052, -.078), (math.cos(a)*.060, .015+math.sin(a)*.060, -.092), .0065, n=10, mat=BRASS, col=BRZ) for a in [i/6*TAU for i in range(6)]]
    # painted claw marks and hand strap
    for i in range(3): x = -.105+i*.030; pipe([(x, .300-.02*i, zf(x, .29)-.003), (x+.050, .210, zf(x+.05, .21)-.003), (x+.085, .110+.01*i, zf(x+.085, .11)-.003)], lambda t: .0065*math.sin(min(3.0, .3+t*2.8)), n=6, sub=6, mat=PAINT, col=(.30, .040, .018))
    for x in (.120, .010): pipe([(x, .060, -.030), (x, .050, .040), (x, 0, .062), (x, -.050, .040), (x, -.060, -.030)], .009, n=8, sub=4, mat=CLOTH, col=HIDE)


def banner():
    """pole on the back with a hide flag, seen from far; coordinates of the warrior, x and z reversed"""
    X, Z = 0.035, .085
    turned((X, 1.10, Z+.01), (X+.01, 2.52, Z+.10), [(0, .010), (.03, .0150), (.97, .0115), (1, .0060)], n=12, mat=WOOD, col=WD); [ring(0, .010, .0185, .0100, n=14, mat=CLOTH, col=HIDE, xf=rot((X, 1.30+i*.022, Z+.022), x=90)) for i in range(5)]
    turned((X-.225, 2.36, Z+.088), (X+.245, 2.37, Z+.088), [(0, .006), (.03, .0100), (.97, .0100), (1, .006)], n=10, mat=CERAMIC, col=BONE); V, F = [], []; nx, ny = 14, 20
    for sd in (0, 1):
        for j in range(ny+1):
            for i in range(nx+1): u, v = i/nx*2-1, j/ny; low = .60+.10*math.cos(u*7)-.10*abs(u); V.append((X+.01+u*.205*(1-.12*v), 2.355-v*low, Z+.088+.030*math.sin(u*3.2+v*2)*v+.018*math.sin(v*6)*v+(.004 if sd else 0)))
    k = lambda s, i, j: s*(nx+1)*(ny+1)+j*(nx+1)+i
    F = [[k(s, i, j), k(s, i+1, j), k(s, i+1, j+1), k(s, i, j+1)] for s in (0, 1) for j in range(ny) for i in range(nx)]+[[k(0, i, e), k(0, i+1, e), k(1, i+1, e), k(1, i, e)] for e in (0, ny) for i in range(nx)]+[[k(0, e, j), k(0, e, j+1), k(1, e, j+1), k(1, e, j)] for e in (0, nx) for j in range(ny)]
    kit._done(kit._mesh(V, F), CLOTH, (.260, .040, .018), 0, 2, None, sharp=70)
    for s in (0, 1):   # the sign of the clan: a slit eye over three claws
        z = lambda x, y: Z+.088+(.0062 if s else -.0022)+.030*math.sin((x-X-.01)/.205*3.2+(2.355-y)/.6*2)*((2.355-y)/.6)+.018*math.sin((2.355-y)/.6*6)*((2.355-y)/.6); p = lambda L, r: pipe([(X+.01+x, y, z(X+.01+x, y)) for x, y in L], r, n=5, sub=4, mat=PAINT, col=(.50, .45, .34))
        p([(-.105, 2.200), (-.050, 2.250), (0, 2.262), (.050, 2.250), (.105, 2.200)], .0055); p([(-.105, 2.200), (-.050, 2.156), (0, 2.146), (.050, 2.156), (.105, 2.200)], .0055); p([(0, 2.245), (.002, 2.205), (0, 2.162)], lambda t: .0040+.012*math.sin(t*math.pi)); [p([(-.055+i*.055, 2.110), (-.060+i*.055, 2.060), (-.050+i*.055, 1.990)], lambda t: .0085*(1-t)+.001) for i in range(3)]
    for i, x in enumerate((-.21, -.14, .17, .23)): pipe([(X+x, 2.36, Z+.088), (X+x*1.02, 2.28, Z+.10), (X+x*1.05, 2.20-.03*(i % 2), Z+.11)], .0024, n=5, sub=3, mat=CLOTH, col=HIDE); pipe([(X+x*1.05, 2.205-.03*(i % 2), Z+.11), (X+x*1.08, 2.12-.03*(i % 2), Z+.115), (X+x*1.05, 2.04-.03*(i % 2), Z+.12)], lambda t: .002+.014*math.sin(t*math.pi)*(1-t*.4), n=6, sub=4, mat=CLOTH, col=(.045, .050, .055) if i % 2 else (.42, .38, .30))
    turned((X+.01, 2.50, Z+.098), (X+.012, 2.66, Z+.110), [(0, .008), (.18, .0230), (.35, .0170), (1, .0012)], n=12, mat=STEEL, col=(.16, .14, .12), bevel=.0008, segs=1)


# ---- pieces cut out of the sheets E04, E05 and E07 (../weapons/schnitt.py) ----
import numpy as np, schnitt
from scipy import ndimage as nd
from PIL import Image
Image_open = lambda p: Image.open(p).convert('RGB')
PIC = lambda n: os.path.join(H, 'blatt', n+'.jpg')
def lin(x0, a0, kx, y0, b0, ky, back=False):
    """picture (x0, y0) lies at (a0, b0); kx, ky: pixels per metre"""
    schnitt.TAG[len(kit.W.parts)-1]['inv'] = lambda a, b: (x0+(a-a0)*kx, y0-(b-b0)*ky)
round_ = lambda T, R: lambda d, px, row: T(px, row)*np.sqrt(np.clip(1-(1-np.clip(d/R, 0, 1))**2, 0, 1))


def cleaver():
    schnitt.TAG.clear(); kx = ky = 679.; x0, y0, a0, b0 = 130, 368, .095, -.078; T = lambda px, row: np.interp(row, [0, 240, 262, 285, 476], [.0080, .0090, .0190, .0185, .0200])+.005*((px > 90) & (px < 128) & (row < 245))
    schnitt.cut(PIC('beil'), lambda px, row: (a0+(px-x0)/kx, b0-(row-y0)/ky), round_(T, 9), step=17, mat=(.12, .48, 1.0)); lin(x0, a0, kx, y0, b0, ky)


def shield():
    schnitt.TAG.clear(); k = 690.; x0, y0 = 266, 238; bowl = lambda px, row: .125*(((px-x0)/260)**2+((row-y0)/240)**2)-.066
    def T(d, px, row): rib = .012*(np.abs(px-x0) < 24)+.008*(np.abs(row-(300+.33*(250-np.abs(px-x0)*1.0))+40) < 18)*(np.abs(px-x0) < 235); return .0125*np.sqrt(np.clip(1-(1-np.clip(d/11, 0, 1))**2, 0, 1))+rib*0
    schnitt.cut(PIC('schild-vorn'), lambda px, row: (-(px-x0)/k, .020-(row-y0)/k), T, axis='z', back=PIC('schild-hinten'), bend=bowl, step=22, flip=True, mat=(.03, .62, 1.1)); lin(x0, 0, -k, y0, .020, k)
    for x in (.120, .010): pipe([(x, .060, -.030), (x, .050, .040), (x, 0, .062), (x, -.050, .040), (x, -.060, -.030)], .009, n=8, sub=4, mat=CLOTH, col=HIDE)


def banner():
    schnitt.TAG.clear(); k = 268.; X, Z = .035, .172; x0, y0 = 160, 12; im = np.asarray(Image_open(PIC('banner-vorn'))).astype(float); red = nd.gaussian_filter(((im[..., 0] > 1.55*im[..., 1]) & (im[..., 0] > 50)).astype(float), 5)
    def T(d, px, row): r = nd.map_coordinates(red, [np.clip(row, 0, 430), np.clip(px, 0, 320)], order=1); s = np.sqrt(np.clip(1-(1-np.clip(d/9, 0, 1))**2, 0, 1)); return s*np.where(r > .35, .005+.016*(np.abs(px-x0) < 10), .019)
    bend = lambda px, row: nd.map_coordinates(red, [np.clip(row, 0, 430), np.clip(px, 0, 320)], order=1)*(.030*np.sin((px-x0)/55+row/60)+.014*np.sin(row/22))*np.clip((row-70)/120, 0, 1)
    schnitt.cut(PIC('banner-vorn'), lambda px, row: (X-(px-x0)/k, 2.66-(row-y0)/k), T, axis='z', back=PIC('banner-hinten'), bend=lambda px, row: Z+bend(px, row), step=17, flip=True, mat=(0, .78, .8)); lin(x0, X, -k, y0, 2.66, k)


def rifle():
    """the crossbow of E04 with its amber cell"""
    schnitt.TAG.clear(); A, B = [0, 541, 977], [.095-541/900, .095, .095+436/1230]; y0, b0, k = 236, -.078, 1000.
    T = lambda px, row: np.select([(px > 590) & (px < 960), (px > 440) & (px < 600) & (row < 160), px < 250], [.021, .034, np.where((row > 78) & (row < 190), .018, .010)], .024)
    m = schnitt.mask(PIC('armbrust')); m[:45, :110] = False; schnitt.cut(PIC('armbrust'), lambda px, row: (np.interp(px, A, B), b0-(row-y0)/k), round_(T, 15), step=19, m=m, mat=(.14, .46, 1.0)); schnitt.TAG[len(kit.W.parts)-1]['inv'] = lambda a, b: (np.interp(a, B, A), y0-(b-b0)*k)


def outline(path, L):
    from PIL import ImageDraw
    k = Image.new('L', Image.open(path).size); ImageDraw.Draw(k).polygon(L, fill=255); return np.array(k) > 0


# these three sit on the body and are given in its own axes: x to its left, y up, z forward (sheets E02 and E03)
def crest():
    """feathers of the leader: a fan behind the skull, its tips bent back"""
    schnitt.TAG.clear(); k = 900.; x0, y0 = 406, 200; A, B = 1.80, .085
    m = schnitt.mask(PIC('federn')) & outline(PIC('federn'), [(180, 20), (630, 20), (640, 330), (510, 320), (470, 262), (340, 262), (300, 320), (170, 320)]); d_ = lambda px, row: np.hypot(px-x0, row-y0)/k
    schnitt.cut(PIC('federn'), lambda px, row: (-(px-x0)/k, A-(row-y0)/k), round_(lambda px, row: .006+.014*np.clip(1-d_(px, row)/.12, 0, 1), 7), axis='z', bend=lambda px, row: B-1.5*d_(px, row)**2-.10*d_(px, row), step=18, m=m, mat=(0, .74, .8)); lin(x0, 0, -k, y0, A, k)


def cape():
    """the fur and feather cape over back and shoulders"""
    schnitt.TAG.clear(); k = 920.; x0, y0 = 408, 320; Y = 1.545
    m = schnitt.mask(PIC('federn')) & outline(PIC('federn'), [(232, 335), (350, 300), (372, 292), (446, 292), (470, 305), (582, 340), (672, 470), (660, 530), (612, 560), (632, 720), (590, 780), (540, 735), (465, 640), (350, 660), (322, 890), (270, 820), (175, 745), (200, 600), (150, 530), (110, 535), (150, 460)])
    def back(px, row):
        x, y = np.abs(px-x0)/k, Y-(row-y0)/k; z = np.interp(y, [.90, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.56], [-.30, -.27, -.215, -.175, -.150, -.140, -.110, -.085]); return z+1.15*np.clip(x-.10, 0, None)**2*np.interp(y, [1.0, 1.35], [.6, 2.2])
    schnitt.cut(PIC('federn'), lambda px, row: (-(px-x0)/k*1.10, Y-(row-y0)/k), round_(lambda px, row: .010+0*px, 12), axis='z', bend=back, step=22, m=m, mat=(0, .80, 1.0)); lin(x0, 0, -k/1.10, y0, Y, k)


def pauldron(s):
    """bone plate on the shoulder, strapped on with leather"""
    schnitt.TAG.clear(); k = 1950.; x0, y0 = 385, 262; Y, X = 1.480, .318; L = [(100, 262), (98, 215), (150, 130), (225, 60), (310, 30), (395, 32), (462, 78), (400, 82), (398, 120), (470, 165), (600, 195), (660, 292), (600, 262), (560, 262), (600, 340), (622, 430), (622, 532), (575, 500), (545, 490), (450, 455), (310, 492), (262, 470), (250, 415), (222, 415), (100, 340), (82, 325), (110, 272)]
    m = outline(PIC('schulter'), L); z_ = lambda px: .060-(px-x0)/k
    def out(px, row): u, v = (px-x0)/260, (row-y0)/230; return s*(X+.060*(1-.75*np.clip(u, -1.3, 1.3)**2)-.055*np.clip(-v, 0, 1.2)**1.6+.018*np.clip(v, 0, 1.2))
    schnitt.cut(PIC('schulter'), lambda px, row: (z_(px), Y-(row-y0)/k), round_(lambda px, row: .010+0*px, 16), axis='x', bend=out, step=24, m=m, mat=(0, .56, 1.1)); lin(x0, .060, -k, y0, Y, k)


pauldL = lambda: pauldron(1); pauldR = lambda: pauldron(-1)
ALL = dict(crest=crest, cape=cape, pauldL=pauldL, pauldR=pauldR, rifle=rifle, launcher=launcher, cleaver=cleaver, shield=shield, banner=banner)
if __name__ == '__main__':
    out = sys.argv[1]; pick = sys.argv[2].split(',') if len(sys.argv) > 2 else list(ALL); D = {}; t = time.time()
    for n in pick: reset(); ALL[n](); D[n] = export(n, int(os.environ.get('TEX', 1024 if n not in ('launcher', 'crest', 'pauldL', 'pauldR') else 512)), int(os.environ.get('SMP', 8)), paint=None if n == 'launcher' else schnitt.paint); print(round(time.time()-t, 1), flush=True)
    if len(sys.argv) > 2 and os.path.exists(out): t = open(out).read(); D = {**json.loads(t[t.index('{'):].rstrip().rstrip(';')), **D}      # the other pieces stay
    open(out, 'w').write('window.TK_KWAFFEN='+json.dumps(D, separators=(',', ':'))+';\n')
