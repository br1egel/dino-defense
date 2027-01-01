"""Ground, rock, bark and wall materials from the tiles K-A to K-E of the artwork. python kacheln.py <artwork/blaetter> <assets>
Per material: colour, normal map and roughness/height/occlusion, both worked out from the drawing: light spots stand proud, dark ones lie deep.
textures.js and textures-klein.js hold the set of the jungle, boden-*.js what single worlds lay over it (see BODEN in index.html)."""
import sys, io, os, json, base64
import numpy as np
from PIL import Image
from scipy import ndimage as nd
src, out = sys.argv[1:3]
# name: sheet, brightness, saturation, relief, roughness (dark..light), copies side by side
SETS = {
    'textures': dict(grass=('K-A-3', .62, .88, 2.2, (.95, .78), 2), litter=('K-A-1', .72, .92, 2.2, (.92, .70), 2), shore=('K-A-5', .80, .95, 2.0, (.60, .88), 1), cliff=('K-B-1', .74, .92, 3.6, (.95, .80), 1),
                     rock=('K-B-1', .84, .80, 3.2, (.95, .78), 1), bark=('K-E-1', .80, .92, 3.6, (.96, .80), 1), palm=('K-E-2', .78, .90, 3.0, (.96, .78), 1), ruin=('K-D-1', .84, .90, 3.2, (.95, .76), 1)),
    'boden-schnee': dict(cliff=('K-B-2', .80, .9, 3.2, (.92, .74), 1), shore=('K-C-4', .9, .9, 1.4, (.80, .60), 1)),
    'boden-canyon': dict(cliff=('K-B-3', .85, 1.0, 3.6, (.95, .82), 1), shore=('K-C-2', .85, .95, 1.8, (.95, .86), 1)),
    'boden-hoehle': dict(cliff=('K-B-5', .80, .9, 3.6, (.55, .85), 1)),
    'boden-insel': dict(shore=('K-C-1', .9, .95, 1.6, (.92, .80), 1)),
    'boden-vulkan': dict(cliff=('K-B-4', .9, .9, 3.6, (.95, .76), 1), shore=('K-C-5', .9, .9, 2.4, (.97, .84), 1)),
}


def blur(a, s): return nd.gaussian_filter(a, s, mode='wrap')


def material(sheet, light, sat, relief, rough, rep, S):
    a = Image.open(os.path.join(src, sheet+'.png')).convert('RGB'); n = S//rep; a = a.resize((n, n), Image.LANCZOS); c = (np.asarray(a, np.float32)/255)**2.2
    if rep > 1: c = np.tile(c, (rep, rep, 1))
    l = c@[.25, .65, .10]; big = blur(l, S/7); c = c*(big.mean()/big)[..., None]**.7; l = c@[.25, .65, .10]          # even out large light and dark areas, they would show as a pattern
    l = l[..., None]; c = np.clip((l+(c-l)*sat)*light, 0, 1); g = np.sqrt(l[..., 0]); k = S/1024
    h = (g-blur(g, 24*k))/.22*.45+(blur(g, 3*k)-blur(g, 60*k))/.16*.55; h = np.clip(.5+h*.28, 0, 1); hs = blur(h, .8*k)
    gx = (np.roll(hs, -1, 1)-np.roll(hs, 1, 1))*relief*3.2*k; gy = (np.roll(hs, -1, 0)-np.roll(hs, 1, 0))*relief*3.2*k
    n = np.stack([-gx, -gy, np.ones_like(gx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    ao = np.clip(1-np.maximum(blur(h, 10*k)-h, 0)*2.6, .25, 1); r = rough[0]+(rough[1]-rough[0])*h
    return c**(1/2.2), n*.5+.5, np.stack([r, h, ao], -1)


def pack(a, size, q):
    im = Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8)); im = im if im.width == size else im.resize((size, size), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()


if __name__ == '__main__':
    for f, M in SETS.items():
        big, small = {}, {}
        for k, v in M.items(): c, n, r = material(*v, 1024); big[k] = [pack(c, 1024, 80), pack(n, 1024, 72), pack(r, 512, 72)]; small[k] = [pack(c, 512, 72), pack(n, 512, 62), pack(r, 256, 62)]
        for name, D, size in ((f, big, 1024), (f+'-klein', small, 512)):
            p = os.path.join(out, name+'.js'); open(p, 'w').write('/* built by tools/texturen/kacheln.py from the artwork tiles: colour, normal, roughness/height/occlusion */\nwindow.TK_TEX='+json.dumps(D, separators=(',', ':'))+';\n'); print(name, os.path.getsize(p)//1024, 'KB', {k: [len(x)//1024 for x in v] for k, v in D.items()})
