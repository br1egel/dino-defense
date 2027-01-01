"""Sounds of the war axe: python3 axt.py  ->  assets/sounds-axt.js. All computed (struck bodies as sums of damped modes, blade wind, torn fibres); no recordings in it.
WAV=<folder> also writes the files one by one."""
import json, base64, subprocess, os, tempfile, numpy as np
from scipy import signal as sg
SR = 44100; rng = np.random.default_rng(12); OUT = os.path.dirname(os.path.abspath(__file__)) + '/../../assets/sounds-axt.js'
def flt(x, t, f, o=2): return sg.sosfilt(sg.butter(o, f, t, fs=SR, output='sos'), x)
T = lambda d: np.arange(int(d * SR)) / SR
noise = lambda d: rng.standard_normal(int(d * SR))
def curve(d, pts): t = T(d); return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
def mix(d, *p):
    y = np.zeros(int(d * SR))
    for x, g, at in p:
        i = int(at * SR); n = min(len(x), len(y) - i); y[i:i+n] += x[:n] * g
    return y
nm = lambda x: x / (abs(x).max() + 1e-9)
def modes(d, L, hit=.0008):   # L: frequency, strength, seconds until 1/e; the blow itself lasts a moment and rounds off the top
    t = T(d); y = sum(g * np.sin(2*np.pi*f*t*(1+.004*np.exp(-t*60)) + rng.random()*.6) * np.exp(-t/tau) for f, g, tau in L); k = np.hanning(max(3, int(hit*2*SR))); return np.convolve(y, k/k.sum())[:len(t)]
def swept(d, f, q, env):      # noise through a band that moves
    n = noise(d); F = curve(d, f); E = curve(d, env); y = np.zeros(len(n)); lo = bd = 0.
    for i in range(len(n)):
        g = 2*np.sin(np.pi*min(F[i], 9000)/SR); hi = n[i] - lo - bd/q; bd += g*hi; lo += g*bd; y[i] = bd
    return y * E
def crackle(d, rate, lo, hi, env):   # single fibres and grains: sparse clicks, each rings in its own band
    y = np.zeros(int(d * SR)); E = curve(d, env)
    for i in np.flatnonzero(rng.random(len(y)) < rate / SR):
        m = int(rng.uniform(.0015, .006) * SR); t = np.arange(m) / SR; a = E[i] * rng.pareto(2.2) * .4; n = min(m, len(y) - i); y[i:i+n] += (min(a, 1.5) * np.sin(2*np.pi*rng.uniform(lo, hi)*t) * np.exp(-t*rng.uniform(500, 1400)))[:n]
    return y
def wind(d, peak, top, depth):  # a broad blade: wind that rises and falls with the speed, a low flutter behind the head
    e = [(0, 0), (peak*.45, .10), (peak*.8, .55), (peak, 1), (peak*1.25, .62), (peak*1.8, .16), (d, 0)]; f = [(0, top*.34), (peak, top), (peak*1.6, top*.55), (d, top*.3)]
    a = swept(d, f, 1.5, e); b = swept(d, [(t, v*2.6) for t, v in f], 1.1, [(t, v**1.8) for t, v in e]); t = T(d); ph = 2*np.pi*np.cumsum(curve(d, [(0, 34), (peak, 78), (d, 40)]))/SR
    low = flt(noise(d), 'lowpass', 210) * curve(d, e) * (1 + .7*np.sin(ph)); return nm(nm(a) + .30*nm(b) + depth*nm(low))
def trunk(d, k, hard):        # blow into a standing palm: thud of the trunk, the cut itself, fibres that tear
    L = [(f*k*rng.uniform(.97, 1.03), g, tau) for f, g, tau in [(92, .30, .070), (171, .50, .055), (263, .65, .042), (418, 1.0, .062), (655, 1.0, .046), (1040, .80, .020), (1620, .45, .012)]]
    cut = flt(noise(.03), 'bandpass', [700, 5200]) * np.exp(-T(.03)*190); steel = modes(.14, [(1910*k, .5, .020), (3170*k, .35, .014), (4730, .22, .010)], .0003)
    return mix(d, (nm(modes(d, L, .0016)), 1, 0), (nm(cut), 1.15*hard, 0), (steel, .10*hard, .0005), (nm(crackle(d, 420, 900, 4200, [(0, 1), (.03, .7), (.11, .12), (d, 0)])), .42, .004), (nm(flt(noise(d), 'lowpass', 130)*np.exp(-T(d)*26)), .18*hard, 0))
def meat(d, k, hard):         # heavy edge into a body: pressure, wet tear, no ring
    t = T(d); th = np.sin(2*np.pi*np.cumsum(curve(d, [(0, 118*k), (.05, 62*k), (d, 44*k)]))/SR) * np.exp(-t*21)
    wet = swept(d, [(0, 1500*k), (.035, 620*k), (.11, 820*k), (d, 330)], 1.6, [(0, 0), (.004, 1), (.03, .55), (.06, .25), (.09, .5), (.15, .12), (d, 0)]) * (1 + .8*nm(flt(noise(d), 'lowpass', 55)))
    slap = flt(noise(.02), 'bandpass', [500, 3400]) * np.exp(-T(.02)*230)
    return mix(d, (nm(th), .75*hard, 0), (nm(wet), .95, .002), (nm(slap), 1.05, 0), (nm(crackle(d, 260, 380, 1500, [(0, .2), (.05, 1), (.16, .25), (d, 0)])), .26, .012))
def rib(k):                   # bone gives way under the heavy blow
    y = mix(.24, *[(modes(.07, [(f*k*rng.uniform(.9, 1.1), g, tau) for f, g, tau in [(610, .7, .011), (1180, 1, .008), (2050, .6, .005), (3300, .3, .003)]], .0004), g, at) for g, at in [(1, 0), (.55, .011), (.7, .027), (.3, .052)]]); return nm(y)
def rock(k):                  # the head bounces off: bar of steel, damped by the haft and the hand, grit
    L = [(f*k*rng.uniform(.995, 1.005), g, tau) for f, g, tau in [(1130, .55, .16), (1137, .35, .13), (2480, 1, .20), (3115, .8, .22), (3128, .5, .19), (4960, .5, .12), (6870, .28, .07), (8900, .14, .04)]]
    return mix(.62, (nm(modes(.62, L, .00022)), .62, 0), (nm(flt(noise(.05), 'bandpass', [1500, 9000])*np.exp(-T(.05)*120)), .75, 0), (nm(modes(.12, [(140, 1, .022), (310, .8, .015), (560, .5, .010)], .001)), .70, 0), (nm(crackle(.5, 130, 2200, 7000, [(0, 1), (.08, .5), (.3, .06), (.5, 0)])), .25, .012))
def creak(d, f0, f1, g=1):    # leather grip or stuck wood: it sticks and slips
    f = curve(d, [(0, f0), (d*.6, f1), (d, f0*.9)]) * (1 + .10*nm(flt(noise(d), 'lowpass', 24))); ph = np.cumsum(f)/SR; p = np.diff(np.floor(ph), prepend=0) * (1 + .6*rng.standard_normal(len(ph)))
    y = sum(a*sg.lfilter(*sg.iirpeak(q, w, fs=SR), p) for q, w, a in [(430, 6, 1), (890, 8, .7), (1650, 9, .35)]); return nm(y) * curve(d, [(0, 0), (d*.2, .8), (d*.7, 1), (d, 0)]) * g
air = lambda d, lo, hi, env: nm(flt(noise(d), 'bandpass', [lo, hi])) * curve(d, env)
room = lambda x, g=.05: nm(x + g*np.convolve(x, noise(.09)*np.exp(-T(.09)*45))[:len(x)]/3)
B = {
  'axLight': [wind(.40, p, f, .45) for p, f in [(.150, 620), (.160, 560), (.145, 680)]],
  'axBig': [wind(.52, p, f, .85) for p, f in [(.190, 430), (.200, 390)]],
  'axFlesh': [room(meat(.30, k, 1), .03) for k in (1, .92, 1.09)],
  'axDeep': [room(mix(.42, (nm(meat(.42, k, 1.35)), 1, 0), (rib(1/k), .62, .010)), .03) for k in (.80, .74, .86)],
  'axChop': [room(trunk(.34, k, h)) for k, h in [(1, 1), (1.08, .9), (.93, 1.1)]],
  'axFell': [room(trunk(.42, k, 1.5)) for k in (.84, .78)],
  'axFree': [mix(.26, (creak(.20, 95, 150), .55, 0), (crackle(.22, 260, 900, 3600, [(0, .2), (.12, 1), (.22, 0)]), .5, 0), (air(.10, 300, 1800, [(0, 0), (.02, 1), (.1, 0)]), .25, .14))  for _ in range(2)],
  'axRock': [room(rock(k), .07) for k in (1, 1.06, .95)],
  'axEarth': [room(mix(.30, (nm(modes(.3, [(70, 1, .05), (118, .7, .035), (205, .4, .02)], .003)), 1, 0), (nm(flt(noise(.3), 'bandpass', [180, 1500])*np.exp(-T(.3)*38)), .55, .002), (nm(crackle(.3, 300, 500, 2600, [(0, .5), (.05, 1), (.25, .1), (.3, 0)])), .28, .01)), .02) for _ in range(2)],
  'axRaise': [mix(.34, (nm(modes(.08, [(310, 1, .018), (720, .7, .010), (1480, .4, .006)], .0007)), .9, 0), (creak(.22, 62, 92), .50, .02), (air(.28, 250, 1600, [(0, 0), (.1, .8), (.28, 0)]), .28, 0)) for _ in range(2)],
  'axDraw': [mix(.36, (air(.30, 400, 2600, [(0, 0), (.07, 1), (.16, .3), (.3, 0)]), .50, 0), (creak(.14, 80, 120), .32, .07), (modes(.16, [(2480, 1, .030), (3115, .7, .028), (1130, .5, .024)], .0006), .12, .15), (modes(.1, [(180, 1, .02), (420, .6, .012)], .001), .55, .15)) for _ in range(2)],
}
LOUD = dict(axLight=.60, axBig=.75, axFree=.5, axRaise=.7, axChop=1, axDraw=.5)
out = {}
for k, L in B.items():
    out[k] = []
    for i, x in enumerate(L):
        x = nm(flt(x, 'highpass', 32)); x = nm(np.tanh(x*2.2)) if k in ('axChop', 'axFell') else x; n = int(.02*SR); x[-n:] *= np.linspace(1, 0, n); x *= .92*LOUD.get(k, 1)
        F = tempfile.mktemp('.mp3'); subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', F], input=x.astype(np.float32).tobytes()); p = open(F, 'rb').read(); os.remove(F)   # into a file: through a pipe the lead-in is not noted and every blow comes 25 ms late
        out[k].append(base64.b64encode(p).decode()); e = abs(np.fft.rfft(x))**2; f = np.fft.rfftfreq(len(x), 1/SR); print(k, i, round(len(x)/SR, 2), 's rms %.3f centre %d Hz' % (np.sqrt((x**2).mean()), (e*f).sum()/e.sum()))
        if os.environ.get('WAV'): open(f"{os.environ['WAV']}/{k}{i}.mp3", 'wb').write(p)
open(OUT, 'w').write('// see SOUNDS.md, built by tools/schliff/axt.py\nwindow.TK_SND_AXT=' + json.dumps(out, separators=(',', ':')) + ';\n'); print(os.path.getsize(OUT)//1024, 'KB')
