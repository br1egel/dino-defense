"""The weapons. Fixed points shared with the game (VMW, placeGun): muzzle and sight line of every weapon stay where they were."""
from kit import *
import kit

BLK, GUN, GREY = (.018, .0185, .020), (.060, .063, .069), (.16, .165, .175)
STL, OLV, TAN = (.36, .365, .375), (.060, .070, .034), (.23, .175, .105)
WHT, CU, BRS, YEL, RED = (.33, .345, .35), (.60, .27, .13), (.56, .39, .15), (.62, .40, .025), (.38, .030, .018)


def receiver(prof, w, mat, col, bevel=.0045, segs=3, **k): return side(prof, w, mat=mat, col=col, bevel=bevel, segs=segs, **k)


def stock(z0=.13, z1=.30, y=-.005, col=BLK):
    """short skeleton stock: tube, cheek piece, rubber pad"""
    cyl((0, y, z0-.01), (0, y, z1-.01), .0125, n=20, mat=BLUED, col=GUN, bevel=.001)
    for i in range(5): ring(z0+.022+i*.022, .0115, .0140, .0022, c=(0, y), n=20, mat=BLUED, col=GUN, bevel=.0006, segs=1)
    side([(z1-.105, y+.022), (z1-.006, y+.026), (z1-.006, y-.088), (z1-.026, y-.090), (z1-.040, y-.030), (z1-.105, y-.018)], .0165, mat=POLY, col=col, bevel=.005, segs=3, cuts=[side([(z1-.034, y-.020), (z1-.018, y-.020), (z1-.018, y-.070), (z1-.026, y-.070)], .05, cut=True, mat=0, col=0)])
    side([(z1-.007, y+.028), (z1+.008, y+.024), (z1+.010, y-.035), (z1+.006, y-.090), (z1-.007, y-.092)], .0175, mat=RUBBER, col=BLK, bevel=.0035, segs=3)


# 12) cryo-plasma rifle: white shell over a dark frame, two caged cryo lines, frosted fins
def cryo():
    ice = (.12, .62, .85)
    # lower frame and grip
    receiver([(.155, .012), (.155, -.020), (.120, -.036), (-.030, -.036), (-.046, -.052), (-.150, -.052), (-.166, -.036), (-.190, -.030), (-.190, .010)], .0235, POLY, (.030, .034, .040))
    pistol_grip(.085, -.034); stock(.15, .29, -.002)
    # upper shell: faceted, stepped, with a cheek line and a cut-out that shows the core
    shell = [(.150, .012), (.150, .036), (.128, .050), (-.060, .050), (-.082, .044), (-.200, .044), (-.216, .030), (-.216, .006), (-.120, .006), (-.100, -.006), (.020, -.006), (.040, .012)]
    receiver(shell, .0315, CERAMIC, WHT, .0055, 3, cuts=[slots(-.190, -.105, 1, .0265, .0085, gap=.0), slots(-.075, .010, 6, .024, .0105, gap=.5, slant=.35), box((0, .050, .052), (.06, .0016, .0009), cut=True), box((-.0316, .026, .052), (.0012, .03, .0009), cut=True), box((.0316, .026, .052), (.0012, .03, .0009), cut=True), box((-.021, .050, .100), (.0040, .0025, .030), cut=True), box((.021, .050, .100), (.0040, .0025, .030), cut=True)])
    for s in (-1, 1): [box((s*.021, .0478, .078+i*.011), (.0040, .0008, .0018), mat=BLUED, col=GUN) for i in range(5)]
    box((0, .024, -.030), (.0262, .013, .052), mat=BLUED, col=(.03, .033, .038)); lathe([(-.196, .0100), (-.098, .0100)], c=(0, .0265), n=20, mat=GLOW, col=ice)
    for s in (-1, 1): cyl((s*.0235, .0265, -.193), (s*.0235, .0265, -.102), .0062, n=14, mat=GLASS, col=(.02, .10, .13))
    side([(.147, .0325), (.040, .0325), (.034, .0265), (.147, .0265)], .0003, x=-.0317, mat=DECAL, col=(.04, .22, .30)); text('KRYO  KP-11', (-.0318, .0190, .092), .0088, col=(.05, .06, .07)); text('−196 °C', (-.0318, .0090, .098), .0055, col=(.05, .06, .07))
    for z in (.135, .040, -.090, -.205): screw((.0310, .036, z), (1, 0, 0), .0034, sym=True)
    for z in (.100, .020, -.130): screw((.0232, -.020, z), (1, 0, 0), .0036, sym=True)
    # rear plate and charging handle, seen from behind while aiming
    box((0, .026, .152), (.024, .018, .004), mat=BLUED, col=GUN, bevel=.0025); lathe([(.154, .010), (.160, .010), (.163, .008)], c=(0, .026), n=20, mat=STEEL, col=GREY, bevel=.0008); box((0, .043, .146), (.017, .0035, .008), mat=BLUED, col=GUN, bevel=.0015)
    for x in (-.012, 0, .012): box((x, .0425, .154), (.002, .0012, .0012), mat=GLOW, col=ice)
    # handguard: open cage of four rods around two cold lines
    extrude(octa(.0290, .0300, .010, 0, .012), -.236, -.214, mat=BLUED, col=GUN, bevel=.0022); extrude(octa(.0290, .0300, .010, 0, .012), -.532, -.512, mat=BLUED, col=GUN, bevel=.0022)
    for s in (-1, 1):
        cyl((s*.0205, .012, -.232), (s*.0205, .012, -.516), .0088, n=18, mat=GLASS, col=(.03, .17, .22)); cyl((s*.0205, .012, -.250), (s*.0205, .012, -.500), .0032, n=8, mat=GLOW, col=ice)
        for z in (-.262, -.372, -.484): ring(z, .0086, .0112, .0045, c=(s*.0205, .012), n=20, mat=STEEL, col=STL, bevel=.0010, segs=1)
        for yy in (.0355, -.0135): cyl((s*.0205, yy, -.222), (s*.0205, yy, -.522), .0040, n=12, mat=STEEL, col=GREY)
        side([(-.244, .0330), (-.502, .0330), (-.512, .0235), (-.246, .0235)], .0016, x=s*.0318, mat=CERAMIC, col=WHT, bevel=.0010, cuts=[slots(-.256, -.500, 5, .0283, .0024, gap=.3)])
    forestock(-.236, -.512)
    # barrel: fins getting smaller, ported muzzle
    lathe([(-.215, .0135), (-.700, .0115), (-.700, .0135), (-.716, .0135)], c=(0, .020), n=28, mat=BLUED, col=GUN, bevel=.0008)
    for i in range(12): r = .0265-.0007*i; ring(-.546-i*.0118, .011, r, .0021, c=(0, .020), n=32, mat=STEEL, col=(.42, .47, .50), bevel=.0007, segs=1)
    lathe([(-.700, .0165), (-.708, .0190), (-.772, .0190), (-.782, .0165), (-.782, .0095), (-.720, .0085)], c=(0, .020), n=32, mat=BLUED, col=GUN, bevel=.0008, segs=1, cuts=[slots(-.714, -.770, 4, .020, .0060, gap=.45)])
    ring(-.776, .0088, .0104, .0012, c=(0, .020), n=24, mat=GLOW, col=ice)
    # rails, sight, hoses, cell
    rail(.0585, .120, -.205); rail(.0520, -.240, -.508); side([(-.236, .044), (-.512, .044), (-.512, .0385), (-.236, .0385)], .0105, mat=BLUED, col=GUN, bevel=.001)
    side([(.124, .052), (-.208, .052), (-.208, .044), (.124, .044)], .0100, mat=BLUED, col=GUN, bevel=.001); reflex(.095, -.020, (.20, .85, 1.0), base=.0585)
    pipe([(-.026, -.004, -.196), (-.040, -.012, -.215), (-.040, -.006, -.250), (-.027, .008, -.258)], .0048, mat=RUBBER); pipe([(.026, -.004, -.196), (.040, -.012, -.215), (.040, -.006, -.250), (.027, .008, -.258)], .0048, mat=RUBBER)
    for s in (-1, 1): cyl((s*.022, -.0035, -.190), (s*.0275, -.0045, -.199), .0066, n=6, mat=BRASS, col=BRS, bevel=.0006, segs=1)
    upgrades((-.0410, .026, -.300), (-.155, -.120, .0205, .033), (.020, -.560, .0275), (.10, .60, .75))
    group('mag'); cellmag(-.120, -.052, ice)


def cellmag(z, y, glow, col=(.030, .034, .040), h=.095, tilt=0):
    """energy cell in a cage: window on both sides, contacts on top, pull loop below"""
    side([(z+.0255, y+.012), (z+.0275, y-h), (z-.0255, y-h), (z-.0275, y+.012)], .0165, mat=POLY, col=col, bevel=.004, segs=3, cuts=[box((0, y-h*.47, z), (.05, h*.27, .0135), cut=True)])
    box((0, y-h*.47, z), (.0118, h*.285, .0150), mat=GLASS, col=[c*.18 for c in glow]); cyl((0, y-h*.22, z), (0, y-h*.72, z), .0060, n=12, mat=GLOW, col=glow)
    for i in range(4): box((0, y-h*(.29+i*.12), z), (.0128, .0014, .0155), mat=STEEL, col=GREY)
    box((0, y-h-.003, z), (.0185, .0052, .0305), mat=RUBBER, col=BLK, bevel=.002)
    for s in (-1, 1): box((s*.0168, y-.004, z), (.0010, .006, .018), mat=STEEL, col=GREY, bevel=.0005, segs=1)
    pipe([(0, y-h-.007, z+.016), (0, y-h-.020, z+.012), (0, y-h-.020, z-.012), (0, y-h-.007, z-.016)], .0028, n=8, mat=CLOTH, col=TAN)


# 8) railgun: two copper rails in a clamped frame, capacitor bank, optic
def railgun():
    glow = (.10, .55, .95)
    receiver([(.180, .030), (.180, -.012), (.150, -.038), (-.040, -.038), (-.052, -.050), (-.146, -.050), (-.160, -.034), (-.190, -.034), (-.190, .040), (.120, .044)], .0265, PAINT, (.032, .039, .042), .005, 3, cuts=[slots(-.060, .060, 7, .012, .012, gap=.55)])
    box((0, .012, 0), (.0245, .016, .066), mat=BLUED, col=BLK); pistol_grip(.085, -.036); stock(.17, .30, .004)
    text('EM-7', (-.0270, .030, .118), .0135, col=(.55, .55, .50)); text('VORSICHT  40 kV', (-.0270, .0180, .114), .0058, col=(.62, .40, .03)); flat([(0, .009), (-.009, -.007), (.009, -.007)], (-.0269, .013, -.110), 'left', YEL); flat([(.0012, .0045), (-.0022, -.0008), (.0002, -.0008), (-.0010, -.0050), (.0024, .0006), (0, .0006)], (-.0271, .012, -.110), 'left', (.01, .01, .01))
    for z in (.160, .075, -.075, -.175): screw((.0263, -.024, z), (1, 0, 0), .0038, sym=True)
    # rails: copper conductors backed by steel, insulator between, clamps with four bolts each
    for s in (-1, 1):
        extrude([(s*.0085, .012), (s*.0200, .009), (s*.0200, .043), (s*.0085, .040)][::s], -.846, -.150, mat=BRASS, col=CU, bevel=.0014)
        extrude([(s*.0205, .006), (s*.0330, .010), (s*.0330, .042), (s*.0205, .046)][::s], -.830, -.190, mat=PAINT, col=(.032, .039, .042), bevel=.0022, cuts=[slots(-.24, -.80, 11, .026, .0075, gap=.62)])
    for i in range(11): box((0, .026, -.235-i*.056), (.0086, .0105, .0085), mat=CERAMIC, col=(.42, .40, .35), bevel=.0010, segs=1)
    lathe([(-.190, .0026), (-.838, .0026)], c=(0, .026), n=8, mat=GLOW, col=glow)
    for i in range(6):
        z = -.225-i*.1125; extrude(octa(.0405, .0310, .0095, 0, .026), z-.0125, z+.0125, mat=BLUED, col=GUN, bevel=.0018, cuts=[extrude(octa(.0322, .0212, .003, 0, .026), z-.02, z+.02, cut=True, mat=0, col=0)])
        for y in (.041, .011): screw((.0403, y, z), (1, 0, 0), .0042, sym=True, col=(.30, .30, .31))
    extrude(octa(.0370, .0275, .009, 0, .026), -.858, -.826, mat=STEEL, col=GREY, bevel=.0026, cuts=[box((0, .026, -.85), (.0088, .0135, .05), cut=True)])
    # capacitor bank left and right, bus bars and cables
    for s, a in ((-1, 3), (1, 3)):
        for i in range(a):
            z = -.206-i*.060; turned((s*.0150, -.022, z), (s*.0150, -.022, z-.052), [(0, .0125), (.03, .0145), (.10, .0145), (.13, .0132), (.17, .0145), (.97, .0145), (1, .0125)], n=24, mat=PAINT, col=(.020, .045, .085), bevel=.0006, segs=1)
    side([(-.196, -.034), (-.390, -.034), (-.390, -.043), (-.196, -.043)], .0300, mat=POLY, col=BLK, bevel=.003); side([(-.384, .004), (-.384, -.043), (-.470, -.036), (-.500, -.014), (-.500, .004)], .0240, mat=POLY, col=BLK, bevel=.006, segs=3)
    for i in range(4): box((0, -.0385, -.400-i*.016), (.0180, .0022, .0045), mat=RUBBER, col=BLK, bevel=.001, segs=1)
    for s in (-1, 1): pipe([(s*.029, -.010, -.180), (s*.044, -.012, -.200), (s*.046, .002, -.260), (s*.040, .010, -.302), (s*.033, .014, -.318)], .0050, mat=RUBBER, col=(.10, .028, .012)); cyl((s*.0265, -.010, -.176), (s*.034, -.0105, -.184), .0072, n=6, mat=BRASS, col=BRS, bevel=.0006, segs=1)
    # charge gauge facing the shooter, rear plate
    box((0, .016, .184), (.0225, .0200, .005), mat=BLUED, col=GUN, bevel=.003)
    for i in range(5): box((-.0130+i*.0065, .0255, .1895), (.0022, .0045, .0008), mat=GLOW, col=glow if i < 4 else (.9, .25, .05))
    for x in (-.017, .017): screw((x, .003, .1888), (0, 0, 1), .0032)
    side([(.128, .0500), (-.196, .0500), (-.196, .0400), (.128, .0400)], .0110, mat=BLUED, col=GUN, bevel=.001); rail(.0580, .124, -.192); side([(-.205, .0530), (-.800, .0530), (-.800, .0470), (-.205, .0470)], .0080, mat=BLUED, col=GUN, bevel=.001)
    reflex(.090, .010, (.25, .75, 1.0), base=.058); side([(-.786, .052), (-.800, .052), (-.797, .0885), (-.791, .0885)], .0013, mat=BLUED, col=GUN, bevel=.0006, segs=1)
    upgrades((-.0500, .030, -.395), (-.124, -.099, .0195, .042), None)
    group('mag'); side([(-.062, -.036), (-.064, -.118), (-.134, -.112), (-.136, -.036)], .0160, mat=PAINT, col=(.032, .039, .042), bevel=.0035, segs=3, cuts=[slots(-.074, -.126, 3, -.078, .024, gap=.45)])
    box((0, -.078, -.099), (.0135, .030, .030), mat=BLUED, col=BLK)
    for i in range(3): cyl((0, -.078, -.0826-i*.0173), (0, -.056, -.0826-i*.0173), .0055, .0052, n=12, mat=STEEL, col=STL); cyl((0, -.100, -.0826-i*.0173), (0, -.078, -.0826-i*.0173), .0055, n=12, mat=BRASS, col=CU)
    side([(-.060, -.112), (-.060, -.124), (-.138, -.118), (-.138, -.106)], .0180, mat=RUBBER, col=BLK, bevel=.0025)


# 2) pump gun: ribbed barrel over the magazine tube, walnut, shell holder; pump and bolt are separate parts
def shotgun():
    wal = (.135, .050, .020); hull = (.36, .022, .014)
    lathe([(.0, .0205), (-.070, .0200), (-.420, .0165), (-.772, .0155), (-.776, .0180), (-.800, .0180), (-.803, .0165), (-.803, .0118), (-.740, .0112)], c=(0, .044), n=32, mat=BLUED, col=GUN, bevel=.0008, segs=1)
    lathe([(0, .0175), (-.640, .0170), (-.642, .0190), (-.682, .0190), (-.690, .0150)], c=(0, .002), n=28, mat=BLUED, col=GUN, bevel=.0010, segs=1, cuts=[box((math.cos(a/12*TAU)*.0200, .002+math.sin(a/12*TAU)*.0200, -.664), (.0018, .0018, .014), cut=True) for a in range(12)])
    side([(-.606, .060), (-.606, -.016), (-.628, -.016), (-.628, .060)], .0075, mat=BLUED, col=GUN, bevel=.0025); screw((.0072, .023, -.617), (1, 0, 0), .0036, sym=True)
    # receiver, milled flat sides with a rounded back
    side([(.152, .020), (.148, .050), (.128, .0655), (-.100, .0655), (-.108, .058), (-.108, -.018), (-.096, -.026), (.110, -.026), (.138, -.010)], .0250, mat=BLUED, col=(.045, .047, .053), bevel=.0060, segs=3,
         cuts=[box((.028, .036, -.030), (.008, .0125, .044), cut=True), box((0, -.028, -.045), (.0135, .010, .046), cut=True), box((-.0252, .0525, .010), (.0006, .0006, .095), cut=True), box((-.0252, -.0080, .010), (.0006, .0006, .095), cut=True)])
    box((.012, .036, -.030), (.010, .011, .043), mat=BLUED, col=BLK); side([(-.004, -.0235), (-.088, -.0235), (-.088, -.0205), (-.004, -.0205)], .0115, mat=STEEL, col=GREY, bevel=.0008, segs=1)
    for z in (.082, .128): cyl((-.0258, .004, z), (.0258, .004, z), .0038, n=16, mat=STEEL, col=GREY, bevel=.0008, segs=1)
    text('TK-12', (-.0253, .0225, .108), .0100, col=(.30, .29, .26)); text('KAL. 12/76', (-.0253, .0130, .108), .0052, col=(.30, .29, .26))
    pipe([(0, -.022, .028), (0, -.050, .032), (0, -.063, .058), (0, -.058, .086), (0, -.024, .104)], .0036, n=10, mat=BLUED, col=GUN); pipe([(0, -.020, .068), (0, -.038, .063), (0, -.050, .055)], lambda t: .0036-.0012*t, n=10, mat=STEEL, col=GREY); cyl((-.0060, -.020, .094), (.0110, -.020, .094), .0032, n=12, mat=STEEL, col=GREY, bevel=.0006, segs=1)
    pistol_grip(.112, -.012, col=wal, mat=WOOD, guard=False)
    # stock: lofted oval, comb, pistol wrist, pad, sling swivel
    S = [(.118, .012, .020, .0205), (.150, .006, .021, .0190), (.180, -.004, .022, .0170), (.215, -.012, .028, .0178), (.270, -.024, .040, .0200), (.340, -.036, .051, .0212), (.424, -.046, .059, .0218)]; V, F = [], []; n = 28
    for z, y, h, w in S:
        for i in range(n): a = i/n*TAU; c, s = math.cos(a), math.sin(a); V.append((abs(c)**.85*math.copysign(w, c), y+abs(s)**.85*math.copysign(h, s), z))
    for j in range(len(S)-1): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    F += [list(range(n)), [(len(S)-1)*n+i for i in range(n)]]; kit._done(kit._mesh(V, F), WOOD, wal, 0, 1, None)
    side([(.424, .013), (.446, .010), (.448, -.050), (.444, -.104), (.424, -.105)], .0205, mat=RUBBER, col=BLK, bevel=.0050, segs=2); side([(.420, .0135), (.425, .0135), (.425, -.1055), (.420, -.1055)], .0214, mat=POLY, col=(.5, .48, .42), bevel=.004, segs=1)
    # shell holder: webbing plate with loops and five shells
    side([(.108, .046), (-.066, .046), (-.066, -.006), (.108, -.006)], .0018, x=-.0268, mat=POLY, col=BLK, bevel=.0010, segs=1)
    for i in range(5):
        z = -.046+i*.0335; group('shells'); turned((-.0385, .058, z), (-.0385, -.020, z), [(0, .0084), (.02, .0100), (.74, .0100)], n=18, mat=PAINT, col=hull); turned((-.0385, .0005, z), (-.0385, -.0215, z), [(0, .0102), (.86, .0102), (.88, .0116), (1, .0116)], n=18, mat=BRASS, col=BRS, bevel=.0004, segs=1); group('body'); ring(.022, .0100, .0118, .0090, c=(-.0385, z), axis='y', n=18, mat=CLOTH, col=(.030, .032, .022))
    # ventilated rib, bead, ghost ring on the sight line
    side([(-.060, .0695), (-.790, .0695), (-.790, .0728), (-.060, .0728)], .0042, mat=BLUED, col=GUN, bevel=.0006, segs=1)
    for i in range(12): box((0, .0650, -.085-i*.0625), (.0030, .0055, .0055), mat=BLUED, col=GUN)
    cyl((0, .0720, -.772), (0, .0810, -.772), .0024, .0017, n=12, mat=BLUED, col=GUN); ball((0, .0838, -.772), .0030, n=14, mat=GLOW, col=(1.0, .34, .05))
    group('sight')
    ring(.085, .0068, .0098, .0020, c=(0, .0845), n=28, mat=BLUED, col=GUN, bevel=.0006, segs=1); side([(.066, .064), (.104, .064), (.098, .0715), (.090, .0765), (.080, .0765), (.072, .0715)], .0090, mat=BLUED, col=GUN, bevel=.0012, segs=1)
    for s in (-1, 1): side([(.074, .068), (.096, .068), (.089, .0930), (.081, .0930)], .0011, x=s*.0118, mat=BLUED, col=GUN, bevel=.0007, segs=1)
    group('body')
    upgrades((-.0270, .012, -.520), None, (.044, -.690, .0175))
    group('bolt'); box((.0225, .036, -.030), (.0022, .0100, .040), mat=STEEL, col=STL, bevel=.0010, segs=1); cyl((.022, .030, -.010), (.041, .030, -.010), .0040, .0050, n=16, mat=STEEL, col=GREY, bevel=.0010, segs=1)
    group('pump')
    prof = [(-.206, .0300), (-.216, .0345)]
    for i in range(11): z = -.232-i*.0172; prof += [(z+.0056, .0352), (z+.0030, .0325), (z-.0030, .0325), (z-.0056, .0352)]
    lathe(prof+[(-.424, .0345), (-.438, .0290)], c=(0, .002), n=32, mat=WOOD, col=wal, limit=60); ring(-.2050, .0190, .0300, .0040, c=(0, .002), n=28, mat=BLUED, col=GUN, bevel=.001, segs=1); ring(-.4400, .0190, .0290, .0040, c=(0, .002), n=28, mat=BLUED, col=GUN, bevel=.001, segs=1)
    for s in (-1, 1): box((s*.0215, .010, -.150), (.0018, .0055, .058), mat=STEEL, col=GREY, bevel=.0006, segs=1)


# 3) six barrels, electric drive on top left, belt chute from the drum
def minigun():
    lathe([(.112, .020), (.108, .044), (.096, .052), (.030, .052), (.026, .060), (-.006, .060), (-.010, .054), (-.110, .054), (-.114, .066), (-.146, .066), (-.152, .058)], n=40, mat=BLUED, col=(.050, .052, .058), bevel=.0014, segs=1)
    for i in range(9): ring(-.024-i*.0095, .052, .0585, .0020, n=40, mat=BLUED, col=GUN)
    for i in range(8): a = (i+.5)/8*TAU; screw((math.cos(a)*.036, math.sin(a)*.036, .1095), (0, 0, 1), .0042); screw((math.cos(a)*.0625, math.sin(a)*.0625, -.1460), (0, 0, -1), .0036)
    lathe([(.110, .017), (.120, .017), (.122, .012)], n=24, mat=STEEL, col=GREY, bevel=.001)
    # drive motor with cooling ribs, clamp and cable
    turned((-.052, .052, .070), (-.052, .052, -.112), [(0, .015), (.04, .022), (.20, .0225), (.96, .0225), (1, .017)], n=28, mat=PAINT, col=(.038, .042, .036), bevel=.0012, segs=1)
    for i in range(8): ring(.026-i*.0100, .0220, .0262, .0020, c=(-.052, .052), n=28, mat=PAINT, col=(.038, .042, .036))
    for z in (.052, -.082): ring(z, .0220, .0255, .0055, c=(-.052, .052), n=28, mat=STEEL, col=GREY, bevel=.001, segs=1)
    text('24 V', (-.0790, .0530, -.0665), .0085, col=(.5, .5, .45)); pipe([(-.052, .058, .068), (-.054, .064, .100), (-.030, .050, .124), (-.010, .020, .128), (0, .004, .121)], .0052, col=(.02, .02, .022)); pipe([(-.060, .048, .068), (-.066, .050, .100), (-.040, .020, .128), (-.012, .004, .126)], .0042, col=(.17, .02, .012))
    # receiver plates, carry frame, sight
    for s in (-1, 1): side([(.100, .030), (.100, -.055), (-.120, -.055), (-.140, -.020), (-.140, .030), (-.100, .010), (.050, .010)], .0030, x=s*.0565, mat=PAINT, col=OLV, bevel=.0012, segs=1, cuts=[slots(.060, -.090, 4, -.026, .0110, gap=.35)]); [screw((s*.0594, y, z), (s, 0, 0), .0040) for y, z in ((.020, .086), (-.044, .086), (-.044, -.108), (.014, -.126))]
    side([(.096, .056), (.090, .076), (-.128, .076), (-.142, .056), (-.120, .056), (-.112, .066), (.070, .066), (.078, .056)], .0130, mat=BLUED, col=GUN, bevel=.0020, segs=2); rail(.0860, .080, -.120)
    side([(.034, .084), (.034, .106), (-.022, .106), (-.022, .084)], .0100, mat=BLUED, col=GUN, bevel=.002, cuts=[slots(.026, -.014, 2, .0950, .0050, gap=.3)]); reflex(.140, .000, (1.0, .22, .04), base=.1050)
    # feeder and flexible chute, brass showing between the links
    side([(-.010, .006), (-.010, -.062), (-.104, -.062), (-.104, .006)], .0100, x=-.0690, mat=BLUED, col=GUN, bevel=.0030, segs=2); P = [Vector(p) for p in ((-.072, -.058, -.056), (-.082, -.082, -.056), (-.088, -.106, -.054), (-.086, -.130, -.050), (-.074, -.150, -.046))]
    for i in range(14):
        t = i/13*3.999; k = int(t); f = t-k; p = P[k].lerp(P[k+1], f); d = (P[k+1]-P[k]).normalized(); an = math.degrees(math.atan2(d.x, -d.y)); box((0, 0, 0), (.0110, .0028, .040), mat=STEEL if i % 2 else BLUED, col=GREY if i % 2 else GUN, xf=rot(p, z=an)); cyl(p+Vector((0, 0, .034)), p-Vector((0, 0, .020)), .0050, n=10, mat=BRASS, col=BRS)
    # fixed collar in front with the grip for the left hand
    for a in (35, 145, 215, 325): cyl((math.cos(math.radians(a))*.0640, math.sin(math.radians(a))*.0640, -.120), (math.cos(math.radians(a))*.0690, math.sin(math.radians(a))*.0690, -.232), .0050, n=12, mat=STEEL, col=GREY)
    ring(-.232, .0660, .0745, .0090, n=44, mat=BLUED, col=GUN, bevel=.0018, segs=1); side([(-.212, -.070), (-.212, -.084), (-.252, -.084), (-.252, -.070)], .0165, mat=BLUED, col=GUN, bevel=.0025); foregrip(-.232, -.082); pistol_grip(.078, -.054)
    upgrades((-.0800, .008, -.232), (-.196, -.070, .046, .046), None)
    group('mag'); c = (0, -.122)
    lathe([(.018, .050), (.012, .0660), (-.150, .0660), (-.156, .050)], c=c, n=40, mat=PAINT, col=OLV, bevel=.0030, segs=2)
    for z in (-.012, -.069, -.126): ring(z, .0650, .0690, .0040, c=c, n=40, mat=PAINT, col=OLV, bevel=.0010, segs=1)
    lathe([(.017, .020), (.024, .020), (.026, .016)], c=c, n=20, mat=STEEL, col=GREY, bevel=.001); text('7,62 x 51', (0, -.098, .0186), .0100, 'back', (.45, .43, .30)); text('150', (0, -.150, .0186), .0140, 'back', (.45, .43, .30))
    group('barrels')
    for i in range(6):
        a = i/6*TAU; x, y = math.cos(a)*.0400, math.sin(a)*.0400
        lathe([(-.150, .0125), (-.300, .0125), (-.310, .0105), (-.800, .0100), (-.802, .0125), (-.838, .0125), (-.840, .0110), (-.840, .0060), (-.815, .0058)], c=(x, y), n=16, mat=HOT, col=(.085, .088, .096), bevel=.0005, segs=1)
    lathe([(-.150, .020), (-.420, .012), (-.790, .012)], n=16, mat=HOT, col=(.05, .05, .055))
    star = [(math.cos(i/48*TAU)*(.0475+.0085*abs(math.cos(i/48*TAU*3))**1.5), math.sin(i/48*TAU)*(.0475+.0085*abs(math.cos(i/48*TAU*3))**1.5)) for i in range(48)]
    for z in (-.300, -.520, -.745): extrude(star, z-.0100, z+.0100, mat=HOT, col=(.050, .052, .058), bevel=.0015, segs=1); [screw((math.cos((i+.5)/6*TAU)*.0330, math.sin((i+.5)/6*TAU)*.0330, z+.0100), (0, 0, 1), .0034) for i in range(6)]
    ring(-.812, .0535, .0580, .0080, n=44, mat=HOT, col=(.050, .052, .058), bevel=.0014, segs=1)


# 4) shoulder launcher: steel lined tube, electronics on the left, rocket nose in the muzzle
def rocket():
    am = (.95, .42, .06); T = (0, .020)
    lathe([(.250, .0740), (.242, .0760), (.176, .0560), (.150, .0540), (-.700, .0540), (-.706, .0620), (-.740, .0640), (-.746, .0600), (-.806, .0600), (-.818, .0650), (-.830, .0630), (-.830, .0500), (.150, .0490), (.250, .0690)], c=T, n=48, closed=True, mat=PAINT, col=OLV, bevel=.0014, segs=1)
    for z in (.140, -.090, -.450, -.690): ring(z, .0535, .0590, .0085, c=T, n=48, mat=BLUED, col=GUN, bevel=.0016, segs=1); cyl((-.010, .0790, z), (.010, .0790, z), .0045, n=12, mat=STEEL, col=GREY)
    lathe([(-.118, .0572), (-.122, .0590), (-.418, .0590), (-.422, .0572)], c=T, n=48, mat=RUBBER, col=(.026, .028, .020), cuts=[ring(-.140-i*.0215, .0575, .07, .0028, c=T, n=48, cut=True) for i in range(13)])
    stripes(T, .0544, -.640, -.676, 14, YEL); text('RPW-84 mm', (-.0546, .0230, .030), .0140, col=(.42, .40, .24)); text('HOHLLADUNG', (-.0544, .0110, .036), .0068, col=(.42, .40, .24)); text('RÜCKSTRAHL!', (-.0535, .0300, .108), .0070, col=(.55, .07, .03))
    # firing unit with a small screen towards the shooter
    side([(-.110, .072), (-.110, .012), (-.128, .000), (-.270, .000), (-.290, .016), (-.290, .064), (-.276, .072)], .0200, x=-.0780, mat=POLY, col=(.030, .032, .028), bevel=.0045, segs=2, cuts=[box((-.0985, .036, -.200), (.0012, .022, .052), cut=True)])
    box((-.0780, .0400, -.1100), (.0150, .0200, .0015), mat=GLASS, col=(.010, .018, .012), bevel=.0010, segs=1); [box((-.0880+i*.0050, .0320+h, -.1083), (.0014, h, .0003), mat=GLOW, col=(.15, .70, .22)) for i, h in enumerate((.004, .007, .005, .010, .003))]; box((-.0780, .0535, -.1083), (.0110, .0010, .0003), mat=GLOW, col=am)
    lathe([(-.288, .0165), (-.300, .0175), (-.318, .0175), (-.318, .0140), (-.306, .0130)], c=(-.0780, .042), n=28, mat=BLUED, col=GUN, bevel=.001, segs=1); lathe([(-.3080, .0140), (-.3090, .0100), (-.3095, 0)], c=(-.0780, .042), n=24, mat=GLASS, col=(.05, .02, .06))
    for i, c in enumerate(((.30, .03, .02), (.03, .20, .05), (.28, .22, .03))): cyl((-.0960, .058, -.140-i*.016), (-.1005, .058, -.140-i*.016), .0044, n=14, mat=PAINT, col=c, bevel=.001, segs=1)
    text('SICHER', (-.0976, .0420, -.170), .0062, col=(.5, .5, .45)); text('SCHARF', (-.0976, .0330, -.170), .0062, col=(.55, .08, .04)); [screw((-.0978, y, z), (-1, 0, 0), .0032) for y, z in ((.064, -.262), (.010, -.262), (.010, -.136))]
    pipe([(-.078, .000, -.130), (-.074, -.030, -.120), (-.040, -.052, -.090), (-.016, -.052, -.066)], .0044)
    # sight bridge, grips, shoulder rest, sling
    side([(.030, .070), (.030, .084), (.020, .096), (-.110, .096), (-.120, .084), (-.120, .070)], .0120, mat=BLUED, col=GUN, bevel=.0024, cuts=[slots(.012, -.100, 4, .0820, .0052, gap=.35)]); rail(.1060, .026, -.116); reflex(.135, -.050, am, base=.1055)
    side([(.090, -.030), (.080, -.052), (-.080, -.052), (-.096, -.030)], .0170, mat=POLY, col=(.030, .032, .028), bevel=.0045, segs=2); pistol_grip(.040, -.050); side([(-.320, -.028), (-.324, -.046), (-.376, -.046), (-.380, -.028)], .0180, mat=POLY, col=(.030, .032, .028), bevel=.004); foregrip(-.350, -.044)
    side([(.230, -.050), (.120, -.032), (.120, -.050), (.150, -.064), (.226, -.074)], .0260, mat=RUBBER, col=BLK, bevel=.006, segs=2); pipe([(-.030, .076, .140), (-.060, .050, .120), (-.066, -.030, -.010), (-.066, -.075, -.200), (-.062, -.040, -.390), (-.042, .066, -.450)], .0036, mat=CLOTH, col=TAN)
    upgrades((-.0670, .020, -.560), (-.045, -.215, .024, .050), None)
    group('load'); lathe([(-.560, .0300), (-.640, .0460), (-.720, .0470), (-.732, .0455), (-.800, .0330), (-.846, .0130), (-.852, .0130), (-.872, .0085), (-.876, 0)], c=T, n=36, mat=PAINT, col=(.072, .080, .042), bevel=.0010, segs=1)
    ring(-.728, .0440, .0476, .0040, c=T, n=36, mat=PAINT, col=YEL); lathe([(-.846, .0140), (-.858, .0140), (-.880, .0075), (-.884, 0)], c=T, n=24, mat=BRASS, col=BRS, bevel=.0006, segs=1)


# 5) flamethrower: burner behind a perforated shield, fuel bottle below, pressure gauge
def flame():
    am = (1.0, .36, .05); T = (0, .020); org = (.30, .070, .012)
    side([(.150, .030), (.140, .052), (-.180, .052), (-.206, .040), (-.206, -.010), (-.180, -.030), (.120, -.030), (.150, -.010)], .0260, mat=PAINT, col=(.028, .030, .029), bevel=.005, segs=2, cuts=[slots(.020, .110, 6, .010, .0110, gap=.5)]); box((0, .010, .066), (.0235, .015, .05), mat=BLUED, col=BLK); pistol_grip(.080, -.028); stock(.14, .28, .006)
    for z in (.128, -.020, -.120, -.190): screw((.0258, .036, z), (1, 0, 0), .0038, sym=True)
    box((0, .012, .152), (.0205, .0170, .0035), mat=BLUED, col=GUN, bevel=.0022); [screw((x, y, .1553), (0, 0, 1), .0034) for x in (-.0155, .0155) for y in (.0005, .0235)]; lathe([(.155, .0085), (.166, .0085), (.168, .0070)], c=(0, .012), n=8, mat=BRASS, col=BRS, bevel=.0012, segs=1)
    text('FW-90', (-.0263, .0190, -.066), .0140, col=(.50, .48, .40)); flat([(0, .0100), (-.0100, -.0075), (.0100, -.0075)], (-.0263, .018, -.152), 'left', YEL); flat([(0, .0060), (-.0030, .0005), (-.0024, -.0045), (.0024, -.0045), (.0032, .0010), (.0012, .0022)], (-.0265, .017, -.152), 'left', (.01, .01, .01))
    # fuel tube, valve block, shield, burner
    lathe([(-.200, .0170), (-.500, .0150)], c=T, n=28, mat=BLUED, col=GUN); ring(-.214, .0160, .0250, .0070, c=T, n=6, mat=BRASS, col=BRS, bevel=.0010, segs=1); box((0, .020, -.250), (.0200, .0200, .0180), mat=BRASS, col=(.42, .29, .11), bevel=.0030)
    cyl((-.018, .024, -.250), (-.040, .024, -.250), .0060, n=16, mat=STEEL, col=GREY); lathe([(-.0400, .0175), (-.0440, .0205), (-.0500, .0205), (-.0530, .0175)], c=(.024, -.250), axis='x', n=32, mat=PAINT, col=(.30, .020, .014), bevel=.001, segs=1, cuts=[cyl((-.03, .024+math.sin(a/8*TAU)*.0240, -.250+math.cos(a/8*TAU)*.0240), (-.06, .024+math.sin(a/8*TAU)*.0240, -.250+math.cos(a/8*TAU)*.0240), .0060, n=10, cut=True) for a in range(8)]); screw((-.0528, .024, -.250), (-1, 0, 0), .0050)
    lathe([(-.500, .0170), (-.512, .0290), (-.690, .0290), (-.706, .0360), (-.740, .0400), (-.744, .0385), (-.708, .0330), (-.690, .0265), (-.512, .0265)], c=T, n=40, closed=True, mat=HOT, col=(.120, .115, .110), cuts=[cyl((math.cos((j+(i % 2)*.5)/9*TAU)*.02, .020+math.sin((j+(i % 2)*.5)/9*TAU)*.02, -.532-i*.0185), (math.cos((j+(i % 2)*.5)/9*TAU)*.05, .020+math.sin((j+(i % 2)*.5)/9*TAU)*.05, -.532-i*.0185), .0052, n=8, cut=True) for i in range(9) for j in range(9)])
    lathe([(-.500, .0140), (-.690, .0130), (-.700, .0190), (-.724, .0215), (-.724, .0160), (-.700, .0100)], c=T, n=28, mat=HOT, col=(.16, .13, .11), bevel=.0006, segs=1); lathe([(-.7020, .0100), (-.7030, .0100)], c=T, n=16, mat=GLOW, col=(.55, .12, .02))
    # pilot burner underneath
    pipe([(0, -.014, -.300), (0, -.026, -.520), (0, -.030, -.640), (0, -.026, -.716)], .0042, mat=BRASS, col=CU, n=12); lathe([(-.700, .0062), (-.734, .0068), (-.734, .0048), (-.720, .0044)], c=(0, -.0265), n=18, mat=STEEL, col=GREY, bevel=.0005, segs=1); lathe([(-.728, .0044), (-.7295, .0040)], c=(0, -.0265), n=12, mat=GLOW, col=(.25, .45, 1.0)); [ring(z, .0040, .0066, .0045, c=(0, y), n=16, mat=STEEL, col=GREY) for z, y in ((-.520, -.026), (-.640, -.030))]
    forestock(-.290, -.500, -.004, .0230, .034); ring(-.505, .0150, .0300, .0060, c=T, n=36, mat=BLUED, col=GUN, bevel=.0012, segs=1); extrude(octa(.0200, .0060, .003, 0, -.002), -.500, -.285, mat=BLUED, col=GUN)
    # nitrogen bottle on the left, hoses, gauge on top
    turned((-.0445, .006, .060), (-.0445, .006, -.170), [(0, .006), (.04, .0140), (.10, .0165), (.86, .0165), (.93, .0120), (.95, .0062), (1, .0062)], n=28, mat=PAINT, col=(.115, .125, .12), bevel=.0006, segs=1); [ring(z, .0162, .0186, .0060, c=(-.0445, .006), n=28, mat=BLUED, col=GUN, bevel=.0008, segs=1) for z in (.022, -.100)]; text('N₂', (-.0613, .0070, -.040), .0120, col=(.02, .02, .02))
    pipe([(-.0445, .006, -.168), (-.044, .008, -.200), (-.032, .016, -.232), (-.020, .020, -.244)], .0046, mat=BRASS, col=CU); pipe([(.012, -.054, -.232), (.034, -.040, -.262), (.036, -.004, -.264), (.019, .012, -.254)], .0062, mat=RUBBER); gauge((-.0165, .0660, -.118), .0150, .62); cyl((-.0165, .050, -.124), (-.0165, .062, -.122), .0045, n=12, mat=BRASS, col=BRS)
    side([(.034, .050), (.028, .060), (-.080, .060), (-.090, .050)], .0100, mat=BLUED, col=GUN, bevel=.0015); rail(.0660, .030, -.086, w=.0095); reflex(.100, .010, am, base=.066)
    upgrades((-.0320, -.006, -.400), (-.112, -.110, .030, .060), (.020, -.560, .0295))
    group('mag'); c = (0, -.076)
    lathe([(.060, .0100), (.056, .0260), (.040, .0380), (.030, .0400), (-.186, .0400), (-.200, .0360), (-.212, .0200), (-.214, .0110), (-.232, .0110)], c=c, n=40, mat=PAINT, col=org, bevel=.0010, segs=1)
    for z in (.022, -.178): ring(z, .0395, .0428, .0065, c=c, n=40, mat=BLUED, col=GUN, bevel=.0012, segs=1)
    stripes(c, .0403, -.120, -.150, 12, (.015, .015, .015)); lathe([(-.222, .0140), (-.238, .0140)], c=c, n=6, mat=BRASS, col=BRS, bevel=.0010, segs=1); text('BRENNSTOFF', (-.0404, -.0700, -.066), .0130, col=(.62, .58, .48))


# 6) chain lightning: copper windings between ceramic discs, three electrodes
def tesla():
    arc = (.16, .52, 1.0); T = (0, .020)
    receiver([(.156, .020), (.150, .042), (-.176, .042), (-.200, .028), (-.200, -.014), (-.176, -.034), (.130, -.034), (.156, -.016)], .0270, PAINT, (.026, .036, .050), .0055, 3, cuts=[slots(-.110, .010, 8, .0150, .0125, gap=.55)]); box((0, .015, -.050), (.0245, .016, .066), mat=BLUED, col=BLK); pistol_grip(.085, -.032); stock(.145, .285, .002)
    for i in range(3): lathe([(-.092+i*.0420, .0085), (-.062+i*.0420, .0085)], c=(-.0165, .015), n=14, mat=GLOW, col=[c*.45 for c in arc])
    box((0, .012, .158), (.0215, .0160, .0035), mat=BLUED, col=GUN, bevel=.0022); [screw((x, y, .1613), (0, 0, 1), .0034) for x in (-.0165, .0165) for y in (.0010, .0225)]; [box((x, .012, .1618), (.0024, .0045, .0006), mat=GLOW, col=arc) for x in (-.007, 0, .007)]
    text('BLITZ', (-.0273, .0180, .106), .0150, col=(.55, .55, .50)); text('120 kV  TK-6', (-.0273, .0050, .106), .0062, col=(.55, .55, .50)); flat([(0, .0100), (-.0100, -.0075), (.0100, -.0075)], (-.0273, .012, -.148), 'left', YEL); flat([(.0014, .0055), (-.0026, -.0008), (.0002, -.0008), (-.0012, -.0060), (.0028, .0008), (0, .0008)], (-.0275, .0110, -.148), 'left', (.01, .01, .01)); [screw((.0268, y, z), (1, 0, 0), .0038, sym=True) for y, z in ((-.020, .118), (-.020, -.040), (.032, -.170), (-.020, -.170), (.032, .050))]
    lathe([(-.196, .0120), (-.690, .0095)], c=T, n=24, mat=STEEL, col=GREY)
    # windings
    cer = (.225, .205, .165)
    for i in range(4):
        z = -.226-i*.108; r = .0420-.0035*i; lathe([(z+.0150, .0150), (z+.0120, r*.72), (z+.0060, r), (z, r*1.02), (z-.0060, r), (z-.0120, r*.72), (z-.0150, .0150)], c=T, n=40, mat=CERAMIC, col=cer, limit=70)
        if i < 3: rr = .0270-.0024*i; lathe([(z-.0130, rr), (z-.0950, rr-.0014)], c=T, n=28, mat=BLUED, col=(.03, .022, .018)); coil(T, rr+.0008, .0036, z-.0190, z-.0890, 9, n=6, seg=20, mat=BRASS, col=CU)
    for i in range(3): a = (i/3+.25)*TAU; cyl((math.cos(a)*.0350, .020+math.sin(a)*.0350, -.200), (math.cos(a)*.0275, .020+math.sin(a)*.0275, -.560), .0030, n=10, mat=STEEL, col=GREY)
    # electrodes bending together
    lathe([(-.556, .0150), (-.566, .0300), (-.584, .0300), (-.596, .0220), (-.620, .0170)], c=T, n=36, mat=STEEL, col=STL, bevel=.0012, segs=1)
    for i in range(3):
        a = (i/3+.25)*TAU; c, s = math.cos(a), math.sin(a); pipe([(c*r, .020+s*r, z) for r, z in ((.0240, -.576), (.0400, -.615), (.0420, -.665), (.0300, -.708), (.0170, -.728))], lambda t: .0058-.0026*t, n=12, mat=BRASS, col=CU); ball((c*.0150, .020+s*.0150, -.7300), .0058, n=16, mat=STEEL, col=STL)
        cyl((c*.0405, .020+s*.0405, -.612), (c*.0420, .020+s*.0420, -.640), .0082, n=16, mat=CERAMIC, col=cer, bevel=.0010, segs=1)
    ball((0, .020, -.690), .0110, n=20, mat=STEEL, col=STL); lathe([(-.6995, .0040), (-.7010, .0030)], c=T, n=12, mat=GLOW, col=arc)
    # forestock hangs on two brackets, high voltage leads
    forestock(-.206, -.470, -.024, .0225, .018); [side([(z+.008, -.026), (z-.008, -.026), (z-.006, .012), (z+.006, .012)], .0045, mat=BLUED, col=GUN) for z in (-.280, -.388)]
    for s in (-1, 1): pipe([(s*.024, .000, -.190), (s*.042, -.012, -.215), (s*.047, -.010, -.300), (s*.040, .004, -.352), (s*.030, .010, -.360)], .0046, col=(.16, .018, .012)); cyl((s*.022, .001, -.186), (s*.030, -.003, -.200), .0074, n=16, mat=CERAMIC, col=cer, bevel=.001, segs=1)
    gauge((-.0150, .0590, -.112), .0145, .45); side([(.070, .040), (.064, .050), (-.092, .050), (-.100, .040)], .0110, mat=BLUED, col=GUN, bevel=.0015); rail(.0560, .066, -.090); reflex(.092, .015, (.35, .7, 1.0), base=.056)
    upgrades((-.0370, .024, -.120), (-.138, -.110, .0205, .033), None); group('mag'); cellmag(-.110, -.032, arc, (.026, .036, .050))


# 7) singularity launcher: dark sphere held by three arms, a ring turning around it
def void():
    vio = (.46, .12, 1.0); T = (0, .020); obs = (.020, .017, .026)
    receiver([(.156, .022), (.146, .046), (-.150, .046), (-.196, .030), (-.206, .000), (-.190, -.034), (.130, -.034), (.156, -.014)], .0290, PAINT, obs, .0070, 3, cuts=[slots(-.120, .020, 6, .0160, .0140, gap=.62, slant=.45), slots(.060, .130, 3, .020, .0070, gap=.4)])
    box((0, .016, -.045), (.0265, .018, .082), mat=GLOW, col=[c*.16 for c in vio]); box((0, .018, .095), (.0262, .010, .040), mat=BLUED, col=BLK); pistol_grip(.085, -.032); stock(.145, .285, .004)
    for i in range(7): ring(-.200-i*.0140, .020, .0420-.0016*i, .0028, c=T, n=44, mat=BLUED, col=GUN, bevel=.0008, segs=1)
    lathe([(-.190, .0290), (-.330, .0250), (-.350, .0340), (-.366, .0360), (-.378, .0300), (-.384, .0160)], c=T, n=40, mat=STEEL, col=GREY, bevel=.0014, segs=1); lathe([(-.3845, .0140), (-.3860, .0130)], c=T, n=24, mat=GLOW, col=vio)
    # arms with inlaid conductor, focus ring at the muzzle
    for i in range(3):
        a = 360*i/3+90; X = Matrix.Translation((0, .020, 0)) @ Matrix.Rotation(math.radians(a), 4, 'Z')
        side([(-.330, .030), (-.350, .066), (-.420, .080), (-.580, .080), (-.640, .062), (-.676, .044), (-.676, .034), (-.636, .046), (-.580, .066), (-.420, .066), (-.372, .052), (-.352, .030)], .0085, mat=PAINT, col=obs, bevel=.0024, segs=2, xf=X)
        side([(-.426, .0652), (-.574, .0652), (-.574, .0664), (-.426, .0664)], .0030, mat=GLOW, col=vio, xf=X); side([(-.440, .0798), (-.560, .0798), (-.560, .0816), (-.440, .0816)], .0050, mat=BRASS, col=(.32, .26, .36), bevel=.0008, segs=1, xf=X); [kit._emit(kit._mesh(*_nut()), mat=STEEL, col=GREY, xf=X @ Matrix.Translation((0, .080, z))) for z in (-.428, -.572)]
    lathe([(-.660, .0330), (-.660, .0460), (-.672, .0490), (-.694, .0490), (-.704, .0450), (-.704, .0360)], c=T, n=48, closed=True, mat=STEEL, col=GREY, bevel=.0014, segs=1); ring(-.682, .0325, .0338, .0050, c=T, n=48, mat=GLOW, col=vio)
    # the hole itself and its disc
    ball((0, .020, -.500), .0300, n=36, mat=GLASS, col=(.0004, .0002, .0008)); [ring(-.500, r, r+w, .0004, c=T, n=56, mat=GLOW, col=c) for r, w, c in ((.0318, .0010, (.95, .62, .40)), (.0338, .0022, (.62, .16, .55)), (.0372, .0016, (.30, .07, .55)), (.0402, .0024, (.16, .035, .42)), (.0440, .0010, (.09, .02, .30)))]
    forestock(-.215, -.390, -.022, .0230, .020)
    for s in (-1, 1): pipe([(s*.026, .004, -.180), (s*.046, .000, -.205), (s*.052, .010, -.280), (s*.046, .000, -.340), (s*.034, .010, -.356)], .0050, col=(.05, .03, .07))
    text('SINGULARITÄT', (-.0293, .0350, .070), .0074, col=(.42, .36, .50)); text('VII', (-.0293, .0050, .110), .0140, col=(.42, .36, .50)); [screw((.0288, y, z), (1, 0, 0), .0038, sym=True) for y, z in ((-.022, .120), (-.022, -.040), (-.022, -.165), (.036, -.140), (.036, .130))]
    box((0, .030, .157), (.0200, .0120, .003), mat=GLASS, col=(.008, .004, .014), bevel=.0010, segs=1); [box((-.0135+i*.0045, .024+h, .1603), (.0014, h, .0003), mat=GLOW, col=vio) for i, h in enumerate((.002, .004, .007, .009, .007, .004, .002))]
    side([(.070, .044), (.064, .056), (-.130, .056), (-.140, .044)], .0110, mat=BLUED, col=GUN, bevel=.0015); rail(.0630, .066, -.128); reflex(.100, .010, (.75, .4, 1.0), base=.063)
    upgrades((-.0385, .010, -.150), (-.138, -.110, .0205, .033), None); group('mag'); cellmag(-.110, -.032, vio, obs)
    group('rotor'); ring(-.500, .0535, .0585, .0040, c=T, n=60, mat=BRASS, col=(.40, .30, .42), bevel=.0010, segs=1)
    for i in range(6): a = i/6*TAU; box((0, 0, 0), (.0048, .0060, .0075), mat=STEEL, col=GREY, bevel=.0012, segs=1, xf=Matrix.Translation((math.cos(a)*.0565, .020+math.sin(a)*.0565, -.500)) @ Matrix.Rotation(a, 4, 'Z')); box((0, 0, 0), (.0008, .0028, .0040), mat=GLOW, col=vio, xf=Matrix.Translation((math.cos(a)*.0512, .020+math.sin(a)*.0512, -.500)) @ Matrix.Rotation(a, 4, 'Z'))


def _nut(r=.0050, h=.0040):
    v = [(math.cos(i/6*TAU)*r, y, math.sin(i/6*TAU)*r) for y in (0, h) for i in range(6)]; return v, [list(range(6)), list(range(6, 12))]+[[i, (i+1) % 6, 6+(i+1) % 6, 6+i] for i in range(6)]


# 9) recoilless launcher with the warhead sitting in the muzzle, arming panel on the left
def nuke():
    rad = (.22, .85, .16); T = (0, .020); grn = (.075, .085, .055)
    lathe([(.200, .0520), (.190, .0600), (.120, .0600), (.100, .0660), (-.560, .0660), (-.580, .0700), (-.690, .0740), (-.704, .0780), (-.728, .0780), (-.734, .0740), (-.734, .0640), (-.560, .0560), (.200, .0460)], c=T, n=52, closed=True, mat=PAINT, col=grn, bevel=.0016, segs=1)
    for z in (.098, -.140, -.400, -.566): ring(z, .0650, .0705, .0090, c=T, n=52, mat=BLUED, col=GUN, bevel=.0018, segs=1); box((0, .0920, z), (.0110, .0050, .0085), mat=STEEL, col=GREY, bevel=.0015)
    for i in range(10): a = i/10*TAU; screw((math.cos(a)*.0560, .020+math.sin(a)*.0560, .1995), (0, 0, 1), .0040)
    lathe([(-.5900, .0712), (-.6850, .0746)], c=T, n=52, mat=PAINT, col=YEL); stripes(T, .0755, -.592, -.684, 12, (.012, .012, .012), slant=.9)
    # sign plate with the trefoil
    box((-.0680, .020, -.480), (.0014, .036, .050), mat=PAINT, col=YEL, bevel=.0008, segs=1)
    for k in range(3): a0 = math.radians(60+120*k); flat([(math.cos(a0+t)*.0070, math.sin(a0+t)*.0070) for t in np.linspace(0, TAU/6, 7)][::-1]+[(math.cos(a0+t)*.0220, math.sin(a0+t)*.0220) for t in np.linspace(0, TAU/6, 9)], (-.0697, .026, -.480), 'left', (.012, .012, .012))
    flat([(math.cos(t)*.0044, math.sin(t)*.0044) for t in np.linspace(0, TAU, 17)[:-1]], (-.0697, .026, -.480), 'left', (.012, .012, .012)); text('0,02 kt', (-.0697, -.0085, -.480), .0095, col=(.012, .012, .012)); [screw((-.0692, y, z), (-1, 0, 0), .0030) for y in (.050, -.010) for z in (-.436, -.524)]
    # arming panel: display to the rear, key, guarded switch, keypad on the side
    side([(-.020, .076), (-.016, .018), (-.034, .000), (-.236, .000), (-.256, .018), (-.256, .066), (-.240, .076)], .0210, x=-.0860, mat=PAINT, col=(.050, .052, .050), bevel=.0045, segs=2); X = rot((-.0860, .0430, -.0175), x=-4); box((0, 0, 0), (.0175, .0230, .0014), mat=GLASS, col=(.006, .014, .008), bevel=.0010, segs=1, xf=X)
    text('SCHARF', (-.0860, .0580, -.0150), .0066, 'back', (.9, .10, .03), GLOW); text('00:20', (-.0860, .0440, -.0152), .0110, 'back', rad, GLOW); [box((-.0980+i*.0060, .0290, -.0158), (.0022, .0022, .0002), mat=GLOW, col=rad if i < 4 else (.9, .1, .03)) for i in range(5)]
    for i in range(4):
        for j in range(3): box((-.1072, .0580-i*.0125, -.150-j*.0135), (.0018, .0046, .0050), mat=POLY, col=(.30, .29, .26) if (i, j) != (3, 2) else (.35, .03, .02), bevel=.0010, segs=1)
    cyl((-.1065, .050, -.096), (-.1110, .050, -.096), .0100, n=20, mat=STEEL, col=STL, bevel=.001, segs=1); box((-.1140, .050, -.096), (.0040, .0070, .0016), mat=BRASS, col=BRS, bevel=.0008, segs=1); side([(-.066, .066), (-.050, .066), (-.050, .034), (-.066, .034)], .0040, x=-.1095, mat=PAINT, col=(.38, .025, .015), bevel=.0015, segs=1); text('ZÜNDUNG', (-.1073, .0250, -.080), .0060, col=(.6, .58, .5)); [screw((-.1068, y, z), (-1, 0, 0), .0032) for y, z in ((.068, -.236), (.012, -.236), (.012, -.044))]
    pipe([(-.086, .034, -.252), (-.092, .030, -.290), (-.084, .030, -.360), (-.070, .030, -.392)], .0056); pipe([(-.080, .020, -.252), (-.088, .012, -.290), (-.082, .010, -.350), (-.068, .012, -.390)], .0042, col=(.17, .02, .012))
    gauge((.0480, .0800, -.060), .0170, .75); side([(.060, -.040), (.052, -.062), (-.090, -.062), (-.104, -.040)], .0180, mat=POLY, col=BLK, bevel=.005, segs=2); pistol_grip(.040, -.060); side([(-.290, -.040), (-.296, -.060), (-.352, -.060), (-.358, -.040)], .0190, mat=POLY, col=BLK, bevel=.004); foregrip(-.324, -.058)
    side([(.040, .082), (.034, .100), (-.110, .100), (-.120, .082)], .0130, mat=BLUED, col=GUN, bevel=.0024, cuts=[slots(.020, -.100, 4, .0900, .0050, gap=.35)]); rail(.1080, .034, -.110); reflex(.140, -.030, (.4, 1.0, .3), base=.1080)
    upgrades((-.0800, .022, -.330), (-.061, -.200, .024, .050), None, rad)
    group('load'); lathe([(-.620, .0420), (-.660, .0600), (-.780, .0630), (-.830, .0560), (-.872, .0380), (-.896, .0180), (-.898, .0125), (-.914, .0125), (-.918, .0100)], c=T, n=48, mat=PAINT, col=(.17, .18, .175), bevel=.0010, segs=1); ring(-.782, .0600, .0640, .0050, c=T, n=48, mat=PAINT, col=YEL, bevel=.0008, segs=1); ring(-.834, .0520, .0568, .0022, c=T, n=48, mat=BLUED, col=GUN); [screw((math.cos(i/8*TAU)*.0600, .020+math.sin(i/8*TAU)*.0600, -.806), (math.cos(i/8*TAU), math.sin(i/8*TAU), -.2), .0038) for i in range(8)]; lathe([(-.905, .0128), (-.922, .0110), (-.926, 0)], c=T, n=20, mat=BRASS, col=BRS, bevel=.0008, segs=1)


# 10) laser designator for the orbital strike: field radio housing, two lenses, display and keys for the shooter
def orbital():
    red, cy = (1.0, .06, .03), (.14, .66, .80); tan = (.150, .130, .085)
    side([(-.030, .040), (-.036, .052), (-.230, .052), (-.256, .040), (-.256, -.034), (-.240, -.046), (-.050, -.046), (-.030, -.034)], .0560, mat=PAINT, col=tan, bevel=.0070, segs=3, cuts=[box((-.057, .004, -.140), (.0022, .026, .060), cut=True), box((.057, .004, -.140), (.0022, .026, .060), cut=True)]); [box((s*.0553, .004-.0195+i*.0078, -.140), (.0014, .0020, .056), mat=PAINT, col=tan) for i in range(6) for s in (-1, 1)]
    for z in (-.052, -.238): extrude(octa(.0600, .0530, .0140, 0, .003), z-.0075, z+.0075, mat=RUBBER, col=BLK, bevel=.0030, segs=2)
    # rear face: hooded display, soft keys, rocker, dial
    box((0, .012, -.0300), (.0500, .0370, .0040), mat=POLY, col=BLK, bevel=.0030); box((-.0100, .0180, -.0268), (.0345, .0245, .0012), mat=GLASS, col=(.004, .012, .014), bevel=.0008, segs=1)
    side([(-.026, .0455), (-.006, .0475), (-.006, .0490), (-.030, .0490)], .0480, mat=RUBBER, col=BLK, bevel=.0008, segs=1); C = (-.0100, .0180, -.0252); L = lambda u, v, a, b, c=cy: box((C[0]+u, C[1]+v, C[2]), (a, b, .0002), mat=GLOW, col=c)
    for s in (-1, 1): L(s*.0085, 0, .0050, .0005); L(0, s*.0085, .0005, .0050); [L(s*.0165, t*.0135, .0030, .0005) for t in (-1, 1)]; [L(s*.0190, t*.0110, .0005, .0030) for t in (-1, 1)]
    ring(C[2], .0120, .0127, .0002, c=C[:2], n=40, mat=GLOW, col=cy); L(0, 0, .0010, .0010, red); text('ORBIT 04  BEREIT', (-.0100, .0375, C[2]), .0044, 'back', cy, GLOW); text('412 m', (.0145, .0015, C[2]), .0046, 'back', cy, GLOW); [L(-.0290, -.0140+i*.0052, .0012+.0006*i, .0014) for i in range(5)]
    for i in range(4): box((-.0330+i*.0155, -.0135, -.0252), (.0056, .0036, .0022), mat=RUBBER, col=(.10, .10, .10), bevel=.0012, segs=1)
    box((.0370, .0290, -.0250), (.0072, .0072, .0024), mat=PAINT, col=(.34, .025, .015), bevel=.0020); lathe([(-.0260, .0085), (-.0170, .0080), (-.0165, .0070)], c=(.0370, .0060), n=24, mat=STEEL, col=GREY, bevel=.0008, segs=1, cuts=[box((.0370, .0118, -.0160), (.0008, .0030, .003), cut=True)]); [box((.0310+i*.0060, -.0125, -.0258), (.0016, .0016, .001), mat=GLOW, col=c) for i, c in enumerate(((.15, .8, .2), (.9, .5, .05), red))]
    # front: laser and camera
    for x, r, c in ((-.0240, .0200, (.030, .004, .010)), (.0260, .0170, (.006, .012, .030))): lathe([(-.250, r+.0045), (-.292, r+.0040), (-.300, r+.0060), (-.322, r+.0060), (-.322, r+.0015), (-.300, r)], c=(x, .004), n=36, mat=BLUED, col=GUN, bevel=.0010, segs=1); lathe([(-.302, r+.0010), (-.307, r*.6), (-.3085, 0)], c=(x, .004), n=28, mat=GLASS, col=c); [ring(-.262-i*.0070, r+.0035, r+.0060, .0020, c=(x, .004), n=36, mat=RUBBER, col=BLK) for i in range(4)]
    lathe([(-.3075, .0030), (-.3095, .0020)], c=(-.0240, .004), n=12, mat=GLOW, col=red)
    # top: rail and sight, antenna, GPS puck, side grip strap
    side([(-.060, .050), (-.066, .060), (-.210, .060), (-.216, .050)], .0150, mat=BLUED, col=GUN, bevel=.0015); rail(.0660, -.064, -.212); reflex(.090, -.130, (1.0, .25, .12), base=.066, col=BLK)
    turned((.0400, .050, -.200), (.0400, .078, -.200), [(0, .0090), (.35, .0090), (.40, .0060), (1, .0055)], n=20, mat=BLUED, col=GUN, bevel=.0006, segs=1); cyl((.0400, .076, -.200), (.0420, .190, -.204), .0034, .0026, n=12, mat=RUBBER, col=BLK); ball((.0420, .192, -.204), .0042, n=12, mat=RUBBER, col=BLK)
    lathe([(.050, .0170), (.060, .0165), (.063, .0130)], c=(-.0350, -.196), axis='y', n=32, mat=PAINT, col=(.25, .25, .23), bevel=.0012, segs=1); text('ORBITAL', (-.0563, .0370, -.142), .0100, col=(.40, .36, .24)); text('LASER KL. 4', (-.0563, -.0330, -.142), .0066, col=(.45, .06, .03))
    pipe([(-.058, .030, -.238), (-.082, .024, -.200), (-.084, .010, -.140), (-.082, .006, -.090), (-.058, .016, -.052)], .0042, mat=CLOTH, col=(.05, .05, .035)); side([(-.040, -.042), (-.046, -.056), (-.150, -.056), (-.160, -.042)], .0200, mat=POLY, col=BLK, bevel=.004); pistol_grip(-.060, -.052)


# 11) six shot revolver launcher; the drum turns
def grenade():
    am = (1.0, .45, .06); T = (0, .020); D = (0, -.035)
    side([(.150, .010), (.140, .032), (-.076, .058), (-.090, .058), (-.090, -.090), (-.074, -.100), (-.060, -.070), (-.040, -.044), (.120, -.032), (.150, -.014)], .0230, mat=PAINT, col=(.030, .034, .027), bevel=.005, segs=2, cuts=[slots(.010, .110, 5, -.006, .0100, gap=.5)]); pistol_grip(.085, -.034); stock(.140, .290, -.004)
    for z in (-.0890, -.2520): lathe([(z-.0060, .0700), (z-.0040, .0760), (z+.0040, .0760), (z+.0060, .0700)], c=D, n=48, mat=BLUED, col=GUN, bevel=.0012, segs=1)
    [screw((math.cos((i+.5)/6*TAU)*.0640, -.035+math.sin((i+.5)/6*TAU)*.0640, -.0830), (0, 0, 1), .0040) for i in range(6)]
    side([(-.070, .044), (-.070, .064), (-.420, .064), (-.436, .052), (-.436, .040), (-.264, .040), (-.250, .0440)], .0120, mat=BLUED, col=GUN, bevel=.0025); side([(-.080, -.106), (-.262, -.106), (-.262, -.116), (-.080, -.116)], .0130, mat=BLUED, col=GUN, bevel=.0025); side([(-.246, .010), (-.262, .010), (-.262, -.112), (-.246, -.112)], .0130, mat=BLUED, col=GUN, bevel=.002)
    lathe([(-.250, .0300), (-.300, .0290), (-.304, .0260), (-.560, .0250), (-.566, .0285), (-.644, .0285), (-.652, .0265), (-.652, .0205), (-.560, .0200)], c=T, n=40, mat=BLUED, col=(.050, .052, .056), bevel=.0010, segs=1, cuts=[slots(-.576, -.640, 3, .020, .0065, gap=.4)]); [ring(-.330-i*.0125, .0250, .0282, .0030, c=T, n=40, mat=BLUED, col=GUN) for i in range(6)]
    side([(-.396, -.004), (-.396, -.022), (-.452, -.022), (-.452, -.004)], .0170, mat=BLUED, col=GUN, bevel=.003); foregrip(-.424, -.020); [screw((.0118, .054, z), (1, 0, 0), .0036, sym=True) for z in (-.110, -.250, -.410)]
    text('SGW-40', (-.0233, .0150, .070), .0120, col=(.48, .46, .32)); text('6 x 40 mm STREU', (-.0233, .0260, -.010), .0052, col=(.48, .46, .32)); [screw((.0228, y, z), (1, 0, 0), .0038, sym=True) for y, z in ((-.018, .126), (.014, .126), (.038, -.060), (-.030, -.060))]
    rail(.0740, -.076, -.424); reflex(.115, -.100, am, base=.0880); side([(-.084, .072), (-.080, .089), (-.142, .089), (-.138, .072)], .0110, mat=BLUED, col=GUN, bevel=.002)
    upgrades((-.0370, .020, -.385), None, (.020, -.440, .0255))
    group('drum'); holes = [lathe([(-.300, .0208), (-.050, .0208)], c=(math.cos((i+.5)/6*TAU+TAU/6)*.0480, -.035+math.sin((i+.5)/6*TAU+TAU/6)*.0480), n=24, cut=True) for i in range(6)]
    fl = [lathe([(-.240, .0120), (-.132, .0120)], c=(math.cos(i/6*TAU+TAU/6)*.0800, -.035+math.sin(i/6*TAU+TAU/6)*.0800), n=20, cut=True) for i in range(6)]
    lathe([(-.0965, .0700), (-.2440, .0700)], c=D, n=60, mat=PAINT, col=OLV, bevel=.0012, segs=1, cuts=holes+fl)
    for i in range(6): c = (math.cos((i+.5)/6*TAU+TAU/6)*.0480, -.035+math.sin((i+.5)/6*TAU+TAU/6)*.0480); lathe([(-.0975, .0195), (-.1040, .0198), (-.1960, .0198)], c=c, n=24, mat=BRASS, col=BRS); lathe([(-.0968, .0070), (-.0976, .0070)], c=c, n=16, mat=BRASS, col=CU); lathe([(-.1960, .0195), (-.2140, .0185), (-.2300, .0110), (-.2340, 0)], c=c, n=24, mat=PAINT, col=(.50, .25, .03))
    group('mag'); c = (.0, -.035); lathe([(-.1100, .0198), (-.1140, .0212), (-.1180, .0198), (-.1900, .0198)], c=c, n=24, mat=BRASS, col=BRS); lathe([(-.1900, .0195), (-.2080, .0185), (-.2240, .0110), (-.2280, 0)], c=c, n=24, mat=PAINT, col=(.50, .25, .03))
