"""Recovery crawler (F13), radio mast (F14), drone (F15) and brood nest (G07): python build.py <folder of the sheets> <assets>
Writes assets/geraete.js and geraete-klein.js: one picture with the straight-on views of the sheets and the outlines of the nest.
The bodies themselves are built in index.html (geraetMesh): every face takes its colours from the view that looks straight at it."""
import sys, io, json, base64, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S, A = sys.argv[1:3]
# name, sheet, box in pixels of the 1680 wide sheet, place in the picture (made for 1640 x 1000), scale, cut out?
V = [('side', 'F13', 20, 8, 840, 342, 0, 0, 1, 1), ('front', 'F13', 905, 8, 1250, 342, 830, 0, 1, 0), ('rear', 'F13', 1310, 8, 1640, 342, 1185, 0, 1, 0), ('top', 'F13', 890, 380, 1645, 642, 0, 344, 1, 0), ('tread', 'F13', 1566, 246, 1618, 328, 1530, 0, 1, 0),
     ('nfront', 'G07', 16, 12, 552, 314, 765, 344, 1, 0), ('nside', 'G07', 16, 366, 430, 578, 0, 608, 1, 0), ('nback', 'G07', 886, 370, 1314, 580, 424, 650, .8, 0),
     ('tower', 'F14', 1268, 86, 1456, 526, 1305, 344, 1, 1), ('ladder', 'F14', 622, 96, 790, 526, 1496, 344, .85, 1), ('star', 'F14', 1456, 18, 1650, 164, 770, 650, 1, 1), ('dish', 'F14', 410, 124, 494, 205, 968, 650, 1, 0), ('box', 'F14', 1508, 466, 1580, 526, 1056, 650, 1, 0), ('panel', 'F14', 1476, 308, 1506, 402, 1132, 650, 1, 0), ('locker', 'F14', 1106, 442, 1168, 506, 1168, 650, 1, 0), ('foot', 'F14', 1312, 499, 1410, 521, 968, 760, 1, 0),
     ('dside', 'F15', 84, 418, 352, 524, 0, 826, 1, 1), ('dfront', 'F15', 612, 426, 734, 526, 272, 826, 1, 0), ('dtop', 'F15', 1424, 366, 1532, 568, 398, 826, .85, 1), ('ring', 'F15', 1300, 362, 1434, 494, 494, 826, 1, 1), ('rim', 'F15', 24, 448, 152, 470, 632, 826, 1, 0)]
T, H = 1640, 1000; B = np.zeros((H, T, 4), np.float32); out = {}; hull = {}; box = {}
for n, sh, x0, y0, x1, y1, X, Y, f, cut in V:
    im = Image.open(f'{S}/{sh}.png').convert('RGB'); k = im.width/1680; q = np.asarray(im).copy(); q[:int(72*k), :int(140*k)] = np.median(q[2:8].reshape(-1, 3), 0); im = Image.fromarray(q); a = np.asarray(im.crop([round(v*k) for v in (x0, y0, x1, y1)]).resize((round((x1-x0)*f), round((y1-y0)*f)), Image.LANCZOS)).astype(np.float32)/255
    bg = np.median(np.concatenate([a[:4].reshape(-1, 3), a[:, :3].reshape(-1, 3)]), 0); g = a.mean(2); ch = np.abs((a-g[..., None])-(bg-bg.mean())).max(2); grey = (np.abs(g-bg.mean()) < .075) & (ch < .035) | (ch < .03) & (g > .5) & (g < bg.mean()) & (np.arange(a.shape[0])[:, None] > a.shape[0]*.93)
    if n == 'ring': grey = (g > .42) & (ch < .05)
    grey = nd.binary_opening(grey, iterations=1); lab, c = nd.label(grey); z = nd.sum(grey, lab, range(1, c+1)); air = np.isin(lab, [i+1 for i in range(c) if z[i] > 60]); ob = ~nd.binary_dilation(air, iterations=1) if n != 'star' else ~air; lab, c = nd.label(ob); z = nd.sum(ob, lab, range(1, c+1)); ob = np.isin(lab, [i+1 for i in range(c) if z[i] > 150])
    if n in ('dish', 'box', 'panel', 'locker', 'foot', 'rim', 'tread'): ob[:] = True      # cut from the middle of a part
    i = nd.distance_transform_edt(~nd.binary_erosion(ob, border_value=1)[:] if ob.all() else ~nd.binary_erosion(ob, iterations=1), return_distances=False, return_indices=True); a = a[i[0], i[1]]; h, w = g.shape      # the colour runs on beyond the edge
    assert X+w <= T and Y+h <= H and not B[Y:Y+h, X:X+w, 3].any(), n; B[Y:Y+h, X:X+w, :3] = a; B[Y:Y+h, X:X+w, 3] = np.clip(nd.gaussian_filter(ob.astype(np.float32), .7), 0, 1) if cut else 1
    out[n] = [x0, y0, round(X/T, 5), round(Y/H, 5), f/T, f/H]; box[n] = [x0, y0, x1, y1]
    if n[0] == 'n':
        t = np.where(ob.any(0), ob.argmax(0), h); t = nd.median_filter(t, 15); xs = np.where(t < h-3)[0]; q = np.interp(np.linspace(xs.min(), xs.max(), 41), np.arange(w), (h-t)/(h-t.min())); hull[n] = [round(float(v), 3) for v in q]; out[n] += [x0+xs.min()/f, x0+xs.max()/f, y0+t.min()/f, y1]
i = nd.distance_transform_edt(~(B[..., :3].sum(2) > 0), return_distances=False, return_indices=True); B[..., :3] = B[i[0], i[1], :3]; im = Image.fromarray((np.clip(B, 0, 1)*255).astype(np.uint8))
for f, s in (('geraete', (2048, 1024)), ('geraete-klein', (1024, 512))):
    b = io.BytesIO(); im.resize(s, Image.LANCZOS).save(b, 'WEBP', quality=86, method=6, exact=True); open(f'{A}/{f}.js', 'w').write('// built by tools/geraete/build.py\nwindow.TK_GERAET='+json.dumps({'v': out, 'b': box, 'h': hull, 't': 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()}, separators=(',', ':'), default=float)+';\n'); print(f, os.path.getsize(f'{A}/{f}.js')//1024, 'KB')
v = Image.new('RGBA', (T, H), (60, 90, 240, 255)); v.alpha_composite(im); v.convert('RGB').save('/tmp/w/ger.jpg')
