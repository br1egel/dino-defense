"""Blender stage 1: smooth and fold the sculpt, build the game mesh, unwrap it, bake position, normal and occlusion.
python lowpoly.py <work dir> <body triangles> <texture size>"""
import sys, time, numpy as np, bpy, scipy.sparse as sp
from skin import folds; import extras
W, NT, TS = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); t0 = time.time(); log = lambda *a: print(*a, round(time.time()-t0, 1), flush=True)
d = np.load(W+'/m.npz'); P, T = d['P'].astype(float), d['T']
def normals(P, T):
    a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; f = np.cross(b-a, c-a); N = np.stack([np.bincount(T.ravel(), np.repeat(f[:, i], 3), len(P)) for i in range(3)], 1); return N/np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]
e = np.vstack([T[:, :2], T[:, 1:], T[:, [2, 0]]]); A = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(P), len(P))).tocsr(); A = ((A+A.T) > 0).astype(float); A = sp.diags(1/np.maximum(A.sum(1).A1 if hasattr(A.sum(1), 'A1') else np.asarray(A.sum(1)).ravel(), 1))@A
for _ in range(7): P = P+.55*(A@P-P); P = P-.57*(A@P-P)
N = normals(P, T); h = folds(P); P = P+N*h[:, None]; P = P+.4*(A@P-P); log('folds', len(P))
to_b = lambda P: np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1); to_g = lambda B: np.stack([B[:, 0], B[:, 2], -B[:, 1]], 1)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
def mk(name, P, T):
    me = bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set('co', to_b(P).ravel().astype('f')); me.loops.add(T.size); me.loops.foreach_set('vertex_index', T.ravel().astype('i')); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(len(T))*3); me.update(); me.validate(); me.shade_smooth()
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); return o
def only(*o):
    bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in o]; bpy.context.view_layer.objects.active = o[-1]
high = mk('high', P, T); low = mk('low', P, T); only(low)
# more triangles where the eye looks: head, hands, feet
g = low.vertex_groups.new(name='d'); z, y, x = P[:, 2], P[:, 1], np.abs(P[:, 0]); imp = np.full(len(P), .42); imp = np.where((z > 1.05) & (y > 1.25), .08, imp); imp = np.where((np.abs(z-1.228) < .05) & (np.abs(y-1.527) < .045), .05, imp); imp = np.where((y < .33) | ((x > .125) & (z > .70) & (y < .9)), .12, imp); imp = np.where((y < .80) & (x > .1) & (z < .4), np.minimum(imp, .24), imp); imp = np.where(z < -.9, .6, imp)
for v in np.unique(imp): g.add(np.where(imp == v)[0].tolist(), float(v), 'REPLACE')
m = low.modifiers.new('d', 'DECIMATE'); m.ratio = NT/len(T); m.vertex_group = 'd'; m.vertex_group_factor = 1.0; bpy.ops.object.modifier_apply(modifier='d'); low.vertex_groups.clear(); low.data.validate(); log('decimated', len(low.data.polygons))
ex = extras.parts(); EP, ET, EK, EB, n = [], [], [], [], 0
for p, t, k, b in ex:
    a = p[t]; 
    if np.einsum('ij,ij->i', a[:, 0]-p.mean(0), np.cross(a[:, 1]-p.mean(0), a[:, 2]-p.mean(0))).sum() < 0: t = t[:, ::-1]
    EP.append(p); ET.append(t+n); EK += [k]*len(t); EB += [b]*len(p); n += len(p)
eo = mk('extras', np.vstack(EP), np.vstack(ET)); nb = len(low.data.vertices)
at = low.data.attributes.new('kind', 'INT', 'FACE'); at2 = eo.data.attributes.new('kind', 'INT', 'FACE'); at2.data.foreach_set('value', np.array(EK, 'i'))
only(eo, low); bpy.ops.object.join(); log('low', len(low.data.polygons), 'verts', len(low.data.vertices))
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.22, island_margin=0.0, area_weight=.3); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
# head islands get more texture than the body
me = low.data; nl = len(me.loops); uv = np.empty(nl*2, 'f'); me.uv_layers.active.uv.foreach_get('vector', uv); uv = uv.reshape(-1, 2); lv = np.empty(nl, 'i'); me.loops.foreach_get('vertex_index', lv); co = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('co', co); G = to_g(co.reshape(-1, 3)); tri = lv.reshape(-1, 3); ut = uv.reshape(-1, 3, 2)
key = np.unique(np.concatenate([lv[:, None].astype(float), np.round(uv, 6)], 1), axis=0, return_inverse=True)[1].reshape(-1, 3); q = sp.coo_matrix((np.ones(2*len(tri)), (np.r_[key[:, 0], key[:, 1]], np.r_[key[:, 1], key[:, 2]])), (key.max()+1,)*2); nc, lab = sp.csgraph.connected_components(q, directed=False); isl = lab[key[:, 0]]
c = G[tri].mean(1); boost = np.where((c[:, 2] > 1.04) & (c[:, 1] > 1.2), 1.75, np.where((c[:, 1] < .33) | ((np.abs(c[:, 0]) > .125) & (c[:, 2] > .7) & (c[:, 1] < .9)), 1.2, 1.0)); kd = np.empty(len(tri), 'i'); me.attributes['kind'].data.foreach_get('value', kd); boost = np.where(kd == 3, 2.6, np.where(kd > 0, .9, boost))
b = np.bincount(isl, boost, nc)/np.maximum(np.bincount(isl, minlength=nc), 1); ut *= b[isl][:, None, None]; me.uv_layers.active.uv.foreach_set('vector', ut.reshape(-1).astype('f')); c0 = G[tri].mean(1); cut = np.digitize(c0[:, 2], [-2.1, -1.5, -1.0, -.5, .05, .55, 1.04]); u0 = isl.astype(float); ut += (np.stack([cut*40.0, u0*0], 1))[:, None]*(kd == 0)[:, None, None]; me.uv_layers.active.uv.foreach_set('vector', ut.reshape(-1).astype('f')); log('islands', nc)
only(low); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, rotate_method='ANY', scale=True, margin_method='FRACTION', margin=.0012, shape_method='CONCAVE' if '--tight' in sys.argv else 'AABB'); bpy.ops.object.mode_set(mode='OBJECT'); log('packed')
# bakes
S.render.engine = 'CYCLES'; S.cycles.samples = 1; S.render.bake.margin = 0; mat = bpy.data.materials.new('b'); mat.use_nodes = True; nt = mat.node_tree; me.materials.clear(); me.materials.append(mat); high.data.materials.append(bpy.data.materials.new('h')); tn = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = tn; B = {}
def bake(name, kind, sel, size=TS, samples=1, **k):
    im = bpy.data.images.new(name, size, size, alpha=True, float_buffer=True, is_data=True); im.generated_color = (0, 0, 0, 0); tn.image = im; S.cycles.samples = samples; only(*([high, low] if sel else [low]))
    bpy.ops.object.bake(type=kind, use_selected_to_active=sel, cage_extrusion=.012 if sel else 0, max_ray_distance=.03 if sel else 0, use_clear=True, margin=0, normal_space='OBJECT', **k); a = np.empty(size*size*4, 'f'); im.pixels.foreach_get(a); B[name] = a.reshape(size, size, 4).astype(np.float16 if name in ('ao',) else 'f'); log('baked', name)
bake('posH', 'POSITION', True); bake('posL', 'POSITION', False); bake('nrmH', 'NORMAL', True); bake('nrmL', 'NORMAL', False)
high.hide_render = True; low.hide_render = False; S.world = bpy.data.worlds.new('w'); S.world.light_settings.distance = .35; bake('ao', 'AO', False, TS//2, 24)
ln = np.empty(nl*3, 'f'); me.corner_normals.foreach_get('vector', ln); uv = np.empty(nl*2, 'f'); me.uv_layers.active.uv.foreach_get('vector', uv); ek = np.array(EB)
g3 = lambda a: np.stack([a[..., 0], a[..., 2], -a[..., 1]], -1)
np.savez(W+'/low.npz', V=G, tri=tri, uv=uv.reshape(-1, 3, 2), nrm=g3(ln.reshape(-1, 3, 3)), kind=kd, nskin=nb, ebone=ek)
np.savez(W+'/bake.npz', posH=g3(B['posH']), posL=g3(B['posL']), nrmH=g3(B['nrmH'][..., :3]*2-1), nrmL=g3(B['nrmL'][..., :3]*2-1), aL=B['posL'][..., 3], aH=B['posH'][..., 3], ao=B['ao'][..., 0]); np.savez(W+'/high.npz', P=P.astype('f'), N=normals(P, T).astype('f'), T=T); bpy.ops.wm.save_as_mainfile(filepath=W+'/low.blend'); log('saved')
