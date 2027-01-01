"""Saddle of the riding Triceratops, built with the kit of ../weapons. python sattel.py <output sattel.js>
Metres, for an animal of scale 2.4: x right, y up, z towards the head. The shape follows the back of assets/trike.js."""
import sys, os, json, base64, time
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 'weapons'))
from kit import *
import kit, numpy as np
S = 2.4; s_ = open(os.path.join(H, '..', '..', 'assets', 'trike.js')).read(); J = json.loads(s_[s_.index('.trike=')+7:].rstrip().rstrip(';'))
P = (np.frombuffer(base64.b64decode(J['p']), '<u2').reshape(-1, 3)/65535*(np.array(J['hi'])-J['lo'])+J['lo'])*S; CY = .86*S
P = P[(np.abs(P[:, 2]) < 1.15) & (P[:, 1] > .36*S)]; AA = np.linspace(-math.pi, math.pi, 73); ZZ = np.linspace(-1.05, 1.05, 43); ang = np.arctan2(P[:, 0], P[:, 1]-CY); rad = np.hypot(P[:, 0], P[:, 1]-CY)
R = np.array([[max(rad[(np.abs(P[:, 2]-z) < .09) & (np.abs((ang-a+math.pi) % TAU-math.pi) < .10)], default=np.nan) for a in AA] for z in ZZ])
for r in R: ok = ~np.isnan(r); r[:] = np.interp(AA, AA[ok], r[ok])
for _ in range(3): R = np.apply_along_axis(lambda v: np.convolve(np.r_[v[0], v, v[-1]], [.25, .5, .25], 'valid'), 0, R); R = np.apply_along_axis(lambda v: np.convolve(np.r_[v[-2], v, v[1]], [.25, .5, .25], 'valid'), 1, R)
R = np.maximum(R, R[:, ::-1])
def surf(a, z, up=0.):
    a = (a+math.pi) % TAU-math.pi; j = np.interp(z, ZZ, np.arange(len(ZZ))); i = min(int(j), len(ZZ)-2); r = np.interp(a, AA, R[i]*(1-j+i)+R[i+1]*(j-i))+up; return (float(math.sin(a)*r), float(CY+math.cos(a)*r), z)
LEATHER, DARK, RED, OCHRE, CREAM, IRON, BRZ, BONE, HIDE = (.155, .066, .026), (.062, .028, .013), (.230, .030, .016), (.420, .225, .060), (.46, .38, .25), (.060, .060, .062), (.32, .19, .075), (.42, .35, .24), (.200, .150, .090)
def sheet(f, nu, nv, col, mat=CLOTH, th=.02, sharp=60):
    """a cloth or leather shell: f(u, v, h) gives the point at height h over the back"""
    V = [f(i/nu, j/nv, h) for h in (th, 0) for j in range(nv+1) for i in range(nu+1)]; k = lambda s, i, j: s*(nu+1)*(nv+1)+j*(nu+1)+i
    F = [[k(s, i, j), k(s, i+1, j), k(s, i+1, j+1), k(s, i, j+1)] for s in (0, 1) for j in range(nv) for i in range(nu)]+[[k(0, i, e), k(0, i+1, e), k(1, i+1, e), k(1, i, e)] for e in (0, nv) for i in range(nu)]+[[k(0, e, j), k(0, e, j+1), k(1, e, j+1), k(1, e, j)] for e in (0, nu) for j in range(nv)]
    kit._done(kit._mesh(V, F), mat, col, 0, 2, None, sharp=sharp)
def saddle():
    t = 1.22
    sheet(lambda u, v, h: surf((u*2-1)*t, -.62+1.12*v, .012+h+.006*math.sin(u*31)*math.sin(v*17)), 36, 18, RED, th=.018)                         # blanket
    for a, b, c in ((.03, .075, OCHRE), (.925, .97, OCHRE), (.10, .125, CREAM), (.875, .90, CREAM)): sheet(lambda u, v, h: surf((u*2-1)*t, -.62+1.12*(a+(b-a)*v), .028+h), 36, 2, c, th=.007)
    for s in (-1, 1):
        for a, b, c in ((.93, .985, OCHRE), (.86, .885, CREAM)): sheet(lambda u, v, h: surf(s*t*(a+(b-a)*v), -.55+.98*u, .028+h), 16, 2, c, th=.007)
        for i in range(17): z = -.60+i*.0675; a = surf(s*t, z, .022); b = surf(s*(t+.055), z+.008*math.sin(i*2.2), .030); c = surf(s*(t+.120), z+.016*math.sin(i*1.7), .024); pipe([a, b, c], lambda q: .010*(1-.35*q), n=6, sub=3, mat=CLOTH, col=CREAM if i % 3 else OCHRE)
        for i in range(5): z = -.42+i*.19; pts = [surf(s*.99*q, z+dz, .034) for q, dz in ((.70, 0), (.765, .055), (.83, 0), (.765, -.055))]; pipe(pts, .0065, n=6, sub=1, closed=True, mat=CLOTH, col=OCHRE)
    # leather skirt and seat with a high front and back
    sheet(lambda u, v, h: surf((u*2-1)*(.80+.22*math.exp(-((v-.55)/.22)**2)), -.42+.80*v, .045+h), 30, 16, DARK, mat=RUBBER, th=.022)
    prof = lambda z: .070+.150*abs((z+.02)/.36)**2.7
    sheet(lambda u, v, h: surf((u*2-1)*(.36+.09*math.exp(-((v-.55)/.25)**2)), -.38+.70*v, prof(-.38+.70*v)*(1-.55*abs(u*2-1)**2.4)+h-.02), 24, 22, LEATHER, mat=RUBBER, th=.040)
    for z, h, w in ((.335, .235, .30), (-.390, .255, .35)):
        pts = [surf(a*w/.30, z, .060+h*(1-abs(a/.36)**2.6)*.92) for a in np.linspace(-.36, .36, 11)]; pipe(pts, .030, n=12, sub=3, mat=RUBBER, col=DARK); [ball(pts[k], .034, n=14, mat=BRASS, col=BRZ) for k in (0, -1)]
    # horns to hold on to, wrapped in thongs
    for s in (-1, 1):
        b = surf(s*.13, .335, .255); pipe([b, (b[0]+s*.03, b[1]+.075, b[2]+.03), (b[0]+s*.028, b[1]+.150, b[2]+.045), (b[0]-s*.010, b[1]+.205, b[2]+.020)], lambda q: .023*(1-q*.86)+.001, n=12, sub=5, mat=CERAMIC, col=BONE)
        for i in range(4): ring(0, .018, .0290-.0012*i, .0100, n=14, mat=CLOTH, col=HIDE, xf=rot((b[0]+s*(.004+.010*i), b[1]+.012+.018*i, b[2]+.004+.006*i), x=78, z=-s*14))
    # girths, breast strap, buckles, stirrups
    for z in (.20, -.30):
        pts = [surf(a, z+.02*math.sin(a*2), .050 if abs(a) < 1.25 else .016) for a in np.linspace(-math.pi, math.pi, 49)[:-1]]; pipe(pts, .017, n=8, sub=1, closed=True, mat=RUBBER, col=DARK)
        pts = [surf(a, z+.034+.02*math.sin(a*2), .046 if abs(a) < 1.25 else .013) for a in np.linspace(-math.pi, math.pi, 49)[:-1]]; pipe(pts, .012, n=8, sub=1, closed=True, mat=RUBBER, col=LEATHER)
        for s in (-1, 1):
            c = surf(s*1.36, z+.018, .036); d = surf(s*1.36, z+.018, .06); q = [surf(s*(1.36+da), z+.018+dz, .044) for da, dz in ((-.045, -.045), (-.045, .045), (.045, .045), (.045, -.045))]; pipe(q, .0085, n=8, sub=1, closed=True, mat=BRASS, col=BRZ)
    for s in (-1, 1):
        q = [surf(s*a, .07, .062) for a in (.55, .80, 1.05, 1.30)]; e = q[-1]; pipe(q+[(e[0]+s*.03, e[1]-.16, .07)], .0135, n=8, sub=4, mat=RUBBER, col=LEATHER); x, y = e[0]+s*.034, e[1]-.16
        pipe([(x, y, .07), (x+s*.004, y-.045, .005), (x+s*.004, y-.150, -.010), (x+s*.004, y-.165, .07), (x+s*.004, y-.150, .150), (x+s*.004, y-.045, .135)], .0105, n=8, sub=3, closed=True, mat=STEEL, col=IRON); box((x+s*.004, y-.160, .07), (.060, .012, .075), mat=WOOD, col=(.11, .062, .03), bevel=.004, segs=2)
        # bags behind the leg
        a, z = s*.98, -.60; c = surf(a, z, .120); n = (math.sin(a), math.cos(a)); T = rot((c[0], c[1], c[2]), z=-math.degrees(a)+0); box((0, 0, 0), (.150, .078, .130), mat=RUBBER, col=LEATHER, bevel=.030, segs=3, xf=T); box((-s*.055, .030, 0), (.105, .060, .138), mat=RUBBER, col=DARK, bevel=.022, segs=3, xf=T)
        for dz in (-.065, .065): box((s*.02, .088, dz), (.120, .006, .014), mat=RUBBER, col=HIDE, bevel=.002, segs=1, xf=T); ball((c[0]+n[0]*.092+math.cos(a)*(s*.05), c[1]+n[1]*.092-math.sin(a)*(s*.05), z+dz), .012, n=10, mat=BRASS, col=BRZ)
    # rolled hide across the back
    a = [surf(x, -.545, .115) for x in (-.62, -.31, 0, .31, .62)]; pipe(a, .082, n=16, sub=4, mat=CLOTH, col=HIDE)
    for x in (-.42, .42): c = surf(x, -.545, .115); ring(0, .070, .0900, .024, n=20, mat=RUBBER, col=DARK, xf=rot(c, y=90, z=0) @ rot((0, 0, 0), x=math.degrees(x)*1.0))
if __name__ == '__main__':
    out = sys.argv[1]; reset(); saddle(); D = dict(saddle=export('saddle', int(os.environ.get('TEX', 512)), int(os.environ.get('SMP', 8)))); open(out, 'w').write('window.TK_SATTEL='+json.dumps(D, separators=(',', ':'))+';\n'); print(os.path.getsize(out)//1024, 'KB', D['saddle']['n'], {k: v[1]//3 for k, v in D['saddle']['parts'].items()})
