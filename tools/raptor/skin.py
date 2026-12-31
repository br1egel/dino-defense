"""Skin rules shared by the sculpt and the texture painter: noise, folds, scale sizes, colours."""
import numpy as np
F = np.float32
_rng = np.random.default_rng(7); _perm = np.tile(_rng.permutation(256), 3).astype(np.int32); _g = _rng.normal(size=(256, 3)).astype(F); _g /= np.linalg.norm(_g, axis=1)[:, None]
def noise(p):
    """Gradient noise, about -0.7..0.7."""
    p = p.astype(F); i = np.floor(p).astype(np.int32); f = p-i; i &= 255; u = f*f*f*(f*(f*6-15)+10); out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            h = _perm[_perm[i[:, 0]+dx]+i[:, 1]+dy]
            for dz in (0, 1):
                g = _g[_perm[h+i[:, 2]+dz]]; w = (u[:, 0] if dx else 1-u[:, 0])*(u[:, 1] if dy else 1-u[:, 1])*(u[:, 2] if dz else 1-u[:, 2])
                out = out+w*(g[:, 0]*(f[:, 0]-dx)+g[:, 1]*(f[:, 1]-dy)+g[:, 2]*(f[:, 2]-dz))
    return out
def fbm(p, n=3): return sum(noise(p*2**i+i*17.3)*0.5**i for i in range(n))
def ss(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def near(p, c, r, soft=0.6): return 1-ss(r*(1-soft), r, np.linalg.norm((p-np.array(c))*[1, 1, 1], axis=1))
def mirror(p): q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return q
def creases(p, d, across, along, warp=0.35):
    """Skin folds: thin valleys across direction d, long along the other axes."""
    d = np.array(d, float); d /= np.linalg.norm(d); t = p@d; q = (p-t[:, None]*d)*along+d*(t*across)[:, None]
    q = q+warp*noise(p*14)[:, None]; n = noise(q); return 1-ss(0.0, 0.22, np.abs(n))

def folds(P):
    """Displacement along the normal in game units (negative = valley)."""
    from sculpt import KNEE, ANKLE, ELB, WRI, SHO, MTP
    a = mirror(P); s = P*[1, 1, 1]; x, y, z = a.T; h = np.zeros(len(P))
    neck = ss(.60, .74, z+(y-1.15)*.5)*(1-ss(1.00, 1.10, z+(y-1.45)*.3)); under = neck*ss(-.02, .10, z-.80-(y-1.19)*.62)
    h -= creases(s, (0, .72, .62), 26, 7)*(.0016*neck+.0034*under)
    h -= creases(s+3, (0, .85, .50), 44, 10)*.0016*neck
    trunk = ss(-.50, -.30, z)*(1-ss(.50, .68, z))*(1-ss(1.14, 1.20, y))
    h -= creases(s, (.0, .35, .94), 17, 4)*.0026*trunk*ss(.80, .95, y)
    h += np.sin((z+(y-1.0)*.35)*2*np.pi/.066)*.0022*ss(.10, .18, z)*(1-ss(.40, .50, z))*ss(.90, .96, y)*(1-ss(1.08, 1.13, y))     # ribs
    h -= creases(s, (0, .5, .86), 24, 6)*.0045*near(a, (.10, .93, .19), .17)                                     # flank in front of the thigh
    h -= creases(s, (.2, .4, .9), 24, 6)*.0040*near(a, (.13, .97, .47), .11)                                     # behind the arm
    h -= creases(s, (0, .55, -.83), 24, 6)*.0036*near(a, (.09, .93, -.27), .17)
    for c, d, r, k in ((KNEE, (0, .9, .4), .11, .0036), (ANKLE, (0, .9, .45), .075, .0032), (MTP, (0, .5, .87), .06, .0024), (ELB, (0, .8, .6), .065, .0032), (WRI, (0, .3, .95), .05, .0022), (SHO, (0, .7, .7), .10, .0026)):
        h -= creases(s, d, 44, 11)*k*near(a, c, r)
    leg = (1-ss(.60, .90, y))*ss(.2, .35, y); h -= creases(s+9, (0, .9, .2), 26, 8)*.0014*leg
    tail = 1-ss(-.75, -.45, z); h -= creases(s, (0, 0, 1), 26, 5)*.0020*tail*ss(-2.4, -1.4, z)
    head = ss(1.02, 1.12, z+(y-1.45)*.3)
    h -= creases(s, (0, .55, .83), 70, 22)*.0013*near(a, (.066, 1.505, 1.225), .075)                             # around the eye
    h -= creases(s, (0, .3, .95), 60, 20)*.0018*near(a, (.052, 1.415, 1.165), .07)                               # corner of the mouth
    h -= creases(s, (0, .1, .99), 55, 26)*.0010*head*(1-ss(.006, .03, np.abs(y-np.interp(z, [1.19, 1.67], [1.436, 1.420]))))*ss(1.2, 1.25, z)
    h += fbm(s*22, 2)*.0016*(1-.6*head)+fbm(s*7, 2)*.0022*(1-head)
    return h*1.30

def scale_size(P):
    """Radius of the skin scales in game units."""
    a = mirror(P); x, y, z = a.T; r = np.full(len(P), .0058)
    r = r+.0022*ss(1.12, 1.20, y)*(1-ss(.5, .8, z))                                      # larger along the back
    belly = (1-ss(.90, .97, y))*ss(-.35, -.2, z)*(1-ss(.10, .15, x)); r = r+.0030*belly
    neck = ss(.62, .85, z+(y-1.15)*.5); r = r*(1-.22*neck)
    head = ss(1.02, 1.12, z+(y-1.45)*.3); r = r*(1-head)+head*(.0045-.0010*ss(1.35, 1.65, z)+.0020*ss(1.545, 1.565, y))
    r = r*(1-.42*near(a, (.07, 1.52, 1.23), .055))
    r = r*(1-.35*ss(-1.2, -2.4, z)); low = 1-ss(.50, .75, y); r = r*(1-.15*low)
    r = r+.0060*(1-ss(.27, .31, y))*ss(.09, .13, y)*ss(-.02, .012, z-np.interp(y, [.08, .31], [.05, -.13]))    # scutes on the front of the foot
    r = np.where((y < .10), r*.80, r)
    arm = ss(.13, .16, x)*ss(.40, .46, z)*(1-ss(.86, .95, y)); r = r*(1-.30*arm); hand = ss(.72, .78, z)*ss(.12, .14, x)*(y < .9); r = r*(1-.25*hand)
    return r

def paint(P, N, rnd):
    """Linear base colour of the hide. rnd: one random value per scale."""
    a = mirror(P); x, y, z = a.T; n1 = fbm(P*6.0, 3); n2 = fbm(P*19.0+5, 2); wob = noise(P*2.4+3)
    back, side, belly = np.array([.040, .034, .019]), np.array([.150, .108, .048]), np.array([.430, .350, .215]); dark = np.array([.020, .015, .010]); rust = np.array([.200, .072, .022])
    head = ss(1.02, 1.14, z+(y-1.45)*.3); neck = ss(.62, .85, z+(y-1.15)*.5)*(1-head); leg = (1-ss(.72, 1.10, y+n1*.10))*ss(.09, .13, x)*(z < .4)*(z > -.5); arm = ss(.115, .150, x)*ss(.40, .47, z)*(1-ss(.92, 1.02, y))
    # height on the body: 0 at the belly line, 1 on the back
    yc = np.interp(z, [-2.8, -1.65, -.9, -.45, .04, .47, .64, .785, .888, .975, 1.07, 1.215, 1.43, 1.68], [1.080, 1.108, 1.075, 1.07, 1.06, 1.03, 1.075, 1.165, 1.285, 1.40, 1.48, 1.485, 1.450, 1.435])
    hh = np.interp(z, [-2.8, -1.65, -.9, -.45, .04, .47, .64, .785, .888, .975, 1.07, 1.215, 1.43, 1.68], [.006, .036, .085, .14, .165, .18, .16, .12, .09, .075, .07, .075, .06, .04])
    k = np.clip(.5+.5*(y-yc)/hh*.9+N[:, 1]*.10, 0, 1.2)+n1*.16
    under = np.clip(ss(.62, .9, z)*(z-np.interp(y, [1.09, 1.17, 1.29, 1.41], [.66, .80, .905, .99]))/.10, -1, 1)*neck; k = k-.38*under
    xi = np.interp(y, [.3, .9], [.205, .150]); k = k+(np.clip(.60+n1*.22-.34*(1-ss(-.03, .02, x-xi)), 0, 1)-k)*leg; k = k+(np.clip(.50+n1*.2+N[:, 0]*np.sign(P[:, 0])*.14, 0, 1)-k)*arm
    c = belly+(side-belly)*ss(.16, .46, k)[:, None]; c = c+(back-c)*ss(.62, .98, k)[:, None]
    c = c+(rust-c)*(ss(.46, .60, k)*(1-ss(.70, .86, k))*(.34+.5*n1.clip(-.4, .6)))[:, None].clip(0, .6)
    # stripes that start at the spine and thin out on the flank
    ph = z*2*np.pi/np.interp(z, [-2.8, -1.0, .6, 1.0], [.17, .205, .185, .115])+wob*3.4+(y-1.05)*3.2; st = np.sin(ph)*.5+.5+n2*.35
    width = np.interp(k, [.30, .55, .95], [.98, .74, .40]); s = ss(width, width+.13, st)*(1-head)*(1-leg*.8)*ss(.26, .40, k)
    ls = ss(.70, .84, np.sin(y*2*np.pi/.105+wob*3+z*5)*.5+.5+n2*.3)*leg*(1-ss(.80, .93, y))*(y > .30); s = np.maximum(s, ls*.75)
    c = c+(dark-c)*(s*.86)[:, None]
    # head: dark mask through the eye, rusty crest, pale lips
    m = ss(1.10, 1.18, z)*(1-ss(1.33, 1.52, z+n2*.08)); lin = 1.522-(z-1.228)*.12; mask = m*(1-ss(.012, .026, np.abs(y-lin)+n2*.012)); mask2 = (1-ss(1.06, 1.20, z))*ss(.98, 1.08, z)*(1-ss(.015, .035, np.abs(y-1.505-(z-1.1)*.2)+n2*.012)); c = c+(dark-c)*(np.maximum(mask, mask2)*head*.80)[:, None]
    crest = head*ss(1.535, 1.580, y+n2*.012)*ss(1.12, 1.2, z)*(1-ss(1.36, 1.46, z)); c = c+(np.array([.180, .066, .027])-c)*(crest*.72)[:, None]
    foot = 1-ss(.13, .30, y); c = c+(np.array([.055, .044, .030])-c)*(foot*.72)[:, None]
    hand = ss(.70, .80, z)*ss(.12, .14, x)*(y < .85); c = c+(np.array([.050, .040, .028])-c)*(hand*.7)[:, None]
    # every scale has its own shade, some are pale or almost black
    v = 1+(rnd-.5)*.34; v = np.where(rnd > .97, 1.40, v); v = np.where(rnd < .035, .62, v); return np.clip(c*(v*(1+n2*.30))[:, None], .004, .8)
