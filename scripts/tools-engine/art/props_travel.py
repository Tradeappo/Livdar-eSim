"""Objects for trips, transport, stays and work. See kit.py for the conventions."""
from props import *
from kit import _mesh, _shade


# ---------- On wheels ----------
def wheel(x, z, r, y=0, tyre=.05, spokes=16):
    """A bicycle or cart wheel facing the camera."""
    torus(x, y, z, r, tyre, rubber(), (90, 0, 0))
    torus(x, y, z, r - tyre * 1.1, tyre * .35, steel(), (90, 0, 0))
    cyl(x, y, z, .05, .16, steel(), .01, (90, 0, 0))
    for i in range(spokes):
        a = math.tau * i / spokes
        tube([(x, y, z), (x + (r - tyre) * math.cos(a), y, z + (r - tyre) * math.sin(a))], .008, steel())


@prop
def bike(c=GREEN, load=None):
    """A city bike pointing right, with a front basket. load: a function that draws what sits in the basket."""
    paint, dark = plastic(c, .22), leather('#7A4526')
    r = .52
    b, f = (-.85, 0, r + .05), (.95, 0, r + .05)
    crank, seat, head = (-.12, 0, .55), (-.36, 0, 1.32), (.66, 0, 1.4)
    for p in (b, f):
        wheel(p[0], p[2], r)
        tube(arc(p[0], p[2], r + .1, r + .1, 20, 165), .03, paint)
    for line in ((crank, seat), (seat, (.7, 0, 1.22)), (crank, (.72, 0, 1.08))):
        tube(line, .042, paint)
    tube(smooth([head, (.74, 0, 1.0), (.8, 0, .85), f], 6, False), .036, paint)
    for s in (-.07, .07):
        tube([crank[:1] + (s,) + crank[2:], (b[0], s, b[2])], .022, paint)
        tube([(-.32, s, 1.2), (b[0], s, b[2])], .022, paint)
    tube([seat, (-.4, 0, 1.45)], .03, steel())
    ball(-.42, 0, 1.5, .19, dark, (1.25, .75, .38))
    tube(smooth([(.62, 0, 1.4), (.6, 0, 1.56), (.68, 0, 1.6)], 5, False), .028, steel())
    tube(smooth([(.42, -.36, 1.58), (.62, -.24, 1.62), (.7, 0, 1.6), (.62, .24, 1.62), (.42, .36, 1.58)], 6, False), .026, steel())
    for s in (-1, 1):
        tube([(.5, s * .32, 1.6), (.36, s * .39, 1.57)], .042, dark)
    cyl(crank[0], -.1, crank[2], .16, .03, steel(), .006, (90, 0, 0))
    tube([(crank[0], -.14, crank[2]), (.08, -.14, .36)], .025, steel())
    box(.09, -.22, .35, .18, .14, .05, rubber(), .015)
    box(-.86, .0, 1.22, .62, .3, .035, steel(), .01)
    m = tex('#D3A262', '#A87439', .8, 12, .8, 40)
    for i in range(5):
        k = 1 + i * .05
        for s in (-1, 1):
            box(1.05, s * .2 * k, 1.12 + i * .09, .44 * k, .03, .06, m, .012)
            box(1.05 + s * .22 * k, 0, 1.12 + i * .09, .03, .4 * k, .06, m, .012)
    box(1.05, 0, 1.09, .44, .4, .03, m, .01)
    if load:
        with group(1.05, 0, 1.12):
            load()


def side_windows(x0, x1, n, y, z, w, h):
    for i in range(n):
        x = x0 + (x1 - x0) * i / max(1, n - 1)
        box(x, y, z, w, .03, h, pane('#5C88A8'), .03)


@prop
def bus(c='#E2463A'):
    """A coach pointing right."""
    paint, trim, chrome = plastic(c, .22), rubber(), steel()
    box(0, 0, .95, 3.2, .95, 1.4, paint, .16)
    box(0, 0, .42, 3.22, .97, .16, plastic('#F7F5EE', .3), .05)
    box(-.05, 0, 1.68, 2.6, .7, .12, plastic('#F7F5EE', .3), .05)
    for s in (-1, 1):
        side_windows(-1.25, .75, 6, s * .475, 1.22, .34, .46)
        box(1.3, s * .475, .95, .36, .03, 1.0, pane('#5C88A8'), .03)
        box(-.2, s * .48, .78, 2.5, .02, .07, plastic('#F7F5EE', .3), .008)
        for x in (-.95, 1.0):
            cyl(x, s * .42, .3, .32, .2, rubber('#23272B'), .06, (90, 0, 0))
            cyl(x, s * .49, .3, .17, .1, chrome, .03, (90, 0, 0))
        box(1.6, s * .32, .52, .06, .2, .14, plastic('#FDF7DC', .1), .04)
    box(1.58, 0, 1.2, .06, .8, .62, pane('#4A6B86'), .05)
    box(1.6, 0, .34, .08, .86, .1, trim, .03)


@prop
def train(c=GREEN):
    """The front car of a fast train, pointing right, on its track."""
    body, paint, glass_ = plastic('#F6F7F8', .2), plastic(c, .25), pane('#2F4A61')
    box(0, 0, .04, 4.0, 1.3, .08, stone('#A79F92'), .02)
    for i in range(10):
        box(-1.85 + i * .41, 0, .1, .16, 1.15, .07, wood('#8A6040', '#5F3F28'), .015)
    for s in (-1, 1):
        box(0, s * .36, .17, 4.0, .06, .09, steel(), .012)
    loft([(-1.8, .48, .3, 1.5), (-1.7, .5, .26, 1.55), (.5, .5, .26, 1.55), (1.0, .47, .26, 1.42), (1.45, .38, .28, 1.02), (1.72, .24, .32, .7), (1.8, .1, .38, .56)], body, 3.4)
    loft([(.72, .4, 1.1, 1.53), (.95, .42, 1.02, 1.46), (1.28, .37, .92, 1.21), (1.38, .28, .92, 1.1)], glass_, 3)
    for s in (-1, 1):
        box(-.55, s * .495, 1.12, 2.1, .03, .34, glass_, .05)
        box(-.5, s * .5, .62, 2.6, .025, .13, paint, .02)
        box(.75, s * .5, .92, .3, .025, .72, paint, .05)
        for x in (-1.3, -.9, .35, .75):
            cyl(x, s * .4, .3, .13, .1, rubber(), .02, (90, 0, 0))
        ball(1.6, s * .18, .56, .07, plastic('#FDF7DC', .1), (1, 1, .6))


@prop
def taxi():
    """A taxi pointing right, with its roof light on."""
    car(0, 0, c='#F6B81F')
    box(-.35, 0, 1.52, .3, .62, .2, tex('#FFF3C4', glow=.35), .05)
    box(-.35, 0, 1.42, .34, .5, .04, rubber(), .01)
    for i in range(12):
        for j in range(2):
            if (i + j) % 2:
                for s in (-1, 1):
                    box(-1.0 + i * .17, s * .705, .7 + j * .085, .17, .02, .085, rubber(), .002)


@prop
def convertible(c='#E2463A'):
    paint, chrome, skin = tex(c, _shade(c, .9), .2, 1, 0, coat=.8), steel(), leather('#C98B55', '#9A5F33')
    loft([(-1.72, .5, .34, .8), (-1.62, .62, .26, .92), (-1.1, .68, .22, .98), (-.3, .7, .2, .95), (.6, .7, .2, .92), (1.25, .66, .22, .82), (1.64, .56, .26, .68), (1.74, .44, .34, .56)], paint, 4)
    box(-.35, 0, .96, 1.2, 1.0, .06, rubber(), .03)
    for x in (-.6, -.02):
        for y in (-.28, .28):
            box(x, y, 1.02, .3, .42, .16, skin, .06)
            box(x - .16, y, 1.22, .12, .42, .42, skin, .06, (0, -12, 0))
    with group(.42, 0, .96, (0, -34, 0)):
        box(0, 0, .22, .03, 1.04, .42, film('#BFE0EE', .5), .01)
        for s in (-1, 1):
            tube([(0, s * .52, 0), (0, s * .52, .44)], .025, chrome)
        tube([(0, -.52, .44), (0, .52, .44)], .025, chrome)
    for s in (-1, 1):
        for x in (-1.02, 1.04):
            cyl(x, s * .6, .33, .385, .2, rubber(), .02, (90, 0, 0))
            cyl(x, s * .63, .32, .32, .24, rubber('#23272B'), .07, (90, 0, 0))
            cyl(x, s * .66, .32, .2, .22, chrome, .03, (90, 0, 0))
        ball(1.55, s * .42, .62, .13, plastic('#FDF7DC', .1), (.7, 1, .7))
        box(.18, s * .695, .58, .012, .02, .5, rubber(), .003)
        box(-.1, s * .71, .76, .15, .03, .035, chrome, .012)
        box(0, s * .69, .27, 2.0, .04, .07, chrome, .015)


@prop
def van(c=GREEN, doors=True):
    """A moving van pointing right."""
    paint, body, trim = plastic(c, .22), plastic('#F7F6F0', .3), rubber()
    box(-.55, 0, 1.12, 2.3, 1.1, 1.6, body, .06)
    for i in range(9):
        for s in (-1, 1):
            box(-1.55 + i * .25, s * .555, 1.12, .03, .02, 1.45, plastic('#E3E2DA', .4), .006)
    for s in (-1, 1):
        box(-.55, s * .565, .62, 2.28, .02, .2, paint, .006)
    loft([(.66, .5, .34, 1.62), (.98, .5, .34, 1.62), (1.26, .5, .34, 1.12), (1.62, .48, .34, .92), (1.72, .42, .38, .8)], paint, 6)
    loft([(1.0, .44, 1.1, 1.58), (1.28, .45, 1.06, 1.14)], pane('#4A6B86'), 6)
    for s in (-1, 1):
        box(.93, s * .5, 1.24, .36, .03, .4, pane('#4A6B86'), .03)
        ball(1.66, s * .32, .68, .1, plastic('#FDF7DC', .1), (.6, 1, .8))
        for x in (-1.1, 1.05):
            cyl(x, s * .46, .33, .33, .22, rubber('#23272B'), .07, (90, 0, 0))
            cyl(x, s * .52, .33, .18, .14, steel(), .03, (90, 0, 0))
    box(0, 0, .3, 3.0, .9, .12, trim, .03)
    box(1.72, 0, .42, .08, .9, .12, trim, .03)


@prop
def parking_meter():
    metal, face = tex('#8C979F', '#6D777E', .3, 3, .05, metal=.7), plastic(GREEN, .28)
    cyl(0, 0, .05, .34, .1, stone(), .03)
    cyl(0, 0, .75, .075, 1.4, metal, .01)
    box(0, 0, 1.72, .62, .4, .72, face, .12)
    with group(0, 0, 2.06):
        shape(circle(.31, 0, 0, 30, 0, 180) + [], .38, pane('#BFE0EE'), .05)
    tube([(0, -.21, 2.1), (-.13, -.21, 2.26)], .02, plastic(RED))
    for i in range(7):
        a = math.radians(30 + i * 20)
        box(.25 * math.cos(a), -.2, 2.06 + .25 * math.sin(a), .02, .015, .05, rubber(), .002, (0, 90 - math.degrees(a), 0))
    box(0, -.2, 1.84, .4, .04, .16, pane('#28453A'), .015)
    box(-.12, -.21, 1.6, .05, .04, .14, rubber(), .01)
    disc(.14, -.22, 1.58, .08, .06, coin_gold(), .02)


@prop
def charging_post():
    box(0, 0, .05, .86, .62, .1, stone(), .03)
    box(0, 0, 1.12, .62, .42, 2.06, plastic('#F7F8F6', .28), .1)
    box(0, -.2, 1.62, .46, .05, .62, pane('#1F3440'), .04)
    bolt(0, -.25, z=1.38, s=.4, c=GREEN)
    box(0, -.21, .62, .5, .04, .08, plastic(GREEN), .02)
    box(.34, 0, 1.12, .1, .22, .36, rubber(), .04)
    tube(smooth([(.4, -.05, 1.0), (.62, -.1, .6), (.6, -.3, .2), (1.0, -.5, .12), (1.35, -.4, .4), (1.4, -.2, .62)], 8, False), .045, rubber())


@prop
def battery(level=3, c=GREEN):
    """A battery lying along x; level: cells filled out of 4."""
    with group(z=.5):
        shell = tex('#4A525A', '#353C43', .25, 2, .02, coat=.5)
        cyl(0, 0, 0, .46, 1.9, film('#CFE8DE', .3), .05, (0, 90, 0))
        for x in (-.95, .95):
            cyl(x, 0, 0, .5, .22, shell, .05, (0, 90, 0))
        cyl(1.12, 0, 0, .2, .18, steel(), .04, (0, 90, 0))
        for i in range(4):
            if i < level:
                cyl(-.63 + i * .42, 0, 0, .4, .36, tex(c, _shade(c, .8), .15, 1, 0, coat=.8, glow=.12), .06, (0, 90, 0))


# ---------- Outdoors ----------
@prop
def mountains(path=False):
    rock, snow = tex('#8B95A0', '#5F6974', .85, 3, .9, 9), tex('#FCFDFE', '#DDE6EE', .6, 4, .4, 14)
    rnd = random.Random(4)
    for x, y, h, r in ((-.45, .1, 2.1, 1.15), (.75, .25, 1.45, .9), (-1.35, .3, 1.1, .75)):
        n, k = 22, 9
        rough = [[rnd.uniform(-.09, .09) for _ in range(n)] for _ in range(k + 1)]
        ring = lambda j, i, g=0: (x + (r * (1 - j / k) * (1 + rough[j][i]) + g) * math.cos(math.tau * i / n), y + (r * (1 - j / k) * (1 + rough[j][i]) + g) * .8 * math.sin(math.tau * i / n), h * j / k + rough[j][i] * .25)
        for m, a, g in ((rock, 0, 0), (snow, 6, .015)):
            vs = [ring(j, i, g) for j in range(a, k) for i in range(n)] + [(x, y, h * 1.02 + g)]
            rows = k - a
            fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(rows - 1) for i in range(n)]
            fs += [((rows - 1) * n + i, (rows - 1) * n + (i + 1) % n, len(vs) - 1) for i in range(n)]
            _mesh(vs, fs, m, 0, 0, 0, 0, (0, 0, 0), smooth=False)
    ball(-.2, 0, 0, 1, tex('#7CC655', '#4B9A39', .85, 5, .9, 30), (1.9, 1.15, .2))
    for i, (a, b) in enumerate(((-1.5, -.55), (-1.15, -.75), (1.15, -.55), (1.42, -.2))):
        pine(a, b, z=.08, s=.42, seed=i)
    if path:
        tube(smooth([(.35, -1.0, .1), (.05, -.8, .17), (.3, -.62, .3), (-.3, -.62, .45), (-.05, -.5, .8), (-.5, -.42, 1.05)], 8, False), .055, tex('#EBD3A0', '#D2B277', .9, 8, .4))


@prop
def pine(seed=1):
    cyl(0, 0, .2, .08, .4, wood('#8A5A34', '#5F3B20'), .01)
    m = tex('#3F9A47', '#22692F', .8, 7, 1, 22)
    for i in range(4):
        cyl(0, 0, .52 + i * .34, .5 - i * .1, .5, m, .02, (0, 0, i * 17), v=14, r2=.06)


@prop
def tent(c=ORANGE):
    cloth, dark = tex(c, _shade(c, .8), .8, 3, .3, 90), tex(_shade(c, .45), rough=.9)
    w, h, d = 1.15, 1.35, 1.9
    for s in (-1, 1):
        sag = [(s * w * (1 - t) ** 1.12, h * t) for t in (0, .2, .4, .6, .8, 1)]
        vs = [(a, -d / 2, b) for a, b in sag] + [(a, d / 2, b) for a, b in sag]
        o = _mesh(vs, [(i, i + 1, i + 7, i + 6) for i in range(5)], cloth, 0, 0, 0, 0, (0, 0, 0))
        o.modifiers.new('t', 'SOLIDIFY').thickness = .04
        for y in (-d / 2, d / 2):
            tube([(s * w * .98, y, .06), (s * (w + .35), y * 1.12, 0)], .014, tex('#F1E6CB'))
            cyl(s * (w + .35), y * 1.12, .04, .03, .16, steel(), .005)
    shape([(-w * .93, 0), (w * .93, 0), (0, h * .96)], .02, dark, .004, y=d * .3)
    for s in (-1, 1):
        shape([(s * w * .97, 0), (s * w * .4, 0), (s * .13, h * .5), (0, h * .97)][::s], .03, tex(_shade(c, 1.12), _shade(c, .9), .8, 4, .3), .008, y=-d / 2 + .02)
    box(0, 0, .02, 2 * w, d, .04, tex('#6C7A58'), .01)
    tube([(0, -d / 2 - .05, h), (0, d / 2 + .05, h)], .035, wood())


@prop
def campfire():
    for i in range(9):
        a = math.tau * i / 9
        ball(.5 * math.cos(a), .5 * math.sin(a), .08, .14, stone('#A39C92'), (1, 1, .75))
    for i in range(5):
        with group(0, 0, .16, (0, 0, i * 72)):
            cyl(.18, 0, .06, .06, .62, wood('#8A5A34', '#4F3018'), .02, (0, 62, 0))
    for r, h, c, g, z in ((.24, .85, '#F2641F', .5, .1), (.16, .6, '#FFAA1F', .7, .12), (.09, .38, '#FFE57A', .9, .14)):
        lathe(smooth([(.02, 0), (r, h * .22), (r * .8, h * .5), (r * .3, h * .82), (.005, h)], 6, False), tex(c, glow=g, rough=.4), 0, -.24 + r, z)


@prop
def skis(c=GREEN):
    """Crossed skis with their poles."""
    for s in (-1, 1):
        with group(-s * .42, -.07 * s, .06, (0, s * 20, 0)):
            shape(rounded(.24, 2.1, .11, 0, 1.05), .05, plastic(c, .15), .018)
            tube(smooth([(0, 0, 2.02), (0, -.04, 2.14), (0, -.16, 2.28)], 5, False), .07, plastic(c, .15))
            box(0, -.035, 1.55, .1, .02, .7, plastic('#F7F5EE', .3), .008)
            box(0, -.07, .95, .2, .12, .42, rubber(), .03)
            box(0, -.14, .84, .22, .08, .1, steel(), .02)
        with group(s * .95, .2, 0, (0, s * -5, 0)):
            cyl(0, 0, .95, .022, 1.9, steel(), .004)
            cyl(0, 0, 1.86, .045, .26, plastic(ORANGE), .02)
            torus(0, 0, .16, .09, .018, rubber())


@prop
def ferris_wheel():
    c, r = plastic(GREEN, .25), 1.15
    zc = 1.55
    for y in (-.22, .22):
        for q, w in ((r, .035), (r * .62, .022)):
            torus(0, y, zc, q, w, c, (90, 0, 0))
        for i in range(10):
            a = math.tau * i / 10
            tube([(0, y, zc), (r * math.cos(a), y, zc + r * math.sin(a))], .016, steel())
        for s in (-1, 1):
            tube([(0, y * 1.5, zc), (s * .75, y * 2.1, .1)], .05, plastic('#F7F5EE', .3))
    cyl(0, 0, zc, .13, .7, coin_gold(), .03, (90, 0, 0))
    for i in range(10):
        a = math.tau * i / 10
        x, z = r * math.cos(a), zc + r * math.sin(a)
        k = (RED, YELLOW, BLUE, ORANGE, '#8E6BD1')[i % 5]
        cyl(x, 0, z, .03, .5, steel(), .005, (90, 0, 0))
        box(x, 0, z - .22, .28, .3, .16, plastic(k), .06)
        cyl(x, 0, z - .02, .17, .06, plastic(k), .02, r2=.05)
        for s in (-1, 1):
            tube([(x + s * .12, 0, z - .16), (x + s * .1, 0, z - .03)], .012, steel())
    box(0, 0, .06, 2.0, 1.1, .12, stone(), .03)


@prop
def palm():
    trunk = tex('#B98A55', '#8A6136', .85, 4, .6)
    pts = smooth([(0, 0, 0), (.06, 0, .6), (.18, 0, 1.15), (.36, 0, 1.6)], 8, False)
    tube(pts, .075, trunk)
    for p in pts[::2]:
        torus(*p, .078, .018, trunk)
    m = tex('#4DB848', '#2C8A35', .4, 4, .4, 18, coat=.3)
    for i in range(9):
        with group(.36, 0, 1.6, (0, 0, i * 40 + 10)):
            spine = [(t * .85, 0, .28 * math.sin(t * 2.6) - .35 * t * t) for t in [k / 10 for k in range(11)]]
            tube(spine, .02, m)
            for k in range(1, 11):
                x, _, z = spine[k]
                l = .24 * math.sin(math.pi * (k / 11) ** .7) + .05
                for s in (-1, 1):
                    ball(x + l * .3, s * l * .5, z - .05, 1, m, (.045, l * .62, .012), (s * -24, 0, s * -28))
    for i in range(3):
        a = i * 2.1
        ball(.36 + .1 * math.cos(a), .1 * math.sin(a), 1.52, .08, wood('#7A4B28', '#54301A'))


# ---------- Stays and buildings ----------
@prop
def hotel(c='#F0D9B4', stars=True, floors=5):
    wall, trim = tex(c, _shade(c, .88), .75, 3, .25, 60), plastic('#FBFAF5', .45)
    h = .55 + floors * .42
    box(0, 0, .05, 2.0, 1.4, .1, stone(), .03)
    box(0, 0, h / 2 + .1, 1.6, 1.1, h, wall, .02)
    box(0, 0, h + .12, 1.72, 1.22, .1, trim, .03)
    box(0, 0, h + .24, 1.3, .8, .16, trim, .03)
    for f in range(floors):
        z = .9 + f * .42
        for i in range(4):
            box(-.57 + i * .38, -.55, z, .24, .05, .28, trim, .01)
            box(-.57 + i * .38, -.57, z, .18, .05, .22, pane('#6FA9CF') if (f + i) % 3 else tex('#FFE7A8', glow=.2, rough=.2), .006)
            box(-.57 + i * .38, -.6, z - .17, .28, .1, .035, trim, .008)
        for j in range(3):
            box(.8, -.34 + j * .34, z, .05, .22, .28, trim, .01)
            box(.82, -.34 + j * .34, z, .05, .16, .22, pane(), .006)
        box(0, 0, z - .23, 1.63, 1.13, .03, trim, .008)
    box(0, -.56, .38, .5, .06, .56, pane('#4F7F9F'), .01)
    box(0, -.58, .38, .03, .06, .56, coin_gold(), .004)
    box(0, -.74, .74, .86, .4, .07, plastic(GREEN), .02)
    for s in (-1, 1):
        cyl(s * .36, -.88, .4, .025, .66, coin_gold(), .004)
        bush(s * .72, -.64, z=.08, r=.16, seed=3 + s)
    if stars:
        for i in range(3):
            star(-.32 + i * .32, -.5, z=h + .26, s=.3)


@prop
def apartments(c='#6E8FD0', floors=5):
    wall, trim = tex(c, _shade(c, .82), .75, 3, .25, 60), plastic('#FBFAF5', .45)
    h = .5 + floors * .42
    box(0, 0, h / 2, 1.35, 1.0, h, wall, .02)
    box(0, 0, h + .03, 1.45, 1.1, .08, trim, .02)
    box(.3, .1, h + .2, .36, .36, .3, stone(), .02)
    for f in range(floors):
        z = .74 + f * .42
        for i in range(3):
            box(-.42 + i * .42, -.5, z, .25, .05, .27, trim, .01)
            box(-.42 + i * .42, -.52, z, .19, .05, .21, pane('#A9D2EA') if (f * 2 + i) % 4 else tex('#FFE7A8', glow=.2, rough=.2), .006)
        for i in (-1, 1):
            box(i * .42, -.62, z - .16, .36, .22, .03, trim, .008)
            for k in range(6):
                box(i * .42 - .16 + k * .064, -.72, z - .07, .012, .012, .16, steel(), .001)
            box(i * .42, -.72, z + .01, .36, .02, .02, steel(), .004)
        for j in range(2):
            box(.68, -.22 + j * .46, z, .04, .25, .27, trim, .01)
            box(.7, -.22 + j * .46, z, .04, .19, .21, pane('#A9D2EA'), .006)
    box(0, -.5, .24, .3, .06, .46, wood(), .01)
    box(0, -.6, .52, .5, .3, .05, trim, .015)


@prop
def skyline(c=('#4F86D9', '#F0A36B', '#8779D9', '#5FB6A6'), dome=False):
    rnd = random.Random(len(c) + sum(map(ord, c[0])))
    box(0, 0, .04, 2.6, 1.2, .08, stone('#BDB6A8'), .02)
    for i, k in enumerate(c):
        h = (1.1, 1.75, 1.4, .95, 1.55)[i % 5]
        x, w = -.93 + i * 1.86 / max(1, len(c) - 1), .52
        y = (.08, -.12, .14, -.05)[i % 4]
        box(x, y, h / 2 + .06, w, .58, h, tex(k, _shade(k, .82), .5, 3, .1, 60), .02)
        box(x, y, h + .08, w + .06, .64, .06, plastic('#FBFAF5', .45), .015)
        for f in range(int(h / .2) - 1):
            for q in range(3):
                g = tex('#FFE7A8', glow=.25, rough=.2) if rnd.random() < .35 else pane('#BFDDEE')
                box(x - .15 + q * .15, y - .29, .28 + f * .2, .09, .03, .11, g, .004)
                box(x + w / 2, y - .17 + q * .17, .28 + f * .2, .03, .09, .11, g, .004)
        if i == 1:
            cyl(x, y, h + .36, .025, .56, steel(), .004)
    bush(-1.12, -.5, z=.06, r=.12)
    bush(.3, -.5, z=.06, r=.13, seed=2)


@prop
def school():
    wall, trim = tex('#D98A62', '#BC6A45', .8, 10, .5, 40), plastic('#FBFAF5', .45)
    box(0, 0, .05, 3.0, 1.5, .1, tex('#79C254', '#4E9A38', .8, 7, .8, 50), .04)
    box(0, .1, .62, 2.6, 1.0, 1.05, wall, .02)
    box(0, 0, .85, .9, 1.1, 1.5, wall, .02)
    for s in (-1, 1):
        with group(s * .88, .1, 1.18):
            loft([(-.46, .56, 0, .02), (-.44, .56, 0, .06), (.44, .56, 0, .06), (.46, .56, 0, .02)], trim, 8)
        for x in (.72, 1.08):
            for z in (.42, .84):
                box(s * x, -.41, z, .24, .05, .28, trim, .01)
                box(s * x, -.43, z, .18, .05, .22, pane(), .006)
                box(s * x, -.45, z, .02, .05, .24, trim, .003)
    shape([(-.54, 0), (.54, 0), (0, .42)], 1.2, tex('#C94532', '#A93224', .5, 3, .3), .02, z=1.58)
    clock(0, -.6, z=1.04, s=.24, h=-60, m=0, c=WHITE)
    box(0, -.56, .4, .44, .06, .62, wood(), .012)
    box(0, -.59, .4, .02, .05, .6, trim, .003)
    for i in range(3):
        box(0, -.66 - i * .1, .22 - i * .06, .8, .16, .08, stone(), .015)
    for s in (-1, 1):
        bush(s * .72, -.55, z=.08, r=.17, seed=5 + s)
        bush(s * 1.15, -.55, z=.08, r=.2, seed=8 + s)


@prop
def cabin():
    log, trim = wood('#B3743F', '#7A4824'), plastic('#FBFAF5', .45)
    for i in range(6):
        z = .16 + i * .2
        for s in (-1, 1):
            cyl(0, s * .62, z, .11, 2.0, log, .02, (0, 90, 0))
            cyl(s * .85, 0, z + .1, .11, 1.5, log, .02, (90, 0, 0))
    box(0, 0, .65, 1.7, 1.2, 1.2, log, .02)
    shape([(-.95, 0), (.95, 0), (0, .8)], 1.2, log, .01, z=1.26)
    with group(z=2.12):
        for side in (-1, 1):
            tiled_slope(1.4, 1.75, math.degrees(math.atan2(.8, .95)), side, 6, 7)
    box(0, -.72, .52, .44, .08, .86, wood('#7A4B28', '#4F2E16'), .015)
    ball(.14, -.78, .5, .03, coin_gold())
    for s in (-1, 1):
        window(s * .56, -.72, z=.76, w=.3, h=.34, shutters=False)
    box(.5, .3, 2.1, .28, .28, .8, stone('#A79F92'), .03)


@prop
def bell():
    """A hotel reception bell."""
    cyl(0, 0, .06, .78, .12, wood('#7E4A28', '#54301A'), .04)
    gold = tex('#F6BE3E', '#DE961A', .12, 2, 0, metal=.85)
    lathe(smooth([(.68, .14), (.7, .19), (.62, .3), (.55, .52), (.34, .74), (.02, .82)], 6, False), gold)
    torus(0, 0, .17, .68, .035, gold)
    cyl(0, 0, .88, .05, .14, steel(), .01)
    ball(0, 0, .97, .12, gold, (1, 1, .6))


@prop
def room_key(c=GREEN):
    """A key on a big hotel tag, lying on the floor."""
    with group(z=.06, rot=(-90, 0, 0)):
        shape([smooth_corner_tag(.6, 1.1), circle(.07, 0, .94)], .09, plastic(c), .025, z=-1.3)
        star(0, -.07, z=-1.02, s=.42)
        torus(0, 0, -.24, .15, .025, steel(), (90, 0, 0))
    with group(0, 0, .08, (0, 0, 14)):
        with group(rot=(90, 0, 180)):
            key(0, 0, l=1.15)


# ---------- Bags, papers, devices ----------
@prop
def laptop(screen='chart'):
    body, dark = tex('#C9CFD4', '#AEB5BB', .3, 2, .02, metal=.6), rubber()
    box(0, -.45, .05, 1.9, 1.2, .08, body, .035)
    for r in range(4):
        for q in range(11):
            box(-.75 + q * .15, -.2 - r * .13, .095, .12, .1, .025, dark, .012)
    box(0, -.86, .092, .5, .28, .01, tex('#B7BEC4'), .01)
    with group(0, .14, .08, (-14, 0, 0)):
        box(0, .02, .62, 1.9, .06, 1.24, body, .035)
        box(0, -.02, .63, 1.76, .02, 1.08, pane('#EAF6EF'), .02)
        if screen == 'chart':
            for i, h in enumerate((.25, .4, .34, .58, .74)):
                box(-.6 + i * .3, -.045, .16 + h / 2, .17, .03, h, plastic(GREEN if i == 4 else '#8ED3A8'), .012)
        else:
            for i in range(5):
                box(-.1, -.04, .98 - i * .16, 1.1 - .2 * (i % 2), .02, .05, tex('#9AB5A8'), .006)


@prop
def phone(c=DARK, screen='#EAF6EF', w=.82, h=1.65):
    """Standing, screen to the camera."""
    shape(rounded(w, h, .13, 0, h / 2), .1, tex('#3A4149', '#2A3036', .2, 2, 0, metal=.4, coat=.6), .035)
    shape(rounded(w - .09, h - .09, .1, 0, h / 2), .02, pane(screen), .006, y=-.05)
    shape(rounded(.2, .05, .024, 0, h - .13), .012, rubber('#15181B'), .003, y=-.064)


@prop
def sim():
    shape([(-.24, 0), (.24, 0), (.24, .52), (.1, .68), (-.24, .68)], .05, plastic('#F7F5EE', .3), .012)
    shape(rounded(.3, .34, .05, 0, .25), .03, coin_gold(), .008, y=-.03)
    line = tex('#8A5A12')
    for z in (.18, .32):
        box(0, -.05, z, .28, .008, .012, line, .001)
    box(0, -.05, .25, .012, .008, .32, line, .001)


@prop
def shopping_bag(c=GREEN, mark=True):
    paper_ = tex(c, _shade(c, .85), .6, 2, .1, 30)
    box(0, 0, .75, 1.2, .55, 1.5, paper_, .02)
    box(0, 0, 1.49, 1.12, .47, .04, tex(_shade(c, .5)), .004)
    for y in (-.24, .24):
        tube(smooth([(-.28, y, 1.45), (-.26, y, 1.85), (0, y, 2.0), (.26, y, 1.85), (.28, y, 1.45)], 6, False), .028, tex('#F1E6CB', '#D2BC8C', .8, 20, .6))
    if mark:
        percent(0, -.3, z=.38, s=.42, c=WHITE)


@prop
def backpack(c=GREEN):
    cloth, dark, strap = tex(c, _shade(c, .78), .8, 5, .5, 80), tex(_shade(c, .7), None, .8, 5, .5, 80), leather()
    box(0, 0, .95, 1.1, .6, 1.6, cloth, .24)
    box(0, -.05, 1.72, 1.14, .74, .34, dark, .15)
    box(0, -.36, .62, .82, .26, .72, dark, .11)
    for s in (-1, 1):
        box(s * .62, 0, .62, .24, .44, .74, dark, .1)
        box(s * .26, -.42, 1.25, .1, .04, .82, strap, .015)
        box(s * .26, -.46, 1.1, .16, .04, .12, steel(), .02)
        tube(smooth([(s * .3, .3, 1.6), (s * .36, .55, 1.3), (s * .34, .52, .7), (s * .3, .3, .4)], 6, False), .06, dark)
    cyl(0, -.02, 2.06, .19, 1.15, tex('#F0A36B', '#D67F3F', .85, 6, .5, 40), .06, (0, 90, 0))
    for s in (-1, 1):
        torus(s * .34, -.02, 2.06, .2, .025, strap, (0, 90, 0))
    tube(smooth([(-.14, .1, 1.86), (0, .12, 2.0), (.14, .1, 1.86)], 5, False), .03, strap)


@prop
def badge(c=GREEN):
    """An event badge on its lanyard."""
    cord = tex(c, _shade(c, .8), .8, 10, .4, 50)
    for s in (-1, 1):
        tube(smooth([(0, -.02, 1.42), (s * .3, 0, 1.9), (s * .46, .06, 2.35), (0, .14, 2.62)], 8, False), .04, cord)
    box(0, -.02, 1.36, .12, .06, .18, steel(), .02)
    shape(rounded(1.0, 1.3, .1, 0, .65), .07, plastic('#FBFAF5', .3), .02)
    box(0, -.04, 1.06, .98, .03, .28, plastic(c, .3), .01)
    disc(0, -.05, .66, .2, .03, plastic('#BFE3CC', .4), .01)
    person(0, -.07, z=.53, s=.24, c=DEEP)
    for i, w in enumerate((.6, .42)):
        box(0, -.045, .3 - i * .12, w, .02, .05, tex('#A9B0B6'), .006)


@prop
def paper_plane():
    m = paper('#FFFFFF')
    nose, tail = (1.1, 0, .1), -.9
    for s in (-1, 1):
        o = _mesh([nose, (tail, s * .85, .22), (tail, s * .1, .12)], [(0, 1, 2)], m, 0, 0, 0, 0, (0, 0, 0), smooth=False)
        o.modifiers.new('t', 'SOLIDIFY').thickness = .02
        o = _mesh([nose, (tail, s * .1, .12), (tail, 0, -.3)], [(0, 1, 2)], paper('#D5E6DB'), 0, 0, 0, 0, (0, 0, 0), smooth=False)
        o.modifiers.new('t', 'SOLIDIFY').thickness = .02


@prop
def radiator(c='#F7F5EE'):
    m = plastic(c, .3)
    for i in range(8):
        x = -.84 + i * .24
        box(x, 0, .72, .17, .34, 1.12, m, .075)
        box(x, -.02, .72, .06, .38, .86, tex(_shade(c, .93)), .02)
    for z in (.3, 1.14):
        cyl(0, 0, z, .07, 1.75, m, .01, (0, 90, 0))
    for s in (-1, 1):
        box(s * .7, 0, .08, .1, .3, .16, m, .03)
    cyl(1.05, 0, .3, .06, .3, steel(), .01, (0, 90, 0))
    cyl(1.2, -.02, .34, .11, .26, plastic(GREEN), .03)
    cyl(1.2, 0, .12, .04, .24, steel(), .005)


@prop
def hard_hat(c=YELLOW):
    m = plastic(c, .22)
    ball(0, 0, .1, .62, m, (1.12, .95, .85))
    lathe([(0, .02), (.78, .02), (.8, .06), (.76, .1), (0, .12)], m)
    ball(0, -.45, .1, .4, m, (1.2, .95, .1))
    for y in (-.2, 0, .2):
        tube(arc(0, .1, .66, .54 - abs(y) * .25, 10, 170, y), .035, m)


@prop
def wheelchair():
    m, seat = steel(), tex('#33506B', '#22384D', .8, 6, .4, 60)
    for y in (-.42, .42):
        wheel(-.1, .56, .54, y, .045, 14)
        torus(-.1, y * 1.16, .56, .46, .02, m, (90, 0, 0))
        wheel(.78, .16, .13, y * .9, .035, 5)
        tube(smooth([(-.52, y * .86, 1.62), (-.4, y * .86, 1.5), (-.36, y * .86, .72), (.42, y * .86, .7), (.72, y * .86, .3)], 5, False), .032, m)
        tube([(.42, y * .86, .7), (.4, y * .86, .98), (-.36, y * .86, 1.0)], .026, m)
        box(.02, y * .86, 1.03, .6, .1, .06, rubber(), .025)
        tube([(-.52, y * .86, 1.62), (-.7, y * .86, 1.64)], .045, rubber())
        box(.86, y * .5, .16, .28, .24, .04, rubber(), .015, (0, 12, 0))
        tube([(.62, y * .7, .5), (.84, y * .5, .18)], .024, m)
    box(.04, 0, .74, .82, .7, .1, seat, .04)
    box(-.4, 0, 1.12, .08, .7, .72, seat, .035)


@prop
def baby_bottle():
    body = film('#D8EEF6', .45)
    milk, ring_ = plastic('#FFFBF0', .5), plastic(GREEN)
    cyl(0, 0, .5, .27, .92, body, .08)
    cyl(0, 0, .4, .235, .7, milk, .05)
    cyl(0, 0, 1.02, .28, .16, ring_, .03)
    lathe(smooth([(.22, 1.1), (.2, 1.17), (.1, 1.24), (.075, 1.34), (.09, 1.4), (.02, 1.47)], 6, False), tex('#F1B98A', '#E2A06C', .4, 2, 0))
    for i in range(5):
        box(.0 + .02, -.27, .26 + i * .13, .1 if i % 2 else .16, .02, .018, rubber(), .003)


@prop
def stroller(c=GREEN):
    cloth, m = tex(c, _shade(c, .75), .85, 5, .4, 70), steel()
    for y in (-.34, .34):
        for x, r in ((-.5, .24), (.62, .2)):
            wheel(x, r, r, y, .05, 8)
        tube([(-.5, y, .24), (.35, y, 1.0)], .03, m)
        tube([(.62, y, .2), (-.85, y, 1.42)], .03, m)
    tube([(-.85, -.34, 1.42), (-.85, .34, 1.42)], .05, rubber())
    loft([(-.52, .1, .8, .95), (-.45, .3, .66, 1.05), (.1, .32, .58, .98), (.55, .3, .66, .9), (.62, .1, .74, .86)], cloth, 3)
    for i in range(9):
        a = math.radians(75 + i * 12)
        tube([(-.12, -.32, .96), (-.12 + .52 * math.cos(a), -.3, .96 + .52 * math.sin(a)), (-.12 + .52 * math.cos(a), .3, .96 + .52 * math.sin(a)), (-.12, .32, .96)], .05, cloth)


@prop
def bottle(c='#2C6E49', label='#F4E7C6'):
    glass_ = tex(c, _shade(c, .7), .06, 1, 0, coat=1)
    lathe(smooth([(0, 0), (.24, .01), (.26, .06), (.26, .85), (.2, 1.05), (.09, 1.2), (.085, 1.5), (0, 1.52)], 4, False), glass_)
    cyl(0, 0, 1.46, .1, .24, plastic('#8E2A45', .3), .02)
    cyl(0, 0, .5, .265, .46, paper(label), .004)
    cyl(0, 0, .5, .268, .06, coin_gold(), .003)


@prop
def departure_board():
    box(0, 0, 1.2, 2.3, .22, 1.35, rubber('#30363C'), .06)
    box(0, -.1, 1.72, 2.1, .06, .2, plastic(GREEN), .02)
    for r in range(4):
        z = 1.48 - r * .21
        late = r == 1
        for x, w in ((-.72, .5), (-.05, .62), (.68, .42)):
            box(x, -.11, z, w, .03, .13, pane('#1B2126'), .012)
            box(x - .03, -.13, z, w * .7, .02, .05, tex(ORANGE if late else '#F6DE8D', glow=.35), .006)
    for s in (-1, 1):
        cyl(s * .8, 0, .3, .05, .6, steel(), .008)
    box(0, 0, .04, 2.0, .6, .08, rubber(), .025)


@prop
def carousel():
    """A piece of the baggage belt."""
    belt, rim = rubber('#3A4046'), steel()
    box(0, 0, .16, 3.4, 1.35, .32, rim, .08)
    for i in range(12):
        box(-1.5 + i * .273, 0, .35, .262, 1.12, .05, belt, .012, (0, 0, 6))
    for s in (-1, 1):
        box(0, s * .66, .32, 3.4, .1, .12, plastic(YELLOW), .035)


# ---------- Reworked ----------
@prop
def passport(c='#8E2A45'):
    skin, gold = tex(c, _shade(c, .8), .55, 4, .35, 90), coin_gold()
    for y, w in ((.1, 0), (-.0, 0)):
        shape(rounded(1.1, 1.52, .08, 0, .76), .045, skin, .015, y=y)
    box(.012, .05, .76, 1.06, .06, 1.46, paper('#FBF3DF'), .006)
    r = .27
    torus(0, -.03, .92, r, .02, gold, (90, 0, 0))
    for k in (.45, 0):
        tube([(r * k * math.cos(t), -.03, .92 + r * math.sin(t)) for t in [i * math.tau / 24 for i in range(25)]], .012, gold)
    for z in (-.13, 0, .13):
        q = math.sqrt(r * r - z * z)
        tube([(-q, -.03, .92 + z), (q, -.03, .92 + z)], .012, gold)
    box(0, -.028, 1.36, .56, .016, .05, gold, .006)
    box(0, -.028, .44, .44, .016, .05, gold, .006)
    box(0, -.028, .26, .18, .016, .12, gold, .02)


@prop
def ticket(c=GREEN, w=1.7, h=.86, plane_mark=False):
    m, light = tex(c, _shade(c, .85), .5, 2, .08, 60), paper('#FFFDF7')
    r = .1
    left = [(-w / 2 + r * math.cos(a), h / 2 + r * math.sin(a)) for a in [math.radians(90 - i * 18) for i in range(11)]]
    right = [(w / 2 - r * math.cos(a), h / 2 + r * math.sin(a)) for a in [math.radians(-90 + i * 18) for i in range(11)]]
    out = [(-w / 2, 0), (w / 2, 0)] + right + [(w / 2, h), (-w / 2, h)] + left
    shape(out, .06, m, .012)
    for i in range(8):
        box(w * .2, -.032, h * (.09 + i * .117), .02, .012, h * .06, light, .003)
    box(-w * .15, -.034, h * .5, w * .52, .012, h * .7, light, .01)
    ink = tex('#59616A')
    for i, k in enumerate((.36, .28, .34)):
        box(-w * .36 + w * k / 2, -.043, h * (.72 - i * .15), w * k, .008, h * .055, ink if i else plastic(c), .003)
    for i in range(9):
        box(w * (.27 + i * .021), -.034, h * .5, .016 if i % 3 else .026, .012, h * .56, light, .001)
    if plane_mark:
        airliner(-w * .16, -.12, z=h * .3, s=.24, lean=-10)


@prop
def city_map(route=True):
    land, water, park, street = paper('#F3EAD3'), tex('#8CC7E8', '#74B4DA', .6), tex('#A9D99A', '#8CC67C', .8), paper('#FFFFFF')
    folds = 4
    w = .62
    for i in range(folds):
        a = 16 if i % 2 else -16
        dx = w * math.cos(math.radians(16))
        with group((i - (folds - 1) / 2) * dx, 0, .0, (0, 0, a)):
            box(0, 0, .75, w + .01, .03, 1.5, land, .004)
            for z in (.28, .62, 1.0, 1.3):
                box(0, -.018, z, w, .01, .05, street, .002)
            for x in (-.16, .14):
                box(x, -.018, .75, .04, .01, 1.5, street, .002)
            if i in (0, 3):
                box(-.01, -.02, .81, .24, .01, .28, park, .02)
            if i in (1, 2):
                box(0, -.021, .45, w, .012, .16, water, .003)
            if i == 2:
                box(0, -.02, 1.15, .22, .01, .2, park, .02)
    if route:
        n = 14
        for k in range(n):
            t = k / (n - 1)
            ball(-.85 + 1.7 * t, -.17, .3 + .85 * t + .12 * math.sin(t * 9), .032, plastic(RED))


@prop
def paw(c=GREEN):
    """A round pet tag with a paw print."""
    disc(0, 0, .55, .55, .12, coin_gold(), .035)
    m = plastic(c)
    ball(0, -.07, .45, .2, m, (1.1, .35, .9))
    for x, z in ((-.24, .62), (-.09, .78), (.09, .78), (.24, .62)):
        ball(x, -.07, z, .085, m, (.85, .6, 1.2))
    torus(0, 0, 1.17, .1, .03, steel(), (90, 0, 0))
