"""bones for what hangs free: panels of a skirt, a cape, the long end of a shawl, braid, ends of the headband.
Each one keeps what its cloth did so far (base: how it follows hips, thighs, back) and the game lets it swing round its upper edge (tools/gestalt/schwung.js)"""
import numpy as np
from common import ss
# the kinds (weight, wind, limits) are in the game: SWAY in tools/gestalt/schwung.js
SK = {4: ('skirt', 'hem', 'hemf'), 5: ('skirt',), 6: ('skirt',), 7: ('tasset', 'feather', 'apron', 'apronb')}
def sway(w, V, VM, tag, names, WEAR, BRAID, PONY):
    x, y, z = VM.T; n0 = len(names); out, cols = [], []; an = np.arctan2(x, z); left = np.ones(len(V))      # what is still held by the old bones
    def add(k, kind, m, n, top, base=None):
        """m: how much of each point belongs to it, top: where it hangs"""
        q = m > .02; lo = np.quantile(y[q & (m > .5)], .08); e = q & (y < lo+.03) & (m > .5); tip = V[e].mean(0); h = q & (np.abs(y-top) < .05); piv = np.average(V[h], axis=0, weights=m[h]+1e-3) if h.any() else tip+[0, top-lo, 0]; piv[1] = V[q][np.argmin(np.abs(y[q]-top)), 1]
        if base is None: a = (w*(m**2)[:, None]).sum(0); o = np.argsort(-a)[:4]; o = o[a[o] > .04*a.sum()]; base = [[int(i), round(float(a[i]/a[o].sum()), 3)] for i in o]
        out.append(dict(b=n0+len(out), base=base, n=n, piv=piv, tip=np.round(tip, 4).tolist(), k=kind)); names.append('sw_'+k); cols.append(m); return n0+len(out)-1
    def chain(k, kind, q, top, mid, n, m, wide=.05):
        """two links, the second hangs on the first"""
        t = ss(mid+wide, mid-wide, y); i = add(k+'1', kind, m*(1-t), n, top); add(k+'2', kind, m*t, n, mid, [[i, 1.]])
    back = [0, 0, -1]
    if WEAR in SK:
        q = np.isin(tag, SK[WEAR]) & (y < 1.02); top = .985; bot = y[q].min(); h = .7071; f = ss(-.085, .085, z); m = q*ss(.0, .42 if WEAR == 7 else .6+.3*(1-f)*(WEAR == 4), (top-y)/(top-bot))          # the heavy coat bends over a longer way behind
        b_ = .075+.05*(1-f); r_ = ss(-1, 1, x/b_); S = [r_*f, (1-r_)*f, r_*(1-f), (1-r_)*(1-f)]; c = [('fl', [h, 0, h]), ('fr', [-h, 0, h]), ('bl', [h, 0, -h]), ('br', [-h, 0, -h])]       # each quarter goes with its own thigh
        if WEAR == 7: f = np.isin(tag, ('apron', 'apronb')); S = [s*~f for s in S]+[f*1.]; c.append(('ap', [0, 0, 1]))                # the apron moves as one
        for (k, n), s in zip(c, S): add('sk'+k, 'scale' if WEAR == 7 else 'coat' if WEAR == 4 else 'skirt', m*s, n, top)
    if WEAR == 6:                                            # cape: the upper part as one, below it the left and the right half, so that it can fold
        q = np.isin(tag, ('cape', 'capeb')); m = q*ss(.02, -.09, z)*ss(1.33, 1.12, y); t = ss(1.09, .87, y); r_ = ss(-.08, .08, x); i = add('cp1', 'cape', m*(1-t), back, 1.30)
        for k, s in (('l', r_), ('r', 1-r_)): add('cp2'+k, 'cape', m*t*s, back, .98, [[i, 1.]])
    if WEAR == 5:
        q = tag == 'tailc'; add('tc', 'tailc', q*ss(1.36, 1.06, y), [0, 0, 1], 1.34); q = tag == 'cape'; f = ss(1.44, 1.22, y)*ss(.05, -.06, z); add('sh', 'shawl', q*f, back, 1.43)
    BRAID = BRAID and WEAR != 6                              # under the hood there is none
    if BRAID or PONY:
        q = (tag == 'hair') & (z < -.03) & (np.abs(x) < .055); lo = y[q].min()
        if PONY: add('br1', 'braid', q*ss(1.585, 1.49, y), back, 1.60)
        else: m = q*ss(1.56, 1.45, y); chain('br', 'braid', q, 1.55, (1.53+lo)/2, back, m)
    t = tag == 'tail'
    if t.any(): add('tl', 'band', t*ss(y[t].max()-.005, y[t].min()+.02, y), back, y[t].max())
    if not out: return w, []
    C = np.stack(cols, 1); r = np.clip(1-C.sum(1), 0, 1); assert len(names) <= 45, names; return np.c_[w*r[:, None], C], out
pi = np.pi
