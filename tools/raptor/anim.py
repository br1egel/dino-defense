"""Animations as poses: every pose maps bone -> rotation about the game's x (nod), y (turn) and z (roll) axis, plus a shift of the hips."""
import numpy as np
from math import sin, cos, pi, atan2, acos
from sculpt import HIP, KNEE, ANKLE, MTP
def leg(px, foot, pitch, s, hip):
    """Angles (nod about x) that put the ankle over a target foot. hip and foot as (y, z)."""
    L1, L2, L3 = [np.hypot(a[1]-c[1], a[2]-c[2]) for a, c in ((HIP, KNEE), (KNEE, ANKLE), (ANKLE, MTP))]; a0 = lambda a, c: atan2(c[2]-a[2], -(c[1]-a[1]))
    r1, r2, r3 = a0(HIP, KNEE), a0(KNEE, ANKLE), a0(ANKLE, MTP); t3 = r3+pitch; ay, az = foot[0]+L3*cos(t3), foot[1]-L3*sin(t3); dy, dz = hip[0]-ay, az-hip[1]; d = min(max(np.hypot(dy, dz), abs(L1-L2)+.02), L1+L2-.004)
    base = atan2(dz, dy); k = acos((L1*L1+d*d-L2*L2)/(2*L1*d)); t1 = base+k; ky, kz = hip[0]-L1*cos(t1), hip[1]+L1*sin(t1); t2 = atan2(az-kz, ky-ay); return -(t1-r1), -(t2-r2), -(t3-r3)
def legs(R, tgt, loc, hx):
    """tgt[side] = (foot y, foot z, foot pitch, toe curl); hx = nod of the hips, taken out of the thigh again."""
    for n in ('.L', '.R'):
        fy, fz, pi_, cu = tgt[n]; hy, hz = HIP[1]-1.07, HIP[2]+.10; c, s = cos(hx), sin(hx); H = (1.07+hy*c-hz*s+loc[1], -.10+hy*s+hz*c+loc[2]); a, b_, c_ = leg(0, (fy, fz), pi_, n, H)
        R['thigh'+n] = dict(x=a-hx); R['shin'+n] = dict(x=b_-a); R['foot'+n] = dict(x=c_-b_)
        for t in ('toe3', 'toe4'): R[t+n] = dict(x=-c_+cu)
        R['toe2'+n] = dict(x=-.25*c_)
STAND = (MTP[1], MTP[2], 0, 0)
def stance(l=.07, r=-.07, ly=0, ry=0): return {'.L': (MTP[1]+ly, MTP[2]+l, -1.6*ly, 2.2*ly), '.R': (MTP[1]+ry, MTP[2]+r, -1.6*ry, 2.2*ry)}    # feet: shift forward and lift
def neckhead(R, a, turn=0, roll=0, head=0):
    for i in range(4): R[f'neck{i+1}'] = dict(x=a/4, y=turn/5)
    R['head'] = dict(x=head, y=turn/5, z=roll)
def tail(R, ph, amp, lift=0):
    for i in range(7): R[f'tail{i+1}'] = dict(y=amp*(.35+.16*i)*sin(ph-i*.55), x=lift/7+.02*sin(ph*1-i*.7))
def run(t, stride=1.10, duty=.27, lift=.44):
    """Two flights per cycle: the hips are lowest in the middle of a stance (u = .135) and highest between the steps."""
    R = {}; w = 2*pi*t; b = 2*w+1.445; loc = (0, -.045+.070*cos(b), .012*sin(b)); hx = .08+.085*sin(b); R['hips'] = dict(x=hx, y=.09*sin(w), z=.06*sin(w)); tg = {}
    for n, o in (('.L', 0), ('.R', .5)):
        u = (t+o) % 1; mid = -.02
        if u < duty: k = u/duty; z = mid+stride*(.42-k); lf = max(0, (k-.62)/.38); tg[n] = (MTP[1]+.060*lf**1.5, z, .15-.35*k-.55*lf, .62*lf)
        else: k = (u-duty)/(1-duty); e = k*k*(3-2*k); z = mid+stride*(-.58+1.0*e+.13*sin(pi*max(0, (k-.6)/.4))); q = min(1, k**.55*1.02); tg[n] = (MTP[1]+.060*(1-k)**4+lift*sin(pi*q)**1.1*(1-.15*k), z, -.75*(1-e)-.55*sin(pi*q)+.15*e, .62*(1-k)+.75*sin(pi*k))
    legs(R, tg, loc, hx); R['spine1'] = dict(x=-.04*sin(b), y=-.07*sin(w)); R['spine2'] = dict(x=-.02, y=-.06*sin(w), z=-.03*sin(w)); R['chest'] = dict(x=-.03+.05*sin(b+.7), y=-.06*sin(w)); neckhead(R, .44+.10*sin(b+1.0), .08*sin(w), 0, -.46-.17*sin(b+.7)); R['jaw'] = dict(x=-.10+.06*sin(b)); tail(R, w, .12, .06+.10*sin(b+2.2))
    for n, s in (('.L', 1), ('.R', -1)): R['upperarm'+n] = dict(x=.30+.20*sin(w+.5)*s+.10*sin(b+.9)); R['forearm'+n] = dict(x=-.45-.20*sin(w-.2)*s+.12*sin(b+1.8)); R['hand'+n] = dict(x=.50+.18*sin(b+2.4))
    return R, loc
def idle(t):
    R = {}; w = 2*pi*t; br = sin(2*w); loc = (0, -.012+.006*br, 0); R['hips'] = dict(x=.012*br); legs(R, stance(), loc, .012*br); R['spine2'] = dict(x=-.010*br); R['chest'] = dict(x=-.015*br); look = .35*sin(w)+.10*sin(3*w); neckhead(R, .06*sin(w+1), look, .10*sin(w+.6), -.05*sin(w+1)); R['jaw'] = dict(x=-.17+.035*br); tail(R, w, .07)
    for n in ('.L', '.R'): R['upperarm'+n] = dict(x=-.10+.04*br); R['forearm'+n] = dict(x=.50); R['hand'+n] = dict(x=.25+.12*sin(w+1)); [R.__setitem__(f'finger{i}'+n, dict(x=.15*sin(w*2+i))) for i in (1, 2, 3)]
    R['toe2.L'] = dict(x=-.35*max(0, sin(w*2))**6); return R, loc
def curve(t, *k):
    for (a, x), (c, y) in zip(k[:-1], k[1:]):
        if t <= c: u = (t-a)/(c-a); u = u*u*(3-2*u); return x+(y-x)*u
    return k[-1][1]
def bite(t):
    """Draws back, gapes, throws itself forward with one step, snaps shut at the farthest point and tears sideways."""
    R = {}; r = curve(t, (0, 0), (.22, 1), (.42, 0), (1, 0)); s = curve(t, (0, 0), (.24, 0), (.48, 1), (.62, .95), (.95, 0), (1, 0)); st = curve(t, (0, 0), (.26, 0), (.48, 1), (.74, 1), (.95, 0), (1, 0)); up = sin(pi*np.clip((t-.26)/.22, 0, 1))+.8*sin(pi*np.clip((t-.74)/.21, 0, 1))
    tear = sin((t-.52)*2*pi*4.3)*curve(t, (0, 0), (.51, 0), (.55, 1), (.74, .8), (.88, 0), (1, 0)); yank = curve(t, (0, 0), (.53, 0), (.62, 1), (.70, .3), (.78, .8), (1, 0)); hx = .13*s-.12*r; loc = (0, -.10*s-.03*r, .46*s-.14*r); R['hips'] = dict(x=hx, y=.10*tear); legs(R, stance(.07+.52*st, -.07, .12*up), loc, hx)
    R['chest'] = dict(x=.06*s-.06*r, y=.10*tear); neckhead(R, .62*s-.50*r-.20*yank, .66*tear, .42*tear, -.66*s+.34*r-.12*yank); R['jaw'] = dict(x=curve(t, (0, -.10), (.20, .30), (.30, .56), (.475, .58), (.53, -.26), (.80, -.24), (1, -.10))); tail(R, t*2*pi, .03, .34*r-.30*s)
    for i in range(7): R[f'tail{i+1}']['y'] = -.10*tear
    for n in ('.L', '.R'): R['upperarm'+n] = dict(x=-.8*s+.4*r); R['forearm'+n] = dict(x=.45*s-.4*r); [R.__setitem__(f'finger{i}'+n, dict(x=-.4*s)) for i in (1, 2, 3)]
    return R, loc
def roar(t):
    """Braces with one foot, chest up, neck pushed forward, the whole front trembles."""
    R = {}; r = curve(t, (0, 0), (.06, .1), (.16, .95), (.24, 1), (.68, 1), (1, 0)); g = curve(t, (0, 0), (.08, -1.3), (.17, .9), (.24, 1), (.68, 1), (.9, 0), (1, 0)); on = curve(t, (0, 0), (.22, 1), (.66, 1), (.80, 0), (1, 0)); q = sin(t*2*pi*17)*.030*on; sw = sin(t*4*pi-.6)*r
    st = curve(t, (0, 0), (.04, 0), (.18, 1), (.80, 1), (.96, 0), (1, 0)); up = sin(pi*np.clip((t-.04)/.14, 0, 1))+.7*sin(pi*np.clip((t-.80)/.16, 0, 1)); s2 = curve(t, (0, 0), (.38, 0), (.50, 1), (.82, 1), (.97, 0), (1, 0)); u2 = sin(pi*np.clip((t-.38)/.12, 0, 1))+.6*sin(pi*np.clip((t-.82)/.15, 0, 1)); r2 = np.exp(-((t-.42)/.075)**2); g = g*(1-.75*r2); hx = -.22*g+.03*sw+.25*q; loc = (0, -.09*r+.015*sw, .05*r+.03*sw); R['hips'] = dict(x=hx, y=.05*sw); legs(R, stance(.07+.28*st, -.07-.16*s2, .12*up, .11*u2), loc, hx)
    R['spine2'] = dict(x=-.07*g, y=.06*sw); R['chest'] = dict(x=-.08*g+.5*q, y=.08*sw); neckhead(R, .42*g+q, .34*sw, .18*sw, -.24*g+q*.8); R['jaw'] = dict(x=-.12*(1-r)+.68*r*(1-.80*r2)+q*2.6+.05*sw); tail(R, t*4*pi, .13, .42*g)
    for n in ('.L', '.R'): o = 1 if n == '.L' else -1; R['upperarm'+n] = dict(x=-.18*g+q+o*.16*sw, z=.42*o*g); R['forearm'+n] = dict(x=.30*g+2*q-o*.14*sw, z=.15*o*g); R['hand'+n] = dict(x=-.35*g+3*q); [R.__setitem__(f'finger{i}'+n, dict(x=-.5*r)) for i in (1, 2, 3)]
    return R, loc
def hit(t):
    """Shot: jolts, sags on a wide stance with one catching step, head flung up and back, mouth open, then recovers."""
    R = {}; j = curve(t, (0, 0), (.13, 1), (.60, .28), (1, 0)); s = curve(t, (0, 0), (.26, 1), (.62, .50), (1, 0)); st = curve(t, (0, 0), (.02, 0), (.24, 1), (.58, 1), (.84, 0), (1, 0)); up = sin(pi*np.clip((t-.02)/.24, 0, 1))+.7*sin(pi*np.clip((t-.58)/.26, 0, 1)); hx = -.14*j+.09*s; loc = (.09*s, -.15*s, -.08*j)
    R['hips'] = dict(x=hx, y=.20*j, z=.22*s); legs(R, stance(.07+.36*st, -.07-.14*st, .14*up, .04*up), loc, hx); R['spine2'] = dict(x=.05*s, y=-.20*j); R['chest'] = dict(x=.10*s-.06*j, y=-.22*j); neckhead(R, -.72*j+.30*s, -.24*j, -.30*j, -.30*j+.05*s+.05*sin(t*40)*j); R['jaw'] = dict(x=-.17+.50*max(j, .55*s)); tail(R, t*2*pi, .10, .45*j-.10*s)
    for n, k in (('.L', 1), ('.R', -1)): R['upperarm'+n] = dict(x=-.55*j+.25*s, z=.20*j*k); R['forearm'+n] = dict(x=.5*j)
    return R, loc
CLIPS = {'run': (run, 16, 1), 'idle': (idle, 120, 4), 'bite': (bite, 26, 1), 'roar': (roar, 60, 1), 'hit': (hit, 18, 1)}    # function, frames, step
CYCLE = 1.10/.27                                             # metres run per cycle at hip height 1, so planted feet do not slide
def quat(a):
    """x after y after z, as (x, y, z, w)."""
    def m(p, q): return np.array([p[3]*q[0]+p[0]*q[3]+p[1]*q[2]-p[2]*q[1], p[3]*q[1]-p[0]*q[2]+p[1]*q[3]+p[2]*q[0], p[3]*q[2]+p[0]*q[1]-p[1]*q[0]+p[2]*q[3], p[3]*q[3]-p[0]*q[0]-p[1]*q[1]-p[2]*q[2]])
    q = np.array([0, 0, 0, 1.])
    for i, k in ((2, 'z'), (1, 'y'), (0, 'x')):
        if k in a: r = np.zeros(4); r[i] = sin(a[k]/2); r[3] = cos(a[k]/2); q = m(r, q)
    return q
def bake(names):
    """Quaternions (frames, bones, 4) and hip shifts (frames, 3) per clip."""
    out = {}
    for n, (f, N, st) in CLIPS.items():
        P = [f(i/N) for i in range(0, N+1, st)]; out[n] = np.array([[quat(R.get(b, {})) for b in names] for R, _ in P]), np.array([l for _, l in P])
    return out
