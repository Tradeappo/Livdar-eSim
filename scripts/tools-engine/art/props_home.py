"""Objects for building, garden, kitchen, study and savings. See kit.py for the conventions."""
from props_measure import *
from kit import _mesh, _shade

TIMBER = '#D8A564', '#B9824A'


def ribbon(x, y, z, s=1, c=RED, rz=0):
    """A bow facing the camera."""
    m = plastic(c, .3)
    with group(x, y, z, (0, 0, rz), s):
        for k in (-1, 1):
            shape([smooth([(0, 0), (k * .3, .2), (k * .42, 0), (k * .3, -.2)], 6)], .1, m, .03)
            shape([(0, 0), (k * .16, -.5), (k * .27, -.42), (k * .34, -.5), (k * .1, 0)][::k], .05, m, .015, y=.03)
        ball(0, -.04, 0, .1, m, (1, .8, 1))


def hill_curve(w=1.5, h=1.6, n=48, share=1):
    """Outline of a bell curve standing on z=0, from -w to share*w."""
    return [(-w, 0)] + [(-w + w * (1 + share) * i / n, h * math.exp(-((-w + w * (1 + share) * i / n) / (w * .36)) ** 2 / 2)) for i in range(n + 1)] + [(w * share, 0)]


# ---------- Tools ----------
@prop
def ladder(h=2.4, w=.55, c=ORANGE, rungs=6):
    m = plastic(c, .35)
    for s in (-1, 1):
        box(s * w / 2, 0, h / 2, .07, .1, h, m, .02)
    for i in range(rungs):
        cyl(0, 0, h * (i + .7) / (rungs + .4), .035, w, steel(), .005, (0, 90, 0))


@prop
def shovel(c=RED, l=2.0):
    """Standing, blade down."""
    blade = [(-.24, .62), (.24, .62), (.25, .28), (.14, .08), (0, .0), (-.14, .08), (-.25, .28)]
    shape(smooth(blade, 3), .05, steel(), .015)
    cyl(0, 0, l / 2 + .28, .045, l - .75, wood(), .005)
    tube([(0, 0, .3), (0, 0, .72)], .06, steel())
    torus(0, 0, l + .02, .14, .045, plastic(c), (90, 0, 0))


@prop
def rake(l=2.1, c=GREEN):
    """Standing on its handle, head up."""
    cyl(0, 0, l / 2, .042, l, wood(), .005)
    box(0, 0, l + .02, .95, .07, .07, plastic(c), .02)
    for i in range(9):
        tube([(-.44 + i * .11, 0, l), (-.44 + i * .11, -.02, l + .22), (-.44 + i * .11, -.1, l + .3)], .017, steel())


@prop
def trowel(c=GREEN):
    """Lying flat, pointing left."""
    shape([(-1.0, 0), (-.15, .3), (0, .22), (0, -.22), (-.15, -.3)], .04, steel(), .012, z=.06, rot=(-90, 0, 0))
    tube([(-.1, 0, .09), (.12, 0, .2), (.28, 0, .2)], .035, steel())
    cyl(.55, 0, .2, .075, .55, wood(), .03, (0, 90, 0))


@prop
def mallet():
    """Lying flat, head to the left."""
    cyl(-.55, 0, .24, .24, .62, rubber(), .05, (90, 0, 0))
    cyl(.2, 0, .24, .055, 1.4, wood(), .02, (0, 90, 0))


@prop
def level(l=2.0, c=YELLOW):
    """A spirit level standing on its edge."""
    m, tube_ = plastic(c, .3), film('#B9E66B', .75)
    box(0, 0, .19, l, .16, .38, m, .03)
    for x in (-l * .36, 0, l * .36):
        shape([circle(.12, x, .2)], .02, plastic(DARK), .005, y=-.085)
        cyl(x, -.11, .2, .055, .2 if x else .34, tube_, .02, (0, 90 if not x else 0, 0))
        ball(x + (.02 if not x else 0), -.15, .2, .035, plastic(WHITE))
    for x in (-l / 2, l / 2):
        box(x, 0, .19, .05, .18, .4, rubber(), .02)


@prop
def square_rule(s1=1.0):
    """A carpenter's square lying flat."""
    box(0, 0, .035, 1.7, .24, .05, steel(), .01)
    box(-.72, .58, .06, .26, 1.4, .1, wood(), .03)
    for i in range(14):
        box(-.5 + i * .09, -.08, .065, .012, .08 if i % 4 else .13, .01, tex(DARK), .002)


@prop
def set_square(c=GREEN, a=1.6, b=1.3):
    """A drafting triangle standing up."""
    m = film(c, .62)
    shape([[(0, 0), (a, 0), (0, b)], [(a * .2, b * .17), (a * .2, b * .58), (a * .62, b * .17)][::-1]], .07, m, .015)
    for i in range(int(a / .11) - 2):
        box(.12 + i * .11, -.04, .05, .014, .012, .07 if i % 5 else .12, plastic(WHITE), .002)


@prop
def protractor(c=BLUE, r=1.0):
    m = film(c, .6)
    outer = circle(r, 0, 0, 48, 0, 180)
    inner = circle(r * .52, 0, .14 * r, 40, 0, 180)
    shape([outer, inner[::-1]], .06, m, .012)
    for i in range(37):
        t = math.radians(i * 5)
        k = .84 if i % 6 == 0 else .91
        tube([(r * k * math.cos(t), -.04, r * k * math.sin(t)), (r * .97 * math.cos(t), -.04, r * .97 * math.sin(t))], .008, plastic(WHITE))


@prop
def compasses(open_=28, h=1.7):
    """Drawing compasses standing up."""
    m = steel()
    for s in (-1, 1):
        a = math.radians(open_ / 2) * s
        e = (math.sin(a) * h * .72, 0, h - math.cos(a) * h * .72)
        tube([(0, 0, h), e], .05, m)
        tip = (math.sin(a) * h, 0, h - math.cos(a) * h * .97)
        tube([e, tip], .016 if s < 0 else .055, m if s < 0 else wood(YELLOW, ORANGE))
        if s > 0:
            ball(tip[0], 0, tip[2] + .02, .035, tex(DARK))
    ball(0, 0, h, .11, coin_gold())
    cyl(0, 0, h + .16, .045, .26, m, .01)


@prop
def drill(c=GREEN):
    """A cordless drill pointing left."""
    body, dark = plastic(c, .3), rubber('#2B2F33')
    cyl(.1, 0, 1.1, .27, .95, body, .1, (0, 90, 0))
    cyl(-.5, 0, 1.1, .2, .3, dark, .04, (0, 90, 0))
    cyl(-.72, 0, 1.1, .12, .2, steel(), .03, (0, 90, 0))
    tube([(-.8, 0, 1.1), (-1.25, 0, 1.1)], .035, steel())
    with group(.24, 0, .62, (0, -10, 0)):
        box(0, 0, 0, .34, .3, .8, body, .1)
        box(-.12, 0, .22, .14, .16, .22, plastic(RED), .04)
    box(.34, 0, .16, .72, .42, .3, dark, .07)
    box(.34, -.215, .16, .4, .01, .12, plastic(c), .01)


@prop
def saw(c=ORANGE):
    """A hand circular saw, blade to the front."""
    body = plastic(c, .3)
    box(0, 0, .1, 1.7, .9, .05, steel(), .02)
    cyl(0, -.12, .5, .56, .05, steel(), .005, (90, 0, 0))
    for i in range(28):
        t = math.tau * i / 28
        box(.57 * math.cos(t), -.12, .5 + .57 * math.sin(t), .09, .045, .07, steel(), .005, (0, -math.degrees(t) + 25, 0))
    shape([circle(.66, 0, .5, 40, 5, 175) + [(-.45, .5), (.45, .5)]], .2, body, .04, y=-.08)
    cyl(.05, .3, .55, .3, .55, plastic(DARK), .08, (90, 0, 0))
    tube(smooth([(-.35, .1, 1.05), (.1, .1, 1.38), (.75, .1, 1.2), (.85, .1, .75)], 6, False), .1, rubber())


@prop
def road_roller(c=YELLOW):
    body, dark = plastic(c, .3), rubber()
    for x, r in ((-.95, .48), (.85, .48)):
        cyl(x, 0, r, r, 1.05, steel(), .03, (90, 0, 0))
        for s in (-1, 1):
            box(x, s * .57, r + .06, .16, .06, .75, dark, .02)
            cyl(x, s * .59, r, .1, .06, plastic(c), .02, (90, 0, 0))
    box(-.55, 0, 1.03, 1.35, 1.0, .5, body, .1)
    box(.5, 0, .92, 1.1, 1.0, .28, body, .06)
    box(.62, .0, 1.2, .4, .5, .3, dark, .08)
    box(.8, 0, 1.45, .12, .5, .5, dark, .05)
    tube([(.0, 0, 1.2), (.15, 0, 1.55)], .03, dark)
    torus(.16, 0, 1.58, .17, .03, dark, (0, 25, 0))
    for x in (-.1, 1.0):
        for s in (-1, 1):
            tube([(x, s * .45, 1.0), (x, s * .45, 2.1)], .035, dark)
    box(.45, 0, 2.13, 1.45, 1.1, .08, body, .04)
    for i in range(4):
        box(-1.0 + i * .12, -.505, 1.05, .05, .01, .26, dark, .004)


# ---------- Building ----------
@prop
def planks_stack(n=(4, 4, 3), l=2.6, w=.34, t=.12, seed=1):
    """Boards piled up."""
    rnd = random.Random(seed)
    for j, k in enumerate(n):
        for i in range(k):
            f = rnd.uniform(.9, 1.08)
            box(rnd.uniform(-.06, .06), (i - (k - 1) / 2) * (w + .02), t / 2 + j * (t + .012), l, w, t, planks(_shade(TIMBER[0], f), _shade(TIMBER[1], f)), .012)


@prop
def panels(n=6, w=2.2, d=1.4, t=.07, c='#EFECE4', d2=None):
    """Sheets lying on each other."""
    for i in range(n):
        box((i % 3 - 1) * .015, (i % 2) * .02, t / 2 + i * (t + .008), w, d, t, tex(c, d2 or _shade(c, .92), .8, 4, .1, 40), .008)


@prop
def staircase(steps=5, w=1.2, run=.42, rise=.3):
    for i in range(steps):
        box((i - (steps - 1) / 2) * run, 0, (i + 1) * rise - .03, run + .05, w, .07, planks(*TIMBER), .015)
        box((i - (steps - 1) / 2) * run - run / 2 + .02, 0, (i + .5) * rise - .02, .04, w * .94, rise, plastic('#F4EFE4', .5), .008)
    x0, x1 = -steps / 2 * run, steps / 2 * run
    for s in (-1, 1):
        shape([(x0 + .03, 0), (x1, 0), (x1, steps * rise - .06)] + [p for i in range(steps - 1, -1, -1) for p in ((x0 + i * run + .03, (i + 1) * rise - .06), (x0 + i * run + .03, i * rise))][:-1], .06, wood('#B9793F', '#8F5A2C'), .01, y=s * w * .47)


@prop
def form_pour():
    """A wooden form filled with fresh concrete."""
    box(0, 0, .13, 2.1, 1.3, .2, stone('#A9ABA9'), .03)
    for s in (-1, 1):
        box(0, s * .7, .16, 2.4, .09, .32, planks(*TIMBER), .015)
        box(s * 1.1, 0, .16, .09, 1.32, .32, wood(*TIMBER), .015)
        for x in (-.8, 0, .8):
            box(x, s * .79, .17, .08, .07, .42, wood(), .01)


@prop
def bag(c='#CDBB9C', band=GREEN, h=1.25):
    """A filled paper bag with a plain colour band."""
    m = tex(c, _shade(c, .85), .85, 4, .4, 30)
    box(0, 0, h / 2, .85, .42, h, m, .13)
    box(0, 0, h * .55, .862, .432, h * .28, plastic(band, .5), .12)
    box(0, 0, h + .01, .74, .1, .1, m, .03)
    for i in range(12):
        box(-.33 + i * .06, -.055, h + .01, .025, .01, .02, plastic(WHITE), .003)


@prop
def brick_pallet(c='#C4694A', n=(4, 3, 4)):
    for s in (-1, 0, 1):
        box(0, s * .45, .06, 1.7, .16, .12, planks(), .01)
    for i in range(5):
        box(-.7 + i * .35, 0, .15, .24, 1.15, .05, wood(), .01)
    rnd = random.Random(2)
    for k in range(n[2]):
        for i in range(n[0]):
            for j in range(n[1]):
                f = rnd.uniform(.85, 1.12)
                box((i - (n[0] - 1) / 2) * .4, (j - (n[1] - 1) / 2) * .36, .27 + k * .19, .38, .34, .175, stone(_shade(c, f)), .02)


@prop
def patio(nx=7, ny=5, laid=.62, c='#C9A98C'):
    """Pavers on sand, partly laid."""
    box(0, 0, .06, nx * .4 + .2, ny * .4 + .2, .12, tex('#E8CE9A', '#CFAE74', .95, 8, .8, 60), .03)
    rnd = random.Random(4)
    for i in range(nx):
        for j in range(ny):
            if (i + j * .6) / (nx + ny * .6) < laid:
                f = rnd.uniform(.82, 1.14)
                box((i - (nx - 1) / 2) * .4, (j - (ny - 1) / 2) * .4, .16, .375, .375, .12, stone(_shade(c, f)), .025)


@prop
def fence_row(n=9, c='#F4EFE4', h=1.15, gate=False):
    m = tex(c, _shade(c, .88), .6, 4, .25, stretch=(6, 6, .7))
    w = n * .32
    for z in (.32, .8):
        box(0, .06, z * h, w, .07, .12, m, .015)
    for i in range(n):
        x = (i - (n - 1) / 2) * .32
        shape([(-.11, 0), (.11, 0), (.11, h - .14), (0, h), (-.11, h - .14)], .06, m, .012, x=x)
    if gate:
        cyl(w / 2 + .1, 0, h * .6, .08, h * 1.2, m, .02)
        ball(w / 2 + .1, 0, h * 1.22, .11, m)
    cyl(-w / 2 - .06, 0, h * .6, .08, h * 1.2, m, .02)
    ball(-w / 2 - .06, 0, h * 1.22, .11, m)


@prop
def deck_frame():
    """A deck with half of its boards fitted."""
    m = wood('#B9793F', '#8F5A2C')
    for x in (-1.35, -.45, .45, 1.35):
        for y in (-.85, .85):
            box(x, y, .17, .16, .16, .34, m, .015)
    for y in (-.95, .95):
        box(0, y, .42, 3.0, .08, .2, planks('#B9793F', '#8F5A2C'), .01)
    for i in range(7):
        box(-1.44 + i * .48, 0, .42, .08, 1.9, .2, m, .01)
    for i in range(7):
        box(-1.4 + i * .27, 0, .55, .25, 2.05, .06, wood(*TIMBER), .012)


@prop
def pool(float_=True, steps=True):
    box(0, 0, .12, 3.3, 2.1, .24, stone('#E3D8C4'), .05)
    box(0, 0, .235, 2.7, 1.5, .03, tex('#3FA9DD', '#2C8CC4', .08, 5, .5, 6, coat=.8), .01)
    for i in range(12):
        for s in (-1, 1):
            box(-1.32 + i * .24, s * .78, .255, .21, .1, .03, plastic('#8ED1EE'), .008)
    if steps:
        for s in (-1, 1):
            tube(smooth([(1.1, s * .2 + .1, .2), (1.1, s * .2 + .1, .75), (1.3, s * .2 + .1, .92), (1.52, s * .2 + .1, .75), (1.52, s * .2 + .1, .24)], 6, False), .035, steel())
        for z in (.4, .58):
            cyl(1.1, .1, z, .028, .4, steel(), .005, (90, 0, 0))
    if float_:
        torus(-.55, -.15, .32, .36, .1, plastic(RED))
        for i in range(4):
            with group(-.55, -.15, .32, (0, 0, i * 90 + 20)):
                ball(.36, 0, 0, .112, plastic(WHITE), (1, 1.2, 1))


@prop
def hose(c=GREEN):
    m = plastic(c, .35)
    for i in range(3):
        torus(0, 0, .07 + i * .12, .5 - i * .02, .06, m)
    tube(smooth([(.5, 0, .1), (.8, -.35, .09), (.35, -.7, .09), (-.35, -.62, .1)], 8, False), .06, m)
    cyl(-.5, -.6, .11, .09, .32, plastic(YELLOW), .03, (0, 90, -8))


@prop
def sod_rolls():
    grass, soil = tex('#69B546', '#3E8A2C', .95, 12, 1, 60), tex('#6E4A2D', '#4E321C', .95, 8, .9, 30)
    for x, y, z in ((-.52, 0, .36), (.24, 0, .36), (-.14, 0, .98)):
        with group(x, y, z, (90, 0, 0)):
            cyl(0, 0, 0, .36, 1.5, grass, .05)
            for k in range(4):
                torus(0, 0, .745, .3 - k * .075, .028, soil if k % 2 == 0 else grass)
            cyl(0, 0, .74, .33, .02, soil, .005)


@prop
def lawn(w=3.0, d=1.6, strips=5, c='#79C254'):
    for i in range(strips):
        f = .86 if i % 2 else 1.05
        box((i - (strips - 1) / 2) * w / strips, 0, .07, w / strips - .02, d, .14, tex(_shade(c, f), _shade(c, f * .7), .95, 14, 1, 60), .03)


@prop
def garden_bed(c='#6B4427', plants=3):
    box(0, 0, .1, 2.7, 1.5, .2, wood(), .04)
    heap(0, 0, .16, 1.26, .22, c, grain=.1, n=260)
    for i in range(plants):
        plant((i - (plants - 1) / 2) * .8, .1 - .2 * (i % 2), z=.3, h=.55, leaves=4, s=.8)


@prop
def slab_drive():
    box(0, 0, .06, 3.2, 2.0, .12, tex('#79C254', '#4E9A38', .85, 6, .9, 40), .04)
    box(0, 0, .13, 3.2, 1.25, .08, tex('#33373B', '#1E2124', .95, 12, .9, 80), .02)


@prop
def buildable_wall(boards=8, w=2.2, h=1.6, c='#A9CBE0', lap=True):
    """A wall section clad with boards, on a stone foot."""
    box(0, .1, .1, w + .1, .4, .2, stone('#B9AE9E'), .03)
    box(0, .12, .2 + h / 2, w, .22, h, tex('#E9D3A6'), .01)
    for i in range(boards):
        k = h / boards
        with group(0, -.03, .2 + (i + .5) * k, (-6 if lap else 0, 0, 0)):
            box(0, 0, 0, w + .02, .05, k + .02, tex(_shade(c, 1.03 if i % 2 else .96), None, .55, 3, .2, stretch=(.7, 6, 6)), .008)


@prop
def batten_wall(c='#8FB8A2', w=2.3, h=1.7):
    box(0, .1, .08, w + .1, .4, .16, stone('#B9AE9E'), .03)
    box(0, .08, .16 + h / 2, w, .12, h, tex(c, None, .6, 3, .2), .01)
    for i in range(6):
        box((i - 2.5) * w / 5.3, -.02, .16 + h / 2, .11, .08, h, tex(_shade(c, 1.12), None, .55, 3, .2, stretch=(6, 6, .7)), .012)


@prop
def roof_frame():
    m = wood(*TIMBER)
    for y in (-.7, 0, .7):
        with group(y=y):
            box(0, 0, .1, 2.9, .1, .16, planks(*TIMBER), .012)
            for s in (-1, 1):
                with group(0, 0, 1.12, (0, s * 34, 0)):
                    box(s * .86, 0, 0, 1.78, .1, .16, planks(*TIMBER), .012)
            box(0, 0, .62, .1, .1, .95, m, .012)
    box(0, 0, 1.16, .1, 1.7, .2, wood('#B9793F', '#8F5A2C'), .012)


@prop
def shingles(c='#B4553C'):
    rnd = random.Random(5)
    for i in range(7):
        box(rnd.uniform(-.04, .04), rnd.uniform(-.03, .03), .05 + i * .085, 1.3, .8, .075, tex(_shade(c, rnd.uniform(.85, 1.1)), None, .9, 8, .7, 60), .01)


@prop
def water_tank(c='#5E9FC9', level=.5):
    """A lying cylinder with a window showing how full it is."""
    with group(0, 0, 1.0, (0, 90, 0)):
        cyl(0, 0, 0, .8, 2.5, tex(c, _shade(c, .85), .35, 3, .08, coat=.4), .12)
        for z in (-.8, 0, .8):
            torus(0, 0, z, .8, .03, steel())
    for x in (-.8, .8):
        box(x, 0, .16, .3, 1.2, .32, stone('#8E9499'), .04)
    cyl(0, 0, 1.86, .22, .16, steel(), .03)
    for z0, z1, m in ((.35, 1.0, tex('#2C8CC4', None, .1, coat=.8)), (1.0, 1.65, plastic('#EFF4F6'))):
        tube([(.45, -.80, z0), (.45, -.80, z1)], .07, m)
    for z in (.33, 1.67):
        ball(.45, -.8, z, .1, steel())


@prop
def air_con(c='#F7F6F2'):
    """A wall unit with cold air coming out."""
    loft_box = plastic(c, .35)
    box(0, 0, 1.6, 2.3, .55, .7, loft_box, .14)
    box(0, -.27, 1.34, 1.9, .06, .1, tex(DARK), .02)
    with group(0, -.33, 1.3, (35, 0, 0)):
        box(0, 0, 0, 1.9, .03, .16, loft_box, .01)
    ball(.92, -.28, 1.62, .04, tex('#4FE08A', glow=2))
    for i in range(3):
        x = -.6 + i * .6
        tube(smooth([(x, -.4, 1.12), (x - .1, -.42, .9), (x + .1, -.45, .7), (x - .02, -.47, .45)], 6, False), .045, plastic('#8FD0F2'))


@prop
def for_sign(c=GREEN):
    """A garden sign board with a small roof shape on it."""
    box(0, 0, .75, .09, .09, 1.5, wood(), .01)
    tube([(0, 0, 1.45), (.85, 0, 1.45)], .045, wood())
    for x in (.18, .72):
        tube([(x, 0, 1.45), (x, 0, 1.28)], .015, steel())
    shape(rounded(.78, .6, .06, .45, .98), .07, plastic(c), .02)
    shape([(.22, .98), (.45, 1.17), (.68, .98), (.62, .98), (.62, .8), (.28, .8), (.28, .98)][::-1], .03, plastic(WHITE), .008, y=-.05)


@prop
def bank():
    wall = stone('#EADFC9')
    box(0, 0, .1, 2.7, 1.7, .2, wall, .02)
    box(0, 0, .25, 2.4, 1.5, .1, wall, .02)
    box(0, .2, .9, 2.0, .9, 1.3, tex('#F4EAD5', '#E2D3B4', .8, 3, .2), .02)
    box(0, -.26, .75, .5, .05, .9, wood(), .02)
    for i in range(4):
        x = -.93 + i * .62
        lathe([(0, 0), (.15, 0), (.15, .07), (.11, .1), (.1, 1.12), (.15, 1.18), (.15, 1.25), (0, 1.25)], wall, x, -.5, .3)
    box(0, 0, 1.63, 2.4, 1.5, .16, wall, .02)
    shape([(-1.25, 0), (1.25, 0), (0, .62)], 1.45, tex(DEEP, None, .6), .03, z=1.71)
    shape([(-1.0, .07), (1.0, .07), (0, .52)], .04, wall, .01, y=-.74, z=1.71)
    disc(0, -.78, 1.96, .15, .05, coin_gold(), .015)


# ---------- Kitchen ----------
@prop
def egg(c='#EFC8A0'):
    lathe(smooth([(.005, 0), (.17, .06), (.23, .22), (.185, .4), (.1, .53), (.03, .565), (.005, .567)], 6, False), tex(c, _shade(c, .93), .55, 5, .1, 60))


@prop
def mixing_bowl(c=GREEN, fill='#FFFBEF', h=.75):
    lathe([(0, 0), (.4, 0), (.42, .05), (.78, .4), (.92, h), (.97, h), (.86, .36), (.5, .02)], plastic(c, .25))
    torus(0, 0, h, .945, .035, plastic(c, .25))
    if fill:
        ball(0, 0, h - .17, 1, tex(fill, _shade(fill, .93), .95, 8, .5, 60), (.86, .86, .3))


@prop
def oven(c='#F3E3C8'):
    body = plastic(c, .3)
    box(0, 0, 1.05, 1.9, 1.3, 2.0, body, .06)
    box(0, 0, 2.08, 1.96, 1.36, .08, tex(DARK), .02)
    box(0, -.66, .82, 1.55, .06, 1.1, plastic(DARK), .04)
    box(0, -.7, .82, 1.2, .02, .74, tex('#FFB454', '#F07A22', .4, 2, glow=.9), .02)
    for z in (.68, .95):
        tube([(-.55, -.715, z), (.55, -.715, z)], .012, steel())
    tube([(-.6, -.8, 1.48), (.6, -.8, 1.48)], .04, steel())
    for i in range(4):
        cyl(-.66 + i * .44, -.7, 1.76, .12, .12, plastic(GREEN if i == 1 else WHITE), .03, (90, 0, 0))
        box(-.66 + i * .44, -.77, 1.8, .025, .02, .1, plastic(DARK), .005)
    for x, y in ((-.45, -.25), (.45, .25)):
        torus(x, y, 2.14, .26, .03, tex('#55595E'))


@prop
def bread():
    m = tex('#D9913F', '#B4682A', .7, 4, .4, 30)
    for i in range(4):
        x, y = -.42 + (i % 2) * .84, -.24 + (i // 2) * .5
        ball(x, y, .2, .3, m, (1.2, .8, .62))
        for k in (-1, 0, 1):
            tube(smooth([(x + k * .16 - .06, y - .1, .37), (x + k * .16, y, .4), (x + k * .16 + .06, y + .1, .37)], 4, False), .018, tex('#F2D3A0'))
    box(0, 0, .04, 1.9, 1.15, .06, steel(), .04)


@prop
def roast():
    pan_, m = tex('#4A5157', metal=.4), tex('#C9752E', '#9A4A18', .35, 4, .3, 40, coat=.5)
    loft_z(pan_, ((0, 1.0, .62), (.05, 1.1, .7), (.3, 1.2, .78), (.31, 1.12, .7), (.08, 1.0, .6)))
    for s in (-1, 1):
        tube(arc(s * 1.2, .24, .16, .13, -80 if s > 0 else 100, 80 if s > 0 else 260), .035, pan_)
    ball(0, 0, .55, 1, m, (.78, .52, .46))
    for s in (-1, 1):
        with group(.32, s * .36, .55, (s * 12, -28, 0)):
            ball(.15, 0, 0, 1, m, (.36, .2, .22))
            tube([(.4, 0, 0), (.68, 0, 0)], .055, tex('#F3E3C8'))
            ball(.7, 0, .03, .07, tex('#F3E3C8'))
        ball(-.35, s * .45, .52, 1, m, (.3, .13, .2))
    for i in range(7):
        x = -.85 + i * .28
        ball(x, -.6 if i % 2 else -.56, .33, .1, tex('#EE8130') if i % 2 else tex('#5CB53F'))


@prop
def oven_glove(c=RED):
    """A padded mitten, standing."""
    out = smooth([(-.3, 0), (.3, 0), (.34, .5), (.62, .72), (.6, .95), (.36, .9), (.32, 1.2), (0, 1.42), (-.32, 1.2), (-.36, .6)], 6)
    shape(out, .24, tex(c, _shade(c, .8), .9, 6, .6, 50), .09)
    box(0, 0, .06, .72, .3, .2, tex('#F3E3C8', None, .9, 6, .5, 60), .07)


@prop
def pie_dish(r=.85, cut=None):
    """A whole baked pie."""
    m = tex('#DFA04E', '#BF7A2E', .7, 4, .4, 40)
    lathe([(0, 0), (r * .8, 0), (r, .22), (r * 1.03, .22), (r * .84, -.01)], steel())
    cyl(0, 0, .22, r * .95, .14, tex('#B5302A', '#8E1E1C', .3, 5, .3, coat=.6), .03)
    for i in range(18):
        t = math.tau * i / 18
        ball(r * .96 * math.cos(t), r * .96 * math.sin(t), .27, r * .16, m, (1, 1, .7))
    for k in (-.5, -.17, .17, .5):
        w = 2 * math.sqrt(.85 - k * k) * r
        box(0, k * r, .31, w, .1, .05, m, .02)
        box(k * r, 0, .33, .1, w, .05, m, .02)


def slices(n, r=.8, lift=(), c='#F2C063', x=0, y=0, z=0, gone=(), h=.2, on=None):
    """A round cake cut in n; lift: raised slices in another colour."""
    for i in range(n):
        if i in gone:
            continue
        a0, a1 = 90 - i * 360 / n, 90 - (i + 1) * 360 / n
        m = math.radians((a0 + a1) / 2)
        up = i in lift
        k = .16 if up else .02
        shape([(0, 0)] + circle(r, 0, 0, max(4, 48 // n), a1 + 1.2, a0 - 1.2), h, plastic(on or GREEN if up else c), .025, x + k * math.cos(m), y + k * math.sin(m), z + h / 2 + (.14 if up else 0), (-90, 0, 0))


# ---------- Clothes, animals ----------
@prop
def jeans(c='#3E6A9E'):
    """Folded jeans with a pocket on top."""
    m, seam = tex(c, _shade(c, .75), .95, 14, .6, 90), tex('#E9A24A')
    for i in range(3):
        box(0, 0, .13 + i * .22, 1.35 - i * .02, 1.0, .21, m, .09)
    shape([(-.28, .26), (.28, .26), (.28, -.1), (0, -.3), (-.28, -.1)][::-1], .03, tex(_shade(c, .88), _shade(c, .7), .95, 14, .6, 90), .01, z=.69, rot=(-90, 0, 0))
    tube([(-.24, .22, .715), (.24, .22, .715)], .01, seam)
    tube([(-.24, -.08, .715), (0, -.25, .715), (.24, -.08, .715)], .01, seam)
    box(0, .43, .69, 1.34, .1, .04, m, .015)
    for i in range(3):
        box(-.45 + i * .45, .43, .71, .07, .14, .03, m, .01)


@prop
def dress(c='#D9527A'):
    """On a hanger."""
    m = tex(c, _shade(c, .8), .9, 5, .4, 60)
    loft_z(m, ((.25, .82, .4), (.27, .86, .42), (.9, .5, .28), (1.3, .33, .2), (1.36, .33, .2), (1.75, .42, .22), (1.95, .34, .16), (2.05, .3, .12)), power=2.3)
    box(0, 0, 1.33, .7, .44, .09, plastic(GOLD), .04)
    tube([(-.42, 0, 2.02), (0, 0, 2.22), (.42, 0, 2.02)], .04, wood())
    tube(smooth([(0, 0, 2.2), (0, 0, 2.36), (.12, 0, 2.44), (.12, 0, 2.58), (-.02, 0, 2.6)], 6, False), .02, steel())
    for i in range(9):
        t = math.tau * i / 9
        tube([(.5 * math.cos(t), .28 * math.sin(t), .95), (.83 * math.cos(t), .4 * math.sin(t), .3)], .025, m)


@prop
def cat(c='#E39A4B', s2=1):
    """Sitting, facing the camera."""
    m, light = tex(c, _shade(c, .72), .95, 5, .6, 60), tex('#FBF0DC', None, .95, 6, .5, 60)
    loft_z(m, ((0, .42, .4), (.12, .5, .46), (.5, .42, .38), (.9, .27, .25), (1.05, .2, .2)), power=2.2)
    ball(0, -.28, .5, 1, light, (.24, .16, .36))
    ball(0, -.08, 1.28, 1, m, (.38, .33, .32))
    for s in (-1, 1):
        shape([(s * .1, 0), (s * .34, 0), (s * .3, .34)][::s], .12, m, .03, y=-.08, z=1.48)
        shape([(s * .16, .02), (s * .29, .02), (s * .27, .2)][::s], .03, tex(PINK), .01, y=-.155, z=1.5)
        ball(s * .15, -.37, 1.33, .06, tex('#22262A', rough=.1))
        ball(s * .15 + .02, -.425, 1.355, .018, tex(WHITE, glow=.5))
        ball(s * .08, -.38, 1.18, .09, light)
        ball(s * .2, -.42, .08, 1, m, (.14, .2, .09))
        for k in (-1, 1):
            tube([(s * .14, -.44, 1.19 + k * .02), (s * .46, -.42, 1.2 + k * .06)], .006, tex(WHITE))
    ball(0, -.47, 1.235, .038, tex(PINK))
    tube(smooth([(.35, .15, .1), (.75, .0, .1), (.85, -.35, .12), (.6, -.5, .14)], 6, False), .085, m)
    for i in range(3):
        tube(arc(0, 1.42 + i * .06, .2 - i * .04, .1, 40, 140, y=-.3 + i * .05), .018, tex(_shade(c, .6)))


@prop
def yarn(c=BLUE, r=.32):
    m = tex(c, _shade(c, .75), .9, 6, .5, 80)
    ball(0, 0, r, r * .95, m)
    for i in range(16):
        with group(0, 0, r, (i * 37, i * 61, i * 23)):
            torus(0, 0, 0, r * .95, r * .07, m)
    tube(smooth([(r * .8, -.1, .05), (.6, -.4, .03), (1.0, -.25, .03), (1.2, -.5, .03)], 6, False), r * .07, m)


@prop
def cushion(c='#8779D9', w=1.8, d=1.3):
    m = tex(c, _shade(c, .8), .95, 8, .6, 60)
    box(0, 0, .17, w, d, .34, m, .16)
    ball(0, 0, .27, 1, m, (w * .44, d * .42, .14))
    for x in (-1, 1):
        for y in (-1, 1):
            ball(x * w * .47, y * d * .46, .17, .07, tex(_shade(c, .75)))


# ---------- Study ----------
@prop
def target(dart=True, off=(0, 0)):
    """A straw target on a stand with an arrow."""
    for i, (r, c) in enumerate(((.95, RED), (.74, WHITE), (.53, RED), (.32, WHITE), (.14, RED))):
        disc(0, -.04 * i, 1.15, r, .16, plastic(c, .5), .015)
    for x in (-.55, .55):
        tube([(x * .6, .12, 1.5), (x * 1.5, .3, 0)], .05, wood())
    tube([(0, .1, 1.9), (0, .8, 0)], .05, wood())
    if dart:
        x, z = off
        tube([(x, -.18, 1.15 + z), (x + .28, -.95, 1.42 + z)], .032, wood())
        for a in (0, 90):
            with group(x + .28, -.95, 1.42 + z, (-19, 0, 20)):
                with group(rot=(0, a, 0)):
                    box(0, .1, 0, .26, .3, .02, plastic(GREEN), .008)


@prop
def diploma(c='#FBF0D9', r=.17):
    """A rolled certificate with a ribbon, lying down."""
    cyl(0, 0, r, r, 1.6, paper(c), .01, (0, 90, 0))
    for s in (-1, 1):
        for k in (.55, .8):
            torus(s * .8, 0, r, r * k, .012, paper(_shade(c, .82)), (0, 90, 0))
    cyl(0, 0, r, r * 1.06, .16, plastic(RED), .01, (0, 90, 0))
    ribbon(0, -r - .06, r + .04, s=.62)


@prop
def scroll(c='#FBEFD2', coins=False):
    """A certificate held open, with a seal."""
    with group(rot=(-12, 0, 0)):
        box(0, 0, .95, 1.5, .03, 1.5, paper(c), .01)
        for z in (.18, 1.72):
            cyl(0, 0, z, .09, 1.6, paper(_shade(c, .96)), .01, (0, 90, 0))
        shape([rounded(1.3, 1.25, .04, 0, .95), rounded(1.22, 1.17, .03, 0, .95)[::-1]], .02, plastic(GREEN), .004, y=-.025)
        for i, w in enumerate((.6, .95, .95, .7)):
            box(0, -.025, 1.38 - i * .16, w, .015, .05, tex('#B8AE9A'), .005)
        disc(.36, -.04, .58, .17, .05, coin_gold(), .02)
        for k in (-1, 1):
            box(.36 + k * .06, -.03, .38, .09, .02, .22, plastic(RED), .006, (0, k * 12, 0))



@prop
def deck_chair(c=ORANGE):
    m, cloth = wood(), tex(c, None, .9, 4, .4, 60)
    for s in (-1, 1):
        tube([(-.75, s * .45, 0), (.75, s * .45, 1.55)], .045, m)
        tube([(.7, s * .45, 0), (-.7, s * .45, .72)], .045, m)
        tube([(.15, s * .47, .95), (.75, s * .47, 0)], .035, m)
    path = smooth([(.75, 1.52), (.35, .85), (-.05, .42), (-.4, .42), (-.7, .72)], 6, False)
    for a, b in zip(path, path[1:]):
        l = math.dist(a, b)
        for j in range(5):
            box((a[0] + b[0]) / 2, -.34 + j * .17, (a[1] + b[1]) / 2, l + .03, .172, .03, cloth if j % 2 == 0 else tex(WHITE, None, .9, 4, .4, 60), .004, (0, -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), 0))


@prop
def tap(c=None):
    """A tap to fix on something, spout to the left, at z=0."""
    m = c or coin_gold()
    tube(smooth([(.35, 0, 0), (0, 0, 0), (-.18, 0, -.03), (-.22, 0, -.25)], 6, False), .07, m)
    cyl(0, 0, .13, .06, .2, m, .01)
    box(0, 0, .26, .42, .09, .07, plastic(RED), .03)


@prop
def drops_of_coins(n=3, gap=.3, r=.15):
    for i in range(n):
        disc(.02 * (-1) ** i, 0, -i * gap, r, .05, coin_gold(), .012)


@prop
def passbook(c=BLUE):
    """A savings booklet, slightly open."""
    box(0, 0, .04, 1.1, 1.5, .05, plastic(c), .02)
    box(.02, 0, .1, 1.02, 1.42, .09, paper(), .01)
    with group(-.54, 0, .12, (0, -9, 0)):
        box(.55, 0, .04, 1.1, 1.5, .05, plastic(c), .02)
        shape([rounded(.6, .3, .04, .55, .3)], .02, plastic(WHITE), .006, z=.075, rot=(-90, 0, 0))
        cyl(.55, -.3, .08, .2, .03, coin_gold(), .01)


@prop
def tear_calendar(c=RED, split=False):
    """A page-a-day block."""
    box(0, 0, .75, 1.2, .3, 1.35, paper('#FFFFFF'), .03)
    box(0, 0, 1.45, 1.26, .36, .3, plastic(c), .05)
    for x in (-.35, .35):
        cyl(x, -.14, 1.55, .05, .24, steel(), .01)
    if split:
        for k, col in ((-1, GREEN), (1, ORANGE)):
            box(k * .27, -.16, .72, .48, .02, .9, plastic(col, .5), .02)
    else:
        box(0, -.16, .72, .62, .02, .62, plastic(c, .5), .1)
    box(0, 0, .04, 1.4, .7, .08, wood(), .03)
