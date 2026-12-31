"""Voices of the wildlife: python3 toene.py  ->  assets/sounds-tiere.js. Built from computed voices (pitch, throat resonances, breath)
and, for body, from animal recordings that are already in assets/sounds.js (terms: see SOUNDS.md)."""
import json, base64, subprocess, os, re, numpy as np
from scipy import signal as sg
R = os.path.dirname(os.path.abspath(__file__)) + '/../../assets/'; SR = 44100; rng = np.random.default_rng(3)
SND = json.loads(re.search(r'window\.TK_SND=(\{.*\})', open(R + 'sounds.js').read(), re.S).group(1))
def rec(name, i=0): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], input=base64.b64decode(SND[name][i % len(SND[name])]), capture_output=True).stdout, np.float32).astype(float)
def flt(x, t, f, o=2): return sg.sosfilt(sg.butter(o, f, t, fs=SR, output='sos'), x)
nm = lambda x: x / (abs(x).max() + 1e-9)
def speed(x, r): n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def curve(n, pts): t = np.linspace(0, 1, n); return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
def smooth(n, f): return flt(rng.standard_normal(n + SR), 'lowpass', f)[SR:]
def res(x, f, q): b, a = sg.iirpeak(f, q, fs=SR); return sg.lfilter(b, a, x)
def voice(d, pitch, env, form, rough=.02, breath=.15, bright=1.0):
    n = int(d * SR); w = smooth(n, 9); w /= w.std(); f = curve(n, pitch) * (1 + rough * w + .012 * np.sin(2 * np.pi * 5.3 * np.arange(n) / SR)); ph = np.cumsum(f) / SR
    pulse = np.zeros(n)
    for k in range(1, 40): pulse += np.sin(2 * np.pi * k * ph + k * k * .3) / k ** (1.35 / bright) * np.clip((9000 - f * k) / 2500, 0, 1)
    a = 1 + .35 * smooth(n, 28) / .03 * .03; noise = flt(rng.standard_normal(n), 'bandpass', [200, 3500]) * (.4 + .6 * (np.sin(2 * np.pi * ph) > 0))
    src = nm(pulse) * a + breath * noise; out = .12 * src
    for q, g, w2 in form: out += g * res(src, q, w2)
    return np.tanh(nm(out) * 1.8) * curve(n, env)
def mix(*p):
    n = max(len(x) + int(d * SR) for x, g, d in p); y = np.zeros(n)
    for x, g, d in p: i = int(d * SR); y[i:i+len(x)] += nm(x) * g
    return y
def fade(x, a=.02, b=.25): x = x.copy(); i, j = int(a * SR), int(b * SR); x[:i] *= np.linspace(0, 1, i); x[-j:] *= np.cos(np.linspace(0, np.pi / 2, j)) ** 2; return x
def tail(x, d=.5): # short throat echo
    n = int(d * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 11); y = np.concatenate([x, np.zeros(n)]); c = sg.fftconvolve(x, ir); y[:len(c)] += .05 * c; return nm(y)
B = {}
# Parasaurolophus: the crest is a long folded tube, so the call sounds like a deep horn that breaks upwards
tube = [(175, 1.0, 5), (352, .9, 6), (540, .55, 7), (900, .30, 6), (1500, .12, 5)]
B['para'] = [tail(mix((voice(2.1, [(0, 92), (.12, 128), (.45, 176), (.62, 170), (1, 104)], [(0, 0), (.06, .7), (.4, 1), (.75, .8), (1, 0)], tube, .012, .10), 1, 0), (voice(1.9, [(0, 186), (.15, 258), (.45, 352), (.62, 338), (1, 210)], [(0, 0), (.2, .3), (.5, 1), (.8, .4), (1, 0)], tube, .015, .25), .30, .07))),
             tail(mix((voice(1.0, [(0, 110), (.3, 172), (1, 150)], [(0, 0), (.1, 1), (.7, .8), (1, 0)], tube, .014, .12), .9, 0), (voice(1.5, [(0, 130), (.25, 208), (.6, 196), (1, 112)], [(0, 0), (.08, 1), (.6, .8), (1, 0)], tube, .014, .12), 1, 1.02)))]
# Stegosaurus: a short bellow from a small head on a huge chest, with a snort
snort = lambda d: flt(rng.standard_normal(int(d * SR)), 'bandpass', [180, 1700]) * curve(int(d * SR), [(0, 0), (.05, 1), (.3, .45), (1, 0)]) * (1 + .5 * np.sin(2 * np.pi * 31 * np.arange(int(d * SR)) / SR))
B['stego'] = [tail(mix((fade(speed(rec('big', i), r)[:int(1.5 * SR)], .01, .5), 1, 0), (voice(1.0, [(0, 74), (.2, 96), (1, 58)], [(0, 0), (.08, 1), (.6, .7), (1, 0)], [(210, 1, 4), (430, .7, 5), (820, .3, 5)], .05, .3), .8, .02), (snort(.45), .5, 1.0)), .3) for i, r in ((0, 1.12), (1, .98))]
# Crocodile: hiss through the open jaws over a rattle felt more than heard
def croc(d, r):
    n = int(d * SR); hiss = flt(rng.standard_normal(n), 'bandpass', [900, 6500]) * curve(n, [(0, 0), (.12, .8), (.5, 1), (1, 0)]); t = np.cumsum(curve(n, [(0, 34), (.4, 46), (1, 26)])) / SR
    rattle = flt(np.maximum(0, np.sin(2 * np.pi * t)) ** 14 * (1 + .4 * nm(smooth(n, 20))), 'bandpass', [45, 900]) * curve(n, [(0, 0), (.08, 1), (.7, .8), (1, 0)])
    return tail(mix((hiss, .30, 0), (rattle, .9, 0), (fade(speed(rec('rexGrowl'), r)[:n], .03, .4), .75, .02)), .25)
B['croc'] = [croc(1.3, 1.35), croc(1.05, 1.55)]
# Plesiosaur: a long moan through water and air
sea = [(120, 1, 4), (300, .8, 6), (610, .35, 7), (1150, .15, 6)]
B['plesio'] = [tail(mix((voice(2.6, p, [(0, 0), (.15, .8), (.5, 1), (.8, .6), (1, 0)], sea, .008, .06, .85), 1, 0), (fade(speed(rec('big', i), .62)[:int(2.2 * SR)], .1, .8), .45, .1), (voice(2.0, [(a, b * 2.98) for a, b in p], [(0, 0), (.4, 1), (1, 0)], sea, .02, .4), .16, .2)), .7) for i, p in ((0, [(0, 78), (.3, 142), (.55, 118), (.75, 150), (1, 66)]), (1, [(0, 120), (.25, 96), (.6, 158), (1, 74)]))]
out = {}
for k, L in B.items():
    out[k] = []
    for i, x in enumerate(L):
        x = nm(flt(x, 'highpass', 28)) * .9; p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '72k', '-f', 'mp3', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stdout
        out[k].append(base64.b64encode(p).decode()); print(k, i, round(len(x) / SR, 2), 's', len(p) // 1024, 'KB rms', round(float(np.sqrt((x ** 2).mean())), 3))
        if os.environ.get('WAV'): open(f"{os.environ['WAV']}/{k}{i}.mp3", 'wb').write(p)
open(R + 'sounds-tiere.js', 'w').write('// see SOUNDS.md, built by tools/dinos/toene.py\nwindow.TK_SND_TIERE=' + json.dumps(out, separators=(',', ':')) + ';\n')
