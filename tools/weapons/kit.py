"""Building blocks for the weapons. Game axes throughout: x right, y up, muzzle towards -z, metres."""
import bpy, bmesh, math, base64, zlib, json, os
from mathutils import Vector, Matrix
import numpy as np

# material ids, read by the viewmodel shader (aHeat = id / 16)
BLUED, STEEL, PAINT, POLY, RUBBER, WOOD, BRASS, GLASS, GLOW, DECAL, HOT, CLOTH, CERAMIC, SKIN, SHEET = range(1, 16)
TAU = math.tau


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    W.parts = []; W.group = 'body'


class W: parts = []; group = 'body'


def group(name): W.group = name


def _mesh(verts, faces):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in verts], [], faces); me.validate()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    return me


def _done(me, mat, col, bevel, segs, cuts, sharp=40, xf=None, sym=False, limit=30):
    ob = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(ob)
    if cuts:
        for c in cuts:
            m = ob.modifiers.new('c', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
    if bevel:
        m = ob.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = segs; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(limit); m.use_clamp_overlap = True; m.miter_outer = 'MITER_ARC'
    out = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(ob)
    out.shade_smooth(); out.set_sharp_from_angle(angle=math.radians(sharp))
    ob = bpy.data.objects.new('p', out); bpy.context.collection.objects.link(ob)
    m = ob.modifiers.new('n', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 80
    if xf is not None: ob.matrix_world = xf
    if cuts:
        for c in cuts:
            if c.name in bpy.data.objects: bpy.data.objects.remove(c)
    W.parts.append(dict(ob=ob, mat=mat, col=col, group=W.group))
    if sym:
        o2 = bpy.data.objects.new('p', out.copy()); bpy.context.collection.objects.link(o2)
        o2.data.transform((Matrix.Diagonal((-1, 1, 1, 1)) @ (xf or Matrix())))
        o2.data.flip_normals()
        m = o2.modifiers.new('n', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 80
        W.parts.append(dict(ob=o2, mat=mat, col=col, group=W.group))
    return ob


def _emit(me, mat=0, col=(0, 0, 0), bevel=0.0, segs=2, cuts=None, cut=False, **k):
    if cut:
        ob = bpy.data.objects.new('cut', me); bpy.context.collection.objects.link(ob); ob.hide_render = True
        if k.get('xf') is not None: ob.matrix_world = k['xf']; bpy.context.view_layer.update()
        return ob
    return _done(me, mat, col, bevel, segs, cuts, **k)


def rot(pos, x=0, y=0, z=0):
    """turn a part modelled around the origin and move it to pos (degrees)"""
    return Matrix.Translation(pos) @ Matrix.Rotation(math.radians(y), 4, 'Y') @ Matrix.Rotation(math.radians(x), 4, 'X') @ Matrix.Rotation(math.radians(z), 4, 'Z')


def extrude(loop, a, b, axis='z', **k):
    """closed 2D outline pushed along an axis. axis z: (x, y) points, axis x: (z, y) points, axis y: (x, z) points"""
    f = {'z': lambda p, t: (p[0], p[1], t), 'x': lambda p, t: (t, p[1], p[0]), 'y': lambda p, t: (p[0], t, p[1])}[axis]
    n = len(loop); v = [f(p, a) for p in loop] + [f(p, b) for p in loop]
    fc = [list(range(n)), list(range(2*n-1, n-1, -1))] + [[i, (i+1) % n, n+(i+1) % n, n+i] for i in range(n)]
    return _emit(_mesh(v, fc), **k)


def side(loop, w, x=0, **k): return extrude(loop, x-w, x+w, 'x', **k)      # silhouette seen from the side, half width w


def box(c, h, **k):
    x, y, z = c; a, b, d = h
    return extrude([(x-a, y-b), (x+a, y-b), (x+a, y+b), (x-a, y+b)], z-d, z+d, 'z', **k)


def lathe(pts, c=(0, 0), n=32, axis='z', closed=False, ph=0, **k):
    """turned part: (position along axis, radius) points around the axis through c"""
    v, f = [], []; m = len(pts)
    P = {'z': lambda t, u, w: (c[0]+u, c[1]+w, t), 'x': lambda t, u, w: (t, c[0]+u, c[1]+w), 'y': lambda t, u, w: (c[0]+u, t, c[1]+w)}[axis]
    for t, r in pts:
        for i in range(n): a = (i+ph)/n*TAU; v.append(P(t, math.cos(a)*r, math.sin(a)*r))
    for j in range(m if closed else m-1):
        q = (j+1) % m
        for i in range(n): f.append([j*n+i, j*n+(i+1) % n, q*n+(i+1) % n, q*n+i])
    if not closed:
        if pts[0][1] > 1e-6: f.append(list(range(n)))
        if pts[-1][1] > 1e-6: f.append([(m-1)*n+i for i in range(n)])
    f = [[a for i, a in enumerate(q) if a not in q[:i]] for q in f]
    k.setdefault('limit', 28)
    return _emit(_mesh(v, f), **k)


def cyl(p0, p1, r, r1=None, n=20, **k):
    p0, p1 = Vector(p0), Vector(p1); d = p1-p0; L = d.length; q = Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()
    x = Matrix.Translation(p0) @ q
    return lathe([(0, r), (L, r if r1 is None else r1)], n=n, xf=x, **k)


def turned(p0, p1, pts, n=20, **k):
    """lathe between two points, positions as 0..1"""
    p0, p1 = Vector(p0), Vector(p1); d = p1-p0; L = d.length; x = Matrix.Translation(p0) @ Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()
    return lathe([(t*L, r) for t, r in pts], n=n, xf=x, **k)


def ring(z, r0, r1, w, c=(0, 0), **k):
    if w < .0036 and not k.get('cut'): k['bevel'] = 0   # worn edges come from the bake
    return lathe([(z-w, r0), (z-w, r1), (z+w, r1), (z+w, r0)], c=c, closed=True, **k)


def pipe(pts, r, n=10, sub=6, closed=False, **k):
    """hose, cable or bent rod through the points"""
    P = [Vector(p) for p in pts]; out = []; m = len(P)
    for i in range(m if closed else m-1):
        a, b, c, d = (P[(i-1) % m], P[i], P[(i+1) % m], P[(i+2) % m]) if closed else (P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, m-1)])
        for s in range(sub):
            t = s/sub; out.append(0.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: out.append(P[-1])
    v, f = [], []; N = len(out); prev = None
    for i, p in enumerate(out):
        t = ((out[(i+1) % N]-out[i-1]) if closed else (out[min(i+1, N-1)]-out[max(i-1, 0)])).normalized()
        if prev is None: prev = t.orthogonal().normalized()
        prev = (prev-t*prev.dot(t)).normalized(); b = t.cross(prev); R = r(i/(N-1)) if callable(r) else r
        for j in range(n): a = j/n*TAU; v.append(p+prev*math.cos(a)*R+b*math.sin(a)*R)
    for i in range(N if closed else N-1):
        q = (i+1) % N
        for j in range(n): f.append([i*n+j, i*n+(j+1) % n, q*n+(j+1) % n, q*n+j])
    if not closed: f += [list(range(n)), [(N-1)*n+j for j in range(n)]]
    k.setdefault('mat', RUBBER); k.setdefault('col', (.02, .02, .022))
    return _emit(_mesh(v, f), **k)


def coil(c, R, r, z0, z1, turns, n=6, seg=18, **k):
    N = int(turns*seg)
    return pipe([(c[0]+math.cos(i/seg*TAU)*R, c[1]+math.sin(i/seg*TAU)*R, z0+(z1-z0)*i/N) for i in range(N+1)], r, n=n, sub=1, **k)


def ball(c, r, n=20, mat=STEEL, col=(.4, .4, .4), sz=1, **k):
    m = n//2; return lathe([(c[2]+math.cos(i/m*math.pi)*r*sz, max(0, math.sin(i/m*math.pi)*r)) for i in range(m+1)], c=c[:2], n=n, mat=mat, col=col, **k)


def screw(p, d, r=.0042, col=(.16, .165, .17), sym=False, mat=STEEL):
    """socket head screw standing on a surface at p, pointing along d"""
    h = r*.55; x = Matrix.Translation(p) @ Vector((0, 0, 1)).rotation_difference(Vector(d)).to_matrix().to_4x4(); n = 12
    v = [(math.cos(i/n*TAU)*q, math.sin(i/n*TAU)*q, z) for q, z in ((r, -.0004), (r, h*.7), (r*.86, h)) for i in range(n)]
    f = [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for j in range(2) for i in range(n)]
    o = len(v); v += [(math.cos(i/6*TAU)*r*.5, math.sin(i/6*TAU)*r*.5, z) for z in (h, h*.2) for i in range(6)]
    for i in range(6): f += [[2*n+2*i, 2*n+2*i+1, o+i], [2*n+2*i+1, 2*n+(2*i+2) % n, o+(i+1) % 6, o+i], [o+i, o+(i+1) % 6, o+6+(i+1) % 6, o+6+i]]
    f.append([o+6+i for i in range(6)])
    return _emit(_mesh(v, f), mat=mat, col=col, xf=x, sym=sym)


def rail(y, z0, z1, x=0, mat=BLUED, col=(.055, .057, .062), w=.0105, k=1.0):
    """MIL-STD-1913 rail: dovetail section with cross slots; y is the top"""
    a = min(z0, z1); b = max(z0, z1); p = .0100*k; h = .0048*k
    extrude([(x-w*.74, y-h*2), (x+w*.74, y-h*2), (x+w*.74, y-h), (x-w*.74, y-h)], a, b, mat=mat, col=col, bevel=.0004, segs=1)
    N = int((b-a)/p)
    for i in range(N):
        z = a+(i+.5)*(b-a)/N; e = p*.24
        extrude([(x-w*.74, y-h*1.05), (x+w*.74, y-h*1.05), (x+w, y-h*.55), (x+w*.8, y), (x-w*.8, y), (x-w, y-h*.55)], z-e, z+e, mat=mat, col=col)


def text(s, p, size, face='left', col=(.6, .6, .56), mat=DECAL, spin=0):
    """stencil lettering, a hair above the surface"""
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.size = size; cu.resolution_u = 1; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    ob = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(ob); me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob)
    B = {'left': Matrix(((0, 0, -1), (0, 1, 0), (1, 0, 0))), 'right': Matrix(((0, 0, 1), (0, 1, 0), (-1, 0, 0))), 'top': Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0))), 'back': Matrix(((1, 0, 0), (0, 1, 0), (0, 0, 1))),
         'topside': Matrix(((0, 1, 0), (0, 0, 1), (1, 0, 0)))}[face].to_4x4()
    return _done(me, mat, col, 0, 1, None, xf=Matrix.Translation(p) @ B @ Matrix.Rotation(math.radians(spin), 4, 'Z'))


def flat(loop, p, face='left', col=(.6, .6, .56), mat=DECAL):
    """thin painted shape on a surface, (u, v) outline"""
    me = _mesh([(u, v, 0) for u, v in loop], [list(range(len(loop)))])
    if me.polygons[0].normal.z < 0: me.flip_normals()
    B = {'left': Matrix(((0, 0, -1), (0, 1, 0), (1, 0, 0))), 'right': Matrix(((0, 0, 1), (0, 1, 0), (-1, 0, 0))), 'top': Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0))), 'back': Matrix(((1, 0, 0), (0, 1, 0), (0, 0, 1)))}[face].to_4x4()
    return _done(me, mat, col, 0, 1, None, xf=Matrix.Translation(p) @ B)


def slots(z0, z1, n, y, h, x=0, w=.2, gap=.35, slant=0):
    """row of ventilation slots as one cutter through the part (rounded ends)"""
    V, F = [], []; d = (z1-z0)/n; hw = abs(d)*(1-gap)/2; q = min(hw, h)*.999; m = 4
    for i in range(n):
        zc = z0+(i+.5)*d; L = []
        for cx, cy, s in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)):
            for j in range(m): a = (s+j/(m-1))*TAU/4; yy = cy*(h-q)+math.sin(a)*q; L.append((zc+cx*(hw-q)+math.cos(a)*q+yy*slant, y+yy))
        o = len(V); N = len(L); V += [(x-w, b, a) for a, b in L]+[(x+w, b, a) for a, b in L]
        F += [[o+j for j in range(N)], [o+2*N-1-j for j in range(N)]]+[[o+j, o+(j+1) % N, o+N+(j+1) % N, o+N+j] for j in range(N)]
    me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    return _emit(me, 0, 0, cut=True)


def octa(hx, hy, c, cx=0, cy=0):
    return [(cx-hx+c, cy-hy), (cx+hx-c, cy-hy), (cx+hx, cy-hy+c), (cx+hx, cy+hy-c), (cx+hx-c, cy+hy), (cx-hx+c, cy+hy), (cx-hx, cy+hy-c), (cx-hx, cy-hy+c)]


def pistol_grip(z=.085, y=-.035, col=(.022, .023, .025), mat=POLY, guard=True, trig=(.10, .10, .105)):
    """grip with finger grooves and side panels, trigger and guard in front of it"""
    n = 12; L = []
    for i in range(n+1):
        t = i/n; L.append((z-.020+t*.026+.0022*math.sin(t*TAU*3)*min(1, 4*t), y-.092*t))
    B = [(z+.052, y-.092), (z+.034, y-.046), (z+.026, y-.020), (z+.030, y)]
    side(L+B, .0145, mat=mat, col=col, bevel=.0062, segs=3)
    for s in (-1, 1):
        side([(z-.004, y-.022), (z+.008, y-.076), (z+.036, y-.076), (z+.019, y-.022)], .0012, x=s*.0150, mat=RUBBER, col=(.016, .016, .017), bevel=.0008, segs=1)
    if guard:
        pipe([(0, y+.002, z-.022), (0, y-.024, z-.026), (0, y-.031, z-.044), (0, y-.028, z-.068), (0, y+.002, z-.078)], .0032, n=8, sub=5, mat=mat, col=col)
        pipe([(0, y+.003, z-.044), (0, y-.010, z-.047), (0, y-.021, z-.054)], lambda t: .0034-.0012*t, n=8, sub=4, mat=STEEL, col=trig)


def reflex(y, z, glow, col=(.028, .029, .032), base=None):
    """open reflex sight; y is the sight line, a dot floats in the window"""
    keep = W.group; W.group = 'sight'   # its own part: the workshop can swap it
    b = base if base is not None else y-.026
    r = .0165; o = octa(r+.0032, r+.0010, .0070, 0, y); i = octa(r, r-.0022, .0052, 0, y)
    extrude(o, z-.0045, z+.0045, mat=BLUED, col=col, bevel=.0009, cuts=[extrude(i, z-.02, z+.02, cut=True, mat=0, col=0)])
    side([(z-.012, b), (z+.036, b), (z+.036, y-.0165), (z+.028, y-.0125), (z+.006, y-.0135), (z-.012, y-.0150)], .0150, mat=BLUED, col=col, bevel=.0016, segs=2)
    lathe([(.0148, .0062), (.0205, .0062), (.0215, .0052)], c=(b+.007, z+.018), axis='x', n=16, mat=STEEL, col=(.12, .12, .125), bevel=.0005, segs=1)
    lathe([(-.0148, .0050), (-.0178, .0050)], c=(b+.007, z+.018), axis='x', n=14, mat=POLY, col=(.03, .03, .03), bevel=.0005, segs=1)
    lathe([(z+.0010, .0015), (z+.0016, .0015)], c=(0, y), n=10, mat=GLOW, col=glow)
    box((0, y-.0128, z+.026), (.0022, .0006, .003), mat=GLOW, col=glow)
    W.group = keep


def irons(y, zr, zf, base, glow, col=(.030, .031, .034)):
    """folding rear aperture and hooded front post, both centred on the sight line y"""
    ring(zr, .0062, .0090, .0022, c=(0, y), n=24, mat=BLUED, col=col, bevel=.0006, segs=1)
    side([(zr-.010, base), (zr+.010, base), (zr+.004, y-.0075), (zr-.003, y-.0075)], .0062, mat=BLUED, col=col, bevel=.0012)
    for s in (-1, 1):
        side([(zr-.006, base), (zr+.006, base), (zr+.003, y+.004), (zr-.003, y+.004)], .0011, x=s*.0118, mat=BLUED, col=col, bevel=.0007, segs=1)
        side([(zf-.007, base), (zf+.007, base), (zf+.003, y+.008), (zf-.003, y+.008)], .0012, x=s*.0100, mat=BLUED, col=col, bevel=.0007, segs=1)
        box((s*.0086, y-.0115, zr+.0070), (.0011, .0011, .0011), mat=GLOW, col=glow)
    box((0, base+.003, zr), (.0135, .004, .011), mat=BLUED, col=col, bevel=.0010)
    box((0, base+.003, zf), (.0120, .004, .009), mat=BLUED, col=col, bevel=.0010)
    cyl((0, base, zf), (0, y-.0014, zf), .0016, .0011, n=10, mat=BLUED, col=col)
    ball((0, y-.0006, zf+.0006), .0014, n=10, mat=GLOW, col=glow)


def forestock(z0, z1, y=-.012, w=.0230, d=.024, col=(.018, .0185, .020), mat=POLY):
    """support for the left hand; its underside is y-d"""
    side([(z0, y), (z0, y-d*.7), (z0-.026, y-d), (z1+.045, y-d), (z1+.010, y-d*.5), (z1, y)], w, mat=mat, col=col, bevel=.006, segs=2)
    n = int((abs(z1-z0)-.09)/.0155)
    for i in range(n): box((0, y-d-.0004, z0-.040-i*.0155), (w*.72, .0022, .0042), mat=RUBBER, col=(.018, .0185, .020), bevel=.0011, segs=1)


def foregrip(z, y, h=.105, col=(.022, .023, .025)):
    """vertical grip for the left hand, y is its top"""
    lathe([(y, .0190), (y-.010, .0190), (y-.016, .0178), (y-h*.5, .0192), (y-h+.012, .0180), (y-h+.004, .0185), (y-h, .0170)], c=(0, z), axis='y', n=24, mat=POLY, col=col, bevel=.0010, segs=1)
    for i in range(6): t = y-.024-i*.0115; lathe([(t, .0186), (t-.0022, .0204), (t-.0052, .0204), (t-.0074, .0186)], c=(0, z), axis='y', n=24, mat=RUBBER, col=(.016, .016, .017))


def gauge(p, r, frac=.6, tilt=-12, col=(.55, .53, .46)):
    """round dial facing the shooter"""
    def at(m): return rot(p, x=tilt) @ m
    lathe([(-.010, r*.8), (-.002, r), (.0020, r), (.0032, r*.93), (.0020, r*.86), (.0008, r*.86)], n=28, mat=BRASS, col=(.50, .34, .13), xf=rot(p, x=tilt)); lathe([(.0006, r*.87), (.0009, r*.87)], n=28, mat=DECAL, col=col, xf=rot(p, x=tilt))
    for i in range(11):
        a = math.radians(225-27*i); q = Matrix.Translation((math.cos(a)*r*.68, math.sin(a)*r*.68, .0011)) @ Matrix.Rotation(a, 4, 'Z')
        box((0, 0, 0), (r*(.12 if i % 5 else .17), r*.022, .0002), mat=DECAL, col=(.02, .02, .02) if i < 8 else (.50, .03, .02), xf=at(q))
    a = math.radians(225-270*frac); box((r*.24, 0, 0), (r*.40, r*.030, .0004), mat=PAINT, col=(.45, .03, .02), xf=at(Matrix.Translation((0, 0, .0017)) @ Matrix.Rotation(a, 4, 'Z'))); lathe([(.001, r*.11), (.0026, r*.09)], n=12, mat=STEEL, col=(.2, .2, .2), xf=rot(p, x=tilt))


def stripes(c, r, z0, z1, n, col, slant=.5, seg=6):
    """slanted warning stripes laid around a tube"""
    V, F = [], []
    for i in range(n):
        for j in range(seg+1):
            t = j/seg; a = (i+t*slant*1.0)/n*TAU
            for q in (0, .25, .5): V.append((c[0]+math.cos(a+q/n*TAU)*r, c[1]+math.sin(a+q/n*TAU)*r, z0+(z1-z0)*t))
        o = i*(seg+1)*3
        for j in range(seg):
            for q in (0, 1): F.append([o+j*3+q, o+j*3+q+1, o+j*3+q+4, o+j*3+q+3])
    me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F)
    p = me.polygons[0]
    if Vector((p.center.x-c[0], p.center.y-c[1], 0)).dot(p.normal) < 0: me.flip_normals()
    return _done(me, DECAL, col, 0, 1, None, sharp=80)


def upgrades(dmg, mag, rof, glow=(.9, .55, .12)):
    """bolt-on parts of the workshop. dmg: (x, y, z) laser module on the left, mag: (y, z, half width, half length) base plate, rof: (y, z, r) driver rings round the barrel"""
    keep = W.group
    if dmg:
        W.group = 'u_dmg'; x, y, z = dmg
        box((x, y, z), (.0085, .0105, .030), mat=PAINT, col=(.16, .115, .06), bevel=.0022, segs=1); cyl((x, y+.003, z-.029), (x, y+.003, z-.036), .0062, n=16, mat=BLUED, col=(.04, .04, .04), bevel=.0008, segs=1); cyl((x, y+.003, z-.0355), (x, y+.003, z-.0364), .0040, n=12, mat=GLOW, col=(.9, .06, .03))
        box((x-.0086, y, z+.006), (.0006, .0035, .010), mat=GLOW, col=(.9, .30, .05)); screw((x-.0085, y, z-.018), (-1, 0, 0), .0030)
    if mag:
        W.group = 'u_mag'; y, z, w, l = mag
        box((0, y-.010, z), (w, .012, l), mat=PAINT, col=(.16, .115, .06), bevel=.0030, segs=1); box((0, y-.010, z), (w+.0006, .0022, l*.6), mat=GLOW, col=(.10, .60, .75))
    if rof:
        W.group = 'u_rof'; y, z, r = rof
        for i in range(3): ring(z-i*.026, r, r+.0062, .0048, c=(0, y), n=28, mat=STEEL, col=(.16, .165, .17), bevel=.0010, segs=1); ring(z-i*.026-.0085, r, r+.0030, .0020, c=(0, y), n=28, mat=GLOW, col=glow)
    W.group = keep


# ---- export -------------------------------------------------------------------------------------
def export(name, size=1024, samples=10, paint=None):
    """one object, unwrapped; bakes occlusion, crevices and edge wear; returns the data for the game.
    paint(position, normal, part, rgb) gives the colours of all parts of material SHEET; there the texture holds them in place of the bake"""
    dg = bpy.context.evaluated_depsgraph_get(); obs = []
    far = {}   # moving parts are baked apart, so nothing carries the shadow of a neighbour that leaves
    for i, p in enumerate(W.parts):
        o = p['ob']; me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); far.setdefault(p['group'], 4.0*len(far)); me.transform(Matrix.Translation((far[p['group']], 0, 0)))
        nr = [tuple(c.vector) for c in me.corner_normals]; bpy.data.objects.remove(o)
        at = me.attributes.new('pid', 'INT', 'FACE'); at.data.foreach_set('value', [i]*len(me.polygons))
        me.normals_split_custom_set(nr)
        q = bpy.data.objects.new('q', me); bpy.context.collection.objects.link(q); obs.append(q)
    for q in obs: q.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); ob = bpy.context.view_layer.objects.active
    t = ob.modifiers.new('t', 'TRIANGULATE'); t.keep_custom_normals = True; bpy.ops.object.modifier_apply(modifier='t'); me = ob.data
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0015, area_weight=0, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new('bake', size, size, alpha=False, float_buffer=True); img.colorspace_settings.name = 'Non-Color'
    mt = bpy.data.materials.new('b'); mt.use_nodes = True; N = mt.node_tree.nodes; K = mt.node_tree.links; N.clear()
    add = lambda t, **k: (lambda n: ([setattr(n, a, b) for a, b in k.items()], n)[1])(N.new(t))
    out = add('ShaderNodeOutputMaterial'); em = add('ShaderNodeEmission'); cb = add('ShaderNodeCombineColor'); geo = add('ShaderNodeNewGeometry')
    a1 = add('ShaderNodeAmbientOcclusion', samples=16); a1.inputs['Distance'].default_value = .075
    a2 = add('ShaderNodeAmbientOcclusion', samples=16); a2.inputs['Distance'].default_value = .009
    bv = add('ShaderNodeBevel', samples=16); bv.inputs['Radius'].default_value = .0022
    dt = add('ShaderNodeVectorMath', operation='DOT_PRODUCT'); mp = add('ShaderNodeMath', operation='MULTIPLY_ADD', use_clamp=True); mp.inputs[1].default_value = -7; mp.inputs[2].default_value = 7
    ml = add('ShaderNodeMath', operation='MULTIPLY')
    K.new(bv.outputs[0], dt.inputs[0]); K.new(geo.outputs['Normal'], dt.inputs[1]); K.new(dt.outputs['Value'], mp.inputs[0])
    pw = add('ShaderNodeMath', operation='POWER'); K.new(a2.outputs['AO'], pw.inputs[0]); pw.inputs[1].default_value = 4; K.new(mp.outputs[0], ml.inputs[0]); K.new(pw.outputs[0], ml.inputs[1])
    K.new(a1.outputs['AO'], cb.inputs[0]); K.new(a2.outputs['AO'], cb.inputs[1]); K.new(ml.outputs[0], cb.inputs[2]); K.new(cb.outputs[0], em.inputs[0]); K.new(em.outputs[0], out.inputs[0])
    tx = add('ShaderNodeTexImage'); tx.image = img; N.active = tx
    me.materials.clear(); me.materials.append(mt); me.polygons.foreach_set('material_index', [0]*len(me.polygons))
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_denoising = False
    sc.render.bake.margin = 4; bpy.ops.object.bake(type='EMIT')
    px = np.array(img.pixels[:], np.float32).reshape(size, size, 4)[::-1, :, :3]
    if paint:       # where every texel lies on the model, which way it looks and to which part it belongs
        at2 = add('ShaderNodeAttribute', attribute_name='pid'); sc.cycles.samples = 1
        def more(sock): K.new(sock, em.inputs[0]); bpy.ops.object.bake(type='EMIT'); return np.array(img.pixels[:], np.float32).reshape(size, size, 4)[::-1, :, :3].copy()
        cmb = add('ShaderNodeCombineColor'); K.new(at2.outputs['Fac'], cmb.inputs[0]); sh = lambda o, k: (lambda n: ([K.new(o, n.inputs[0]), setattr(n.inputs[1], 'default_value', (k,)*3)], n.outputs[0])[1])(add('ShaderNodeVectorMath', operation='ADD'))
        po, no, pi = more(sh(geo.outputs['Position'], 5))-5, more(sh(geo.outputs['Normal'], 5))-5, more(cmb.outputs[0])[..., 0]   # never below nought: light cannot be negative
        pi = np.round(pi).astype(int); on = np.array([p['mat'] == SHEET for p in W.parts])[pi]; po[..., 0] -= np.array([far[p['group']] for p in W.parts])[pi]; px = px.copy(); px[on] = paint(po[on], no[on], pi[on], px[on])
    from PIL import Image
    import io
    b = io.BytesIO(); Image.fromarray((np.clip(px, 0, 1)*255).astype(np.uint8)).save(b, 'WEBP', quality=82, method=6)
    nt = len(me.polygons); pid = np.zeros(nt, np.int32); me.attributes['pid'].data.foreach_get('value', pid)
    co = np.zeros(len(me.vertices)*3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    vi = np.zeros(nt*3, np.int32); me.loops.foreach_get('vertex_index', vi)
    nr = np.array([c.vector[:] for c in me.corner_normals], np.float32); uv = np.zeros(nt*6, np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    P = co[vi]; cid = np.repeat(pid, 3); P[:, 0] -= np.array([far[p['group']] for p in W.parts], np.float32)[cid]; order = {}; [order.setdefault(p['group'], len(order)) for p in W.parts]
    names = ['body']+[g for g in order if g != 'body' and g[:2] != 'u_']+[g for g in order if g[:2] == 'u_']   # what others see comes first, bought parts last
    G = np.array([names.index(p['group']) for p in W.parts])[cid]; M = np.array([p['mat'] for p in W.parts], np.uint8)[cid]
    C = np.array([[min(255, round(math.sqrt(max(0, c))*255)) for c in p['col']] for p in W.parts], np.uint8)[cid]
    lo, hi = P.min(0), P.max(0); p16 = np.round((P-lo)/(hi-lo)*65535).astype(np.uint16); n8 = np.round(nr*127).astype(np.int8); u16 = np.round(np.clip(uv, 0, 1)*65535).astype(np.uint16)
    rec = np.zeros(nt*3, dtype=[('p', '<u2', 3), ('u', '<u2', 2), ('n', 'i1', 3), ('c', 'u1', 3), ('m', 'u1'), ('g', 'u1')]); rec['p'] = p16; rec['u'] = u16; rec['n'] = n8; rec['c'] = C; rec['m'] = M; rec['g'] = G
    un, inv = np.unique(rec, return_inverse=True); parts = {}; idx = []
    for g, nm in enumerate(names):
        q = inv[G == g]; parts[nm] = [len(idx), len(q)]; idx += list(q)
    idx = np.array(idx, np.uint32); z = lambda a: base64.b64encode(zlib.compress(a.tobytes(), 9)).decode()
    d = dict(n=len(un), lo=[round(float(v), 6) for v in lo], hi=[round(float(v), 6) for v in hi], parts=parts, p=z(un['p'].T.copy()), u=z(un['u'].T.copy()), m=z(un['n'].T.copy()), c=z(un['c'].T.copy()), t=z(un['m']), i=z(np.diff(idx.astype(np.int64), prepend=0).astype(np.int32)), tex='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode())
    cnt = np.bincount(pid, minlength=len(W.parts)); print(' heavy:', [(int(cnt[i]), W.parts[i]['mat'], W.parts[i]['group']) for i in np.argsort(-cnt)[:8]])
    print(name, 'tris', nt, 'verts', len(un), 'KB', len(json.dumps(d))//1024, {k: v[1]//3 for k, v in parts.items()}, 'tex', len(b.getvalue())//1024, flush=True)
    return d
