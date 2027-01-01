"""Weapons 12 to 14: war axe, needle rifle, drill launcher, and what the last two shoot. python neu.py <output> [name,...]
Same axes and fixed points as guns.py: x right, y up, muzzle towards -z, sight line and muzzle as in VMW and placeGun."""
import sys, os, json, math
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *
from guns import BLK, GUN, GREY, STL, BRS, RED, receiver, stock

BONE, HIDE, NEON, SAND = (.52, .45, .33), (.085, .048, .026), (.20, .95, .30), (.21, .165, .100)


def blade(rim, back, t, mat, col):
    """a ground blade: rim is the sharp edge, back the thick side, both lists of (z, y) of equal length, t half thickness at the back"""
    n = len(rim); m = 5; V, F = [], []; prof = [(0, .0004), (.13, .0026), (.34, t*.62), (.66, t*.92), (1, t)]
    for s in (1, -1):
        for i in range(n):
            for u, w in prof: V.append((s*w, rim[i][1]+(back[i][1]-rim[i][1])*u, rim[i][0]+(back[i][0]-rim[i][0])*u))
    for s in (0, 1):
        o = s*n*m
        for i in range(n-1):
            for j in range(m-1): q = [o+i*m+j, o+i*m+j+1, o+(i+1)*m+j+1, o+(i+1)*m+j]; F.append(q if s else q[::-1])
    o = n*m
    for i in range(n-1): F += [[i*m, (i+1)*m, o+(i+1)*m, o+i*m], [i*m+m-1, o+i*m+m-1, o+(i+1)*m+m-1, (i+1)*m+m-1]]
    for i in (0, n-1): F += [[i*m+j, i*m+j+1, o+i*m+j+1, o+i*m+j] for j in range(m-1)]
    return kit._done(kit._mesh(V, F), mat, col, 0, 1, None, sharp=24)


from axt import axt, paint_axt


# a light rifle with a glass drum of needles on its left; sight line .098, muzzle z -.700
def nadel():
    T = (0, .020); hull = (.105, .115, .085)
    receiver([(.150, .012), (.142, .040), (.060, .050), (-.150, .050), (-.215, .036), (-.215, -.012), (-.180, -.034), (.120, -.034), (.150, -.018)], .0240, PAINT, hull, .0065, 3, cuts=[slots(-.120, -.190, 3, .012, .0100, gap=.5, slant=.35), box((.026, .014, -.045), (.006, .013, .040), cut=True)])
    box((0, .012, -.150), (.0205, .013, .044), mat=BLUED, col=BLK); box((.0165, .014, -.045), (.006, .012, .039), mat=BLUED, col=BLK); pistol_grip(.085, -.032, col=(.030, .030, .028)); stock(.140, .285, -.002)
    side([(.140, .0420), (-.170, .0520), (-.170, .0560), (.140, .0470)], .0165, mat=POLY, col=BLK, bevel=.0014, segs=1)
    # barrel: four rods around a ceramic tube, a collar with a glowing slit
    lathe([(-.205, .0105), (-.640, .0100)], c=T, n=24, mat=CERAMIC, col=(.30, .29, .26))
    for i in range(4): a = (i+.5)/4*TAU; cyl((math.cos(a)*.0185, .020+math.sin(a)*.0185, -.205), (math.cos(a)*.0165, .020+math.sin(a)*.0165, -.640), .0042, n=12, mat=STEEL, col=GREY)
    for z in (-.300, -.385, -.470, -.555): lathe([(z+.0070, .0225), (z+.0055, .0248), (z-.0055, .0248), (z-.0070, .0225)], c=T, n=28, mat=BLUED, col=GUN); ring(z-.0095, .0210, .0236, .0014, c=T, n=28, mat=GLOW, col=[c*.35 for c in NEON])
    lathe([(-.630, .0170), (-.636, .0235), (-.680, .0225), (-.698, .0165), (-.700, .0150), (-.700, .0075), (-.640, .0070)], c=T, n=32, mat=BLUED, col=(.045, .047, .050), bevel=.0010, segs=1, cuts=[box((math.cos(a/3*TAU)*.0225, .020+math.sin(a/3*TAU)*.0225, -.660), (.0035, .0035, .012), cut=True) for a in range(3)])
    side([(-.215, .004), (-.215, -.020), (-.232, -.036), (-.425, -.036), (-.445, -.020), (-.445, .000)], .0225, mat=PAINT, col=hull, bevel=.0060, segs=3); [box((0, -.0372, -.262-i*.0155), (.0165, .0020, .0040), mat=RUBBER, col=BLK, bevel=.0010, segs=1) for i in range(10)]
    # sight on a raised bridge
    side([(-.010, .048), (.000, .066), (-.150, .066), (-.165, .048)], .0100, mat=BLUED, col=GUN, bevel=.0020, segs=2, cuts=[slots(-.030, -.135, 3, .0575, .0040, gap=.4)]); rail(.0712, -.004, -.150); reflex(.098, -.070, NEON, base=.0712, col=BLK)
    text('NG-9', (-.0243, .030, .108), .0130, col=(.50, .48, .38)); text('KAL. 3 x 45  NADEL', (-.0243, .0190, .092), .0050, col=(.50, .48, .38)); [screw((.0238, y, z), (1, 0, 0), .0036, sym=True) for y, z in ((-.020, .128), (.026, .128), (-.020, -.060), (.036, -.140))]
    flat([(0, .009), (-.0025, -.001), (0, -.010), (.0025, -.001)], (-.0243, -.012, -.170), 'left', NEON); cyl((.021, .014, -.030), (.040, .016, -.030), .0045, .0055, n=16, mat=STEEL, col=GREY, bevel=.0010, segs=1)
    upgrades((-.0270, -.004, -.300), (-.150, -.052, .0260, .0330), (.020, -.590, .0215), NEON)
    # magazine: a clear box with rows of needles, metal lips and floor plate
    group('mag'); side([(-.020, -.030), (-.084, -.030), (-.084, -.046), (-.020, -.046)], .0190, mat=BLUED, col=GUN, bevel=.0016, segs=1); side([(-.018, -.140), (-.088, -.140), (-.088, -.152), (-.018, -.152)], .0215, mat=BLUED, col=GUN, bevel=.0022, segs=1)
    for s in (-1, 1): side([(-.019, -.046), (-.085, -.046), (-.085, -.140), (-.019, -.140)], .0012, x=s*.0180, mat=GLASS, col=(.016, .050, .022), bevel=.0006, segs=1); [side([(z-.0025, -.046), (z+.0025, -.046), (z+.0025, -.140), (z-.0025, -.140)], .0016, x=s*.0184, mat=BLUED, col=GUN) for z in (-.021, -.083)]
    box((0, -.093, -.0515), (.0100, .0470, .0290), mat=BLUED, col=BLK)
    for i in range(9):
        for s in (-1, 1): cyl((s*.0128, -.054-i*.0100, -.024), (s*.0128, -.054-i*.0100, -.079), .0026, .0010, n=8, mat=GLOW, col=[c*.34 for c in NEON])


# three short barrels in a yellow cage, carried at the hip; muzzle z -.620
def bohrer():
    paint = (.40, .215, .020); C = (0, .000); ang = [math.radians(a) for a in (90, 210, 330)]; R = .0480
    side([(.170, .010), (.158, .052), (.020, .074), (-.150, .078), (-.150, -.074), (-.060, -.074), (.010, -.050), (.150, -.036), (.170, -.020)], .0330, mat=PAINT, col=(.052, .056, .060), bevel=.0080, segs=3, cuts=[slots(.030, .130, 5, .008, .0150, gap=.5)]); box((0, .008, .080), (.0295, .018, .056), mat=BLUED, col=BLK); pistol_grip(.075, -.044)
    stock(.160, .300, .004)
    for z in (-.150, -.330, -.500):   # cage plates
        V = []
        for i in range(48): a = i/48*TAU; k = max(math.cos((a-b+math.pi) % TAU-math.pi) for b in ang); r = .070+.022*max(0, k)**2.2; V.append((math.cos(a)*r, math.sin(a)*r))
        extrude(V, z-.0090, z+.0090, mat=PAINT, col=paint, bevel=.0026, segs=2, cuts=[lathe([(z-.05, .0315), (z+.05, .0315)], c=(math.cos(b)*R, math.sin(b)*R), n=36, cut=True) for b in ang])
    for b in ang:
        c = (math.cos(b)*R, math.sin(b)*R)
        lathe([(-.140, .0312), (-.590, .0312), (-.596, .0345), (-.618, .0345), (-.620, .0325), (-.620, .0265), (-.180, .0265)], c=c, n=40, mat=BLUED, col=(.050, .052, .056), bevel=.0010, segs=1); [ring(-.540-i*.012, .0310, .0332, .0026, c=c, n=36, mat=BLUED, col=GUN) for i in range(4)]
        lathe([(-.300, .0263), (-.299, 0)], c=c, n=28, mat=BLUED, col=(.006, .006, .006))
    for b in ang: a = b+math.pi/3; p = (math.cos(a)*.0560, math.sin(a)*.0560); cyl((p[0], p[1], -.120), (p[0], p[1], -.510), .0068, n=16, mat=STEEL, col=GREY); [screw((p[0], p[1], z-.0092), (0, 0, -1), .0062) for z in (-.500,)]
    cyl((0, 0, -.120), (0, 0, -.480), .0100, n=20, mat=STEEL, col=GREY); lathe([(-.478, .0140), (-.520, .0120), (-.532, .0060)], c=C, n=24, mat=STEEL, col=GREY, bevel=.0010)
    text('BOHRWERFER', (-.0333, .030, -.014), .0140, col=(.55, .36, .05)); text('3 x 48  ZIELSUCHEND', (-.0333, .0465, .010), .0052, col=(.50, .48, .40)); [screw((.0328, y, z), (1, 0, 0), .0045, sym=True) for y, z in ((-.024, .142), (.036, .142), (.060, -.120), (-.058, -.120))]
    pipe([(.030, .050, -.040), (.058, .070, -.090), (.062, .078, -.140)], .0060, n=12, mat=RUBBER, col=BLK); pipe([(-.030, -.040, -.030), (-.060, -.040, -.080), (-.072, -.036, -.142)], .0052, n=12, mat=RUBBER, col=(.30, .028, .015))
    # seeker head: a small dish with three lenses above the cage; carry handle for the left hand below
    side([(-.040, .072), (-.060, .098), (-.170, .098), (-.186, .076)], .0180, mat=BLUED, col=GUN, bevel=.0030, segs=2); lathe([(-.150, .0200), (-.236, .0195), (-.244, .0215), (-.262, .0215), (-.262, .0175), (-.250, .0170)], c=(0, .112), n=36, mat=BLUED, col=GUN, bevel=.0010, segs=1); lathe([(-.250, .0172), (-.2545, .010), (-.2560, 0)], c=(0, .112), n=28, mat=GLASS, col=(.030, .008, .003))
    [lathe([(-.2555, .0030), (-.2580, .0020)], c=(math.cos(a)*.0095, .112+math.sin(a)*.0095), n=12, mat=GLOW, col=(1., .30, .04)) for a in ang]; box((0, .112, -.146), (.0165, .0145, .004), mat=POLY, col=BLK, bevel=.002); box((0, .113, -.1412), (.0125, .0100, .0008), mat=GLASS, col=(.02, .008, .002)); [box((-.0070+i*.0070, .113, -.1402), (.0018, .0018+.0016*i, .0002), mat=GLOW, col=(1., .34, .05)) for i in range(3)]
    side([(-.312, -.026), (-.312, -.066), (-.370, -.066), (-.370, -.026)], .0150, mat=BLUED, col=GUN, bevel=.003); foregrip(-.341, -.062, .100)
    upgrades((-.0400, .050, -.070), None, (0, -.420, .0930), (1., .42, .05))
    for k, b in enumerate(ang): group(('load', 'load2', 'load3')[k]); drill_at(math.cos(b)*R, math.sin(b)*R, -.560, bit=(1, 1))


def drill_at(x, y, z, bit=(1, 1), only=None):
    """one round, its tip at z: hard metal cone with three cutting spirals, body, motor cap"""
    c = (x, y)
    if only != 'body':
        n, turns, rows = 30, 1.15, 26; V, F = [], []
        for j in range(rows+1):
            t = j/rows; r = .0225*(1-(1-t)**1.45) if t < 1 else .0225
            for i in range(n): a = i/n*TAU; f = ((a/TAU*3+t*turns*3) % 1); q = max(.0004, r*(.74+.30*(1-f)**2.2)); V.append((x+math.cos(a)*q, y+math.sin(a)*q, z+t*.068))
        F = [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for j in range(rows) for i in range(n)]+[list(range(n)), [rows*n+i for i in range(n)]]
        kit._done(kit._mesh(V, F), STEEL, (.34, .325, .290), 0, 1, None, sharp=38)
    if only != 'bit':
        lathe([(z+.064, .0205), (z+.070, .0238), (z+.110, .0238), (z+.114, .0215), (z+.124, .0215), (z+.128, .0238), (z+.160, .0230), (z+.172, .0165), (z+.172, .0095), (z+.150, .0080)], c=c, n=32, mat=PAINT, col=(.40, .215, .020), bevel=.0008, segs=1)
        ring(z+.119, .0205, .0222, .0030, c=c, n=28, mat=GLOW, col=(1., .30, .04))


def bohrgeschoss():
    """the drill in flight: body and turning bit, middle at the origin"""
    drill_at(0, 0, -.088, only='body')
    for i in range(3): a = i/3*TAU; f = side([(.052, .020), (.078, .020), (.092, .046), (.080, .048)], .0011, mat=BLUED, col=GUN); f.matrix_world = Matrix.Rotation(a, 4, 'Z')
    group('bit'); drill_at(0, 0, -.088, only='bit')


def dorn():
    """a needle: glassy shaft, bright core, three small barbs; tip at the origin, shaft towards +z"""
    lathe([(-.0005, .0002), (.030, .0034), (.095, .0046), (.200, .0036), (.206, .0010)], n=9, mat=GLOW, col=[c*.75 for c in NEON]); ring(.150, .0038, .0062, .0040, n=12, mat=STEEL, col=GREY)
    for i in range(3): f = side([(.030, .0025), (.052, .0040), (.056, .0100)], .0006, mat=STEEL, col=STL); f.matrix_world = Matrix.Rotation(i/3*TAU, 4, 'Z')


def bogen():
    import bogen as b; b.bogen()


SIZE = dict(bogen=1024, axt=2048, nadel=1024, bohrer=1024, bohrgeschoss=256, dorn=64)
if __name__ == '__main__':
    tmp = os.environ.get('W', '/tmp/weapons-neu'); os.makedirs(tmp, exist_ok=True)
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else SIZE): kit.reset(); globals()[n](); json.dump(kit.export(n, SIZE[n], paint=paint_axt if n == 'axt' else __import__('bogen').colours if n == 'bogen' else None), open(f'{tmp}/{n}.json', 'w'))
    D = {n: json.load(open(f'{tmp}/{n}.json')) for n in SIZE if os.path.exists(f'{tmp}/{n}.json')}
    open(sys.argv[1], 'w').write('// war axe, needle rifle, drill launcher, built by tools/weapons/neu.py\nwindow.TK_WEAPONS2=' + json.dumps(D, separators=(',', ':')) + ';\n'); print('KB', os.path.getsize(sys.argv[1])//1000)
