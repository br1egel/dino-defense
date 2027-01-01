"""Six skies of sheet L05 that join at the left and right edge, without their suns (the game draws its own): python himmel.py <folder of the sheets> <assets>
one picture of 3 x 2: storm over the jungle, ice, canyon at dusk / islands, volcano, above the clouds. Lower edge: horizon"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S, A = sys.argv[1:3]; W, H = 768, 384; im = Image.open(f'{S}/L05.png').convert('RGB').resize((1680, 945), Image.LANCZOS); T = np.zeros((2*H, 3*W, 3)); M = []
# sun in the picture (share of width, height), its radius, and where the cloud comes from that covers it
SUN = [((.52, .40), .20, (-.0, .42)), ((.27, .40), .26, (.52, .05)), ((.66, .75), .22, (-.42, -.02)), ((.50, .10), .26, (.27, .25)), None, ((.64, .47), .26, (-.45, -.02))]
for i in range(6):
    x, y = (13, 566, 1119)[i % 3], (66, 476)[i//3]; a = np.asarray(im.crop((x, y, x+546, y+401)).resize((W, H), Image.LANCZOS)).astype(float)/255; yy, xx = np.mgrid[0:H, 0:W]
    if SUN[i]:
        (cx, cy), r, (ox, oy) = SUN[i]; d = np.hypot((xx/W-cx)*W/H, yy/H-cy); k = np.clip((r-d)/(r*.55), 0, 1); k = (k*k*(3-2*k))[..., None]; b = nd.shift(a, (-oy*H, -ox*W, 0), order=1, mode='mirror'); ring = (d > r*.7) & (d < r*1.1)
        b = b*(a[ring].mean(0)/np.maximum(b[ring].mean(0), .05)); a = a*(1-k)+np.clip(b, 0, 1)*k
    # level the light from left to right, then let the right edge run into the left one
    low = nd.gaussian_filter(a, (H*.3, W*.25, 0), mode='nearest'); a = np.clip(a*(low.mean(1, keepdims=True)/low)**.8, 0, 1)
    n = W//4; u = np.linspace(0, 1, n)[None, :, None]; u = u*u*(3-2*u); m = W-n; c = a[:, :m].copy(); c[:, :n] = a[:, m:]*(1-u)+a[:, :n]*u; a = np.asarray(Image.fromarray((c*255).astype(np.uint8)).resize((W, H), Image.LANCZOS)).astype(float)/255
    T[i//3*H:(i//3+1)*H, i % 3*W:(i % 3+1)*W] = a; M.append(round(float((a**2.2 @ [.3, .59, .11]).mean()), 3))
Image.fromarray((T*255).astype(np.uint8)).save(f'{A}/bild-himmel.webp', 'WEBP', quality=80, method=6); print(os.path.getsize(f'{A}/bild-himmel.webp')//1024, 'KB, mean light', M)
if 'nur-bild' not in sys.argv: sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import fx_js; fx_js.pack(A)
