"""python build.py <species> <work dir> <stage,...>: sculpt lowpoly paint rig export"""
import re, sys, os, time, importlib, json, io, base64, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common; from common import *
SP = importlib.import_module(sys.argv[1]); W = sys.argv[2]; ST = sys.argv[3].split(','); Q = float(os.environ.get('Q', 1)); TS = int(os.environ.get('TS', 4096)); t0 = time.time(); log = lambda *a: print(*a, round(time.time()-t0, 1), flush=True); os.makedirs(W, exist_ok=True); common.BONES = SP.bones(); nrm = lambda v: v/np.maximum(np.linalg.norm(v, axis=1), 1e-9)[:, None]
def slab(a): X, Y, Z = SP.axes(Q); f = Field(X, Y, Z[a[0]:a[1]]); SP.shapes(f); return f.G
def normals(P, T): a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; f = np.cross(b-a, c-a); return nrm(np.stack([np.bincount(T.ravel(), np.repeat(f[:, i], 3), len(P)) for i in range(3)], 1))
def adj(T, n):
    import scipy.sparse as sp; e = np.vstack([T[:, :2], T[:, 1:], T[:, [2, 0]]]); A = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); A = ((A+A.T) > 0).astype(float); return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(), 1))@A
def stage_sculpt():
    from multiprocessing import Pool
    X, Y, Z = SP.axes(Q); n = np.cumsum(np.r_[0, [len(a) for a in np.array_split(Z, 12)]])
    with Pool(4) as p: G = p.map(slab, list(zip(n[:-1], n[1:])), 1)
    f = Field(X, Y, Z[:1]); f.Z = Z; f.G = np.concatenate(G, 2); P, T = mirror_mesh(*mesh(f)); import scipy.sparse as sp
    nc, lab = sp.csgraph.connected_components(sp.coo_matrix((np.ones(len(T)*2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), (len(P),)*2), directed=False); big = np.argmax(np.bincount(lab)); log('mesh', len(P), 'pieces', np.sort(np.bincount(lab))[::-1][:4])
    k = lab == big; m = np.cumsum(k)-1; T = m[T[k[T].all(1)]]; P = P[k]; np.savez(W+'/m.npz', P=P.astype('f'), T=T)
def bmesh(bpy, name, P, T):
    me = bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set('co', np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).ravel().astype('f')); me.loops.add(T.size); me.loops.foreach_set('vertex_index', T.ravel().astype('i')); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(len(T))*3); me.update(); me.shade_smooth(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def stage_lowpoly():
    import bpy, scipy.sparse as sp; d = np.load(W+'/m.npz'); P, T = d['P'].astype(float), d['T']; A = adj(T, len(P))
    for _ in range(7): P = P+.55*(A@P-P); P = P-.57*(A@P-P)
    N = normals(P, T); P = P+N*SP.folds(P)[:, None]; P = P+.4*(A@P-P); log('folds', len(P)); bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
    def only(*o): bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in o]; bpy.context.view_layer.objects.active = o[-1]
    high = bmesh(bpy, 'high', P, T); low = bmesh(bpy, 'low', P, T); only(low); g = low.vertex_groups.new(name='d'); im = SP.imp(P)
    for v in np.unique(im): g.add(np.where(im == v)[0].tolist(), float(v), 'REPLACE')
    m = low.modifiers.new('d', 'DECIMATE'); m.ratio = SP.TRIS/len(T); m.vertex_group = 'd'; m.vertex_group_factor = 1.; bpy.ops.object.modifier_apply(modifier='d'); low.vertex_groups.clear(); low.data.validate(); log('decimated', len(low.data.polygons)); EP, ET, EK, EB, n = [], [], [], [], 0
    for p, t, k, b in SP.parts():
        two = k != 6 and np.abs(p[:, 0]).max() > 1e-6 and abs(p[:, 0].mean()) > 1e-3
        for s in ((1, -1) if two else (1,)):
            q = p*[s, 1, 1]; a = q[t]; u = t[:, ::-1] if np.einsum('ij,ij->i', a[:, 0]-q.mean(0), np.cross(a[:, 1]-q.mean(0), a[:, 2]-q.mean(0))).sum() < 0 else t; EP.append(q); ET.append(u+n); EK += [k]*len(u); EB += [b+('.L' if s > 0 else '.R') if b.startswith(('toe', 'finger', 'clav', 'upperarm', 'forearm', 'hand', 'thigh', 'shin', 'foot')) else b]*len(q); n += len(q)
    eo = bmesh(bpy, 'extras', np.vstack(EP), np.vstack(ET)); nb = len(low.data.vertices); low.data.attributes.new('kind', 'INT', 'FACE'); eo.data.attributes.new('kind', 'INT', 'FACE').data.foreach_set('value', np.array(EK, 'i')); only(eo, low); bpy.ops.object.join()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.22, island_margin=0., area_weight=.3); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    me = low.data; nl = len(me.loops); uv = np.empty(nl*2, 'f'); me.uv_layers.active.uv.foreach_get('vector', uv); uv = uv.reshape(-1, 2); lv = np.empty(nl, 'i'); me.loops.foreach_get('vertex_index', lv); co = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('co', co); g3 = lambda a: np.stack([a[..., 0], a[..., 2], -a[..., 1]], -1); G = g3(co.reshape(-1, 3)); tri = lv.reshape(-1, 3); ut = uv.reshape(-1, 3, 2)
    key = np.unique(np.c_[lv.astype(float), np.round(uv, 6)], axis=0, return_inverse=True)[1].reshape(-1, 3); nc, lab = sp.csgraph.connected_components(sp.coo_matrix((np.ones(2*len(tri)), (np.r_[key[:, 0], key[:, 1]], np.r_[key[:, 1], key[:, 2]])), (key.max()+1,)*2), directed=False); isl = lab[key[:, 0]]; kd = np.empty(len(tri), 'i'); me.attributes['kind'].data.foreach_get('value', kd); c = G[tri].mean(1); bo = np.where(kd == 3, 2.6, np.where(kd > 0, .8, SP.boost(c))); ut *= (np.bincount(isl, bo, nc)/np.maximum(np.bincount(isl, minlength=nc), 1))[isl][:, None, None]; ut += np.stack([np.digitize(c[:, 2], SP.CUTS)*40., isl*0.], 1)[:, None]*(kd == 0)[:, None, None]; me.uv_layers.active.uv.foreach_set('vector', ut.reshape(-1).astype('f')); log('islands', nc)
    only(low); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, rotate_method='ANY', scale=True, margin_method='FRACTION', margin=.0012, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
    S.render.engine = 'CYCLES'; S.cycles.samples = 1; S.render.bake.margin = 0; mat = bpy.data.materials.new('b'); mat.use_nodes = True; nt = mat.node_tree; me.materials.clear(); me.materials.append(mat); high.data.materials.append(bpy.data.materials.new('h')); tn = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = tn; B = {}
    def bake(name, kind, sel, size=TS, samples=1):
        i = bpy.data.images.new(name, size, size, alpha=True, float_buffer=True, is_data=True); i.generated_color = (0, 0, 0, 0); tn.image = i; S.cycles.samples = samples; only(*([high, low] if sel else [low])); bpy.ops.object.bake(type=kind, use_selected_to_active=sel, cage_extrusion=.02 if sel else 0, max_ray_distance=.05 if sel else 0, use_clear=True, margin=0, normal_space='OBJECT'); a = np.empty(size*size*4, 'f'); i.pixels.foreach_get(a); B[name] = a.reshape(size, size, 4); log('baked', name)
    bake('posH', 'POSITION', True); bake('posL', 'POSITION', False); bake('nrmH', 'NORMAL', True); bake('nrmL', 'NORMAL', False); high.hide_render = True; S.world = bpy.data.worlds.new('w'); S.world.light_settings.distance = .5; bake('ao', 'AO', False, TS//2, 24)
    ln = np.empty(nl*3, 'f'); me.corner_normals.foreach_get('vector', ln); uv = np.empty(nl*2, 'f'); me.uv_layers.active.uv.foreach_get('vector', uv)
    np.savez(W+'/low.npz', V=G, tri=tri, uv=uv.reshape(-1, 3, 2), nrm=g3(ln.reshape(-1, 3, 3)), kind=kd, nskin=nb, ebone=np.array(EB)); np.savez(W+'/bake.npz', posH=g3(B['posH']), posL=g3(B['posL']), nrmH=g3(B['nrmH'][..., :3]*2-1), nrmL=g3(B['nrmL'][..., :3]*2-1), aL=B['posL'][..., 3], aH=B['posH'][..., 3], ao=B['ao'][..., 0]); np.savez(W+'/high.npz', P=P.astype('f'), T=T); log('low', len(tri))
def seeds(H, rng):
    from scipy.spatial import cKDTree; P, T = H['P'], H['T']; a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; area = .5*np.linalg.norm(np.cross(b-a, c-a), axis=1)
    def pick(w, n): i = rng.choice(len(T), n, p=w/w.sum()); u, v = rng.random((2, n, 1)); f = u+v > 1; u = np.where(f, 1-u, u); v = np.where(f, 1-v, v); return (a[i]+(b[i]-a[i])*u+(c[i]-a[i])*v).astype('f')
    r = SP.scale_size((a+b+c)/3); w = area/(r*r*3.); S = pick(w, int(w.sum())); Qp = pick(w, len(S)*9)
    for _ in range(5): _, i = cKDTree(S).query(Qp, workers=4); n = np.bincount(i, minlength=len(S)); M = np.stack([np.bincount(i, Qp[:, k], len(S)) for k in range(3)], 1)/np.maximum(n, 1)[:, None]; S = np.where((n > 0)[:, None], M, S)
    return S.astype('f')
def work(a):
    P, N, ao = a; R = SP.scale_size(P); dd, ii = tree.query(P, k=4); rnd = RND[ii[:, 0]]; c0 = SEED[ii[:, 0]]; G = np.zeros((len(P), 3)); b0 = np.full(len(P), 9.)
    for k in (1, 2, 3): D = SEED[ii[:, k]]-c0; L = np.linalg.norm(D, axis=1)+1e-9; b = (dd[:, k]**2-dd[:, 0]**2)/(2*L); m = b < b0; b0 = np.where(m, b, b0); G = np.where(m[:, None], -D/L[:, None], G)
    t = np.clip(b0/(R*.62), 0, 1); hp = 1.7*(1-t)*np.exp(-t*1.1); eye = np.linalg.norm(mirror(P)-np.array(SP.EYE), axis=1); keep = ss(SP.EYE_R*1.03, SP.EYE_R*1.4, eye)*.75+.25; mo = SP.mouth(P, N); s = .5/np.median(R)
    tilt = noise(P*s*4)[:, None]*nrm(np.stack([noise(P*s*3+q) for q in (1, 40, 80)], 1)+1e-6)*.22; sm = SP.smooth(P) if hasattr(SP, 'smooth') else 1.; T = G*(hp*.46*keep*(1-mo)*sm)[:, None]+tilt*(np.ones(len(P))*sm*.7+.3 if hasattr(SP, 'smooth') else 1.)[:, None] if hasattr(SP, 'smooth') else G*(hp*.46*keep*(1-mo))[:, None]+tilt; T = T+SP.relief(P, N)*(1-mo)[:, None] if hasattr(SP, 'relief') else T; T -= N*(T*N).sum(1)[:, None]; M = nrm(N-T); col = SP.paint(P, N, rnd.astype(float)); cav = ss(0, .30, t) if not hasattr(SP, 'smooth') else 1-(1-ss(0, .30, t))*sm; rough = .58+.10*fbm(P*6, 2)+.12*(1-cav)-.06*(rnd-.5)-.16*(eye < SP.EYE_R*1.4); col = col*(.52+.48*cav*keep+.48*(1-keep))[:, None]
    col = mix(col, np.array([.200,.062,.055])*(1+.5*fbm(P*30, 2))[:, None], mo); rough = rough+(.28-rough)*mo; return (col*(.30+.70*ao**1.25)[:, None]).astype('f'), M.astype('f'), rough.astype('f')
def extra(P, k):
    n = fbm(P*[60, 14, 14], 3); a = mirror(P); col = np.array([.200,.150,.095])*(1+n*.8)[:, None]; tip = ss(1.18, 1.52, P[:, 2])[:, None]; col = np.where((k == 2)[:, None], np.where((P[:, 1] < .2)[:, None], np.array([.085,.070,.052])*(1+n)[:, None], mix(col, np.array([.050,.038,.030])*(1+n*.6)[:, None], tip)), np.where((k == 5)[:, None], np.array([.150,.115,.075])*(1+n*.8)[:, None], col)); e = nrm(a-np.array(SP.EYE)); ax = nrm(np.array([[.97, .05, .2]]))[0]; v = np.array([0, 1., 0]); v = v-ax*(v@ax); v /= np.linalg.norm(v); s = np.cross(ax, v); rr = np.hypot(e@s, e@v); iris = np.array([.34,.135,.030])*(1+.6*noise(np.c_[e*9]))[:, None]; pup = 1-ss(.26, .33, rr); c = iris*(1-pup)[:, None]+.003; c *= (1-ss(.60, .72, rr)[:, None]*.94); return np.where((k == 3)[:, None], c, col), np.where(k == 3, .06, .42)
def stage_paint():
    global SEED, RND, tree
    from scipy.spatial import cKDTree; from scipy.ndimage import distance_transform_edt, zoom; from PIL import Image, ImageDraw; from multiprocessing import Pool
    H, B, L = np.load(W+'/high.npz'), np.load(W+'/bake.npz'), np.load(W+'/low.npz'); rng = np.random.default_rng(11); SEED = seeds(H, rng); RND = rng.random(len(SEED)); tree = cKDTree(SEED); log('scales', len(SEED)); aL = B['aL'] > .5; n = aL.shape[0]; pL, nL = B['posL'][aL], nrm(B['nrmL'][aL]); pH, nH = B['posH'][aL], nrm(B['nrmH'][aL]); hit = (B['aH'][aL] > .5) & (np.linalg.norm(pH-pL, axis=1) < .04) & ((nH*nL).sum(1) > .1); ao = np.clip(zoom(B['ao'], n/B['ao'].shape[0], order=1), 0, 1)[aL]
    im = Image.new('L', (n, n)); D = ImageDraw.Draw(im); uv = L['uv']*n-.5; [D.polygon([tuple(p) for p in uv[q]], fill=int(L['kind'][q])) for q in np.where(L['kind'] > 0)[0]]; k = np.asarray(im)[aL]; P = np.where(hit[:, None], pH, pL); N = np.where(hit[:, None], nH, nL); sk = k == 0; m = max(8, sk.sum()//150000); C = list(zip(np.array_split(P[sk], m), np.array_split(N[sk], m), np.array_split(ao[sk], m)))
    with Pool(4) as p: R = p.map(work, C, 1)
    col = np.zeros((len(P), 3), 'f'); nn = nL.astype('f').copy(); ro = np.zeros(len(P), 'f'); col[sk], nn[sk], ro[sk] = (np.concatenate([r[i] for r in R]) for i in range(3)); c, r = extra(pL[~sk], k[~sk])
    if hasattr(SP, 'part_paint'): c, r = SP.part_paint(pL[~sk], k[~sk], c, r)     # plates, teeth: colours of the species
    if hasattr(SP, 'part_bump'): nn[~sk] = nrm(nL[~sk]+SP.part_bump(pL[~sk], k[~sk])*.6).astype('f')
    col[~sk] = c*np.where(k[~sk] == 3, .35+.65*ao[~sk], .45+.55*ao[~sk])[:, None]; ro[~sk] = r; idx = distance_transform_edt(~aL, return_distances=False, return_indices=True)
    def save(v, name): a = np.zeros((n, n)+v.shape[1:], 'f'); a[aL] = v; a = a[idx[0], idx[1]][::-1]; Image.fromarray((np.clip(a, 0, 1)*255+.5).astype(np.uint8)).save(f'{W}/{name}.png')
    s = np.clip(col, 0, 1); save(np.where(s < .0031308, s*12.92, 1.055*s**(1/2.4)-.055), 'albedo'); w = ss(.12, .40, (nn*nL).sum(1))[:, None]; save(nrm(nL*(1-w)+nn*w).astype('f')*.5+.5, 'normal'); save(np.clip(ro, .05, 1), 'rough'); log('painted')
def stage_rig():
    B = SP.bones(); names = list(B); ix = {n: i for i, n in enumerate(names)}; L = np.load(W+'/low.npz'); V, T, n0 = L['V'], L['tri'], int(L['nskin']); P = V[:n0]
    def cap(P, h, t, r): d = t-h; k = np.clip((P-h)@d/(d@d), 0, 1); return np.linalg.norm(P-h-k[:, None]*d, axis=1)-r
    D = np.stack([cap(P, *B[n][1:]) for n in names], 1)
    for i, n in enumerate(names):
        if n.endswith('.L'): D[P[:, 0] < 0, i] = 9
        if n.endswith('.R'): D[P[:, 0] > 0, i] = 9
        if n[:2] == 'up': D[:, i] += np.clip((P[:, 1]-B[n][1][1]+.02)*1.2, 0, .4)+np.clip(.14-np.abs(P[:, 0]), 0, .1)
    SP.limit(D, ix, mirror(P)); Wt = np.exp(-np.maximum(D-D.min(1)[:, None], 0)/.026); Wt /= Wt.sum(1)[:, None]; A = adj(T[L['kind'] == 0], n0); rg = SP.RIGID(mirror(P))[:, None]
    for _ in range(9): Wt = np.where(rg, Wt, .5*Wt+.5*(A@Wt))
    WA = np.zeros((len(V), len(names))); WA[:n0] = Wt
    for i, n in enumerate(L['ebone']): WA[n0+i, ix[str(n)]] = 1
    o4 = np.argsort(-WA, 1)[:, :4]; w4 = np.take_along_axis(WA, o4, 1); w4 /= w4.sum(1)[:, None]; np.savez(W+'/skin.npz', idx=o4, w=w4, names=names, parent=[ix.get(B[n][0], -1) for n in names], head=[B[n][1] for n in names]); log('bones', len(names)); assert len(names) <= 41
def form():
    """vertices, corner normals and joints after the species' last bend (SP.WARP), if it has one"""
    L, H = dict(np.load(W+'/low.npz')), None
    if os.path.exists(W+'/skin.npz'): H = np.load(W+'/skin.npz')['head']
    w = getattr(SP, 'WARP', None)
    if w is None: return L['V'], L['nrm'], H
    nr = w.normals(L['V'][L['tri']].reshape(-1, 3), L['nrm'].reshape(-1, 3)).reshape(-1, 3, 3); return w(L['V']).astype('f'), nr, None if H is None else w(H)
def normal_map():
    """object space normals turned with the bend; returns the file to use"""
    from PIL import Image; w = getattr(SP, 'WARP', None)
    if w is None: return 'normal'
    B = np.load(W+'/bake.npz'); aL = B['aL'] > .5; a = np.asarray(Image.open(W+'/normal.png').convert('RGB'))[::-1].copy(); from multiprocessing import Pool; n = a[aL]/127.5-1; P = B['posL'][aL]
    with Pool(4) as p: n = np.concatenate(p.starmap(w.normals, list(zip(np.array_split(P, 24), np.array_split(n, 24)))))
    from scipy.ndimage import distance_transform_edt; a[aL] = np.clip((n*.5+.5)*255+.5, 0, 255).astype('u1'); i = distance_transform_edt(~aL, return_distances=False, return_indices=True); Image.fromarray(a[i[0], i[1]][::-1]).save(W+'/normal_w.png'); return 'normal_w'
def pose(clip, t):
    """Skinned vertices of one moment, the same sums the game does."""
    K = dict(np.load(W+'/skin.npz')); V, _, K['head'] = form(); R, loc = SP.CLIPS[clip][0](t); names = [str(s) for s in K['names']]; M = []
    for i, n in enumerate(names):
        x, y, z, w = quat(R.get(n, {})); r = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]); p = K['parent'][i]; h = K['head'][i]
        if p < 0: M.append((r, h+np.array(loc)-r@h))
        else: q, o = M[p]; g = q@r; M.append((g, q@h+o-g@h))
    out = np.zeros_like(V, float)
    for k in range(4): r = np.array([m[0] for m in M])[K['idx'][:, k]]; o = np.array([m[1] for m in M])[K['idx'][:, k]]; out += K['w'][:, k:k+1]*(np.einsum('nij,nj->ni', r, V)+o)
    return out
def stage_export():
    from PIL import Image; OUT = os.environ['OUT']; tx = int(os.environ.get('GTS', 2048)); L, K = np.load(W+'/low.npz'), dict(np.load(W+'/skin.npz')); V, T, uv, nr = L['V'], L['tri'], L['uv'], L['nrm']; names = [str(s) for s in K['names']]; WT = np.zeros((len(V), len(names))); np.put_along_axis(WT, K['idx'], K['w'], 1); part = SP.partid(names, lambda f: WT[:, [i for i, q in enumerate(names) if f(q)]].sum(1), V); V, nr, K['head'] = form(); nm = normal_map(); C = np.c_[T.reshape(-1, 1), np.round(uv.reshape(-1, 2)*65535)]; _, fi, inv = np.unique(C, axis=0, return_index=True, return_inverse=True); vi = T.ravel()[fi]; b64 = lambda a: base64.b64encode(a.tobytes()).decode(); lo, hi = V.min(0), V.max(0); assert len(vi) < 65536
    def jpg(n, q, s): b = io.BytesIO(); Image.open(f'{W}/{n}.png').resize((s, s), Image.LANCZOS).save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    clips = {}
    for k, (f, N, st) in SP.CLIPS.items(): P = [f(i/N) for i in range(0, N+1, st)]; q = np.array([[quat(R.get(b, {})) for b in names] for R, _ in P]); clips[k] = dict(n=len(q), q=b64(np.round(q*32767).astype('<i2')), l=np.round(np.array([l for _, l in P]), 4).ravel().tolist())
    bw = np.round(K['w'][vi]*255).astype(int); bw[:, 0] += 255-bw.sum(1); js = dict(**(dict(sway=json.load(open(W+'/sway.json'))) if os.path.exists(W+'/sway.json') else {}), par=K['parent'].tolist(), bones=names, piv=np.round(K['head'], 4).tolist(), clips=clips, cyc=round(SP.CYC[0], 4), cycW=round(SP.CYC[1], 4), bi=b64(K['idx'][vi].astype('u1')), bw=b64(bw.astype('u1')), lo=lo.round(5).tolist(), hi=hi.round(5).tolist(), n=len(vi), p=b64(np.round((V[vi]-lo)/(hi-lo)*65535).astype('<u2')), u=b64(np.round(uv.reshape(-1, 2)[fi]*65535).clip(0, 65535).astype('<u2')), m=b64(np.round(nr.reshape(-1, 3)[fi]*127).astype('i1')), a=b64(np.round(part[vi]*50).astype('u1')), i=b64(inv.ravel().astype('<u2')), alb=jpg('albedo', 84, tx), nrm=jpg(nm, 86, tx), rgh=jpg('rough', 72, tx//2)); f = f'{OUT}/{SP.NAME}.js'; open(f, 'w').write(f'(window.TK_DINO=window.TK_DINO||{{}}).{SP.NAME}='+json.dumps(js, separators=(',', ':'))+';\n'); log('KB', os.path.getsize(f)//1024, 'verts', len(vi), 'tris', len(T), 'parts', [int((np.floor(part+.5) == q).sum()) for q in range(5)])
def stage_clips():
    """new movements for a finished file OUT/<name>.js, everything else in it stays"""
    f = f"{os.environ['OUT']}/{SP.NAME}.js"; h, js = re.match(r'(.*?\)\.\w+=)(.*);\s*$', open(f).read(), re.S).groups(); js = json.loads(js); b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    for k, (fn, N, st) in SP.CLIPS.items(): P = [fn(i/N) for i in range(0, N+1, st)]; q = np.array([[quat(R.get(b, {})) for b in js['bones']] for R, _ in P]); js['clips'][k] = dict(n=len(q), q=b64(np.round(q*32767).astype('<i2')), l=np.round(np.array([l for _, l in P]), 4).ravel().tolist())
    js['cyc'], js['cycW'] = round(SP.CYC[0], 4), round(SP.CYC[1], 4); open(f, 'w').write(h+json.dumps(js, separators=(',', ':'))+';\n')
def stage_view():
    """VIEW=side,head  CLIP=run:0.3  RAW=1 shows the sculpt without paint"""
    import bpy; from mathutils import Vector; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; raw = os.environ.get('RAW'); cl = os.environ.get('CLIP')
    if raw: d = np.load(W+'/m.npz'); V, T = d['P'], d['T']
    else: L = np.load(W+'/low.npz'); V, T = form()[0], L['tri']
    clips = cl.split(',') if cl else ['']
    m = bpy.data.materials.new('r'); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.35,.3,.24,1); b.inputs['Roughness'].default_value = .6
    if not raw:
        def tex(n, cs): x = t.nodes.new('ShaderNodeTexImage'); x.image = bpy.data.images.load(f'{W}/{n}.png'); x.image.colorspace_settings.name = cs; return x.outputs[0]
        if os.path.exists(W+'/albedo.png'): t.links.new(tex('albedo', 'sRGB'), b.inputs['Base Color'])
        if not cl:
            nd = t.nodes.new; sep, cmb, neg, ma = nd('ShaderNodeSeparateXYZ'), nd('ShaderNodeCombineXYZ'), nd('ShaderNodeMath'), nd('ShaderNodeVectorMath'); neg.operation = 'MULTIPLY'; neg.inputs[1].default_value = -1; ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = (2,)*3; ma.inputs[2].default_value = (-1,)*3; k = t.links.new; k(tex(normal_map(), 'Non-Color'), ma.inputs[0]); k(ma.outputs[0], sep.inputs[0]); k(sep.outputs[0], cmb.inputs[0]); k(sep.outputs[2], neg.inputs[0]); k(neg.outputs[0], cmb.inputs[1]); k(sep.outputs[1], cmb.inputs[2]); ge, ln, lt, mx = nd('ShaderNodeNewGeometry'), nd('ShaderNodeVectorMath'), nd('ShaderNodeMath'), nd('ShaderNodeMix'); ln.operation = 'LENGTH'; lt.operation = 'GREATER_THAN'; lt.inputs[1].default_value = .3; mx.data_type = 'VECTOR'; k(ma.outputs[0], ln.inputs[0]); k(ln.outputs['Value'], lt.inputs[0]); k(lt.outputs[0], mx.inputs['Factor']); k(ge.outputs['Normal'], mx.inputs[4]); k(cmb.outputs[0], mx.inputs[5]); k(mx.outputs[1], b.inputs['Normal'])
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5,.62,.8,1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
    for e, r in ((4.6, (.75,.45,.7)), (.9, (1.2,-.5,-2.2))): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; lo = bpy.data.objects.new('s', l); lo.rotation_euler = r; S.collection.objects.link(lo)
    go = bmesh(bpy, 'g', np.array([[-9,0,-9],[9,0,-9],[9,0,9],[-9,0,9.]]), np.array([[0,2,1],[0,3,2]])); gm = bpy.data.materials.new('g'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs[0].default_value = (.2,.19,.16,1); go.data.materials.append(gm)
    S.render.engine = 'CYCLES'; S.cycles.samples = 10; S.cycles.use_denoising = True; S.render.resolution_x, S.render.resolution_y = map(int, os.environ.get('RES', '640x400').split('x')); c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); S.collection.objects.link(co); S.camera = co; from PIL import Image; ims = []
    for cc in clips:
        o = bmesh(bpy, 'r', pose(cc.split(':')[0], float(cc.split(':')[1])) if cc else V, T); o.data.materials.append(m)
        if not raw: o.data.uv_layers.new(name='uv').uv.foreach_set('vector', L['uv'].ravel().astype('f'))
        for v in os.environ.get('VIEW', 'side').split(','): p, q, f = SP.VIEWS[v]; co.location = p; co.rotation_euler = (Vector(q)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); c.lens = f; S.render.filepath = os.environ.get('PNG', W+'/view.png')+'_.png'; bpy.ops.render.render(write_still=True); ims.append(Image.open(os.environ.get('PNG', W+'/view.png')+'_.png').convert('RGB').copy())
        bpy.data.objects.remove(o)
    n = 2 if len(ims) > 1 else 1; w, h = ims[0].size; sh = Image.new("RGB", (w*n, h*((len(ims)+n-1)//n))); [sh.paste(x, (w*(i % n), h*(i//n))) for i, x in enumerate(ims)]; sh.save(os.environ.get("PNG", W+"/view.png")); log("view")
if __name__ == '__main__':
    for s in ST: globals()['stage_'+s]()
