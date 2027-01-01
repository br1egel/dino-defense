"""Materials of the built things (fortress, crates, machines) from the tiles K of the artwork: python stoffe.py <artwork/blaetter> <assets/stoffe.js>
One strip of square tiles. A tile holds its colour divided by its own mean (root of a quarter of it, so 0.5 is the mean); the mean itself goes into the shader (STOFF in index.html). The relief is read from the brightness."""
import sys, io, os, base64, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
src, out = sys.argv[1:3]; S = 512
LAYERS = [('planks', 'K-E-5', 1), ('peeled', 'K-E-4', 1), ('bark', 'K-E-3', 1), ('moss', 'K-A-4', 1), ('olive', 'K-G-1', 1), ('yellow', 'K-G-2', 1), ('blued', 'K-G-3', 1), ('rust', 'K-G-7', 1), ('stone', 'K-B-2', 1), ('canvas', 'K-H-2', 1), ('brass', 'K-G-5', 1), ('steel', 'K-G-4', 1)]
strip = np.zeros((S*len(LAYERS), S, 3), np.uint8); means = []
for i, (n, k, r) in enumerate(LAYERS):
    c = (np.asarray(Image.open(os.path.join(src, k+'.png')).convert('RGB').resize((S, S), Image.LANCZOS), np.float32)/255)**2.2
    l = c@[.25, .65, .10]; big = nd.gaussian_filter(l, S/6, mode='wrap'); c *= (big.mean()/big)[..., None]**(.9 if n in ('blued', 'steel', 'brass') else .6); m = c.reshape(-1, 3).mean(0); means.append(m)
    strip[i*S:(i+1)*S] = np.clip(np.sqrt(np.clip(c/m/4, 0, 1))*255, 0, 255)
def pack(a, q): b = io.BytesIO(); a.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
im = Image.fromarray(strip); json_ = {'n': len(LAYERS), 'big': pack(im, 74), 'small': pack(im.resize((S//2, S//2*len(LAYERS)), Image.LANCZOS), 70)}
open(out, 'w').write('/* built by tools/texturen/stoffe.py from the artwork tiles K */\nwindow.TK_STOFF='+json.dumps(json_, separators=(',', ':'))+';\n')
print(os.path.getsize(out)//1024, 'KB'); print('const vec3 STOFF[%d] = vec3[%d](%s);' % (len(LAYERS), len(LAYERS), ', '.join('vec3(%.3f, %.3f, %.3f)' % tuple(m) for m in means)))
