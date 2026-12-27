"""Objects for building work, crafts, machines and engineering. See kit.py for the conventions."""
from props_things import *
from kit import _mesh, _shade

BRICK = '#C4694A'


# ---------- Building ----------
@prop
def brick_wall(cols=5, rows=6, c=BRICK, step=0, bw=.5, bh=.24, top=None):
    """A wall of bricks in running bond; step: bricks left out at the right end of the upper rows."""
    joint = stone('#D9D3C6')
    rnd = random.Random(8)
    w = cols * bw
    for j in range(rows):
        cut = max(0, j - (rows - 1 - step)) * bw if step else 0
        off = bw / 2 if j % 2 else 0
        x = -w / 2
        while x < w / 2 - cut - .01:
            x1 = min(x + (bw / 2 if off and x == -w / 2 else bw), w / 2 - cut)
            f = rnd.uniform(.85, 1.12)
            box((x + x1) / 2, 0, (j + .5) * bh, x1 - x - .03, .36, bh - .03, stone(_shade(c, f)), .018)
            x = x1
        box(-cut / 2, 0, (j + .5) * bh, w - cut - .08, .31, bh, joint, 0)
    if top:
        box(0, 0, rows * bh + .05, w + .1, .46, .1, stone(top), .02)


@prop
def brick_arch(c=BRICK):
    for s in (-1, 1):
        for j in range(5):
            f = 1 + .08 * ((j + s) % 3 - 1)
            box(s * .95, 0, .14 + j * .25, .5, .5, .23, stone(_shade(c, f)), .02)
    for i in range(13):
        a = math.radians(180 * (i + .5) / 13)
        with group(.95 * math.cos(a), 0, 1.27 + .95 * math.sin(a), (0, 90 - math.degrees(a), 0)):
            box(0, 0, 0, .215, .5, .5, stone(_shade(c, 1 + .1 * ((i * 5) % 3 - 1)) if i != 6 else '#E6D9BF'), .02)
    box(0, .05, .03, 2.6, .8, .06, stone(), .02)
    tube([(0, -.32, 1.27), (.72 * math.cos(math.radians(40)), -.32, 1.27 + .72 * math.sin(math.radians(40)))], .025, plastic(GREEN))
    ball(0, -.32, 1.27, .07, plastic(RED))


@prop
def wall_frame(window_=True):
    m, p = wood(*TIMBER), planks(*TIMBER)
    for z in (.06, 1.86, 1.98):
        box(0, 0, z, 2.9, .24, .11, p, .01)
    xs = [-1.4, -.95, -.5, .5, .95, 1.4] if window_ else [-1.4, -.93, -.47, 0, .47, .93, 1.4]
    for x in xs:
        box(x, 0, .96, .1, .22, 1.7, m, .01)
    if window_:
        for z in (.62, 1.5):
            box(0, 0, z, .92, .22, .1, p, .01)
        for x in (-.2, .2):
            box(x, 0, .34, .1, .22, .46, m, .01)
        box(0, 0, 1.68, .1, .22, .26, m, .01)


@prop
def roof_truss():
    p = planks(*TIMBER)
    for s in (-1, 1):
        box(s * 1.3, 0, .35, .28, .6, .7, stone('#C9C4B8'), .02)

    def bar(a, b, t=.13):
        l = math.dist(a, b)
        box((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, l, .12, t, p, .01, (0, -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), 0))
    z0, z1 = .78, 1.75
    bar((-1.55, z0), (1.55, z0), .15)
    bar((-1.75, z0 - .02), (0, z1), .15)
    bar((1.75, z0 - .02), (0, z1), .15)
    for a, b in (((-.78, 1.3), (-.45, z0)), ((-.45, z0), (0, z1)), ((0, z1), (.45, z0)), ((.45, z0), (.78, 1.3))):
        bar(a, b, .1)
    for x, z in ((-.45, z0), (.45, z0), (0, z1 - .05), (-1.4, z0 + .03), (1.4, z0 + .03)):
        box(x, -.068, z, .26, .012, .2, steel(), .005)


@prop
def barn():
    red, white = planks('#B93A2B', '#8E2A1E'), plastic('#F7F2E8', .5)
    w = 1.05
    prof = [(-w, .1), (w, .1), (w, 1.0), (.68, 1.55), (0, 1.85), (-.68, 1.55), (-w, 1.0)]
    box(0, 0, .05, 2.8, 2.3, .1, tex('#79C254', '#4E9A38', .85, 6, .9, 40), .04)
    shape(prof, 1.7, red, .01)
    for a, b in zip(prof[2:], prof[3:]):
        l = math.dist(a, b) + .1
        with group((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2 + .04, (0, -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), 0)):
            box(0, 0, .0, l, 1.95, .07, tex('#59626B', None, .8, 5, .4), .015)
    for x in (-.02,):
        box(x, -.87, .52, .9, .04, .84, red, .01)
        for z in (.12, .92):
            box(x, -.9, z, .94, .03, .06, white, .005)
        for k in (-.45, 0, .45):
            box(x + k, -.9, .52, .06, .03, .84, white, .005)
        for s in (-1, 1):
            with group(x + s * .225, -.9, .52, (0, s * 27, 0)):
                box(0, 0, 0, .05, .025, .86, white, .004)
    box(0, -.87, 1.35, .34, .04, .34, white, .01)
    box(0, -.895, 1.35, .24, .02, .24, tex(DARK), .005)


@prop
def spiral_stairs(n=13, h=2.3):
    cyl(0, 0, h / 2 + .15, .07, h + .3, steel(), .01)
    cyl(0, 0, .04, 1.1, .08, stone(), .02)
    rail = []
    for i in range(n):
        a = i * 27 - 150
        z = .2 + i * h / n
        shape([(0, 0)] + circle(1.0, 0, 0, 5, a, a + 31), .06, wood(), .012, z=z, rot=(-90, 0, 0))
        t = math.radians(a + 15)
        p = (.94 * math.cos(t), .94 * math.sin(t))
        tube([(*p, z), (*p, z + .62)], .018, steel())
        rail.append((*p, z + .64))
    tube(smooth_3d(rail), .035, plastic(GREEN))
    ball(0, 0, h + .34, .1, coin_gold())


def smooth_3d(pts, n=6):
    out = []
    for i in range(len(pts) - 1):
        p = [pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * p[1][a] + (p[2][a] - p[0][a]) * t + (2 * p[0][a] - 5 * p[1][a] + 4 * p[2][a] - p[3][a]) * t * t + (3 * p[1][a] - p[0][a] - 3 * p[2][a] + p[3][a]) * t ** 3) for a in range(3)))
    return out + [pts[-1]]


@prop
def railing(n=9):
    m, p = wood('#B9793F', '#8F5A2C'), planks('#B9793F', '#8F5A2C')
    for x in (-1.4, 1.4):
        box(x, 0, .65, .17, .17, 1.3, m, .02)
        box(x, 0, 1.33, .24, .24, .06, m, .015)
    for z in (.2, 1.12):
        box(0, 0, z, 2.7, .1, .1, p, .012)
    for i in range(n):
        box(-1.4 + (i + 1) * 2.8 / (n + 1), 0, .66, .065, .065, .84, tex('#F4EFE4', None, .5), .01)
    box(0, .1, -.0 + .03, 3.1, .7, .06, p, .01)


@prop
def paint_tray(c='#A5683B'):
    m = plastic('#4B5560')
    box(0, 0, .08, 1.6, 1.1, .1, m, .04)
    for x in (-.78, .78):
        box(x, 0, .2, .06, 1.1, .26, m, .02)
    for y in (-.53, .53):
        box(0, y, .2, 1.6, .06, .26, m, .02)
    box(-.25, 0, .15, 1.0, .98, .06, liquid(c), .02)


@prop
def insulation(c='#F29BA8'):
    m = tex(c, _shade(c, .82), .98, 10, 1, 40)
    with group(0, 0, .55, (90, 0, 0)):
        cyl(0, 0, 0, .55, 1.3, m, .08)
        for k in range(4):
            torus(0, 0, .64, .48 - k * .12, .022, paper('#D9B98A'))
    box(-.75, 0, .12, 1.4, 1.3, .22, m, .08)
    box(-.75, 0, .01, 1.42, 1.32, .02, paper('#D9B98A'), 0)


@prop
def joists(fill=True):
    box(0, 0, .04, 3.0, 2.0, .08, plastic('#EFECE4', .7), .01)
    for i in range(5):
        box(-1.44 + i * .72, 0, .24, .1, 2.0, .34, wood(*TIMBER), .01)
    if fill:
        m = tex('#F29BA8', '#D97F8C', .98, 10, 1, 40)
        for i in range(3):
            box(-1.08 + i * .72, 0, .23, .6, 1.96, .3, m, .07)


@prop
def grout_float(c=GREEN):
    box(0, 0, .06, 1.1, .5, .1, rubber(c), .03)
    box(0, 0, .13, 1.0, .42, .05, steel(), .01)
    for x in (-.32, .32):
        cyl(x, 0, .22, .035, .16, steel(), 0)
    cyl(0, 0, .34, .08, .85, wood(), .03, (0, 90, 0))


@prop
def cmu(n=1, c='#B5B8B8'):
    """A hollow concrete block."""
    m = stone(c)
    for y in (-.23, .23):
        box(0, y, .24, 1.0, .1, .48, m, .015)
    for x in (-.45, 0, .45):
        box(x, 0, .24, .1, .46, .48, m, .015)


@prop
def slab_mesh():
    """A concrete slab with reinforcement showing at the front."""
    box(0, .25, .2, 2.4, 1.2, .4, stone('#B5B8B8'), .02)
    m = tex('#9A6A4A', metal=.5, rough=.5)
    for i in range(8):
        cyl(-1.05 + i * .3, -.25, .22, .03, 1.2, m, 0, (90, 0, 0))
    for y in (-.75, -.5):
        cyl(0, y, .26, .03, 2.3, m, 0, (0, 90, 0))


@prop
def mixer(c=ORANGE):
    for s in (-1, 1):
        tube([(s * .55, -.35, 0), (0, 0, .85)], .05, plastic(DARK))
        tube([(s * .55, .45, 0), (0, 0, .85)], .05, plastic(DARK))
    with group(0, 0, 1.15, (0, 38, 0)):
        lathe([(0, -.55), (.4, -.5), (.58, -.1), (.55, .2), (.36, .62), (.3, .62), (.48, .2), (0, .1)], plastic(c, .3))
        torus(0, 0, -.1, .59, .05, steel())
        torus(0, 0, .62, .33, .035, steel())
        cyl(0, 0, .3, .38, .04, stone('#A9ABA9'), .01)


@prop
def truck(c=BLUE):
    """A lorry pointing right."""
    d, w = plastic(DARK), plastic('#F7F8F8', .3)
    box(-.45, 0, .33, 2.6, .8, .14, d, .03)
    box(-.55, 0, 1.12, 2.2, 1.05, 1.4, w, .04)
    box(-.55, -.53, 1.12, 2.0, .01, .22, plastic(c), .004)
    shape([(.62, .3), (1.45, .3), (1.48, .85), (1.28, 1.42), (.62, 1.45)], .98, plastic(c, .2), .07)
    shape([(1.02, .92), (1.4, .92), (1.24, 1.34), (1.02, 1.34)], 1.0, pane('#3F5F78'), .02)
    box(1.47, 0, .42, .12, .98, .2, d, .04)
    for y in (-.35, .35):
        ball(1.5, y, .62, .075, tex('#FFF3C4', glow=.6))
    for x in (-1.2, -.7, 1.05):
        for y in (-.45, .45):
            cyl(x, y, .25, .25, .18, rubber(), .05, (90, 0, 0))
            cyl(x, y * 1.02, .25, .12, .2, steel(), .02, (90, 0, 0))


@prop
def pallet_boxes(n=(3, 2, 3)):
    for y in (-.5, 0, .5):
        box(0, y, .1, 1.9, .16, .1, wood(), .01)
    for i in range(6):
        box(-.82 + i * .328, 0, .18, .26, 1.25, .05, wood(*TIMBER), .01)
    for i in (0, 2, 5):
        box(-.82 + i * .328, 0, .03, .26, 1.25, .05, wood(*TIMBER), .01)
    for i in range(n[0]):
        for j in range(n[1]):
            for k in range(n[2]):
                x, y, z = (i - (n[0] - 1) / 2) * .6, (j - (n[1] - 1) / 2) * .6, .21 + .21 + k * .42
                box(x, y, z, .585, .585, .41, cardboard(), .02)
                box(x, y - .294, z, .11, .006, .41, tex('#E8D3A6'), 0)
                box(x, y, z + .206, .11, .59, .004, tex('#E8D3A6'), 0)


@prop
def log(r=.42, l=2.2):
    bark = tex('#6B4A30', '#452D1B', .95, 7, 1, 16, stretch=(.5, 4, 4))
    cyl(0, 0, r, r, l, bark, .03, (0, 90, 0))
    for s in (-1, 1):
        cyl(s * l / 2, 0, r, r * .93, .03, wood('#E3BC85', '#C99A5E'), .005, (0, 90, 0))
        for k in (.2, .4, .6, .78):
            torus(s * (l / 2 + .017), 0, r, r * k, .006, tex('#A9743F'), (0, 90, 0))


@prop
def log_stack():
    rnd = random.Random(4)
    m, b = wood('#E3BC85', '#C99A5E'), tex('#6B4A30', '#452D1B', .95, 7, 1, 16)
    for j in range(6):
        for i in range(8 - (j % 2)):
            x, z = -1.22 + i * .345 + .17 * (j % 2), .17 + j * .285
            r = rnd.uniform(.145, .175)
            a = rnd.choice((0, 0, 1))
            if a:
                k = rnd.uniform(0, 360)
                shape([(0, 0)] + circle(r * 1.35, 0, 0, 10, k, k + 110), 1.1, b, .01, x=x, z=z)
                shape([(0, 0)] + circle(r * 1.22, 0, 0, 10, k + 4, k + 106), 1.13, m, .005, x=x, z=z)
            else:
                cyl(x, 0, z, r, 1.1, b, .01, (90, 0, 0))
                cyl(x, 0, z, r * .9, 1.13, m, .005, (90, 0, 0))
                torus(x, -.57, z, r * .5, .006, tex('#A9743F'), (90, 0, 0))
    for s in (-1, 1):
        box(s * 1.5, 0, .95, .1, .1, 1.9, wood(), .02)


@prop
def miter_saw(c=GREEN):
    d, m = plastic(DARK), steel()
    box(0, .15, .12, 2.2, .9, .2, tex('#9AA3AA', metal=.5), .04)
    cyl(0, -.05, .13, .62, .24, tex('#8A939A', metal=.5), .03)
    box(0, .32, .42, 2.1, .08, .4, m, .02)
    with group(0, .3, .95, (0, 0, 0)):
        cyl(0, -.25, .1, .56, .04, m, .005, (0, 90, 0))
        for i in range(30):
            t = math.tau * i / 30
            box(0, -.25 + .57 * math.cos(t), .1 + .57 * math.sin(t), .045, .09, .07, m, .004, (math.degrees(t) + 25, 0, 0))
        with group(0, -.25, .1, (0, 0, 90)):
            shape([circle(.66, 0, 0, 30, 20, 200)], .2, plastic(c, .3), .04)
        cyl(.32, -.2, .1, .24, .45, d, .05, (0, 90, 0))
        tube(smooth_3d([(0, -.55, .55), (0, -.95, .7), (0, -1.05, .4)], 6), .07, rubber())


@prop
def fire_pit(glass_=True):
    m = stone('#8E9499')
    for j in range(2):
        for i in range(14):
            a = 360 / 14 * (i + .5 * j)
            with group(0, 0, .17 + j * .32, (0, 0, a)):
                box(1.12, 0, 0, .3, .46, .3, stone(_shade('#8E9499', 1 + .1 * ((i * 3 + j) % 3 - 1))), .04)
    cyl(0, 0, .55, 1.0, .06, tex('#1D2125'), .01)
    rnd = random.Random(5)
    ms = [tex(x, None, .05, coat=1) for x in ('#2E8FE0', '#57B7F2', '#1F6FC4', '#9ADCF7')]
    for _ in range(230):
        a, d = rnd.uniform(0, math.tau), .92 * math.sqrt(rnd.random())
        k = rnd.uniform(.08, .15)
        box(d * math.cos(a), d * math.sin(a), .6 + rnd.uniform(0, .1), k, k * .8, k * .7, rnd.choice(ms), k * .15, tuple(rnd.uniform(0, 90) for _ in range(3)))
    for x, y, s in ((0, 0, .8), (-.35, .15, .55), (.38, .05, .6), (.1, .35, .5)):
        flame(x, y, z=.62, s=s)


@prop
def drain_trench():
    """A cut through soil: gravel, fabric and a pipe with holes."""
    soil = tex('#6E4A2D', '#4E321C', .95, 8, .9, 26)
    grass = tex('#79C254', '#4E9A38', .85, 6, .9, 40)
    for s in (-1, 1):
        box(s * 1.05, 0, .65, .9, 1.5, 1.3, soil, .02)
        box(s * 1.05, 0, 1.35, .92, 1.52, .12, grass, .03)
        box(s * .585, 0, .68, .03, 1.5, 1.3, tex('#E4E7E8', None, .9), 0)
    box(0, .02, .06, 1.2, 1.48, .12, soil, .01)
    rnd = random.Random(2)
    ms = [stone(x) for x in ('#B9B4AA', '#9CA0A2', '#D0CABD')]
    box(0, .15, .6, 1.1, 1.1, .95, ms[1], .02)
    for i in range(210):
        x, z = rnd.uniform(-.52, .52), rnd.uniform(.16, 1.1)
        if math.hypot(x, z - .5) > .3:
            ball(x, -.45 - rnd.uniform(0, .2), z, rnd.uniform(.055, .1), rnd.choice(ms), (1.2, .9, .8))
    for i in range(60):
        ball(rnd.uniform(-.52, .52), rnd.uniform(-.6, .7), 1.12, rnd.uniform(.06, .1), rnd.choice(ms), (1.2, .9, .8))
    lathe([(.27, -.9), (.27, .7), (.22, .7), (.22, -.9)], plastic('#F2F4F4'), 0, 0, .5, (90, 0, 0), closed=True)
    cyl(0, .4, .5, .21, .3, tex('#22262A'), 0, (90, 0, 0))


@prop
def glass_pane():
    with group(rot=(-9, 0, 0)):
        box(0, 0, 1.0, 1.7, .07, 1.9, film('#A9DDE0', .42), .01)
        for x in (-.85, .85):
            box(x, 0, 1.0, .03, .08, 1.9, plastic('#4FA79A'), .005)
        for z in (.05, 1.95):
            box(0, 0, z, 1.7, .08, .03, plastic('#4FA79A'), .005)
        for x in (-.45, -.25):
            with group(x, -.05, 1.25, (0, 35, 0)):
                box(0, 0, 0, .05, .01, .75, plastic(WHITE), .003)


@prop
def panel_wall():
    """Wainscoting under a plain wall."""
    w = plastic('#FBFAF5', .5)
    box(0, .1, 1.2, 3.0, .12, 2.4, tex('#A9CDB9', None, .8, 3, .1), .01)
    box(0, 0, .55, 3.0, .08, 1.1, w, .01)
    box(0, -.05, 1.13, 3.0, .16, .09, w, .02)
    box(0, -.05, .1, 3.0, .1, .2, w, .02)
    for i in range(4):
        x = -1.1 + i * .733
        shape([rounded(.56, .68, .01, x, .64), rounded(.46, .58, .01, x, .64)[::-1]], .05, w, .012, y=-.06)
        box(x, -.05, .64, .36, .05, .48, w, .02)


@prop
def room(c='#E9DCC3', wall='#CFE3D8', w=2.8, d=2.2, h=1.9):
    """Two walls and a floor, open to the camera."""
    box(0, 0, .05, w, d, .1, planks(*TIMBER), .01)
    box(0, d / 2 + .04, h / 2, w + .16, .08, h, tex(wall, None, .85, 3, .1), .01)
    box(-w / 2 - .04, 0, h / 2, .08, d, h, tex(_shade(wall, .92), None, .85, 3, .1), .01)
    box(0, d / 2 - .02, .17, w, .04, .14, plastic(WHITE), .01)
    box(-w / 2 + .02, 0, .17, .04, d, .14, plastic(WHITE), .01)


@prop
def table(w=1.6, d=1.0, h=.8, c='#B9793F'):
    m = wood(c, _shade(c, .7))
    box(0, 0, h - .04, w, d, .08, planks(c, _shade(c, .7)), .025)
    for x in (-1, 1):
        for y in (-1, 1):
            box(x * (w / 2 - .1), y * (d / 2 - .1), h / 2 - .04, .09, .09, h - .08, m, .015)


@prop
def cloth_table():
    table(w=2.0, d=1.3, h=1.0)
    m = tex('#F7F4EC', '#E9E4D6', .9, 5, .4, 60)
    box(0, 0, 1.02, 2.12, 1.42, .04, m, .015)
    for s in (-1, 1):
        for i in range(12):
            cyl(-.96 + i * .175, s * .71, .78, .09, .5, m, .02)
        for i in range(8):
            cyl(s * 1.06, -.61 + i * .175, .78, .09, .5, m, .02)
    for s in (-1, 1):
        box(0, s * .8, .57, 2.2, .02, .06, plastic(GREEN), .005)
        box(s * 1.15, 0, .57, .02, 1.5, .06, plastic(GREEN), .005)


@prop
def curtains(c=RED):
    box(0, .1, 1.2, 1.7, .08, 1.7, plastic(WHITE), .02)
    box(0, .05, 1.2, 1.5, .02, 1.5, pane('#A9DCF2'), 0)
    box(0, .03, 1.2, .06, .05, 1.5, plastic(WHITE), .01)
    box(0, .03, 1.2, 1.5, .05, .06, plastic(WHITE), .01)
    cyl(0, -.12, 2.3, .045, 3.0, coin_gold(), .01, (0, 90, 0))
    for s in (-1, 1):
        ball(s * 1.53, -.12, 2.3, .1, coin_gold())
        m = tex(c, _shade(c, .78), .95, 5, .4, 60)
        for i in range(6):
            x = s * (.62 + i * .14)
            cyl(x, -.12 + .03 * (i % 2), 1.18, .085, 2.2, m, .03)
            torus(x, -.12, 2.3, .07, .015, coin_gold(), (0, 90, 0))


@prop
def rug(c=BLUE, w=2.0, d=1.3):
    box(0, 0, .03, w, d, .05, tex(c, _shade(c, .8), .95, 14, .8, 60), .015)
    box(0, 0, .058, w * .86, d * .8, .01, tex('#F4E7CF', None, .95, 14, .8, 60), .003)
    box(0, 0, .066, w * .76, d * .66, .01, tex(c, _shade(c, .8), .95, 14, .8, 60), .003)
    shape([(-.35, 0), (0, -.25), (.35, 0), (0, .25)], .012, tex(ORANGE, None, .95, 14, .8, 60), .002, z=.074, rot=(-90, 0, 0))
    for i in range(16):
        for s in (-1, 1):
            box(s * (w / 2 + .05), -d / 2 + .04 + i * (d - .08) / 15, .015, .12, .025, .02, tex('#F4E7CF'), .004)


@prop
def shower():
    m = steel()
    tube(smooth_3d([(.75, .1, 1.4), (.75, .1, 2.15), (.5, 0, 2.4), (0, 0, 2.35), (-.1, 0, 2.2)], 7), .05, m)
    lathe([(0, .22), (.1, .2), (.52, .05), (.54, 0), (0, 0)], m, -.1, 0, 2.02)
    w = tex('#58AEE6', None, .08, coat=.8)
    rnd = random.Random(3)
    for i in range(24):
        a, d = i * 2.4, .44 * math.sqrt((i + .5) / 24)
        x, y = -.1 + d * math.cos(a), d * math.sin(a)
        for k in range(3):
            z = 1.85 - k * .5 - rnd.uniform(0, .3)
            ball(x * 1.05, y, z, 1, w, (.028, .028, .085))


# ---------- Outdoors ----------
@prop
def mower(c=RED):
    box(0, 0, .28, 1.3, .95, .22, plastic(c, .2), .09)
    cyl(0, 0, .5, .3, .3, plastic(DARK), .05)
    cyl(0, 0, .7, .2, .12, plastic(c), .04)
    for x in (-.55, .55):
        for y in (-.52, .52):
            cyl(x, y, .2, .2, .12, rubber(), .04, (90, 0, 0))
            cyl(x, y * 1.02, .2, .1, .13, plastic(YELLOW), .02, (90, 0, 0))
    for y in (-.36, .36):
        tube(smooth_3d([(-.5, y, .4), (-1.1, y, 1.0), (-1.45, y, 1.4)], 5), .035, steel())
    tube([(-1.45, -.36, 1.4), (-1.45, .36, 1.4)], .055, rubber())
    box(-.85, 0, .55, .55, .7, .5, tex('#59626B', None, .95, 12, .8, 60), .1)


@prop
def tractor(c=GREEN):
    g, d = plastic(c, .2), plastic(DARK)
    for x, r in ((-.6, .62), (.85, .36)):
        for y in (-.55, .55):
            with group(x, y, r, (90, 0, 0)):
                lathe(smooth([(r * .5, -.14), (r * .92, -.15), (r, -.07), (r, .07), (r * .92, .15), (r * .5, .14)], 4, False), rubber())
                for i in range(18):
                    with group(rot=(0, 0, i * 20)):
                        box(r * .98, 0, 0, .06, .07, .27, rubber(), .01, (22 if i % 2 else -22, 0, 0))
                cyl(0, 0, 0, r * .52, .22, plastic(YELLOW), .04)
                cyl(0, 0, 0, r * .16, .28, d, .02)
    box(.55, 0, .82, 1.25, .62, .48, g, .1)
    box(1.19, 0, .82, .04, .5, .34, d, .02)
    box(-.55, 0, .72, .9, .8, .35, g, .06)
    for y in (-.36, .36):
        for x in (-.95, -.1):
            tube([(x, y, .85), (x + .05, y, 1.9)], .035, d)
    box(-.5, 0, 1.94, 1.15, .95, .08, g, .04)
    box(-.65, 0, 1.0, .4, .5, .12, d, .05)
    box(-.84, 0, 1.2, .1, .5, .4, d, .05)
    torus(-.2, 0, 1.2, .16, .03, d, (0, 35, 0))
    cyl(.75, -.15, 1.3, .045, .55, d, .01)


@prop
def pond():
    out = smooth([(-1.4, 0), (-.9, .75), (.1, .7), (.9, .95), (1.45, .2), (.9, -.7), (0, -.6), (-.9, -.8)], 8)
    box(0, 0, .06, 3.6, 2.4, .12, tex('#79C254', '#4E9A38', .85, 6, .9, 40), .05)
    shape([[(x * 1.06, y * 1.08) for x, y in out]], .05, plastic('#22262A'), .01, z=.13, rot=(-90, 0, 0))
    shape([out], .04, tex('#3FA9DD', '#2C8CC4', .08, 5, .4, 6, coat=.8), .005, z=.165, rot=(-90, 0, 0))
    rnd = random.Random(3)
    for i in range(0, len(out), 3):
        x, y = out[i]
        ball(x * 1.08, y * 1.1, .17, rnd.uniform(.12, .18), stone(rnd.choice(('#B9B4AA', '#9CA0A2', '#D0CABD'))), (1.2, .9, .7))
    for x, y in ((-.55, .1), (.6, .25), (.35, -.2)):
        shape([(0, 0)] + circle(.17, 0, 0, 20, 20, 340), .02, plastic('#4DB848'), .004, x=x, y=y, z=.2, rot=(-90, 0, 0))
    ball(-.55, .1, .26, .07, plastic(PINK))


@prop
def hydrant(jet=True):
    m = plastic(RED, .3)
    cyl(0, 0, .06, .42, .12, m, .03)
    cyl(0, 0, .65, .28, 1.1, m, .03)
    cyl(0, 0, 1.18, .36, .1, m, .03)
    ball(0, 0, 1.2, 1, m, (.28, .28, .26))
    cyl(0, 0, 1.5, .07, .12, coin_gold(), .01)
    for s in (-1, 1):
        cyl(s * .36, 0, .85, .15, .26, m, .02, (0, 90, 0))
        cyl(s * .5, 0, .85, .17, .08, coin_gold(), .02, (0, 90, 0))
    cyl(0, -.33, .8, .19, .2, m, .02, (90, 0, 0))
    cyl(0, -.44, .8, .21, .08, coin_gold(), .02, (90, 0, 0))
    if jet:
        w = tex('#6DBCE8', '#A9DCF7', .1, 5, .4, coat=.6)
        tube(smooth([(.55, 0, .85), (1.0, 0, .88), (1.5, 0, .6), (1.8, 0, .12)], 7, False), .1, w)
        rnd = random.Random(2)
        for i in range(16):
            ball(1.8 + rnd.uniform(-.3, .3), rnd.uniform(-.25, .25), rnd.uniform(.04, .3), rnd.uniform(.03, .08), w)


@prop
def round_pen():
    box(0, 0, .04, 3.2, 3.0, .08, tex('#E0C48E', '#C9A66A', .95, 8, .8, 50), .04)
    m = steel()
    n = 14
    for i in range(n):
        a, b = math.tau * i / n, math.tau * (i + 1) / n
        p, q = (1.4 * math.cos(a), 1.3 * math.sin(a)), (1.4 * math.cos(b), 1.3 * math.sin(b))
        tube([(*p, .05), (*p, .75)], .035, m)
        for z in (.25, .48, .72):
            tube([(*p, z), (*q, z)], .02, plastic(GREEN))


@prop
def hammock(c=ORANGE):
    for s in (-1, 1):
        cyl(s * 1.5, 0, 1.0, .13, 2.0, tex('#6B4A30', '#452D1B', .95, 7, 1, 16), .02)
        bush(s * 1.5, 0, z=2.0, r=.45, seed=2 + s)
        tube([(s * 1.42, 0, 1.45), (s * .95, 0, .95)], .02, tex('#E8D3A6'))
    vs, fs, n, k = [], [], 24, 8
    for i in range(n + 1):
        x = -.95 + 1.9 * i / n
        t = x / .95
        z = .5 + .45 * t * t
        w = .5 * (1 - t ** 4) + .06
        for j in range(k + 1):
            u = 2 * j / k - 1
            vs.append((x, u * w, z + .22 * u * u * (1 - t ** 4)))
    row = k + 1
    m1, m2 = tex(c, None, .95, 6, .4, 60), tex(WHITE, None, .95, 6, .4, 60)
    for q, m in ((0, m1), (1, m2)):
        fs = [(i * row + j, (i + 1) * row + j, (i + 1) * row + j + 1, i * row + j + 1) for i in range(n) for j in range(k) if j % 2 == q]
        o = _mesh(vs, fs, m, 0, 0, 0, 0, (0, 0, 0))
        o.modifiers.new('t', 'SOLIDIFY').thickness = .025


@prop
def light_plane(c=RED):
    """A small propeller plane pointing right."""
    w, r = plastic('#FBFAF5', .2), plastic(c, .2)
    loft([(-1.35, .05, .78, .9), (-.9, .12, .68, .95), (-.2, .27, .5, 1.12), (.4, .28, .48, 1.12), (.85, .22, .52, .95), (1.0, .15, .58, .88)], w, power=2.4)
    box(.15, 0, 1.2, .62, 3.0, .07, r, .03)
    shape([(-.15, 1.0), (.5, 1.0), (.38, 1.18), (-.15, 1.2)], .5, pane('#3F6E9C'), .02)
    shape([(-1.4, .85), (-1.0, .9), (-1.25, 1.4), (-1.48, 1.4)], .06, r, .02)
    box(-1.25, 0, .88, .35, 1.0, .05, r, .02)
    cyl(1.05, 0, .73, .09, .16, r, .03, (0, 90, 0), r2=.02)
    for a in (35, 215):
        with group(1.04, 0, .73, (a, 0, 0)):
            box(0, 0, .33, .03, .11, .6, tex(DARK), .02)
    for x, y in ((.05, -.45), (.05, .45), (.75, 0)):
        tube([(x, y * .5, .55), (x, y, .2)], .03, steel())
        cyl(x, y, .15, .15, .1, rubber(), .03, (90, 0, 0))


@prop
def runway(l=3.6, w=1.4):
    box(0, 0, .04, l, w, .08, tex('#4B5157', '#383D42', .95, 12, .8, 80), .02)
    m = plastic(WHITE)
    for i in range(5):
        box(-l * .3 + i * l * .16, 0, .083, l * .09, .07, .008, m, 0)
    for s in (-1, 1):
        for i in range(3):
            box(-l / 2 + .28, s * (.15 + i * .17), .083, .35, .09, .008, m, 0)


# ---------- Machines ----------
@prop
def printer3d(c=ORANGE):
    d, m = plastic(DARK), steel()
    box(0, 0, .12, 1.8, 1.5, .24, d, .05)
    for x in (-.8, .8):
        box(x, .2, 1.15, .1, .1, 2.0, m, .01)
    box(0, .2, 2.12, 1.75, .14, .12, d, .03)
    box(0, .2, 1.32, 1.65, .1, .12, d, .03)
    box(.05, .06, 1.35, .34, .26, .36, plastic(c), .05)
    cyl(.05, .0, 1.1, .06, .16, coin_gold(), .01, r2=.015)
    cyl(.05, .0, .98, .02, .03, coin_gold(), 0)
    box(0, -.05, .3, 1.35, 1.2, .06, plastic('#6E7983'), .02)
    p = plastic(GREEN, .4)
    for i in range(12):
        t = i / 11
        r = .3 - .13 * math.sin(t * 2.6)
        cyl(.05, -.0, .36 + i * .052, r, .05, p, .018)
    cyl(1.15, .35, 1.6, .38, .2, plastic(c), .02, (0, 90, 0))
    cyl(1.15, .35, 1.6, .42, .03, d, .005, (0, 90, 0))
    tube(smooth_3d([(1.15, .1, 1.95), (.7, .1, 2.45), (.1, .06, 1.9), (.05, .06, 1.5)], 7), .02, plastic(c))


@prop
def spindle():
    """A milling head over a block of metal."""
    m, d = steel(), plastic('#4B5560')
    box(0, .1, .1, 2.0, 1.4, .2, d, .04)
    for i in range(4):
        box(0, -.4 + i * .3, .205, 2.0, .06, .012, tex('#22262A'), 0)
    box(0, .05, .45, 1.3, .9, .48, tex('#AEB6BC', '#8E979E', .3, 4, .05, metal=.8), .02)
    box(-.05, -.12, .69, .5, .56, .06, tex('#8E979E', metal=.8), .01)
    cyl(0, 0, 2.05, .36, .7, plastic(GREEN, .3), .05)
    cyl(0, 0, 1.6, .24, .26, m, .03)
    cyl(0, 0, 1.4, .16, .2, m, .02)
    cyl(0, 0, 1.0, .1, .7, coin_gold(), .01)
    for k in range(2):
        pts = [(.1 * math.cos(math.tau * t / 20 + k * math.pi), .1 * math.sin(math.tau * t / 20 + k * math.pi), .7 + t * .011) for t in range(34)]
        tube(pts, .028, tex('#B8861E', metal=.8))
    rnd = random.Random(4)
    for i in range(14):
        a = rnd.uniform(0, math.tau)
        d_ = rnd.uniform(.3, .55)
        torus(d_ * math.cos(a), d_ * math.sin(a) * .6 - .05, .73, .045, .012, m, (rnd.uniform(0, 90), rnd.uniform(0, 90), 0))


@prop
def lathe_machine():
    m, d = steel(), plastic('#4B5560')
    box(0, .1, .16, 3.0, .9, .32, d, .05)
    box(-1.1, .1, .8, .8, .85, 1.0, plastic(GREEN, .3), .06)
    cyl(-.6, .1, .85, .36, .24, m, .03, (0, 90, 0))
    for a in (30, 150, 270):
        t = math.radians(a)
        box(-.46, .1 + .2 * math.cos(t), .85 + .2 * math.sin(t), .16, .16, .1, m, .02, (a, 0, 0))
    cyl(.2, .1, .85, .24, 1.2, tex('#D98A4E', '#B96A30', .25, 4, .04, metal=.75), .01, (0, 90, 0), r2=.1)
    cyl(.95, .1, .85, .06, .3, m, .01, (0, 90, 0), r2=.1)
    box(1.2, .1, .65, .45, .6, .75, plastic(GREEN, .3), .06)
    box(.3, -.32, .55, .3, .4, .5, d, .04)
    box(.3, -.12, .82, .1, .4, .07, m, .01)


@prop
def turbo():
    m = tex('#C3CAD0', '#9AA3AA', .35, 5, .3, 30, metal=.7)
    for i in range(54):
        t = i / 53
        a = math.radians(-60 + 330 * t)
        r = .62 + .06 * t
        ball(-.1 + r * math.cos(a), 0, .95 + r * math.sin(a), .16 + .15 * t, m)
    tube([(-.1 + .68 * math.cos(math.radians(270)), 0, .95 - .68), (.75, 0, .27)], .3, m)
    cyl(.78, 0, .27, .37, .08, steel(), .02, (0, 90, 0))
    cyl(-.1, -.2, .95, .5, .4, steel(), .03, (90, 0, 0))
    cyl(-.1, -.41, .95, .42, .03, tex('#22262A'), .005, (90, 0, 0))
    for i in range(10):
        with group(-.1, -.43, .95, (0, i * 36, 0)):
            box(0, 0, .22, .05, .05, .32, coin_gold(), .015, (0, 25, 30))
    ball(-.1, -.44, .95, .1, coin_gold())
    cyl(-.1, .35, .95, .3, .5, tex('#8A5A40', '#5F3A28', .6, 5, .4, metal=.4), .04, (90, 0, 0))


@prop
def water_heater():
    lathe(smooth([(.005, .1), (.5, .12), (.52, .3), (.52, 1.75), (.4, 1.92), (.005, 1.98)], 5, False), plastic('#F1F3F4', .25))
    cyl(0, 0, .07, .45, .14, plastic(DARK), .02)
    for x, c in ((-.2, BLUE), (.2, RED)):
        cyl(x, 0, 2.1, .06, .35, tex('#D27A3A', metal=.7, rough=.3), .01)
        cyl(x, 0, 2.08, .09, .1, plastic(c), .02)
    disc(0, -.53, 1.3, .2, .08, plastic(DARK), .02)
    disc(0, -.58, 1.3, .16, .03, plastic(WHITE), .01)
    box(.03, -.61, 1.34, .025, .02, .13, plastic(RED), .004, (0, 35, 0))
    box(0, -.5, .5, .34, .1, .26, plastic(DARK), .03)
    ball(.08, -.56, .5, .03, tex('#4FE08A', glow=2))


@prop
def fridge(c='#8FC7B2'):
    box(0, 0, 1.15, 1.05, .95, 2.2, plastic(c, .2), .12)
    box(0, -.48, 1.55, 1.07, .02, .03, tex(_shade(c, .5)), 0)
    for z, h in ((1.85, .35), (1.1, .6)):
        cyl(-.38, -.55, z, .035, h, steel(), .01)
    for x in (-.4, .4):
        cyl(x, -.3, .04, .05, .08, rubber(), .01)


@prop
def chain_drive():
    """Two sprockets joined by a chain."""
    m, d = steel(), tex('#7D858C', metal=.7)
    for x, r, n, c in ((-.8, .68, 26, GREEN), (.95, .34, 13, ORANGE)):
        cyl(x, 0, .85, r, .08, m, .01, (90, 0, 0))
        cyl(x, -.02, .85, r * .62, .1, plastic(c), .02, (90, 0, 0))
        cyl(x, -.04, .85, r * .2, .14, tex(DARK), .02, (90, 0, 0))
        for i in range(n):
            t = math.tau * i / n
            box(x + r * 1.04 * math.cos(t), 0, .85 + r * 1.04 * math.sin(t), .08, .06, .07, m, .015, (0, -math.degrees(t), 0))
    b = math.degrees(math.acos((.76 - .42) / 1.75))
    path = [(p[0], p[2]) for p in arc(-.8, .85, .76, .76, b, 360 - b, n=26) + arc(.95, .85, .42, .42, -b, b, n=14)]
    ring, pts = path + [path[0]], []
    for a, q in zip(ring, ring[1:]):
        k = max(1, round(math.dist(a, q) / .115))
        pts += [(a[0] + (q[0] - a[0]) * i / k, a[1] + (q[1] - a[1]) * i / k) for i in range(k)]
    for i, (a, q) in enumerate(zip(pts, pts[1:] + pts[:1])):
        rot = (0, -math.degrees(math.atan2(q[1] - a[1], q[0] - a[0])), 0)
        for s in (-1, 1):
            box((a[0] + q[0]) / 2, s * (.09 if i % 2 else .06), (a[1] + q[1]) / 2, math.dist(a, q) * 1.25, .025, .085, d if i % 2 else m, .01, rot)
        cyl(*((a[0], 0, a[1])), .035, .2, m, .005, (90, 0, 0), v=16)


@prop
def flange(n=6):
    """A round plate with a circle of holes, standing."""
    with group(0, 0, 1.0):
        holes = [circle(.13, .68 * math.cos(math.tau * i / n + .3), .68 * math.sin(math.tau * i / n + .3), 24)[::-1] for i in range(n)]
        shape([circle(1.0), circle(.36)[::-1]] + holes, .24, tex('#B9C1C7', '#98A1A8', .3, 4, .06, metal=.75), .02)
        lathe([(.36, 0), (.5, 0), (.5, .32), (.36, .32)], steel(), 0, 0, 0, (90, 0, 0), closed=True)
        tube([(.68 * math.cos(t), -.14, .68 * math.sin(t)) for t in [math.tau * i / 60 for i in range(60)]], .014, plastic(ORANGE), True)


@prop
def wrench(c=None, l=2.0):
    """An open-ended spanner lying flat along x."""
    m = steel()
    box(0, 0, .09, l * .68, .2, .1, m, .04)
    if c:
        box(0, 0, .13, l * .42, .1, .05, plastic(c), .015)
    for s in (-1, 1):
        k = .34 if s < 0 else .28
        out = circle(k, 0, 0, 40, 40, 320) + [(-k * .1, -k * .38), (-k * .1, k * .38)]
        with group(s * l * .42, 0, .1, (0, 0, 15 if s > 0 else 195)):
            shape([out], .16, m, .025, rot=(-90, 0, 0))


@prop
def bent_sheet():
    m = tex('#B9C1C7', '#98A1A8', .28, 4, .05, metal=.75)
    r, t = .35, .16
    path = [(1.2, .1)] + [(-.6 + r * math.cos(math.radians(a)), .1 + r + r * math.sin(math.radians(a))) for a in range(270, 179, -10)] + [(-.6 - r, 1.7)]
    out = [(1.2, .1 - t / 2)] + [(-.6 + (r + t / 2) * math.cos(math.radians(a)), .1 + r + (r + t / 2) * math.sin(math.radians(a))) for a in range(270, 179, -10)] + [(-.6 - r - t / 2, 1.7)]
    inn = [(1.2, .1 + t / 2)] + [(-.6 + (r - t / 2) * math.cos(math.radians(a)), .1 + r + (r - t / 2) * math.sin(math.radians(a))) for a in range(270, 179, -10)] + [(-.6 - r + t / 2, 1.7)]
    shape(inn[::-1] + out, 1.3, m, .01, z=.03)
    pts = [path[0]]
    for a, b in zip(path, path[1:]):
        k = max(1, round(math.dist(a, b) / .1))
        pts += [(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k) for i in range(1, k + 1)]
    for p in pts[::2]:
        ball(p[0], -.655, p[1] + .03, .03, plastic(RED))


@prop
def pipes(n=(3, 2, 1), c='#C3CAD0', l=2.0, r=.24):
    m = tex(c, _shade(c, .8), .28, 4, .05, metal=.75)
    for j, k in enumerate(n):
        for i in range(k):
            lathe([(r, -l / 2), (r, l / 2), (r * .72, l / 2), (r * .72, -l / 2)], m, 0, (i - (k - 1) / 2) * 2 * r, r + j * r * 1.74, (0, 90, 0), closed=True)
            cyl(0, (i - (k - 1) / 2) * 2 * r, r + j * r * 1.74, r * .7, l * .8, tex('#22262A'), 0, (0, 90, 0))


@prop
def pipe_offset(c='#D27A3A'):
    m = tex(c, _shade(c, .8), .28, 4, .05, metal=.7)
    p = [(-1.5, 0, .3), (-.75, 0, .3), (.45, .35, 1.35), (1.4, .35, 1.35)]
    for a, b in zip(p, p[1:]):
        tube([a, b], .19, m)
    for q in p[1:3]:
        ball(*q, .27, tex('#8A939A', metal=.6, rough=.35))
    for q in (p[0], p[3]):
        cyl(*q, .27, .12, steel(), .02, (0, 90, 0))
    for x, y, z in ((-1.1, 0, .3), (1.0, .35, 1.35)):
        box(x, y, z / 2, .12, .12, z, plastic(DARK), .02)


@prop
def pcb():
    box(0, 0, .06, 2.4, 1.6, .1, plastic('#1E7A4A', .3), .02)
    c = tex('#D9A23B', None, .3, metal=.6)
    for i, w in enumerate((.03, .06, .1, .15)):
        y = -.55 + i * .3
        for a, b in (((-1.05, y), (-.35, y)), ((-.35, y), (-.05, y + .12)), ((-.05, y + .12), (1.0, y + .12))):
            box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .117, math.dist(a, b) + w * .7, w, .016, c, 0, (0, 0, math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))))
        for x, yy in ((-1.05, y), (1.0, y + .12)):
            cyl(x, yy, .12, .07, .02, c, 0)
            cyl(x, yy, .131, .03, .004, tex(DARK), 0)


@prop
def ram():
    with group(rot=(0, 0, 0)):
        box(0, 0, .62, 2.6, .07, .75, plastic('#1E7A4A', .3), .01)
        for i in range(8):
            box(-1.1 + i * .314, -.055, .68, .24, .06, .42, plastic('#22262A', .4), .015)
        for i in range(34):
            if i not in (18, 19):
                box(-1.2 + i * .0727, -.04, .3, .045, .02, .12, coin_gold(), 0)
    box(0, 0, .13, 2.9, .3, .26, plastic(DARK), .03)
    for s in (-1, 1):
        box(s * 1.38, 0, .42, .13, .22, .5, plastic(WHITE), .03, (0, -s * 14, 0))


@prop
def telegraph():
    box(0, 0, .08, 2.0, 1.0, .16, wood(), .04)
    g = coin_gold()
    for s in (-1, 1):
        box(.1, s * .24, .38, .16, .08, .46, g, .02)
    tube([(.1, -.3, .5), (.1, .3, .5)], .035, g)
    with group(.1, 0, .5, (0, 4, 0)):
        box(-.05, 0, 0, 1.5, .12, .08, g, .03)
        cyl(-.78, 0, .1, .19, .1, plastic(DARK), .04)
        cyl(-.78, 0, .02, .06, .12, g, .01)
    cyl(-.62, 0, .22, .09, .12, g, .02)
    spring(.55, 0, z=.16, h=.32, r=.07, turns=4)
    for y in (-.3, .3):
        cyl(.8, y, .24, .08, .16, g, .02)


@prop
def gas_meter():
    box(0, 0, .85, 1.3, .6, 1.15, plastic('#D9DDE0', .3), .14)
    for i in range(4):
        x, z = -.33 + (i % 4) * .22, 1.12
        disc(x, -.31, z, .095, .03, plastic(WHITE), .005)
        torus(x, -.33, z, .095, .012, plastic(DARK), (90, 0, 0))
        with group(x, -.34, z, (0, i * 75, 0)):
            box(0, 0, .035, .014, .01, .08, plastic(RED), 0)
    box(0, -.31, .7, .7, .03, .22, plastic(DARK), .02)
    for x in (-.4, .4):
        tube(smooth([(x, 0, 1.35), (x, 0, 1.75), (x * 2.4, 0, 1.85)], 6, False), .07, tex('#E2B53A', None, .35))
        cyl(x, 0, 1.46, .11, .12, steel(), .02)


@prop
def sieves():
    m = steel()
    for i in range(4):
        z = .15 + i * .36
        lathe([(.68, z), (.72, z), (.72, z + .3), (.76, z + .3), (.76, z + .34), (.68, z + .34)], tex('#C9A24A', '#A9822E', .3, 4, .04, metal=.7) if i % 2 else m, closed=True)
    cyl(0, 0, .1, .7, .12, m, .02)
    z = 1.5
    for i in range(-6, 7):
        l = 2 * math.sqrt(max(0, .68 ** 2 - (i * .1) ** 2))
        cyl(i * .1, 0, z, .008, l, m, 0, (90, 0, 0), v=8)
        cyl(0, i * .1, z, .008, l, m, 0, (0, 90, 0), v=8)
    rnd = random.Random(3)
    for _ in range(60):
        a, d = rnd.uniform(0, math.tau), .55 * math.sqrt(rnd.random())
        ball(d * math.cos(a), d * math.sin(a), z + .05, rnd.uniform(.03, .065), stone(rnd.choice(('#D9B77A', '#C49A5B', '#E8CE9A'))))


@prop
def torch():
    """A welding torch over two plates, with sparks."""
    m = tex('#9AA3AA', '#7D858C', .35, 4, .1, metal=.7)
    for s in (-1, 1):
        box(s * .72, 0, .08, 1.38, 1.3, .16, m, .02)
    for i in range(12):
        ball(0, .6 - i * .06, .17, 1, tex('#7D6A58' if i < 9 else '#FF9A3D', metal=.4, glow=0 if i < 9 else 1.4), (.09, .06, .04))
    tube(smooth_3d([(0, -.1, .4), (.1, -.25, .75), (.6, -.45, 1.35), (1.2, -.5, 1.5)], 7), .06, coin_gold())
    tube([(.55, -.44, 1.3), (1.25, -.5, 1.52)], .11, rubber())
    lathe(smooth([(.005, 0), (.07, .1), (.05, .22)], 4, False), tex('#BFE6FF', glow=2.5), 0, -.1, .18)
    rnd = random.Random(6)
    for _ in range(26):
        a, d = rnd.uniform(-math.pi, .3), rnd.uniform(.2, .8)
        ball(d * math.cos(a), -.05 + .5 * d * math.sin(a), .2 + rnd.uniform(0, .5) * (1 - d * .6), rnd.uniform(.015, .035), tex('#FFC04A', glow=2.4))


@prop
def plate_holes():
    with group(0, 0, .1):
        o = [(-1.1, -.65), (1.1, -.65), (1.1, .65), (-1.1, .65)]
        h = [circle(r, x, y, 28)[::-1] for x, y, r in ((-.7, .3, .1), (-.7, -.3, .14), (0, .3, .18), (.7, .28, .24), (.65, -.32, .19))]
        shape([o] + h, .16, tex('#B9C1C7', '#98A1A8', .3, 4, .06, metal=.75), .015, rot=(-90, 0, 0))


@prop
def diamond(r=.75):
    m = tex('#CFEFFA', '#8FCBE8', .02, .8, coat=1)
    n = 8
    rings = [(r * .55, .42, 0), (r * .86, .22, .5), (r, 0, 0)]
    vs = []
    for q, z, o in rings:
        vs += [(q * math.cos(math.tau * (i + o) / n), q * math.sin(math.tau * (i + o) / n), z * r + .86 * r) for i in range(n)]
    vs.append((0, 0, 0))
    fs = [tuple(range(n))]
    for i in range(n):
        j = (i + 1) % n
        fs += [(i, n + i, j), (j, n + i, n + j), (n + i, 2 * n + i, 2 * n + j), (n + i, 2 * n + j, n + j), (2 * n + i, 3 * n, 2 * n + j)]
    cs = [tex(c, None, .03, coat=1) for c in ('#E9F9FF', '#B9E3F5', '#8CCBEA', '#D5F1FB', '#A5D7EE')]
    for k, f in enumerate(fs):
        _mesh([vs[a] for a in f], [tuple(range(len(f)))], cs[(k * 7) % 5], 0, 0, 0, 0, (0, 0, 0), smooth=False)


@prop
def tweezers():
    m = steel()
    for s in (-1, 1):
        tube(smooth([(0, 0, 2.0), (s * .2, 0, 1.4), (s * .16, 0, .7), (s * .03, 0, 0)], 7, False), .045, m)


@prop
def petri():
    lathe([(0, 0), (.95, 0), (.95, .2), (.9, .2), (.9, .04), (0, .04)], film('#D3ECF2', .35), closed=False)
    cyl(0, 0, .07, .89, .05, tex('#F2D9B0', None, .25, 3, .05, coat=.5), .01)
    for x, y, c in ((-.45, .2, GREEN), (.3, .4, ORANGE), (.35, -.35, GREEN), (-.25, -.45, BLUE)):
        for s in (-1, 1):
            ball(x + s * .12, y + s * .05, .14, 1, plastic(c, .2), (.15, .14, .09))
            ball(x + s * .12, y + s * .05, .2, 1, plastic(_shade(c, .6)), (.05, .05, .04))


@prop
def steam_engine():
    b, g = plastic(DEEP, .25), coin_gold()
    box(0, 0, .08, 2.6, 1.0, .16, wood(), .04)
    cyl(-.45, 0, .75, .42, 1.3, b, .06, (0, 90, 0))
    for x in (-.95, -.45, .05):
        torus(x, 0, .75, .42, .025, g, (0, 90, 0))
    cyl(-.85, 0, 1.4, .13, .6, plastic(DARK), .03)
    cyl(-.85, 0, 1.72, .19, .1, g, .03)
    ball(-.2, 0, 1.18, .15, g)
    torus(.85, -.1, .75, .56, .06, plastic(RED), (90, 0, 0))
    for i in range(6):
        a = math.tau * i / 6
        tube([(.85, -.1, .75), (.85 + .54 * math.cos(a), -.1, .75 + .54 * math.sin(a))], .035, plastic(RED))
    cyl(.85, -.1, .75, .1, .25, g, .02, (90, 0, 0))
    tube([(.1, -.35, .5), (1.05, -.3, .98)], .04, steel())
    box(.02, -.35, .5, .45, .24, .24, g, .04)
    for x, z, r in ((-.85, 1.95, .13), (-.7, 2.15, .18), (-.95, 2.3, .14)):
        ball(x, 0, z, r, tex('#EEF2F4', None, .95, 3, .3))


@prop
def seismograph():
    box(0, 0, .1, 2.4, 1.2, .2, wood(), .04)
    cyl(-.2, .05, .72, .42, 1.6, paper('#FFFDF6'), .01, (0, 90, 0))
    for x in (-1.05, .65):
        cyl(x, .05, .72, .46, .08, steel(), .02, (0, 90, 0))
        box(x, .05, .35, .1, .3, .6, steel(), .02)
    pts = []
    for i in range(46):
        z = .43 * math.sin(math.radians(48 * math.exp(-((i - 24) / 8) ** 2) * (1 if i % 2 else -1)))
        pts.append((-.95 + i * .034, .045 - math.sqrt(.43 ** 2 - z * z), .72 + z))
    tube(pts, .012, plastic(RED))
    tube([(1.0, -.2, .2), (1.0, -.45, .9), (.62, -.5, .74)], .025, steel())


@prop
def bridge_beam(sag=.18):
    m = tex('#5E9C86', None, .4, 4, .1)
    n = 24
    pts = [(-1.5 + 3 * i / n, 1.0 - sag * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for dz, w, t in ((0, .46, .07), (.17, .08, .3), (.34, .46, .07)):
        out = [(x, z + dz - t / 2) for x, z in pts] + [(x, z + dz + t / 2) for x, z in pts[::-1]]
        shape(out, w, m, .008)
    for s in (-1, 1):
        shape([(s * 1.4 - .25, 0), (s * 1.4 + .25, 0), (s * 1.4, .9)], .55, plastic(ORANGE), .03)


@prop
def fuel_rail():
    m = steel()
    cyl(0, 0, 1.25, .11, 2.6, m, .02, (0, 90, 0))
    for i in range(4):
        x = -.95 + i * .63
        cyl(x, 0, 1.02, .1, .2, plastic(DARK), .02)
        cyl(x, 0, .78, .14, .34, plastic(GREEN), .03)
        cyl(x, 0, .52, .09, .24, m, .02)
        cyl(x, 0, .36, .05, .12, coin_gold(), .01, r2=.06)
        box(x, -.17, .84, .16, .16, .14, plastic(DARK), .02)
        for k in (-1, 0, 1):
            tube([(x + k * .02, 0, .3), (x + k * .1, 0, .06)], .014, tex('#F6B65A', glow=.3))


@prop
def stone_calendar():
    """A round carved stone with invented signs."""
    m, k = stone('#C9BC9E'), stone('#A9997A')
    with group(0, 0, 1.15, (90, 0, 0)):
        cyl(0, 0, 0, 1.1, .22, m, .04)
        for r in (1.0, .7, .4):
            torus(0, 0, .11, r, .025, k)
        rnd = random.Random(9)
        for i in range(20):
            with group(rot=(0, 0, i * 18)):
                box(.85, 0, .125, .18, .16, .06, k, .03)
                ball(.85 + rnd.uniform(-.04, .04), rnd.uniform(-.03, .03), .16, .035, m)
        for i in range(13):
            with group(rot=(0, 0, i * 27.7)):
                ball(.55, 0, .12, .06, k)
        ball(0, 0, .1, 1, k, (.28, .28, .12))
        for x in (-.1, .1):
            ball(x, .05, .2, .045, m)
        box(0, -.1, .2, .16, .04, .04, m, .01)
    box(0, .1, .06, 1.2, .6, .12, k, .03)


# ---------- Crafts ----------
@prop
def quilt(kind='square', n=5, k=.42):
    cs = ['#E9727E', '#F6C453', '#5FB6A6', '#6E8FD0', '#F4E7CF', '#B98AD9']
    m = [tex(c, _shade(c, .88), .95, 9, .6, 70) for c in cs]
    w = n * k
    if kind == 'square':
        box(0, 0, .06, w + .34, w + .34, .1, tex(GREEN, None, .95, 9, .6, 70), .04)
        for i in range(n):
            for j in range(n):
                box((i - (n - 1) / 2) * k, (j - (n - 1) / 2) * k, .11, k - .04, k - .04, .09, m[(i * 2 + j * 3) % 6], .035)
    elif kind == 'triangle':
        box(0, 0, .05, w + .1, w + .1, .08, tex('#F4E7CF', None, .95, 9, .6, 70), .03)
        for i in range(n):
            for j in range(n):
                x, y, h = (i - (n - 1) / 2) * k, (j - (n - 1) / 2) * k, k / 2 - .012
                shape([(-h, -h), (h, -h), (-h, h)], .08, m[(i + j) % 3], .015, x=x - .008, y=y - .008, z=.11, rot=(-90, 0, 0))
                shape([(h, h), (-h, h), (h, -h)], .08, m[4], .015, x=x + .008, y=y + .008, z=.11, rot=(-90, 0, 0))
    else:
        r = .3
        for i in range(6):
            for j in range(5):
                x, y = (i - 2.5) * r * 1.76 + (j % 2) * r * .88 - .13, (j - 2) * r * 1.53
                shape([(r * .97 * math.cos(math.radians(a)), r * .97 * math.sin(math.radians(a))) for a in range(30, 390, 60)], .1, m[(i * 2 + j * 5) % 6], .03, x=x, y=y, z=.08, rot=(-90, 0, 0))


@prop
def hoop_stitch():
    """An embroidery hoop with a stitched heart."""
    with group(rot=(-12, 0, 0)):
        disc(0, 0, 1.0, .92, .04, tex('#FBF6EA', None, .95, 30, .6, 90), 0)
        for r in (.93, 1.0):
            torus(0, 0, 1.0, r, .045, wood(*TIMBER), (90, 0, 0))
        box(0, 0, 2.06, .16, .1, .14, coin_gold(), .02)
        rows = ('0110110', '1111111', '1111111', '0111110', '0011100', '0001000')
        for j, row in enumerate(rows):
            for i, q in enumerate(row):
                if q == '1':
                    for a in (45, -45):
                        with group((i - 3) * .17, -.03, 1.38 - j * .17, (0, a, 0)):
                            box(0, 0, 0, .2, .03, .045, tex(RED, None, .9), .012)
    tube([(.75, -.35, .15), (1.25, -.45, .95)], .02, steel())
    tube(smooth_3d([(1.25, -.45, .95), (1.4, -.3, .5), (.9, -.5, .1), (.3, -.45, .4)], 7), .012, tex(RED))


@prop
def fabric_circle(c='#D9527A'):
    box(0, 0, .03, 2.8, 2.0, .05, plastic('#2F7A5A', .6), .03)
    for i in range(9):
        box(-1.2 + i * .3, 0, .056, .01, 1.9, .003, tex('#7FBFA2'), 0)
    for j in range(6):
        box(0, -.75 + j * .3, .056, 2.7, .01, .003, tex('#7FBFA2'), 0)
    shape([circle(.88), circle(.2)[::-1]], .04, tex(c, _shade(c, .8), .95, 9, .6, 70), .012, z=.08, rot=(-90, 0, 0))


@prop
def segment_bowl():
    """A wooden bowl made of wedges in two woods."""
    cs = [wood('#D8A564', '#B9824A'), wood('#8A4B28', '#5F3018')]
    prof = ((.0, .42, .5), (.2, .62, .5), (.4, .8, .5), (.6, .92, .5))
    for j, (z, r, _) in enumerate(prof):
        for i in range(12):
            a = i * 30 + 15 * (j % 2)
            shape(circle(r, 0, 0, 4, a + .3, a + 29.7) + circle(r - .16, 0, 0, 4, a + .3, a + 29.7)[::-1], .2, cs[(i + j) % 2], .008, z=z + .1, rot=(-90, 0, 0))
    cyl(0, 0, .04, .42, .08, cs[1], .01)


@prop
def bean_bag(c=GREEN):
    m = tex(c, _shade(c, .8), .9, 3, .5, 60)
    loft_z(m, ((0, .75, .7), (.12, .98, .92), (.45, 1.0, .94), (.8, .75, .7), (1.15, .48, .45), (1.35, .3, .28), (1.42, .1, .1)), power=2.2)
    for i in range(6):
        a = math.radians(i * 60 + 10)
        tube(smooth_3d([(.12 * math.cos(a), .12 * math.sin(a), 1.42), (.55 * math.cos(a), .52 * math.sin(a), 1.13), (.92 * math.cos(a), .87 * math.sin(a), .72), (1.02 * math.cos(a), .96 * math.sin(a), .4), (.9 * math.cos(a), .84 * math.sin(a), .06)], 5), .018, tex(_shade(c, .65)))


@prop
def caulk_gun(c=ORANGE):
    """Pointing left and down."""
    with group(0, 0, .95, (0, -22, 0)):
        cyl(-.1, 0, 0, .19, 1.2, plastic(WHITE), .02, (0, 90, 0))
        cyl(-.1, 0, 0, .194, .5, plastic(GREEN), .005, (0, 90, 0))
        cyl(-.92, 0, 0, .1, .46, plastic(WHITE), .01, (0, -90, 0), r2=.02)
        for a in (60, 180, 300):
            t = math.radians(a)
            tube([(-.72, .21 * math.cos(t), .21 * math.sin(t)), (.55, .21 * math.cos(t), .21 * math.sin(t))], .022, plastic(c))
        for x in (-.72, .55):
            torus(x, 0, 0, .21, .035, plastic(c), (0, 90, 0))
        tube([(.5, 0, 0), (1.35, 0, 0)], .03, steel())
        tube(smooth([(1.35, 0, 0), (1.5, 0, -.05), (1.42, 0, -.2)], 5, False), .03, steel())
        box(.72, 0, -.38, .16, .12, .8, plastic(c), .05, (0, -12, 0))
        box(.52, 0, -.32, .07, .1, .6, steel(), .03, (0, 14, 0))


@prop
def lined_wall():
    """Two building bricks high wall with a window for sealing work."""
    box(0, .1, 1.0, 2.2, .3, 2.0, tex('#E9DCC3', None, .85, 4, .3), .02)
    for x in (-.6, .6):
        box(x, -.08, 1.05, .12, .14, 1.3, plastic(WHITE), .02)
    for z in (.45, 1.65):
        box(0, -.08, z, 1.32, .14, .12, plastic(WHITE), .02)
    box(0, -.04, 1.05, 1.1, .04, 1.1, pane('#A9DCF2'), 0)
    tube([(-.69, -.08, .4), (-.69, -.08, 1.72)], .028, plastic(GREEN))


@prop
def compass_rose(r=.6):
    """A round compass lying on the ground, without letters."""
    cyl(0, 0, .08, r, .16, coin_gold(), .03)
    cyl(0, 0, .17, r * .88, .02, paper('#FBF3E0'), .005)
    for i in range(8):
        a = math.radians(i * 45)
        k = r * (.72 if i % 2 == 0 else .42)
        n = (-math.sin(a) * r * .1, math.cos(a) * r * .1)
        shape([(0, 0), (k * .3 * math.cos(a) + n[0], k * .3 * math.sin(a) + n[1]), (k * math.cos(a), k * math.sin(a)), (k * .3 * math.cos(a) - n[0], k * .3 * math.sin(a) - n[1])], .03, plastic(RED if i == 2 else DARK if i % 2 == 0 else ORANGE), .004, z=.2, rot=(-90, 0, 0))
    ball(0, 0, .23, r * .09, coin_gold())


@prop
def sheet_squares(c='#FBF6EA'):
    """A squared pad with counters instead of digits: two rows, a line, and the result."""
    box(0, 0, .08, 2.0, 1.7, .16, paper(c), .02)
    m = plastic('#A9CBE0')
    for i in range(1, 8):
        box(-1 + i * .25, 0, .162, .01, 1.7, .004, m, 0)
    for i in range(1, 7):
        box(0, -.85 + i * .243, .162, 2.0, .01, .004, m, 0)
    for j, (y, cols, col) in enumerate(((.5, (0, 1, 2, 3), GREEN), (.1, (1, 2, 3), ORANGE), (-.5, (0, 1, 3), BLUE))):
        for i in cols:
            cyl(-.35 + i * .33, y, .19, .12, .07, plastic(col), .02)
    box(.15, -.2, .175, 1.5, .04, .03, plastic(DARK), .01)


@prop
def chalkboard_blank():
    """Column addition with counters: three rows of beads above a line and one row under it."""
    box(0, .15, 1.15, 2.6, .12, 1.9, tex('#2F6B4C', '#285C41', .9, 8, .2, 60), .02)
    m = wood()
    for q in ((0, 1.15 + .97, 2.75, .12), (0, 1.15 - .97, 2.75, .12)):
        box(q[0], .13, q[1], q[2], .2, q[3], m, .02)
    for x in (-1.32, 1.32):
        box(x, .13, 1.15, .12, .2, 2.0, m, .02)
    for j, (z, cols, col) in enumerate(((1.75, (1, 2, 3), YELLOW), (1.35, (0, 2, 3), ORANGE), (.6, (0, 1, 2, 3), GREEN))):
        for i in cols:
            cyl(-.55 + i * .42, .05, z, .13, .08, plastic(col), .02, (90, 0, 0))
    box(.05, .07, .98, 1.9, .04, .045, plastic(WHITE), .01)
    plus(-1.0, .03, z=1.15, s=.36, c=WHITE)
    for x in (-.9, .9):
        box(x, .35, .1, .2, .7, .2, m, .03)


@prop
def sd_card(c=BLUE):
    """A memory card standing on a small foot."""
    with group(0, 0, .1, (-12, 0, 0)):
        shape([(-.4, 0), (.4, 0), (.4, 1.0), (.2, 1.2), (-.4, 1.2)], .1, plastic(c), .02)
        shape([(-.3, .12), (.3, .12), (.3, .62), (-.3, .62)], .02, paper(CREAM), .004, y=-.06)
        for i in range(5):
            box(-.3 + i * .12, .055, 1.02, .07, .02, .2, coin_gold(), .004)
    box(0, .02, .06, .95, .4, .12, wood(), .03)


@prop
def ream():
    """A stack of paper sheets."""
    for i in range(12):
        box(.01 * ((i * 7) % 5 - 2), .01 * ((i * 3) % 5 - 2), .02 + i * .045, 1.35, .98, .04, paper('#F6EBD3' if i % 2 else '#FBF3E0'), .004)


@prop
def gear(r=.5, c='#8A939A', teeth=12, t=.16):
    out = []
    for i in range(teeth):
        a = math.tau * i / teeth
        w = math.tau / teeth
        for k, q in ((-.3, 1), (-.18, 1.2), (.18, 1.2), (.3, 1)):
            out.append((q * r * math.cos(a + k * w), 1.2 * r + q * r * math.sin(a + k * w)))
    shape([out, circle(r * .35, 0, 1.2 * r, 30)[::-1]], t, tex(c, _shade(c, .85), .3, 4, .05, metal=.7), .015)


@prop
def odometer(n=6):
    """Counter wheels with colours instead of digits."""
    box(0, .05, .35, n * .36 + .3, .4, .7, plastic(DARK), .08)
    for i in range(n):
        x = (i - (n - 1) / 2) * .36
        cyl(x, -.08, .35, .26, .32, plastic(WHITE if i < n - 1 else ORANGE), .02, (0, 90, 0))
        box(x, -.345, .35, .17, .012, .2, plastic(COLOURS[i % 6] if i < n - 1 else WHITE), .04)


@prop
def wood_crate(k=1.0):
    """A closed wooden box with a frame and a diagonal board on each side."""
    m, f = planks('#D9A464', '#B9793F'), wood('#B97F48', '#8A5A2F')
    box(0, 0, k / 2, k * .94, k * .94, k * .94, m, .01)
    e, t = k / 2 - .06, .13
    for a in (-e, e):
        for b in (-e, e):
            box(a, b, k / 2, t, t, k, f, .015)
        for z in (.065, k - .065):
            box(0, a, z, 2 * e - t, t, t, f, .01)
            box(a, 0, z, t, 2 * e - t, t, f, .01)
    d = 1.05 * k
    box(0, -k / 2 + .02, k / 2, d, .05, .12, f, .01, (0, -45, 0))
    box(k / 2 - .02, 0, k / 2, .05, d, .12, f, .01, (45, 0, 0))


@prop
def fishing_reel(c=GREEN):
    """A spinning reel under a piece of rod, with a full spool of line."""
    cork = tex('#D9B27C', '#B98A52', .9, 14, .4, 60)
    cyl(0, 0, 1.75, .1, 2.6, plastic(DARK), .02, (0, 90, 0))
    cyl(-1.0, 0, 1.75, .14, .8, cork, .05, (0, 90, 0))
    box(0, 0, 1.6, .7, .16, .1, steel(), .03)
    tube(smooth([(0, 0, 1.58), (-.03, 0, 1.3), (-.12, 0, .95)], 7, False), .09, plastic(c))
    ball(-.2, 0, .8, .32, plastic(c), (1.15, .9, 1))
    for x, r, h, m in ((.2, .36, .08, steel()), (.45, .3, .46, tex('#BFE3C8', '#9FCFAB', .5, 40, .5, 90)), (.72, .38, .09, coin_gold()), (.8, .12, .12, plastic(DARK))):
        cyl(x, 0, .8, r, h, m, .02, (0, 90, 0))
    tube([(.2, .44 * math.cos(a), .8 + .44 * math.sin(a)) for a in [math.radians(d) for d in range(-100, 101, 10)]], .025, steel())
    tube([(-.2, -.25, .8), (-.2, -.55, .8), (-.2, -.6, .4)], .04, steel())
    cyl(-.2, -.72, .4, .09, .28, cork, .03, (90, 0, 0))
    tube(smooth([(.45, -.3, .8), (.95, -.3, 1.2), (1.3, 0, 1.6)], 7, False), .008, plastic(WHITE))
