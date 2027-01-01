"""Plants, corals, bones and camp gear cut out of the sheets N, G and O: python build.py <folder of the sheets> <assets> [preview.jpg]
Every object becomes a cut-out in one picture (assets/natur.js, natur-klein.js for phones) and a mesh. kind:
 x  two crossed cards, for thin plants      b  swollen body, round like the drawing is wide      bb  two bodies crosswise, for bushes of twigs and dead trees
 f  lies flat on the ground or the water, drawn from above (last number: how much the drawing is pressed together)
Boxes are in thousandths of the width of the sheet. Height (f: width) in metres."""
import sys, os, io, json, base64
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S, A = sys.argv[1:3]
I = [l.split() for l in '''
keim N05 105 60 265 182 x .45
spross N05 275 15 455 182 x .75
staude N05 455 60 640 182 x .6
taro N05 100 195 285 355 x .75
bromelie N05 290 205 480 355 x .6
klee N05 495 225 645 355 x .35
pilz1 N05 85 385 250 525 b .42
pilz2 N05 262 390 462 525 b .5
moos N05 470 400 660 527 b .34
pilz3 N05 672 388 852 525 b .34
schilf N08 80 5 238 200 x 2.4
rohr N08 403 5 552 200 x 2.3
papyrus N08 702 5 845 200 x 2.1
bluete1 N08 88 208 148 248 x .26
bluete2 N08 276 210 336 246 x .24
bluete3 N08 424 210 482 246 x .24
hyazinthe N08 10 295 190 383 x .42
blatt1 N08 14 398 130 465 f .62 1.86
blatt2 N08 140 398 240 463 f .55 1.62
blatt3 N08 252 398 352 463 f .55 1.62
blatt4 N08 363 398 466 463 f .55 1.62
kaktus1 N14 112 2 218 165 bb 4.2
kaktus2 N14 264 2 350 165 bb 4.2
kaktus3 N14 415 2 515 165 bb 4.0
kaktus4 N14 565 2 655 165 bb 4.4
kaktus5 N14 715 2 805 165 bb 3.6
tot1 N14 10 168 205 291 bb 5.2
tot2 N14 210 165 340 291 bb 5.4
tot3 N14 350 168 510 291 bb 5.0
tot4 N14 655 168 820 291 bb 5.2
busch1 N14 15 297 190 384 x 1.1
busch2 N14 205 297 335 384 x 1.0
busch3 N14 350 297 505 384 x 1.1
busch4 N14 670 297 822 384 x 1.0
gras1 N14 35 390 165 467 x .7
gras2 N14 190 390 325 467 x .65
gras3 N14 525 390 655 467 x .7
roller1 N14 40 472 160 555 bb .8
roller2 N14 350 472 492 555 bb .85
leucht1 N15 35 150 135 238 b .9
leucht2 N15 130 150 285 238 b .9
leucht3 N15 285 138 436 238 b 1.3
leucht4 N15 436 138 546 238 b .9
leucht5 N15 560 150 702 238 b .8
leucht6 N15 704 142 830 238 b .8
stein1 N15 20 362 112 455 b 1.8
stein2 N15 120 338 212 455 b 2.3
stein3 N15 230 326 342 455 b 2.5
stein4 N15 360 324 512 455 b 2.6
stein5 N15 518 330 664 455 b 2.3
stein6 N15 670 310 832 455 b 2.8
perle1 N15 20 480 115 545 b .35
perle2 N15 128 472 252 545 b .45
perle3 N15 255 456 407 545 b .6
koralle1 N16 75 5 236 90 x .75
koralle2 N16 240 5 401 90 x .75
koralle3 N16 405 5 540 90 x .7
koralle4 N16 545 5 690 90 x .7
koralle5 N16 696 5 834 90 b .6
koralle6 N16 848 5 992 90 b .6
koralle7 N16 82 92 224 177 b .7
koralle8 N16 235 96 395 177 b .6
koralle9 N16 401 96 552 177 b .6
koralle10 N16 557 96 701 177 b .6
koralle11 N16 714 90 848 177 x .9
koralle12 N16 858 90 992 177 x .9
muschel1 N16 80 181 244 250 b .16
muschel2 N16 255 183 391 250 b .15
muschel3 N16 725 183 840 250 b .13
muschel4 N16 700 252 813 319 b .10
igel N16 238 250 350 317 b .12
stern N16 390 250 505 320 f .24 1.5
taler N16 98 250 186 318 f .14 1.35
tang1 N16 10 320 191 397 x .7
tang2 N16 195 322 350 397 x .6
tang3 N16 354 322 504 397 x .5
tang4 N16 514 322 656 397 x .45
treib1 N16 8 400 179 465 b .55
treib2 N16 178 400 336 465 b .5
treib3 N16 336 406 503 465 b .45
krabbe N16 828 398 995 465 b .2
stamm1 N10 55 12 602 187 b 2.6
stamm2 N10 8 208 582 356 b 2.0
stamm3 N10 8 370 594 525 b 2.2
stumpf1 N10 605 18 808 183 b 1.5
stumpf2 N10 588 206 792 352 b 1.4
stumpf3 N10 600 370 808 522 b 1.4
falter1 N18 85 6 230 98 f .13 1
falter2 N18 232 3 354 98 f .12 1
falter3 N18 480 6 606 86 f .12 1
falter4 N18 202 90 321 173 f .11 1
falter5 N18 416 90 521 168 f .10 1
falter6 N18 524 102 604 161 f .08 1
fisch1 N18 25 397 176 475 b .14
fisch2 N18 187 394 321 473 b .13
fisch3 N18 192 474 319 534 b .09
frosch1 N18 15 297 189 387 b .12
frosch2 N18 340 300 450 380 b .07
frosch3 N18 460 308 573 383 b .07
laterne G13 66 2 122 106 b .36
seil G13 534 16 607 93 b .12
rolle G13 24 116 180 198 b .28
topf G13 520 104 610 202 b .30
flasche G13 528 205 612 324 b .26
waechter G14 518 84 734 243 b 2.6
schale G14 766 247 847 307 b 1.1
schaedel O17 12 383 246 552 b 1.9
wirbel O17 256 406 537 532 b .8
rippen O17 520 390 780 552 b 2.0
ammonit O17 798 390 988 546 b 1.3
totem O13 496 353 602 546 b 4.2
thron O18 772 356 980 549 b 3.4
kabel O03 278 409 524 556 f 1.3 1.75
sack O03 536 420 800 546 b .34
lampe O03 838 393 975 560 bb 2.3
knochen O04 482 410 750 552 b 1.1
basalt O11 12 397 212 554 b 3.0
glut O11 440 429 624 544 b .9
brocken O11 796 421 995 540 b 1.3
relief O15 470 385 704 549 b 2.0
saeule O15 54 372 150 556 b 3.6
femur G10 782 11 974 83 b .28
ei1 G08 108 4 266 173 b .5
ei2 G08 322 4 482 173 b .5
ei3 G08 530 4 690 173 b .5
ei4 G08 742 4 905 173 b .5
schlupf G08 22 180 172 300 b .42
'''.strip().split('\n')]
sheets = {}; W = 1680


def sheet(n):
    if n not in sheets: im = Image.open(f'{S}/{n}.png').convert('RGB'); sheets[n] = np.asarray(im.resize((W, round(im.height*W/im.width)), Image.LANCZOS)).astype(np.float32)/255
    return sheets[n]


def cut(n, b, kind, name):
    """colour and mask of the object in the box: everything that is not the grey ground or a soft shadow on it"""
    a = sheet(n); x0, y0, x1, y1 = [int(v*W/1000) for v in b]; a = a[max(0, y0):y1, max(0, x0):x1]; h, w = a.shape[:2]
    rim = np.concatenate([a[:6].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)]); m = rim.mean(1); bg = np.median(rim[np.abs(m-np.median(m)) < .05], 0)
    g = a.mean(2); r = g/bg.mean(); chroma = np.abs((a-g[..., None])-(bg-bg.mean())).max(2); rough = np.sqrt(np.maximum(nd.uniform_filter(g*g, 5)-nd.uniform_filter(g, 5)**2, 0))
    dark = bg.mean() < .4
    if dark: k = (np.abs(a-bg).max(2) > .075) | (chroma > .05)
    else: k = (chroma > .045) | (r < .60) | (r > 1.09) | ((rough > .028) & (np.abs(r-1) > .045))
    low = np.cumsum(k.any(1))/max(k.any(1).sum(), 1) > .80      # shadow that is left under the foot
    grey = (chroma < .045) & (r > .47) & (r < 1.05) & (low[:, None] | (kind == 'f')); out = ~nd.binary_fill_holes(k)
    if not dark: k &= ~nd.binary_dilation(out, iterations=9, mask=grey | out)
    k = nd.binary_closing(nd.binary_opening(k, iterations=1) | (chroma > .09) | (r < .5), iterations=1); lab, c = nd.label(k, np.ones((3, 3)))
    if c > 1:
        z = nd.sum(k, lab, range(1, c+1)); big = z.argmax()+1; F = nd.find_objects(lab); edge = lambda q: q[0].start < 3 or q[0].stop > k.shape[0]-3 or q[1].start < 3 or q[1].stop > k.shape[1]-3
        k = np.isin(lab, [i+1 for i in range(c) if i+1 == big or z[i] > max(z.max()*.012, 30) and not edge(F[i]) and z[i] < z.max()*.9])
    hole = nd.binary_fill_holes(k) & ~k; lab, c = nd.label(hole); z = nd.sum(hole, lab, range(1, c+1)) if c else []; k = k | np.isin(lab, [i+1 for i in range(c) if z[i] < (k.sum()*(.03 if name.strip('0123456789') not in ('pilz', 'leucht', 'rippen', 'topf') else .002) if kind == 'b' else 25)]); al = np.clip(nd.gaussian_filter(k.astype(np.float32), .8)*1.6-.45, 0, 1)
    ys, xs = np.where(al > .3); q = np.s_[max(0, ys.min()-2):ys.max()+3, max(0, xs.min()-2):xs.max()+3]; a, al = a[q], al[q]
    i = nd.distance_transform_edt(al < .9, return_distances=False, return_indices=True); return a[i[0], i[1]], al      # the colour runs on beyond the edge


def solid(al, kind, hm, press):
    """grid over the picture; z: half the thickness, from the distance to the edge"""
    h, w = al.shape; k = al > .45; d = nd.distance_transform_edt(np.pad(k, 1))[1:-1, 1:-1]; R = d.copy()
    for _ in range(int(d.max())): R = np.maximum(R, np.where(k, nd.maximum_filter(R, 3)-.45, 0))      # how wide the thing is hereabouts
    z = np.sqrt(np.maximum(d*(2*R-d), 0)); z = nd.gaussian_filter(z, 1.0)*k; s = hm/h; n = (15 if kind == 'bb' else 20) if w*h*s*s > 1.2 else 12; m = max(w, h)/n; nx, ny = max(3, round(w/m)), max(3, round(h/m))
    gx, gy = np.linspace(0, w-1, nx+1), np.linspace(0, h-1, ny+1); Z = nd.map_coordinates(nd.maximum_filter(z, 3), np.meshgrid(gy, gx, indexing='ij'), order=1)
    cell = [(i, j) for j in range(ny) for i in range(nx) if k[int(gy[j]):int(gy[j+1])+1, int(gx[i]):int(gx[i+1])+1].any()]
    return nx, ny, Z/max(h, 1)*.92, cell


parts = []
for name, sh, x0, y0, x1, y1, kind, hm, *r in I:
    a, al = cut(sh, [float(v) for v in (x0, y0, x1, y1)], kind, name); hm = float(hm); press = float(r[0]) if r else 1
    if kind == 'f' and press > 1: a = np.stack([nd.zoom(a[..., c], (press, 1), order=1) for c in range(3)], 2); al = nd.zoom(al, (press, 1), order=1); press = 1
    lim = 280 if hm > 1.6 else 200 if hm > .5 else 140; f = min(1, lim/max(al.shape))
    im = Image.fromarray((np.dstack([np.clip(a, 0, 1), np.clip(al, 0, 1)])*255).astype(np.uint8)); q = (max(8, round(im.width*f)), max(8, round(im.height*f))); rgb = im.convert('RGB').resize(q, Image.LANCZOS); rgb.putalpha(im.getchannel('A').resize(q, Image.LANCZOS)); parts.append([name, kind, hm, rgb, solid(al, kind, hm, press) if kind[0] == 'b' else None])
# shelves, tallest first
T = 2048; pos = {}; x = y = sh = 0
for p in sorted(parts, key=lambda p: -p[3].height):
    w, h = p[3].width+8, p[3].height+8
    if x+w > T: x, y, sh = 0, y+sh, 0
    pos[p[0]] = (x+4, y+4); x += w; sh = max(sh, h)
H = 2048 if y+sh > 1024 else 1024; print(len(parts), 'objects, picture filled to', y+sh, 'of', H); assert y+sh <= H
B = np.zeros((H, T, 4), np.uint8); 
for p in parts: x, y = pos[p[0]]; im = np.asarray(p[3]); B[y:y+im.shape[0], x:x+im.shape[1]] = im
i = nd.distance_transform_edt(B[..., 3] == 0, return_distances=False, return_indices=True); rgb = B[i[0], i[1], :3]; B[..., :3] = rgb
out, buf = {}, b''
for name, kind, hm, im, V in parts:       # kind, height (f: width), width to height, where in the picture; bodies: grid, half thickness per corner, which squares are filled
    x, y = pos[name]; w, h = im.size; out[name] = [kind, hm, round(w/h, 4), *[round(v, 5) for v in ((x+.5)/T, (y+.5)/H, (x+w-.5)/T, (y+h-.5)/H)]]
    if V:
        nx, ny, Z, cells = V; k = float(Z.max()); out[name] += [nx, ny, round(k, 5), len(buf)]; bits = np.zeros(nx*ny, np.uint8); bits[[i+j*nx for i, j in cells]] = 1; buf += np.round(Z/k*255).astype(np.uint8).tobytes()+np.packbits(bits).tobytes()
for f, s, q in (('natur', 1, 82), ('natur-klein', .5, 80)):
    im = Image.fromarray(B); im = im if s == 1 else im.resize((int(T*s), int(H*s)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, exact=True)
    open(f'{A}/{f}.js', 'w').write('// built by tools/natur/build.py\nwindow.TK_NATUR='+json.dumps({'s': out, 'm': base64.b64encode(buf).decode(), 't': 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()}, separators=(',', ':'))+';\n'); print(f, os.path.getsize(f'{A}/{f}.js')//1024, 'KB,', len(buf)//1024, 'KB of bodies')
if len(sys.argv) > 3: v = Image.new('RGBA', (T, H), (60, 90, 140, 255)); v.alpha_composite(Image.fromarray(B)); v.convert('RGB').resize((1800, 1800*H//T)).save(sys.argv[3], quality=90)
