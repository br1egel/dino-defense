"""python mensch_bau.py <work dir> <stage,...>: dress paint rig. Builds the hunter from the MakeHuman base (CC0) and hands the usual files to build.py (rig comes from here)."""
import sys, os, time, json, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy.spatial import cKDTree; from common import *; from mhdata import *; from gestalt import clip; from tracht import Fit; from schwung import sway; import mensch as SP
W = sys.argv[1]; ST = sys.argv[2].split(','); TS = int(os.environ.get('TS', 2048)); t0 = time.time(); log = lambda *a: print(*a, round(time.time()-t0, 1), flush=True); os.makedirs(W, exist_ok=True)
nrm = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1), 1e-9)[..., None]
def base():
    m, A, P0, P = body(SP.MIX); y0 = P[:13380, 1].min(); k = SP.TALL/(P[:13380, 1].max()-y0); return m, A, P, y0, k
def bone_weights(m, A):
    """weights of all base points on the bones of the game"""
    names = list(SP.bones()); ix = {n: i for i, n in enumerate(names)}; O, B, V = A['wOff'].astype(int), A['wBone'].astype(int), A['wVal']; to = [ix[SP.bone_of(b['name'])] for b in m['bones']]; R = np.repeat(np.arange(len(O)-1), np.diff(O)); X = np.zeros((len(O)-1, len(names))); np.add.at(X, (R, np.array(to)[B]), V); s = X.sum(1); X[s < 1e-6, ix['hips']] = 1; return X/X.sum(1)[:, None], names, ix
def normals(P, T): a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; f = np.cross(b-a, c-a); return nrm(np.stack([np.bincount(T.ravel(), np.repeat(f[:, i], 3), len(P)) for i in range(3)], 1))
class Cast:
    """rays against what is already worn"""
    def __init__(s, *mesh):
        import bpy; from mathutils.bvhtree import BVHTree; V, T, n = [], [], 0
        for v, t in mesh: V += v.tolist(); T += (t+n).tolist(); n += len(v)
        s.t = BVHTree.FromPolygons(V, T)
    def __call__(s, o, d, far=.5):
        """the outermost skin on this ray"""
        h = s.t.ray_cast((np.array(o)+np.array(d)*far).tolist(), (-np.array(d)).tolist(), far); return far-h[3] if h[0] else None
def wrap(cast, c0, c1, front, th, prof, nh=6, far=.5, rnd=0., smooth=2, seam=False):
    """A band round the axis c0-c1: th = angles from the front, prof = [(position along the axis, height above the skin), ...] from one rim over the outside to the other; prof may be a function of the angle. Returns points, triangles, soft UVs in metres."""
    c0, c1 = np.array(c0, float), np.array(c1, float); L = np.linalg.norm(c1-c0); a = (c1-c0)/L; f = np.array(front, float); f -= a*(f@a); f /= np.linalg.norm(f); s = np.cross(a, f); full = abs(abs(th[-1]-th[0])-2*pi) < 1e-6; n = len(th)
    pr = [prof(t) if callable(prof) else prof for t in th]; m = len(pr[0]); R = np.full((n, m), np.nan)
    for i, t in enumerate(th):
        d = f*np.cos(t)+s*np.sin(t)
        for j, (u, h) in enumerate(pr[i]): q = cast(c0+a*u, d, far); R[i, j] = np.nan if q is None else q
    for j in range(m): g = np.isnan(R[:, j]); R[g, j] = np.interp(np.flatnonzero(g), np.flatnonzero(~g), R[~g, j]) if (~g).any() else .1
    for _ in range(smooth): Q = np.roll(R, 1, 0)+np.roll(R, -1, 0) if full else np.vstack([R[:1], R[:-1]])+np.vstack([R[1:], R[-1:]]); R = np.maximum(R, .5*R+.25*Q)
    P = np.array([[c0+a*pr[i][j][0]+(f*np.cos(t)+s*np.sin(t))*(R[i, j]+pr[i][j][1]) for j in range(m)] for i, t in enumerate(th)]).reshape(-1, 3); T = []
    for i in range(n-1):
        for j in range(m-1): q = [i*m+j, (i+1)*m+j, (i+1)*m+j+1, i*m+j+1]; T += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
    T = np.array(T); c = P[T].mean(1); fn = np.cross(P[T[:, 1]]-P[T[:, 0]], P[T[:, 2]]-P[T[:, 0]]); mid = c-(c0+np.outer((c-c0)@a, a)); T = T if (np.einsum('ij,ij->i', fn, mid)).sum() > 0 else T[:, ::-1]; return P, T
def weld(P, T):
    q, i, inv = np.unique(np.round(P, 5), axis=0, return_index=True, return_inverse=True); T = inv.ravel()[T]; k = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); return P[i], T[k]
def hemmed(V, T, U, W):
    """armholes after the sleeves are gone: a round edge with a rolled seam"""
    V = V.copy(); e = np.sort(np.vstack([T[:, :2], T[:, 1:], T[:, [2, 0]]]), 1); q, n = np.unique(e, axis=0, return_counts=True); E = q[n == 1]; nb = {}; [nb.setdefault(a, []).append(b) or nb.setdefault(b, []).append(a) for a, b in E]; seen, out = set(), []
    for a in list(nb):
        if a in seen: continue
        L = [a]; seen.add(a)
        while True:
            c = [b for b in nb[L[-1]] if b not in seen]
            if not c: break
            L.append(c[0]); seen.add(c[0])
        P = V[L]; c = P.mean(0)
        if abs(c[0]) < .1 or c[1] < 1.2 or len(L) < 12: continue
        for _ in range(14): P = .5*P+.25*(np.roll(P, 1, 0)+np.roll(P, -1, 0))
        V[L] = P; s = np.r_[0, np.cumsum(np.linalg.norm(np.roll(P, -1, 0)-P, axis=1))]; t = np.linspace(0, s[-1], 27); R = np.stack([np.interp(t, s, np.r_[P[:, i], P[0, i]]) for i in range(3)], 1); R[-1] = R[0]
        out.append(('hem', *tube([(*p, .0052) for p in R], 6, 2, 1.), SP.K['shirt2'], None))
        c = P.mean(0); e = c-R; e /= np.linalg.norm(e, axis=1)[:, None]; I = R+e*.015-[np.sign(c[0])*.004, 0, 0]; n = len(R); F = np.array([q for i in range(n-1) for q in ((i, i+1, n+i+1), (i, n+i+1, n+i))]); Q = np.vstack([R, I]); nx = np.cross(Q[F[:, 1]]-Q[F[:, 0]], Q[F[:, 2]]-Q[F[:, 0]])[:, 0].sum(); out.append(('fold', Q, F if nx*c[0] > 0 else F[:, ::-1], SP.K['shirt2'], None))
    return (V, T, U, W), out
def stage_dress():
    m, A, P, y0, k = base(); X, names, ix = bone_weights(m, A); arm_w = lambda w: w[:, [ix[b+n] for b in ('upperarm', 'forearm') for n in ('.L', '.R')]].sum(1); hem = []; SP.frame_of(SP.PLAN); mt = lambda V: SP.BEND.to_man((V-[0, y0, 0])*k); hide = np.zeros(19158, bool); S = []           # S: name, points, triangles, corner UVs, weights, kind
    def cloth(n, hides=True):
        V, T, U, d, mm = fit(P, n)
        if hides: hide[d] = True
        if hides and SP.WEAR == 2 and 'suit' in n: hide[:len(Pm)] &= arm_w(X) < .14
        _, Q = pack('proxies/'+n); r, w = Q['refs'].reshape(-1, 3), np.clip(Q['weights'].reshape(-1, 3), 0, None); w = w/w.sum(1)[:, None]; return mt(V), T, U, np.einsum('nij,ni->nj', X[r], w)
    Pm = mt(P); SV, ST_, SU, SW = cloth(SP.SHIRT)
    c = SV[ST_].mean(1); lab = SP.split(ST_, len(SV)); up = np.array([SV[lab == l][:, 1].mean() for l in range(lab.max()+1)]); shirt = up[lab[ST_[:, 0]]] > 1.0; SV = SP.tailor(SV, lab, up)
    def part(V, T, U, X_): u = np.unique(T); r = np.full(len(V), -1); r[u] = np.arange(len(u)); return V[u], r[T], U, X_[u]
    Sh = part(SV, ST_[shirt], SU[shirt], SW); Pa = part(SV, ST_[~shirt], SU[~shirt], SW)
    if SP.SHIRT != SP.PANTS: V, T, U, X_ = cloth(SP.PANTS); lab = SP.split(T, len(V)); up = np.array([V[lab == l][:, 1].mean() for l in range(lab.max()+1)]); low = up[lab[T[:, 0]]] < 1.0; V = SP.tailor(V, lab, up); Pa = part(V, T[low], U[low], X_)
    if SP.WEAR == 2: Sh = clip(*Sh, lambda V: arm_w(Sh[3])-.44); Sh, hem = hemmed(*Sh)
    S += [('shirt', *Sh, SP.K['shirt']), ('pants', *Pa, SP.K['pants'])]
    V, T, U, WX = cloth('shoes_shoes01'); S.append(('boots', V, T, U, WX, SP.K['boots']))
    V, T, U, WX = cloth('eyes_low-poly'); S.append(('eyes', V, T, U, WX, SP.K['eyes'])); V, T, U, WX = cloth(SP.HAIR); V = (SP.small_bun if SP.WEAR == 1 else SP.tied if SP.WEAR == 3 else SP.press_hair)(V) if SP.WOMAN else SP.press_hair(V); V0 = V; V, T, U = SP.trim_hair(V, T, U); WX = WX if len(V) == len(V0) else WX[cKDTree(V0).query(V)[1]]; S.append(('hair', V, T, U, WX, SP.K['hair'])); hat = None
    if SP.WEAR == 3: V, T, U, WX = cloth('hat_fedora01', hides=False); hat = (SP.set_hat(V), T); h = S.pop(); k_ = ~SP.under_hat(h[1][h[2]].mean(1), hat[0]); S += [(h[0], h[1], h[2][k_], h[3][k_], *h[4:]), ('hat', *hat, U, WX, SP.K['hat'])]
    F, Q, uv = A['faceVerts'].reshape(-1, 4).astype(int), A['faceUVs'].reshape(-1, 4), A['uvs'].reshape(-1, 2); f = ~hide[F].any(1) & ~SP.covered(Pm[F].mean(1)); f &= F.max(1) < 13380
    if hat: f &= ~SP.under_hat(Pm[F].mean(1)-[0, .015, 0], hat[0]) & (Pm[F].mean(1)[:, 1] < 1.757)
    T = np.vstack([F[f][:, [0,1,2]], F[f][:, [0,2,3]]]); U = np.vstack([uv[Q[f][:, [0,1,2]]], uv[Q[f][:, [0,2,3]]]]); Ps = Pm.copy(); sc_ = SP.scalp(Pm)*SP.WOMAN; Ps[sc_] = [0, 1.70, .045]+(Pm[sc_]-[0, 1.70, .045])*(1.035-.06*ss(.022, .0, SP.band_h(Pm[sc_])) if SP.BRAID else np.full(sc_.sum(), .975))[:, None]; sk_ = SP.scalp(Pm[T].mean(1)) & (T.max(1) < 13380) & SP.WOMAN
    for n_, q_, kd in (('skin', ~sk_, 0), ('scalp', sk_, SP.K['scalp'])): S += [(n_, Ps, T[q_], U[q_], X, kd)]*bool(q_.any())
    Ta = np.vstack([F[:13378][:, [0,1,2]], F[:13378][:, [0,2,3]]]); Ta = Ta[Ta.max(1) < 13380]; tr = cKDTree(Pm[:13380])
    def near_w(V): d, i = tr.query(V, k=6); w = 1/(d+.004)**2; w /= w.sum(1)[:, None]; return np.einsum('nij,ni->nj', X[:13380][i], w)
    if SP.WEAR == 6: h = S[-3 if S[-1][0] == 'scalp' else -2]; assert h[0] == 'hair'; c = h[1][h[2]].mean(1); q_ = (c[:, 2] > .045) & (c[:, 1] > 1.58); S[S.index(h)] = (*h[:2], h[2][q_], h[3][q_], *h[4:])      # the rest is under the hood
    for nm, V, T, kind, b in hem+SP.gear({q[0]: (q[1], q[2]) for q in S if q[0] not in ('skin', 'scalp')} | dict(body=(Pm[:13380], Ta)), Cast, wrap):
        V = np.array(V, float); T = np.array(T, int)
        fit_ = b if isinstance(b, Fit) else None
        if fit_: w = fit_.w(V, ix, near_w) if fit_.w else near_w(V)
        elif b is None: w = near_w(V)
        elif isinstance(b, str): w = np.zeros((len(V), len(names))); w[:, ix[b]] = 1
        else: w = np.repeat(near_w(np.array([b], float)), len(V), 0)
        S.append((nm, V, T, np.zeros((len(T), 3, 2)) if not fit_ or fit_.U is None else fit_.U, w, kind, fit_.N if fit_ else None))
    import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; G = dict(V=[], T=[], U=[], W=[], K=[], N=[], O=[], G=[]); n = 0
    if SP.WEAR in (5, 6):                                    # what lies well below the cape is cut away, so nothing can push through
        cv = Cast(*[(s[1], s[2]) for s in S if s[0] in ('cape', 'capeb')]).t
        for i, s in enumerate(S):
            if s[0] not in ('shirt', 'strap', 'vest'): continue
            V, T = s[1], s[2]; c = V[T].mean(1); N_ = normals(V, T)[T].mean(1); N_ /= np.linalg.norm(N_, axis=1)[:, None]+1e-9; cut = np.ones(len(T), bool)
            for o in ((0, 0, 0), (0, -.05, 0), (.045, 0, 0), (-.045, 0, 0), (0, 0, .03), (0, 0, -.03)): cut &= np.array([cv.ray_cast((p+o-n*.012).tolist(), n.tolist(), .085)[0] is not None for p, n in zip(c, N_)])
            if s[0] != 'shirt': cut |= (c[:, 1] > 1.335) & (c[:, 2] < (.05 if s[0] == 'strap' else .0))
            log('under the cape', s[0], int(cut.sum()), len(T)); S[i] = (*s[:2], T[~cut], s[3][~cut], *s[4:])
    if SP.BRAID and SP.WEAR != 6:                                # the braid lies on top of what is worn on the back
        i = [s[0] for s in S].index('hair'); h = S[i]; V = h[1].copy(); ov = Cast(*[(s[1], s[2]) for s in S if s[0] in ('cape', 'cowl', 'collar', 'roll', 'rollb', 'pack', 'plates')]); lo = V[:, 1] < 1.60; ys = np.arange(.9, 1.64, .012); z0 = []
        for y in ys: q = [ov(np.array([x, y, .03]), np.array([0, 0, -1.]), .36) for x in (-.02, 0, .02)]; b_ = V[lo & (np.abs(V[:, 1]-y) < .012) & (V[:, 2] < -.03)]; f_ = b_[:, 2].max() if len(b_) else -.1; z0.append(max([0]+[v-(.03-f_)+.004 for v in q if v]))
        z0 = np.array(z0); z0 = np.array([z0[max(0, j-4):j+5].max() for j in range(len(z0))]); z0 = np.convolve(np.pad(z0, 4, 'edge'), np.ones(9)/9, 'valid'); V[:, 2] -= np.interp(V[:, 1], ys, z0)*SP.ss(-.02, -.06, h[1][:, 2])*SP.ss(1.625, 1.555, V[:, 1]); S[i] = (*h[:1], V, *h[2:])
    for nm, V, T, U, w, kind, *own in S:
        u = np.unique(T); r = np.full(len(V), -1); r[u] = np.arange(len(u)); V, T, w = V[u], r[T], w[u]; N = normals(V, T); G['O'].append(own[0][u] if own and own[0] is not None else None)
        if nm in SP.LESS:                                    # fewer triangles where nobody looks closely
            me = bpy.data.meshes.new(nm); me.from_pydata(V.tolist(), [], T.tolist()); me.uv_layers.new(name='u').uv.foreach_set('vector', U.reshape(-1).astype('f')); o = bpy.data.objects.new(nm, me); sc.collection.objects.link(o); vg = o.vertex_groups.new(name='d'); im = SP.imp(V)
            for v in np.unique(im): vg.add(np.where(im == v)[0].tolist(), float(v), 'REPLACE')
            md = o.modifiers.new('d', 'DECIMATE'); md.ratio = SP.LESS[nm]; md.vertex_group = 'd'; md.vertex_group_factor = 1.; bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='d'); me = o.data; me.calc_loop_triangles(); V2 = np.array([v.co[:] for v in me.vertices]); T2 = np.array([t.vertices[:] for t in me.loop_triangles]); L2 = np.array([t.loops[:] for t in me.loop_triangles]); uu = np.empty(len(me.loops)*2, 'f'); me.uv_layers[0].uv.foreach_get('vector', uu); U = uu.reshape(-1, 2)[L2]; d, i = cKDTree(V).query(V2); w, N, V, T = w[i], N[i], V2, T2; bpy.data.objects.remove(o)
        log(nm, len(T)); G['V'].append(V); G['T'].append(T+n); G['U'].append(U); G['W'].append(w); G['K'] += [kind]*len(T); G['G'] += [nm]*len(V); G['N'].append(N); n += len(V)
    V, T, U, w, N = (np.concatenate(G[q]) for q in 'VTUWN'); VM = V; V = SP.BEND.to_own(VM); N = np.concatenate([normals(V[a:b], t-a) if o_ is None else o_ for o_, a, b, t in zip(G['O'], np.cumsum([0]+[len(x) for x in G['V']])[:-1], np.cumsum([len(x) for x in G['V']]), G['T'])]); K = np.array(G['K']); o = [SP.K['skin']] ; log('all', len(V), len(T))
    # one new atlas for everything
    me = bpy.data.meshes.new('low'); me.from_pydata(np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1).tolist(), [], T.tolist()); me.shade_smooth(); low = bpy.data.objects.new('low', me); sc.collection.objects.link(low); bpy.context.view_layer.objects.active = low; low.select_set(True); assert len(me.polygons) == len(T); me.uv_layers.new(name='a')
    # keep the cut of the base meshes, unwrap the rest by angle
    own = np.isin(K, SP.UNCUT) & ~(np.isin(K, [SP.K["drape"], SP.K["band"]]) & (np.ptp(U, axis=(1, 2)) > 0)); me.polygons.foreach_set('select', own); bpy.ops.object.mode_set(mode='EDIT'); bpy.context.tool_settings.mesh_select_mode = (False, False, True); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0., area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT'); uv = np.empty(len(T)*6, 'f'); me.uv_layers['a'].uv.foreach_get('vector', uv); uv = uv.reshape(-1, 3, 2).astype(float); uv[~own] = U[~own]+K[~own][:, None, None]*3.
    import scipy.sparse as sp; key = np.unique(np.c_[T.reshape(-1, 1), np.round(uv.reshape(-1, 2), 5)], axis=0, return_inverse=True)[1].reshape(-1, 3); nc, lab = sp.csgraph.connected_components(sp.coo_matrix((np.ones(2*len(T)), (np.r_[key[:, 0], key[:, 1]], np.r_[key[:, 1], key[:, 2]])), (key.max()+1,)*2), directed=False); isl = lab[key[:, 0]]
    sh = np.isin(K, SP.SHARE)
    ar = .5*np.linalg.norm(np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]), axis=1); e1, e2 = uv[:, 1]-uv[:, 0], uv[:, 2]-uv[:, 0]; ua = .5*np.abs(e1[:, 0]*e2[:, 1]-e1[:, 1]*e2[:, 0]); s = np.sqrt(np.bincount(isl, ar, nc)/np.maximum(np.bincount(isl, ua, nc), 1e-12)); bo = np.bincount(isl, SP.boost(V[T].mean(1), K), nc)/np.bincount(isl, minlength=nc); 
    for q_ in SP.SHARE: g = np.unique(isl[K == q_]); s[g] = np.median(s[g])*(8 if q_ == SP.K['fur'] else 1.6) if len(g) else 0    # one picture for all of them, a little larger
    uv *= (s*bo)[isl][:, None, None]; uv += np.stack([isl % 211, isl//211], -1)[:, None]*3. if sh.any() else (isl % 97)[:, None, None]*3.
    for q_ in SP.SHARE: g = K == q_; uv[g] = U[g]*np.median((s*bo)[isl[g]])+[-9.-3*q_, -9.] if g.any() else 0
    me.uv_layers['a'].uv.foreach_set('vector', uv.reshape(-1).astype('f')); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, rotate_method='ANY', scale=True, margin_method='FRACTION', margin=.0014, merge_overlap=bool(sh.any()), shape_method='CONCAVE' if os.environ.get('FINE') else 'AABB'); bpy.ops.object.mode_set(mode='OBJECT'); uv = np.empty(len(T)*6, 'f'); me.uv_layers['a'].uv.foreach_get('vector', uv); uv = uv.reshape(-1, 3, 2); log('islands', nc, 'used', round(float(np.abs((uv[:, 1, 0]-uv[:, 0, 0])*(uv[:, 2, 1]-uv[:, 0, 1])-(uv[:, 1, 1]-uv[:, 0, 1])*(uv[:, 2, 0]-uv[:, 0, 0])).sum()/2), 2))
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = .35; mat = bpy.data.materials.new('b'); mat.use_nodes = True; me.materials.append(mat); tn = mat.node_tree.nodes.new('ShaderNodeTexImage'); mat.node_tree.nodes.active = tn; im = bpy.data.images.new('ao', TS//2, TS//2, float_buffer=True, is_data=True); tn.image = im; bpy.ops.object.bake(type='AO', margin=0); a = np.empty((TS//2)**2*4, 'f'); im.pixels.foreach_get(a); log('ao')
    np.savez(W+'/raw.npz', VM=VM, V=V, T=T, U=U, K=K, N=N, uv=uv, ao=a.reshape(TS//2, TS//2, 4)[..., 0], W=w.astype('f'), G=np.array(G['G']))
def stage_paint():
    from PIL import Image; from scipy.ndimage import distance_transform_edt, zoom, map_coordinates; D = np.load(W+'/raw.npz'); V, T, U, K, N, uv = (D[q] for q in ('V', 'T', 'U', 'K', 'N', 'uv')); n = TS; tid = np.full((n, n), -1, 'i4'); B = np.zeros((n, n, 3), 'f'); q = uv.astype(float)*n-.5
    for i in range(len(T)):
        a, b, c = q[i]; x0, y0 = np.maximum(np.floor(q[i].min(0)).astype(int), 0); x1, y1 = np.minimum(np.ceil(q[i].max(0)).astype(int)+1, n); d = (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d) < 1e-9 or x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); w1 = ((X-a[0])*(c[1]-a[1])-(Y-a[1])*(c[0]-a[0]))/d; w2 = ((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))/d; w0 = 1-w1-w2; h = (w0 > -.02) & (w1 > -.02) & (w2 > -.02); tid[y0:y1, x0:x1][h] = i; B[y0:y1, x0:x1][h] = np.stack([w0, w1, w2], -1)[h]
    M = tid >= 0; t = tid[M]; b = np.clip(B[M], 0, 1); b /= b.sum(1)[:, None]; SP.frame_of(SP.PLAN); P = np.einsum('nij,ni->nj', D['VM'][T[t]], b).astype('f'); Nn = nrm(np.einsum('nij,ni->nj', N[T[t]], b)); u = np.einsum('nij,ni->nj', U[t], b); k = K[t]; ao = np.clip(zoom(D['ao'], n/D['ao'].shape[0], order=1), 0, 1)[M]; log('texels', len(P))
    # tangents of the base textures
    e1, e2 = V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]; d1, d2 = U[:, 1]-U[:, 0], U[:, 2]-U[:, 0]; det = d1[:, 0]*d2[:, 1]-d1[:, 1]*d2[:, 0]; det = np.where(np.abs(det) < 1e-12, 1, det); tx = nrm((e1*d2[:, 1:]-e2*d1[:, 1:])/det[:, None])[t]; ty = nrm((e2*d1[:, :1]-e1*d2[:, :1])/det[:, None])[t]
    def tex(name, uv, lin=True):
        a = np.asarray(Image.open(f'{MHC}/textures/{name}').convert('RGBA'), 'f')/255; h, w = a.shape[:2]; x, y = np.clip(uv[:, 0], 0, 1)*(w-1), np.clip(1-uv[:, 1], 0, 1)*(h-1); r = np.stack([map_coordinates(a[..., i], [y, x], order=1, mode='nearest') for i in range(4)], 1)
        if lin: r[:, :3] = np.where(r[:, :3] < .04045, r[:, :3]/12.92, ((r[:, :3]+.055)/1.055)**2.4)
        return r
    col, ro = np.zeros((len(P), 3), 'f'), np.full(len(P), .7, 'f'); nn = Nn.copy()
    for v in np.unique(K):
        s = k == v
        if not s.any(): continue
        c, r, tn, h = SP.dye(int(v), P[s], Nn[s], u[s], tex)
        if tn is not None: q_ = nrm(tx[s]*tn[:, :1]+ty[s]*tn[:, 1:2]+Nn[s]*tn[:, 2:]); nn[s] = q_
        if h is not None:                                    # relief from a height function of the position
            e = .0006; a = nrm(np.cross(nn[s], [.31, .87, .39])); b_ = np.cross(nn[s], a); h0 = h(P[s]); g = lambda ax: ((h(P[s]+ax*e)-h0)/e)[:, None]; nn[s] = nrm(nn[s]-a*np.clip(g(a), -1.2, 1.2)-b_*np.clip(g(b_), -1.2, 1.2))
        col[s] = c; ro[s] = r; log('dye', v)
    sh = np.isin(k, SP.SHARE); nn[sh] = 0; ao[sh] = 1; col *= (SP.shade(k, ao))[:, None]; idx = distance_transform_edt(~M, return_distances=False, return_indices=True)
    def save(v, name): a = np.zeros((n, n)+v.shape[1:], 'f'); a[M] = v; a = a[idx[0], idx[1]][::-1]; Image.fromarray((np.clip(a, 0, 1)*255+.5).astype(np.uint8)).save(f'{W}/{name}.png')
    s = np.clip(col, 0, 1); save(np.where(s < .0031308, s*12.92, 1.055*s**(1/2.4)-.055), 'albedo'); save(nn*.5+.5, 'normal'); save(np.clip(ro, .05, 1), 'rough'); log('painted')
def stage_rig():
    D = np.load(W+'/raw.npz'); B = SP.bones(); names = list(B); ix = {n: i for i, n in enumerate(names)}; w = D['W'].astype(float); V, T = D['V'], D['T']; w = SP.soften(w, V, names); w, sw = sway(w, V, D['VM'], D['G'], names, SP.WEAR, SP.BRAID, SP.WOMAN and SP.WEAR == 3); [B.__setitem__(names[s['b']], ('hips', s['piv'], None, 0)) for s in sw]; json.dump([{k: v for k, v in s.items() if k != 'piv'} for s in sw], open(W+'/sway.json', 'w')); o4 = np.argsort(-w, 1)[:, :4]; w4 = np.take_along_axis(w, o4, 1); w4 /= w4.sum(1)[:, None]
    np.savez(W+'/skin.npz', idx=o4, w=w4, names=names, parent=[ix.get(B[n][0], -1) for n in names], head=[B[n][1] for n in names]); team = np.zeros(len(V)); team[T[D['K'] == 0]] = 240; team[T[np.isin(D['K'], [SP.K['hair'], SP.K['scalp']])]] = 230; team[T[np.isin(D['K'], SP.TEAM)]] = 250; team[T[np.isin(D['K'], [SP.K[q] for q in ('fur', 'furb', 'tooth', 'gold', 'lens', 'feather', 'metal')])]] = 235; np.save(W+'/team.npy', team)
    np.savez(W+'/low.npz', V=V, tri=T, uv=D['uv'], nrm=D['N'][T], kind=D['K'], nskin=len(V)); log('bones', len(names)); assert len(names) <= 45
if __name__ == '__main__':
    for s in ST: globals()['stage_'+s]()
