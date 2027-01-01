"""Stage 2: scales, colour, roughness and normals per texel. python paint.py <work dir> -> albedo.png, normal.png (game space), rough.png"""
import sys, time, numpy as np
from multiprocessing import Pool
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt, zoom
from PIL import Image
import skin, blatt; from skin import ss, noise, fbm, mirror
from sculpt import EYE, EYE_R, UP_LIP, LO_LIP
W = sys.argv[1]; t0 = time.time(); log = lambda *a: print(*a, round(time.time()-t0, 1), flush=True)
nrm = lambda v: v/np.maximum(np.linalg.norm(v, axis=1), 1e-9)[:, None]
def seeds(H, rng):
    """Scale centres: spread over the skin with a local radius, then evened out."""
    P, T = H['P'], H['T']; a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; area = .5*np.linalg.norm(np.cross(b-a, c-a), axis=1)
    def pick(w, n): i = rng.choice(len(T), n, p=w/w.sum()); u, v = rng.random((2, n, 1)); f = u+v > 1; u = np.where(f, 1-u, u); v = np.where(f, 1-v, v); return (a[i]+(b[i]-a[i])*u+(c[i]-a[i])*v).astype('f')
    r = skin.scale_size((a+b+c)/3); w = area/(r*r*3.0); S = pick(w, int(w.sum())); Q = pick(w, len(S)*9)
    for _ in range(5): _, i = cKDTree(S).query(Q, workers=4); n = np.maximum(np.bincount(i, minlength=len(S)), 1); M = np.stack([np.bincount(i, Q[:, k], len(S)) for k in range(3)], 1)/n[:, None]; S = np.where((np.bincount(i, minlength=len(S)) > 0)[:, None], M, S)
    return S.astype('f')
def work(a):
    P, N, ao = a; n = len(P); R = skin.scale_size(P)[:, None]; dd, ii = tree.query(P, k=4); rnd = RND[ii[:, 0]]; c0 = SEED[ii[:, 0]]; h = np.zeros(n); G = np.zeros((n, 3)); b0 = np.full(n, 9.)
    for k in (1, 2, 3):                                    # exact distance to the borders with the neighbouring scales
        D = SEED[ii[:, k]]-c0; L = np.linalg.norm(D, axis=1)+1e-9; b = (dd[:, k]**2-dd[:, 0]**2)/(2*L); s = np.maximum(b0-b, 0); m = b < b0; b0 = np.where(m, b, b0); G = np.where(m[:, None], -D/L[:, None], G)
    t = np.clip(b0/(R[:, 0]*.62), 0, 1); hp = 1.7*(1-t)*np.exp(-t*1.1)                                  # steep rim, domed top
    keep = np.ones(n); a_ = mirror(P); eye = np.linalg.norm(a_-np.array(EYE), axis=1); keep *= ss(EYE_R*1.03, EYE_R*1.35, eye)*.75+.25
    tilt = noise(P*330)[:, None]*nrm(np.stack([noise(P*260+q) for q in (1, 40, 80)], 1)+1e-6)*.24      # fine grain inside each scale
    x, y, z = a_.T; up = np.interp(z, *np.array(UP_LIP)[:, [2, 1]].T); lo = np.interp(z, *np.array(LO_LIP)[::1][:, [2, 1]].T); wx = np.interp(z, *np.array(UP_LIP)[:, [2, 0]].T); wl = np.interp(z, *np.array(LO_LIP)[:, [2, 0]].T)
    f = np.clip((up-y)/np.maximum(up-lo, .004), 0, 1); mouth = ss(1.165, 1.185, z)*(x < (wx*(1-f)+wl*f)-.0035)*ss(up+.010, up+.0045, y*1.0)*ss(lo-.0115, lo-.006, y)
    mouth = mouth*np.where(y > (up+lo)/2, 1-ss(1.650, 1.662, z), 1-ss(1.612, 1.624, z)); mouth = np.where((y < up-.002) & (y > lo+.002) & (x < (wx*(1-f)+wl*f)-.001) & (z > 1.17) & (z < 1.612), 1, mouth)
    amp = .22*keep*(1-mouth); T = G*(hp*amp)[:, None]+tilt*(.55*(1-mouth*.6))[:, None]+blatt.relief(P, N)*(1-mouth)[:, None]; T -= N*(T*N).sum(1)[:, None]; M = nrm(N-T)
    col = blatt.colour(P, N, rnd, skin.paint(P, N, rnd.astype(float))); col = col*(1-.34*ss(1.10, 1.18, z)*ss(.0, .03, up-y))[:, None]; cav = 1-.35*(1-ss(0, .30, t)); lipz = np.maximum(np.exp(-((y-up)/.007)**2)*(x > wx-.006), np.exp(-((y-lo)/.007)**2)*(x > wl-.006))*ss(1.17, 1.2, z)*(z < 1.67); col = col*(1-.35*lipz)[:, None]
    rough = .50+.10*fbm(P*9, 2)+.12*(1-cav)-.06*(rnd-.5)-.16*(eye < EYE_R*1.35); col = col*(.50+.50*cav*keep+.5*(1-keep))[:, None]
    gum = np.array([.250, .062, .055])*(1+.5*fbm(P*60, 2))[:, None]; deep = 1-.45*ss(1.36, 1.17, z); gum = gum*deep[:, None]; col = col+(gum-col)*mouth[:, None]; rough = rough+(.24-rough)*mouth
    return (col*(.30+.70*ao**1.25)[:, None]).astype('f'), M.astype('f'), rough.astype('f')
def extra(P, N, k):
    n1 = fbm(P*70, 2); a = mirror(P); x, y, z = a.T; col = np.zeros((len(P), 3)); r = np.full(len(P), .3)
    lipd = np.where(y > np.interp(z, [1.17, 1.65], [1.421, 1.366]), np.interp(z, *np.array(UP_LIP)[:, [2, 1]].T)-y, y-np.interp(z, *np.array(LO_LIP)[:, [2, 1]].T)); t = ss(.002, .020, lipd)[:, None]
    col = np.where((k == 1)[:, None], np.array([.34, .22, .095])*(1-t)+np.array([.60, .50, .33])*t, col); col = np.where((k == 1)[:, None], col*(1+n1*.5)[:, None], col)
    cl = np.array([.040, .031, .025])*(1+fbm(P*[260, 60, 60], 2)*1.6)[:, None]; tip = ss(.55, .0, np.clip(y/.12, 0, 1))[:, None]*.02; col = np.where((k == 2)[:, None], cl+tip, col)
    col = np.where((k == 4)[:, None], np.array([.36, .100, .090])*(1+.6*fbm(P*90, 3))[:, None], col); r = np.where(k == 4, .22, np.where(k == 2, .34, .26))
    e = nrm(a-np.array(EYE)); ax = nrm(np.array([[.955, .06, .29]]))[0]; u = e@ax; v = np.array([0, 1., 0]); v = v-ax*(v@ax); v /= np.linalg.norm(v); s = np.cross(ax, v); p, q = e@s, e@v; rr = np.hypot(p, q); ang = np.arctan2(q, p)
    iris = np.array([.56, .27, .022])*(1-ss(.34, .60, rr)[:, None]*.62)*(1+.55*noise(np.stack([np.cos(ang)*7, np.sin(ang)*7, rr*3], 1)))[:, None]; iris = iris+(np.array([.9, .62, .12])-iris)*np.exp(-((rr-.24)/.06)**2)[:, None]*.5
    pup = 1-ss(.055, .085, np.abs(p)*(1+1.2*(q/.52)**2)+np.maximum(np.abs(q)-.46, 0)); c = iris*(1-pup)[:, None]+.003; c = c*(1-ss(.60, .70, rr)[:, None]*.94); return np.where((k == 3)[:, None], c, col), np.where(k == 3, .06, r)
if __name__ == '__main__':
    H = np.load(W+'/high.npz'); B = np.load(W+'/bake.npz'); L = np.load(W+'/low.npz'); rng = np.random.default_rng(11)
    blatt.sheets(); SEED = seeds(H, rng); RND = rng.random(len(SEED)); tree = cKDTree(SEED); log('scales', len(SEED))
    aL = B['aL'] > .5; n = aL.shape[0]; pL, nL = B['posL'][aL], nrm(B['nrmL'][aL]); pH, nH = B['posH'][aL], nrm(B['nrmH'][aL]); hit = (B['aH'][aL] > .5) & (np.linalg.norm(pH-pL, axis=1) < .02) & ((nH*nL).sum(1) > .1)
    ao = np.clip(zoom(B['ao'].astype('f'), n/B['ao'].shape[0], order=1), 0, 1)[aL]
    # triangle kind per texel: nearest extras vertex decides
    V, tri, kd = L['V'], L['tri'], L['kind']; ex = kd > 0; ev = np.unique(tri[ex]); vk = np.zeros(len(V), int); vk[tri[ex].ravel()] = np.repeat(kd[ex], 3); uvm = np.zeros((n, n), np.uint8)
    from PIL import ImageDraw; im = Image.new('L', (n, n)); D = ImageDraw.Draw(im); uv = L['uv']*n-.5
    for q in np.where(ex)[0]: D.polygon([tuple(p) for p in uv[q]], fill=int(kd[q]))
    k = np.asarray(im)[aL]; P = np.where(hit[:, None], pH, pL); N = np.where(hit[:, None], nH, nL); sk = k == 0; log('texels', len(P), 'skin', sk.sum(), 'missed', (~hit & sk).mean())
    m = max(8, sk.sum()//150000); C = [x for x in zip(np.array_split(P[sk], m), np.array_split(N[sk], m), np.array_split(ao[sk], m))]
    with Pool(4) as p: R = p.map(work, C, 1)
    col = np.zeros((len(P), 3), 'f'); nn = nL.astype('f').copy(); ro = np.zeros(len(P), 'f'); col[sk], nn[sk], ro[sk] = (np.concatenate([r[i] for r in R]) for i in range(3)); log('painted')
    c, r = extra(pL[~sk], nL[~sk], k[~sk]); aoe = np.where(k[~sk] == 3, .35+.65*ao[~sk], .45+.55*ao[~sk]); col[~sk] = c*aoe[:, None]; ro[~sk] = r
    idx = distance_transform_edt(~aL, return_distances=False, return_indices=True)
    def save(v, name): a = np.zeros((n, n)+v.shape[1:], 'f'); a[aL] = v; a = a[idx[0], idx[1]][::-1]; Image.fromarray((np.clip(a, 0, 1)*255+.5).astype(np.uint8)).save(f'{W}/{name}.png')
    s = np.clip(col, 0, 1); save(np.where(s < .0031308, s*12.92, 1.055*s**(1/2.4)-.055), 'albedo'); w = ss(.12, .40, (nn*nL).sum(1))[:, None]; nn = nrm(nL*(1-w)+nn*w).astype('f'); save(nn*.5+.5, 'normal0'); save(np.clip(ro, .05, 1), 'rough'); log('saved')
