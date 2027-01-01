"""Reads the MakeHuman base data (CC0): body mesh, shape targets, fitted clothes. Paths: MH = folder of `anny` (mpfb2), MHC = `ara3d-data/assets`."""
import gzip, json, struct, os, numpy as np
MH, MHC = os.environ.get('MH', '/tmp/mh/a/anny/data/mpfb2'), os.environ.get('MHC', '/tmp/mh/r/package/assets')
def pack(name):
    b = gzip.open(f'{MHC}/{name}.pack').read(); assert b[:4] == b'MHP1'; n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8+n]); o = 8+n; o += (-o) % 4 if False else 0
    T = dict(Uint32Array='<u4', Float32Array='<f4', Uint8Array='u1', Uint16Array='<u2', Int32Array='<i4'); base = len(b)-max(a['offset']+a['length']*np.dtype(T[a['type']]).itemsize for a in h['arrays'])
    return h['meta'], {a['name']: np.frombuffer(b, T[a['type']], a['length'], base+a['offset']) for a in h['arrays']}
def target(name):
    d = np.zeros((19158, 3)); t = [l.split()[:4] for l in gzip.open(f'{MH}/targets/{name}.target.gz', 'rt').read().split('\n') if l and l[0] != '#']
    if t: r = np.array(t, float); d[r[:, 0].astype(int)] = r[:, 1:]
    return d
def body(mix):
    """metres, feet on the ground, x to the left of the figure, z to the front"""
    m, A = pack('base'); P = A['positions'].reshape(-1, 3).astype(float); return m, A, P, sum((w*target(k) for k, w in mix.items()), P)
def fit(P, name):
    """a garment that follows the body P: points, faces (quads), corner UVs, hidden body points"""
    m, A = pack('proxies/'+name); r, w, o = A['refs'].reshape(-1, 3), A['weights'].reshape(-1, 3), A['offsets'].reshape(-1, 3); s = [abs(P[a, i]-P[b, i])/d if d else 1 for i, (a, b, d) in enumerate(m['scale'])] if m.get('scale') else [1, 1, 1]
    V = np.einsum('nij,ni->nj', P[r], w)+o*s; sz = A['faceSizes']; st = np.r_[0, np.cumsum(sz)[:-1]]; uv = A['uvs'].reshape(-1, 2); T, U = [], []
    for k, i in zip(sz, st):
        for j in range(1, k-1): q = [i, i+j, i+j+1]; T.append(A['faceVerts'][q]); U.append(uv[A['faceUVs'][q]])
    return V, np.array(T, int), np.array(U, float), A.get('deleteVerts', np.zeros(0, 'u4')), m
