"""Objects for maths, statistics, physics, electricity and chemistry. See kit.py for the conventions."""
from props_home import *
from kit import _mesh, _shade

COLOURS = (GREEN, BLUE, ORANGE, PURPLE, YELLOW, RED)


# ---------- Boards and curves ----------
@prop
def grid_board(w=2.6, h=2.0, step=.26, axes=True, c='#FBF6EA'):
    """An upright squared board; draw on it at y = -.1, x from -w/2 to w/2, z from .1 to h."""
    box(0, 0, h / 2 + .05, w + .16, .1, h + .16, wood(), .03)
    box(0, -.05, h / 2 + .05, w, .02, h, paper(c), .005)
    line = tex('#BFDCCB')
    n, m = int(w / step / 2), int(h / step)
    for i in range(-n, n + 1):
        box(i * step, -.062, h / 2 + .05, .01, .004, h, line, 0)
    for j in range(m + 1):
        box(0, -.062, .05 + j * step, w, .004, .01, line, 0)
    if axes:
        box(0, -.07, .05 + step * 2, w, .02, .03, plastic(DARK), .006)
        box(-step * 3, -.07, h / 2 + .05, .03, .02, h, plastic(DARK), .006)
    for x in (-w * .36, w * .36):
        box(x, .12, .03, .12, .5, .06, wood(), .02)


def curve(pts, c=GREEN, y=-.11, r=.035):
    tube([(x, y, z) for x, z in pts], r, plastic(c))


def bead(x, z, c=RED, y=-.12, r=.085):
    ball(x, y, z, r, plastic(c, .2))


def dots(points, c=BLUE, y=-.1, r=.06):
    m = plastic(c, .25)
    for x, z in points:
        ball(x, y, z, r, m)


@prop
def bell_curve(c=GREEN, w=1.5, h=1.5, d=.5, tail=None, tail_c=RED, bands=None):
    """A thick bell curve. tail: from which x the colour changes; bands: colours from the middle out."""
    def z_at(x):
        return .1 + h * math.exp(-(x / (w * .36)) ** 2 / 2)

    def part(x0, x1, col, dd=d):
        n = max(4, int(24 * (x1 - x0) / w))
        pts = [(x0 + (x1 - x0) * i / n, z_at(x0 + (x1 - x0) * i / n)) for i in range(n + 1)]
        outline = [(x0, 0)] + pts + [(x1, 0)]
        shape(outline, dd, wood('#E2BB84', '#B98549'), .02)
        shape(outline, .05, painted(col), .012, y=-dd / 2 - .012)
    if bands:
        k = w * .36
        for i, col in enumerate(bands):
            a, b = k * i, min(w, k * (i + 1)) if i < len(bands) - 1 else w
            if i == 0:
                part(-b, b, col)
            else:
                part(-b, -a - .012, col)
                part(a + .012, b, col)
    elif tail is None:
        part(-w, w, c)
    else:
        part(-w, tail - .012, c)
        part(tail + .012, w, tail_c)


@prop
def wave(c=BLUE, l=3.0, a=.4, n=2, w=.35, z0=.55, phase=0):
    """A ribbon that rises and falls."""
    vs, fs, k = [], [], 90
    for i in range(k + 1):
        x = -l / 2 + l * i / k
        z = z0 + a * math.sin(math.tau * n * i / k + phase)
        vs += [(x, -w / 2, z), (x, w / 2, z)]
        if i:
            j = 2 * i
            fs.append((j - 2, j, j + 1, j - 1))
    o = _mesh(vs, fs, painted(c), 0, 0, 0, 0, (0, 0, 0))
    o.modifiers.new('t', 'SOLIDIFY').thickness = .06


# ---------- Solids ----------
def cubes(x, y, z, n, k=.4, c=None, m=1, gap=.02):
    """A column of n cubes, m deep."""
    for i in range(n):
        for j in range(m):
            block(x, y + j * (k + gap), z + k / 2 + i * (k + gap), k, k, k, c or COLOURS[i % 6])


@prop
def die(c=RED, k=.9, faces=(5, 3, 1)):
    """A die: front, right, top pips."""
    box(0, 0, k / 2, k, k, k, plastic(c, .22), k * .14)
    at_ = {1: ((0, 0),), 2: ((-1, -1), (1, 1)), 3: ((-1, -1), (0, 0), (1, 1)), 4: ((-1, -1), (1, 1), (-1, 1), (1, -1)), 5: ((-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)), 6: ((-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1))}
    p, q, r = k * .25, k / 2, k * .085
    w = plastic('#FDFBF4')
    for a, b in at_[faces[0]]:
        ball(a * p, -q, k / 2 + b * p, r, w, (1, .3, 1))
    for a, b in at_[faces[1]]:
        ball(q, a * p, k / 2 + b * p, r, w, (.3, 1, 1))
    for a, b in at_[faces[2]]:
        ball(a * p, b * p, k, r, w, (1, 1, .3))


@prop
def poly_die(kind='ico', c=BLUE, r=.6):
    if kind == 'octa':
        v = [(1, 0, 0), (0, 1, 0), (-1, 0, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]
        f = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)]
    else:
        p = (1 + 5 ** .5) / 2
        k = 1 / math.sqrt(1 + p * p)
        v = [(a * k, b * p * k, 0) for a in (-1, 1) for b in (-1, 1)]
        v = [(x, y, z) for x, y, z in v] + [(0, x, y) for x, y, _ in v] + [(y, 0, x) for x, y, _ in v]
        f = []
        edge = min(math.dist(v[0], q) for q in v[1:]) * 1.01
        for i in range(12):
            for j in range(i + 1, 12):
                for l in range(j + 1, 12):
                    if max(math.dist(v[i], v[j]), math.dist(v[j], v[l]), math.dist(v[i], v[l])) < edge:
                        a, b, d = v[i], v[j], v[l]
                        n = [(b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])]
                        f.append((i, j, l) if sum(q * w for q, w in zip(n, a)) > 0 else (i, l, j))
    m = plastic(c, .22)
    _mesh([(x * r, y * r, z * r) for x, y, z in v], f, m, .03, 0, 0, r * .86, (24, 12, 18), smooth=False)
    w = plastic('#FDFBF4')
    from mathutils import Euler, Vector
    e = Euler(tuple(math.radians(a) for a in (24, 12, 18)))
    for i, face in enumerate(f):
        q = sum((Vector(v[a]) for a in face), Vector()) / 3 * r * 1.005
        q.rotate(e)
        if q.y < .1:
            for t in range(1 + i % 3):
                ball(q.x + (t - (i % 3) / 2) * .1, q.y, q.z + r * .86, r * .06, w)


@prop
def cone(c=ORANGE, r=.6, h=1.4):
    cyl(0, 0, h / 2, r, h, painted(c), .03, r2=.02)


@prop
def pyramid(c=ORANGE, face=GREEN, w=1.5, h=1.3):
    a = w / 2
    v = [(-a, -a, 0), (a, -a, 0), (a, a, 0), (-a, a, 0), (0, 0, h)]
    _mesh(v, [(3, 2, 1, 0), (1, 2, 4), (2, 3, 4), (3, 0, 4)], plastic(c, .3), .02, 0, 0, 0, (0, 0, 0), smooth=False)
    _mesh([(-a, -a - .012, 0), (a, -a - .012, 0), (0, -.012, h)], [(0, 1, 2)], plastic(face, .3), 0, 0, 0, 0, (0, 0, 0), smooth=False)


@prop
def tri_prism(c=PURPLE, w=1.3, h=1.0, d=1.5):
    shape([(-w / 2, 0), (w / 2, 0), (0, h)], d, plastic(c, .3), .04)


@prop
def donut(c='#E58BA0', base='#D9A05B', r=.62, t=.3):
    """Lying flat, with icing and sprinkles."""
    torus(0, 0, t, r, t, tex(base, _shade(base, .8), .8, 4, .3, 40))
    torus(0, 0, t + .035, r, t * .98, plastic(c, .2)).scale = (1, 1, .93)
    rnd = random.Random(3)
    for i in range(46):
        a, b = rnd.uniform(0, math.tau), rnd.uniform(-50, 75)
        k = r + t * 1.0 * math.sin(math.radians(b))
        cyl(k * math.cos(a), k * math.sin(a), t + .035 + t * .93 * math.cos(math.radians(b)), .018, .1, plastic(COLOURS[i % 6]), .008, (90, 0, rnd.uniform(0, 180)), v=12)


@prop
def poly_tile(n=6, c=GREEN, r=.6, t=.16, turn_=0):
    """A flat regular tile, lying."""
    shape([(r * math.cos(math.tau * i / n + math.radians(turn_)), r * math.sin(math.tau * i / n + math.radians(turn_))) for i in range(n)], t, painted(c), .03, z=t / 2, rot=(-90, 0, 0))


@prop
def slab(c=GREEN, outline=((-.6, -.4), (.6, -.4), (.6, .4), (-.6, .4)), t=.16):
    """Any flat outline, lying."""
    shape(list(outline), t, painted(c), .03, z=t / 2, rot=(-90, 0, 0))


@prop
def marble_jar(colours=(RED, BLUE, YELLOW, GREEN), n=36, r=.62, h=1.3):
    rnd = random.Random(7)
    lathe([(0, .02), (r * .9, .02), (r, .1), (r, h), (r * .85, h + .12), (r * .85, h + .22)], film('#D3ECE6', .18))
    torus(0, 0, h + .22, r * .85, .035, film('#C4E4DC', .6))
    k, i, z = r * .24, 0, .06 + r * .24
    while i < n:
        for q in range(7):
            if i < n:
                a = math.tau * (q / 6 + (z * 1.7)) if q < 6 else 0
                d = r * .66 if q < 6 else 0
                ball(d * math.cos(a), d * math.sin(a), z + rnd.uniform(-.02, .02), k, plastic(colours[rnd.randrange(len(colours))], .12))
                i += 1
        z += k * 1.75


@prop
def ball_tray(colours=COLOURS, w=2.6, r=.2, rows=1):
    n = len(colours)
    box(0, 0, .06, w, .55 * rows, .12, wood(), .03)
    for i, c in enumerate(colours):
        ball((i % (n // rows) - (n // rows - 1) / 2) * w / (n // rows) * .92, ((i // (n // rows)) - (rows - 1) / 2) * .48, .12 + r * .92, r, plastic(c, .12))


@prop
def abacus():
    m = wood()
    for x in (-1.05, 1.05):
        box(x, 0, .9, .13, .22, 1.8, m, .03)
    for z in (.07, 1.75):
        box(0, 0, z, 2.3, .22, .14, m, .03)
    for j in range(5):
        z = .38 + j * .29
        cyl(0, 0, z, .018, 2.05, steel(), 0, (0, 90, 0))
        k = (3, 5, 2, 6, 4)[j]
        for i in range(8):
            x = -.92 + i * .16 if i < k else .92 - (7 - i) * .16
            ball(x, 0, z, .125, plastic(COLOURS[j], .2), (.6, 1, 1))


@prop
def speech(c=GREEN, w=1.4, h=.9, dots_=True, side=1):
    shape(rounded(w, h, .25, 0, h / 2 + .25), .2, plastic(c, .25), .06)
    shape([(side * .15, .32), (side * .5, .32), (side * .55, 0)][::-side], .16, plastic(c, .25), .03)
    if dots_:
        for i in range(3):
            ball((i - 1) * .34, -.12, h / 2 + .25, .09, plastic(WHITE))


@prop
def heart(c=RED, s2=1):
    pts = [(.62 * 16 * math.sin(t) ** 3 / 16, .62 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16 + .66) for t in [math.tau * i / 60 for i in range(60)]]
    shape([pts[::-1]], .3, plastic(c, .18), .045)


@prop
def cards(n=5, back=GREEN):
    """Playing cards fanned out, backs to the front."""
    for i in range(n):
        a = (i - (n - 1) / 2) * 15
        with group(0, -.035 * i, .1, (0, a, 0)):
            shape(rounded(.82, 1.25, .08, 0, .95), .025, plastic('#FDFBF4'), .006)
            shape(rounded(.7, 1.13, .05, 0, .95), .02, plastic(back, .4), .004, y=-.012)
            for p in range(3):
                for q in range(5):
                    with group((p - 1) * .2, -.026, .95 + (q - 2) * .2, (0, 45, 0)):
                        box(0, 0, 0, .1, .008, .1, plastic(WHITE), .002)


@prop
def spinner():
    """A game spinner lying on its base."""
    cyl(0, 0, .06, 1.0, .12, wood(), .04)
    for i in range(6):
        shape([(0, 0)] + circle(.92, 0, 0, 10, i * 60 + .6, i * 60 + 59.4), .05, plastic(COLOURS[i]), .008, z=.14, rot=(-90, 0, 0))
    cyl(0, 0, .22, .1, .14, coin_gold(), .02)
    with group(0, 0, .25, (0, 0, 25)):
        shape([(-.55, -.05), (.4, -.05), (.4, -.15), (.78, 0), (.4, .15), (.4, .05), (-.55, .05)], .04, plastic(DARK), .01, rot=(-90, 0, 0))


@prop
def podium():
    for x, h, c in ((-.7, .55, BLUE), (0, .9, GREEN), (.7, .35, ORANGE)):
        box(x, 0, h / 2, .68, .7, h, plastic(c), .04)


@prop
def seesaw(a=0, l=2.8, c=GREEN):
    """A plank on a wedge. a: tilt in degrees; draw the load inside the group seesaw_at()."""
    shape([(-.38, 0), (.38, 0), (0, .55)], .6, plastic(ORANGE), .04)
    with group(0, 0, .58, (0, a, 0)):
        box(0, 0, .03, l, .5, .09, planks(), .02)


# ---------- Physics ----------
@prop
def ramp(c=None, l=2.6, h=1.05, d=1.0):
    shape([(-l / 2, 0), (l / 2, 0), (-l / 2, h)], d, c or wood(*TIMBER), .02)


@prop
def pendulum(a=28, h=2.0):
    m = steel()
    box(0, 0, .06, 1.7, .8, .12, wood(), .03)
    for x in (-.75, .75):
        tube([(x, 0, .1), (x, 0, h)], .045, m)
    tube([(-.75, 0, h), (.75, 0, h)], .045, m)
    l = h - .55
    for k in range(7):
        t = math.radians(-a + k * 2 * a / 6)
        if k < 6:
            ball(l * math.sin(t), 0, h - l * math.cos(t), .035, plastic(GREEN))
    t = math.radians(a)
    tube([(0, 0, h), (l * math.sin(t), 0, h - l * math.cos(t))], .015, m)
    ball(l * math.sin(t), 0, h - l * math.cos(t), .2, coin_gold())


@prop
def planet(c='#E0A45C', ring=True, r=.75):
    m = tex(c, _shade(c, .7), .7, 1.4, .3, 6, stretch=(.3, .3, 3))
    ball(0, 0, r + .15, r, m)
    if ring:
        with group(0, 0, r + .15, (18, -14, 0)):
            for a, b, col in ((1.28, 1.5, '#D9C7A0'), (1.54, 1.78, '#B89A6A')):
                lathe([(r * a, -.02), (r * b, -.02), (r * b, .02), (r * a, .02)], tex(col, _shade(col, .85)), closed=True)


@prop
def lunar(r=.45):
    ball(0, 0, r, r, tex('#CFCDC6', '#9A9A97', .95, 3, 1, 8))
    for x, z, k in ((-.4, .35, .2), (.25, .1, .26), (-.05, -.45, .16), (.45, .6, .13)):
        y = -math.sqrt(max(0, 1 - x * x - z * z))
        ball(x * r, y * r * .985, r + z * r, k * r, tex('#A9A8A3', None, .95), (1, .25, 1))


@prop
def black_hole():
    ball(0, 0, 1.0, .5, tex('#050608', rough=.1))
    with group(0, 0, 1.0, (24, -12, 0)):
        for i, (a, b, c, g) in enumerate(((.62, .8, '#FFE9A8', 2.6), (.8, 1.05, '#FFB13D', 1.6), (1.05, 1.35, '#F07A22', 1.0), (1.35, 1.6, '#B5401A', .5))):
            lathe([(a, -.02), (b, -.02), (b, .02), (a, .02)], tex(c, glow=g), closed=True)
    torus(0, 0, 1.0, .56, .03, tex('#FFD98A', glow=2.4), (90, 0, TURN))


@prop
def galaxy():
    rnd = random.Random(9)
    with group(0, 0, 1.0, (38, -12, 0)):
        ball(0, 0, 0, .3, tex('#F7B733', glow=.8), (1, 1, .6))
        mats = [tex(c, glow=.25) for c in ('#3E7FD6', '#7A5BD0', '#D9527A', '#F2A33C')]
        for arm in range(3):
            for i in range(110):
                t = i / 110
                a = arm * math.tau / 3 + t * 5.2
                d = .3 + 1.25 * t
                ball(d * math.cos(a) + rnd.gauss(0, .07), d * math.sin(a) + rnd.gauss(0, .07), rnd.gauss(0, .04), rnd.uniform(.02, .065) * (1.3 - t * .6), mats[rnd.randrange(4)])


@prop
def telescope(c=BLUE):
    m = steel()
    for a in (90, 210, 330):
        t = math.radians(a)
        tube([(0, 0, 1.05), (.6 * math.cos(t), .6 * math.sin(t), 0)], .04, wood())
    ball(0, 0, 1.1, .12, m)
    with group(0, 0, 1.25, (0, -35, 0)):
        cyl(.35, 0, 0, .2, 1.3, plastic(c), .02, (0, 90, 0))
        cyl(1.02, 0, 0, .25, .22, plastic(c), .02, (0, 90, 0))
        cyl(1.135, 0, 0, .21, .01, pane(), 0, (0, 90, 0))
        cyl(-.5, 0, 0, .13, .5, coin_gold(), .02, (0, 90, 0))
        cyl(-.8, 0, 0, .1, .14, rubber(), .02, (0, 90, 0))
        cyl(.1, 0, .28, .05, .6, m, .01, (0, 90, 0))


@prop
def lighthouse():
    ball(0, 0, 0, 1, stone('#9AA0A2'), (.8, .6, .3))
    for i in range(5):
        r = .36 - i * .035
        cyl(0, 0, .4 + i * .32, r, .32, plastic(RED if i % 2 == 0 else WHITE), 0, r2=r - .035)
    cyl(0, 0, 1.87, .28, .06, plastic(DARK), .01)
    cyl(0, 0, 2.03, .15, .28, tex('#FFE28A', glow=1.6), .01)
    cyl(0, 0, 2.28, .24, .22, plastic(RED), .01, r2=.02)


@prop
def flame(s1=1, c=('#F0641E', '#FFB02E', '#FFE58A')):
    for i, (k, col) in enumerate(zip((1, .68, .38), c)):
        lathe(smooth([(.005, 0), (.3 * k, .12 * k), (.34 * k, .38 * k), (.16 * k, .8 * k), (.005, 1.15 * k)], 6, False), tex(col, glow=.5 + i * .3), .1 * i, -.17 * i, .02)


@prop
def ice_block():
    m = film('#BFE6F7', .62, .08)
    box(0, 0, .5, 1.05, .9, 1.0, m, .1)
    for x, y, z, a in ((-.2, -.1, .4, 20), (.2, 0, .7, -30), (.1, -.2, .3, 50)):
        box(x, y, z, .3, .03, .22, tex('#EFFAFF'), .01, (20, a, 10))


@prop
def pot(c=RED, steam=True, bubbles=True):
    """A pan of water on a burner."""
    box(0, 0, .12, 1.7, 1.4, .24, plastic(DARK), .06)
    for i in range(12):
        a = math.tau * i / 12
        ball(.42 * math.cos(a), .42 * math.sin(a), .3, 1, tex('#3D8BFF', glow=1.4), (.05, .05, .1))
    lathe([(0, .4), (.68, .4), (.74, .46), (.76, 1.1), (.8, 1.12), (.76, 1.14), (.7, 1.1), (.68, .5), (0, .46)], plastic(c, .2))
    for s in (-1, 1):
        tube(arc(s * .78, .95, .2, .1, -90 if s > 0 else 90, 90 if s > 0 else 270), .045, rubber())
    cyl(0, 0, 1.0, .7, .04, liquid('#7CC4EC'), .005)
    if bubbles:
        rnd = random.Random(1)
        for _ in range(16):
            a, d = rnd.uniform(0, math.tau), .6 * math.sqrt(rnd.random())
            ball(d * math.cos(a), d * math.sin(a), 1.03, rnd.uniform(.04, .08), film('#DDF3FB', .55))
    if steam:
        for x in (-.3, .05, .38):
            tube(smooth([(x, 0, 1.2), (x + .09, 0, 1.4), (x - .07, 0, 1.6), (x + .04, 0, 1.82)], 6, False), .035, plastic('#F2F6F7'))


@prop
def spring(h=1.0, r=.25, turns=6, c=None):
    tube([(r * math.cos(t), r * math.sin(t), h * i / (turns * 20)) for i, t in ((i, math.tau * i / 20) for i in range(turns * 20 + 1))], .035, c or steel())


@prop
def feather(c='#F2EEE2'):
    m = tex(c, _shade(c, .9), .9, 5, .4, 50)
    with group(rot=(0, 28, 0)):
        shape([smooth([(0, .15), (.2, .5), (.22, 1.0), (.05, 1.55), (-.16, 1.1), (-.2, .5)], 6)], .04, m, .015)
        tube(smooth([(0, -.04, 0), (.02, -.05, .8), (.03, -.05, 1.5)], 6, False), .02, tex('#C9B38A'))


@prop
def parachute(c=RED):
    for i in range(8):
        m = plastic(c if i % 2 == 0 else WHITE, .4)
        prof = [(.95 * math.cos(math.radians(t)), 1.4 + .62 * math.sin(math.radians(t))) for t in range(0, 91, 10)]
        vs = []
        for r, z in prof:
            for k in range(7):
                a = math.radians(i * 45 + k * 7.5)
                vs.append((r * math.cos(a), r * math.sin(a), z))
        fs = [(p * 7 + k, p * 7 + k + 1, p * 7 + 8 + k, p * 7 + 7 + k) for p in range(9) for k in range(6)]
        o = _mesh(vs, fs, m, 0, 0, 0, 0, (0, 0, 0))
        o.modifiers.new('t', 'SOLIDIFY').thickness = .03
        a = math.radians(i * 45)
        tube([(.94 * math.cos(a), .94 * math.sin(a), 1.4), (0, 0, .5)], .01, tex('#8C8577'))


@prop
def baseball(r=.32):
    ball(0, 0, r, r, tex('#FBF7EC', None, .7, 8, .3, 90))
    for s in (-1, 1):
        pts = []
        for i in range(25):
            t = math.radians(-75 + i * 150 / 24)
            x = s * (.38 + .3 * (1 - math.cos(t)))
            z = math.sin(t) * .95
            y = -math.sqrt(max(0, 1 - min(1, x * x + z * z * .85)))
            k = r * 1.004 / math.sqrt(x * x + y * y + z * z)
            pts.append((x * k, y * k, r + z * k))
        tube(pts, .009, tex(RED))
        for p in pts[1:-1:2]:
            tube([(p[0] - .025, p[1], p[2] + .015), (p[0] + .025, p[1], p[2] + .015)], .006, tex(RED))


@prop
def frog(c='#4DB848'):
    m, belly = plastic(c, .3), plastic('#D9EFA8', .4)
    ball(0, 0, .36, 1, m, (.42, .5, .34))
    ball(0, -.35, .5, 1, m, (.36, .3, .26))
    ball(0, -.42, .36, 1, belly, (.28, .24, .2))
    for s in (-1, 1):
        ball(s * .2, -.42, .74, .13, m)
        ball(s * .2, -.52, .76, .08, plastic(WHITE))
        ball(s * .2, -.59, .77, .04, tex('#1E2226', rough=.1))
        ball(s * .42, .12, .24, 1, m, (.16, .36, .2))
        ball(s * .52, -.25, .06, 1, m, (.13, .26, .05))
        tube([(s * .25, -.3, .3), (s * .34, -.48, .05)], .07, m)
        ball(s * .36, -.56, .05, 1, m, (.12, .14, .04))
    tube(arc(0, .5, .22, .07, 200, 340, y=-.645), .014, tex(_shade(c, .45)))


@prop
def snail(c='#C97F3B'):
    m = tex('#E9D3A6', '#CDB07A', .5, 4, .3, coat=.3)
    tube(smooth([(-.95, 0, .07), (-.4, 0, .12), (.35, 0, .13), (.7, 0, .28), (.82, 0, .6)], 8, False), .14, m)
    ball(.84, 0, .66, .17, m)
    for s in (-1, 1):
        tube([(.88, s * .07, .78), (1.0, s * .13, 1.05)], .025, m)
        ball(1.0, s * .13, 1.07, .045, tex(DARK))
    sh = tex(c, _shade(c, .6), .3, 4, .3, 8, coat=.6)
    for i in range(44):
        t = i / 43
        a = t * math.tau * 2.3
        d = .5 * (1 - t) + .02
        ball(-.15 + d * math.cos(a + 3.9), -.04 - .1 * t, .72 + d * math.sin(a + 3.9), .08 + .2 * (1 - t), sh, (1, 1.15, 1))


# ---------- Electricity ----------
RESIN = '#E3C595'


@prop
def resistor(l=1.7, bands=('#7E4A28', '#1E2226', RED, GOLD)):
    """Lying along x at z=.3."""
    m = tex(RESIN, _shade(RESIN, .9), .4, 3, .05, coat=.5)
    tube([(-l * .75, 0, .02), (-l * .7, 0, .3), (l * .7, 0, .3), (l * .75, 0, .02)], .035, steel())
    with group(0, 0, .3, (0, 90, 0)):
        lathe(smooth([(.005, -l * .42), (.26, -l * .4), (.3, -l * .3), (.23, -l * .18), (.23, l * .18), (.3, l * .3), (.26, l * .4), (.005, l * .42)], 5, False), m)
        for i, c in enumerate(bands):
            z = (-.28, -.1, .06, .28)[i] * l
            cyl(0, 0, z, .305 if i in (0, 3) else .24, .1, plastic(c), .01)


@prop
def breadboard():
    box(0, 0, .1, 2.6, 1.5, .2, plastic('#F4F1E8'), .04)
    hole = tex('#6B7075')
    for i in range(18):
        for j in (-5, -4, -3, -2, 2, 3, 4, 5):
            box(-1.15 + i * .135, j * .11, .2, .045, .045, .01, hole, 0)
    for y, c in ((-.68, RED), (.68, BLUE)):
        box(0, y, .2, 2.4, .025, .012, plastic(c), 0)


@prop
def led(c=RED, on=True):
    lathe(smooth([(.005, 1.12), (.17, 1.02), (.24, .8), (.24, .45)], 6, False) + [(.29, .45), (.29, .38), (0, .38)], tex(c, glow=.9 if on else 0, rough=.15, coat=.8))
    for x in (-.1, .1):
        tube([(x, 0, .4), (x, 0, 0)], .022, steel())


@prop
def capacitor(c=BLUE, r=.26, h=.75):
    cyl(0, 0, h / 2 + .15, r, h, plastic(c, .2), .05)
    cyl(0, 0, h + .16, r * .86, .02, steel(), .005)
    for a in (0, 90):
        box(0, 0, h + .175, r * 1.3, .02, .006, tex(MID), 0, (0, 0, a + 45))
    for x in (-.1, .1):
        tube([(x, 0, .16), (x, 0, 0)], .02, steel())


@prop
def coil(c='#D27A3A', n=9, r=.32, l=1.4):
    """A copper coil lying along x."""
    m = tex(c, _shade(c, .75), .25, 4, .05, metal=.8)
    k = n * 24
    tube([(-l / 2 - .3, 0, .03)] + [(-l / 2 + l * i / k, r * math.sin(math.tau * i / 24), r + .05 - r * math.cos(math.tau * i / 24)) for i in range(k + 1)] + [(l / 2 + .3, 0, .03)], .042, m)


@prop
def cable_drum(c='#D27A3A'):
    for y in (-.42, .42):
        cyl(0, y, .75, .75, .09, wood(*TIMBER), .02, (90, 0, 0))
        cyl(0, y * 1.12, .75, .12, .04, tex(DARK), .01, (90, 0, 0))
    m = tex(c, _shade(c, .8), .3, 4, .1, metal=.6)
    for i in range(8):
        torus(0, -.33 + i * .094, .75, .5, .055, m, (90, 0, 0))
    tube(smooth([(.5, -.33, .75), (.75, -.5, .3), (1.2, -.6, .06), (1.6, -.5, .06)], 8, False), .055, m)


@prop
def cable_cut(c=RED, r=.3, l=1.3):
    """A thick cable lying along x with its copper strands showing at the left end."""
    cyl(.1, 0, r, r, l, plastic(c, .35), .02, (0, 90, 0))
    m = tex('#D27A3A', '#A85A22', .25, 4, .05, metal=.8)
    for i in range(7):
        a = math.tau * i / 6
        d = 0 if i == 6 else r * .54
        cyl(-l / 2, d * math.cos(a), r + d * math.sin(a), r * .26, l * .5, m, .01, (0, 90, 0), v=24)


@prop
def oscilloscope(kind='sine', c='#4B5560'):
    box(0, 0, .8, 2.3, .8, 1.5, plastic(c), .08)
    for x in (-.8, .8):
        box(x, 0, .03, .25, .7, .08, rubber(), .02)
    box(-.35, -.41, .85, 1.4, .03, 1.1, tex('#10312A', rough=.15), .05)
    g = tex('#2F6657')
    for i in range(7):
        box(-.95 + i * .2, -.43, .85, .008, .005, 1.0, g, 0)
    for i in range(5):
        box(-.35, -.43, .45 + i * .2, 1.3, .005, .008, g, 0)
    if kind == 'sine':
        p = [(-1.0 + 1.3 * i / 60, .85 + .32 * math.sin(math.tau * 2 * i / 60)) for i in range(61)]
    elif kind == 'square':
        p = [q for i in range(4) for q in ((-1.0 + i * .33, .6), (-.88 + i * .33, .6), (-.88 + i * .33, 1.12), (-.67 + i * .33, 1.12), (-.67 + i * .33, .6)) if q[0] <= .31]
    else:
        p = [(-1.0, .85), (-.82, .85), (-.74, 1.2), (-.62, .5), (-.5, .85), (0, .85), (.08, 1.2), (.2, .5), (.3, .85)]
    tube([(x, -.44, z) for x, z in p], .022, tex('#7CF2B0', glow=2))
    for i, col in enumerate((GREEN, ORANGE, BLUE)):
        cyl(.75, -.44, 1.28 - i * .4, .13, .12, plastic(col), .02, (90, 0, 0))


@prop
def generator(c=YELLOW):
    tank, dark = plastic(c, .25), plastic(DARK)
    for y in (-.5, .5):
        tube(smooth([(-1.0, y, .08), (-1.05, y, .7), (-.95, y, 1.42), (0, y, 1.5), (.95, y, 1.42), (1.05, y, .7), (1.0, y, .08), (0, y, .06)], 5), .05, dark)
    for x in (-1.0, 1.0):
        tube([(x, -.5, 1.38), (x, .5, 1.38)], .05, dark)
        tube([(x, -.5, .1), (x, .5, .1)], .05, dark)
    box(0, 0, 1.18, 1.6, .9, .42, tank, .14)
    cyl(-.35, 0, 1.42, .13, .1, dark, .03)
    box(-.45, 0, .56, .8, .8, .7, tex('#8E969D', metal=.4), .06)
    for i in range(5):
        box(-.45, -.42, .35 + i * .11, .66, .04, .05, dark, .01)
    box(.5, 0, .56, .85, .78, .7, plastic('#59626B'), .06)
    for x in (.33, .68):
        disc(x, -.41, .66, .13, .04, plastic(WHITE), .01)
        for k in (-.045, .045):
            box(x + k, -.44, .66, .025, .02, .07, tex(DARK), 0)
    disc(.5, -.41, .38, .06, .05, plastic(RED), .01)


# ---------- Chemistry ----------
@prop
def molecule(kind='water'):
    j = steel()

    def link(a, b, ca, cb, ra, rb):
        tube([a, b], .065, j)
        ball(*a, ra, plastic(ca, .15))
        ball(*b, rb, plastic(cb, .15))
    o = (0, 0, .95)
    if kind == 'water':
        link(o, (-.75, 0, .4), RED, WHITE, .45, .28)
        link(o, (.75, 0, .4), RED, WHITE, .45, .28)
    else:
        a, b = (-.45, 0, .85), (.45, 0, 1.05)
        link(a, b, DARK, DARK, .36, .36)
        for q in ((-.95, -.35, .4), (-.95, .3, 1.2), (-.4, -.1, 1.55)):
            link(a, q, DARK, WHITE, .36, .22)
        link(b, (1.05, -.3, .6), DARK, RED, .36, .32)
        link(b, (.9, .25, 1.6), DARK, WHITE, .36, .22)
        link((1.05, -.3, .6), (1.5, -.4, .85), RED, WHITE, .32, .2)


@prop
def atom(c=GREEN):
    for x, y, z, k in ((-.09, 0, 0, RED), (.1, -.05, .05, BLUE), (0, -.02, -.12, RED), (0, .08, .12, BLUE), (.02, -.14, .0, RED)):
        ball(x, y, 1 + z, .15, plastic(k, .2))
    for i in range(3):
        with group(0, 0, 1, (0, i * 60, 0)):
            with group(rot=(22, 0, 0)):
                tube([(.95 * math.cos(math.tau * t / 60), .95 * math.sin(math.tau * t / 60), 0) for t in range(60)], .022, plastic(c), True)
                a = math.radians(250 + i * 47)
                ball(.95 * math.cos(a), .95 * math.sin(a), 0, .085, plastic(YELLOW))


@prop
def salt_dish(c='#FBFAF5'):
    lathe([(0, 0), (.42, .02), (.62, .16), (.6, .19), (.42, .06), (0, .05)], plastic('#BFD8E6'))
    heap(0, 0, .08, .46, .3, c, grain=.05, n=150)


@prop
def test_tubes(colours=(RED, GREEN, BLUE, YELLOW), levels=(.8, .6, .4, .5)):
    w = len(colours) * .42 + .2
    for z in (.1, .72):
        box(0, 0, z, w, .5, .08, wood(), .02)
    for x in (-w / 2 + .05, w / 2 - .05):
        box(x, 0, .42, .08, .5, .84, wood(), .02)
    for i, (c, l) in enumerate(zip(colours, levels)):
        x = (i - (len(colours) - 1) / 2) * .42
        cyl(x, 0, .2 + l / 2, .1, l, liquid(c), .06)
        cyl(x, 0, .72, .13, 1.1, film('#D3ECF2', .25), .06)
        torus(x, 0, 1.27, .125, .022, film('#D3ECF2', .6))


@prop
def funnel(c=GREEN):
    lathe([(.07, 0), (.09, .5), (.62, 1.05), (.66, 1.05), (.66, 1.1), (.6, 1.1), (.06, .53), (.05, 0)], plastic(c, .3), closed=True)


# ---------- Text and data ----------
@prop
def blank_tiles(n=5, c='#EBCB94', k=.42, seed=2):
    """Wooden letter tiles without letters, standing in a rack."""
    box(0, .05, .09, n * (k + .04) + .2, .45, .18, wood(), .03)
    for i in range(n):
        with group((i - (n - 1) / 2) * (k + .04), 0, .16, (-14, 0, 0)):
            box(0, 0, k / 2, k, .12, k, planks(c, _shade(c, .88)), .035)
            box(0, -.062, k * .5, k * .5, .012, k * .1, plastic(COLOURS[i % 5]), .004)


@prop
def bulbs_row(on=(1, 0, 1, 1, 0)):
    w = len(on) * .42
    box(0, 0, .09, w + .1, .4, .18, plastic(DARK), .04)
    for i, k in enumerate(on):
        x = (i - (len(on) - 1) / 2) * .42
        cyl(x, 0, .22, .09, .12, steel(), .01)
        ball(x, 0, .42, .16, tex('#FFD54A' if k else '#C9D0D4', glow=1.3 if k else 0, rough=.15, coat=.6))


@prop
def switches(on=(1, 0, 1, 0)):
    w = len(on) * .5
    box(0, 0, .32, w + .2, .16, .8, plastic('#F4F1E8'), .06)
    for i, k in enumerate(on):
        x = (i - (len(on) - 1) / 2) * .5
        shape(rounded(.3, .58, .15, x, .3), .05, plastic(GREEN if k else GREY), .02, y=-.09)
        disc(x, -.13, .44 if k else .16, .12, .07, plastic(WHITE), .02)


@prop
def palette():
    out = smooth([(-.95, .1), (-.55, .75), (.35, .8), (.95, .35), (.85, -.35), (.4, -.45), (.2, -.2), (-.05, -.5), (-.6, -.6)], 8)
    shape([out, circle(.12, -.55, -.2, 24)[::-1]], .1, wood(*TIMBER), .03, z=.06, rot=(-90, 0, 0))
    for x, y, c in ((-.6, .2, RED), (-.3, .5, ORANGE), (.1, .55, YELLOW), (.45, .4, GREEN), (.68, .08, BLUE), (.6, -.22, PURPLE)):
        ball(x, y, .13, 1, plastic(c, .15), (.15, .13, .07))


@prop
def brush(c=GREEN):
    """Standing on its handle."""
    lathe(smooth([(.005, 0), (.05, .1), (.075, .6), (.045, 1.1)], 5, False), plastic(c), n=24)
    cyl(0, 0, 1.2, .06, .24, steel(), .01)
    lathe(smooth([(.05, 1.3), (.09, 1.45), (.06, 1.65), (.005, 1.82)], 5, False), tex('#7A4526', None, .9, 8, .8, 60), n=24)


@prop
def slide_rule():
    for y, c in ((-.2, '#F7F1E0'), (0, '#FFFFFF'), (.2, '#F7F1E0')):
        x = .35 if y == 0 else 0
        box(x, y, .07, 2.9, .19, .1, plastic(c), .015)
        for i in range(34):
            box(x - 1.38 + 2.7 * math.log10(1 + i * 9 / 33), y - .04, .125, .012, .09 if i % 5 else .14, .006, tex(DARK), 0)
    box(.25, 0, .13, .42, .68, .05, film('#BFE1EC', .4), .02)
    box(.25, 0, .16, .015, .6, .006, plastic(RED), 0)
    for y in (-.33, .33):
        box(.25, y, .1, .44, .06, .16, steel(), .02)


@prop
def cheque(c='#D9EFE1'):
    with group(rot=(-16, 0, 0)):
        box(0, 0, .5, 2.1, .03, .96, paper(c), .01)
        box(0, -.02, .5, 1.98, .01, .84, paper('#F3FAF5'), .005)
        for x, z, w in ((-.35, .7, 1.1), (-.2, .5, 1.4), (-.55, .22, .7), (.55, .22, .6)):
            box(x, -.03, z, w, .008, .025, tex('#8FA79A'), 0)
        shape(rounded(.4, .16, .03, .72, .73), .015, plastic(MINT), .004, y=-.03)
        tube(smooth([(.32, -.035, .27), (.4, -.035, .36), (.46, -.035, .25), (.56, -.035, .35), (.62, -.035, .26), (.78, -.035, .3)], 5, False), .01, tex(NAVY))
    box(0, .08, .02, 1.6, .5, .04, wood(), .01)


@prop
def screen(w=1.6, h=1.0, c=BLUE, stand=True):
    z = .35 if stand else 0
    box(0, 0, z + h / 2, w, .1, h, plastic(DARK), .04)
    box(0, -.05, z + h / 2, w - .12, .02, h - .12, tex(c, _shade(c, .8), .12, 1.2, coat=.6), .01)
    shape([(-(w - .14) / 2, .07), ((w - .14) / 2, .07), ((w - .14) / 2, h * .3), (w * .16, h * .52), (-w * .1, h * .26), (-w * .28, h * .4)], .015, plastic(GREEN), 0, y=-.065, z=z)
    ball(w * .25, -.065, z + h * .72, 1, tex(YELLOW), (.07, .01, .07))
    if stand:
        cyl(0, .05, .18, .06, .36, steel(), .01)
        cyl(0, 0, .03, .32, .06, steel(), .02)


@prop
def anchor_flag(c=RED, h=.6):
    """A small flag for a point on a line."""
    cyl(0, 0, h / 2, .022, h, steel(), 0)
    shape([(0, h), (0, h - .24), (.34, h - .12)], .03, plastic(c), .008)


@prop
def number_strip(n=11, w=3.2):
    """A number line without numbers."""
    box(0, 0, .06, w, .5, .12, wood(*TIMBER), .03)
    box(0, -.0, .125, w - .1, .03, .012, plastic(DARK), 0)
    for i in range(n):
        box(-w / 2 + .2 + i * (w - .4) / (n - 1), 0, .127, .025, .3 if i == n // 2 else .18, .014, plastic(DARK), 0)


@prop
def mirror(c=GREEN):
    shape([circle(.62, 0, 1.2)], .1, plastic(c), .03)
    disc(0, -.06, 1.2, .53, .02, tex('#DDEBF0', '#C5DAE2', .04, 1, metal=.85), .004)
    cyl(0, 0, .35, .05, .5, plastic(c), .01)
    cyl(0, 0, .05, .4, .1, plastic(c), .03)


@prop
def barbell(r=.62):
    m = steel()
    cyl(0, 0, r, .045, 3.2, m, .01, (0, 90, 0))
    for s in (-1, 1):
        for x, k, c in ((1.0, 1, RED), (1.17, .82, BLUE), (1.32, .6, YELLOW)):
            cyl(s * x, 0, r, r * k, .14, plastic(c, .3), .035, (0, 90, 0))
            torus(s * (x + .07), 0, r, r * k * .55, .02, plastic(_shade(c, .8)), (0, 90, 0))
        cyl(s * 1.44, 0, r, .08, .08, m, .01, (0, 90, 0))


@prop
def fossil(c='#C9B089'):
    """A coiled shell standing up."""
    m = stone(c)
    for i in range(60):
        t = i / 59
        a = t * math.tau * 2.6
        d = .62 * (1 - t) + .03
        ball(d * math.cos(a), -.05 * t, .85 + d * math.sin(a), .05 + .17 * (1 - t), m, (1, .8, 1))


@prop
def orange_half(c=ORANGE):
    ball(0, .08, .42, .42, tex(c, None, .6, 6, .6, 60), (1, .8, 1))
    disc(0, -.18, .42, .4, .06, tex('#FFF2D6'), .02)
    for i in range(8):
        a = i * 45
        shape([(.03, 0)] + circle(.34, 0, 0, 6, a + 4, a + 41), .03, tex('#FFA83D', _shade(c, .95), .2, 4, .2, coat=.7), .01, y=-.215, z=.42)
