"""Containers, scales, gauges and instruments, for the unit converters. See kit.py for the conventions."""
from props_travel import *
from kit import _mesh, _shade

WATER, MILK, OIL, JUICE, SOUP = '#4FA9E2', '#FFFBF0', '#EDB52C', '#F39A2D', '#D9793A'


def liquid(c):
    return tex(c, _shade(c, .86), .1, 1.5, 0, coat=.8)


def marks(r, z0, z1, n=6, c=DARK, a0=-90, long=3):
    """Measuring marks on the side of a round vessel."""
    for i in range(n):
        z = z0 + (z1 - z0) * i / (n - 1)
        w = 26 if i % long == 0 else 15
        tube([(r * math.cos(math.radians(a0 + k * w / 4)), r * math.sin(math.radians(a0 + k * w / 4)), z) for k in range(5)], .013, tex(c))


def vessel(r, h, level, fill, taper=.0, wall='#CFE6EC'):
    """A clear round glass with something in it. level: 0 to 1; taper: how much wider the rim is."""
    top = r + taper
    m = film(wall, .13)
    lathe([(0, .03), (r * .96, .03), (r, .08), (top, h)], m)
    torus(0, 0, h, top, .022, film(wall, .7))
    torus(0, 0, .05, r * .95, .03, film(wall, .7))
    if level:
        k = r + taper * level
        lathe([(0, .07), (r * .93, .07), (k * .95, h * level), (0, h * level)], liquid(fill))
    for a in (228, 238):
        t = math.radians(a)
        tube([(r * 1.01 * math.cos(t), r * 1.01 * math.sin(t), h * .15), (top * 1.01 * math.cos(t), top * 1.01 * math.sin(t), h * .85)], .012 if a == 238 else .024, film('#FFFFFF', .7))


# ---------- Kitchen ----------
@prop
def jug(level=.6, fill=WATER, c=GREEN, h=1.5, r=.5):
    """A measuring jug with a spout to the left and a handle to the right."""
    vessel(r, h, level, fill, .1)
    marks(r + .06, h * .2, h * .82, 7, c)
    tube(smooth([(r + .06, 0, h * .85), (r + .42, 0, h * .8), (r + .4, 0, h * .35), (r + .02, 0, h * .25)], 8, False), .055, plastic(c))
    shape([(0, -.12), (-.2, 0), (0, .12)], .05, film('#CFE6EC', .55), .01, x=-r - .07, z=h - .02, flat=True)


@prop
def measuring_cup(level=.7, fill=MILK, c=GREEN, metal=False):
    """A squat cup with a straight handle."""
    if metal:
        lathe([(0, .03), (.4, .03), (.47, .1), (.5, .72), (.47, .72), (.44, .12), (0, .08)], steel())
        lathe([(0, .1), (.45, .1), (.47, .1 + .58 * level), (0, .1 + .58 * level)], liquid(fill) if fill != 'flour' else tex('#FFF9EA', '#EFE3C6', .95, 6, .8, 20))
        box(.92, 0, .64, .9, .16, .05, steel(), .02)
        return
    vessel(.46, .8, level, fill, .06)
    marks(.5, .18, .66, 5, c)
    tube(smooth([(.5, 0, .68), (.86, 0, .64), (.84, 0, .26), (.47, 0, .2)], 8, False), .05, plastic(c))


@prop
def spoons(n=3, colours=(GREEN, '#D9DEE2', '#D9DEE2', '#D9DEE2'), fill=None):
    """Measuring spoons fanned out on the floor, largest first."""
    for i in range(n):
        k = 1 - i * .17
        m = plastic(colours[i]) if colours[i] != '#D9DEE2' else steel()
        with group(0, 0, .02, (0, 0, -8 + i * 24), k):
            ball(-.62, 0, .16, .3, m, (1.12, .92, .52))
            ball(-.62, 0, .215, .27, liquid(fill) if fill else tex(_shade('#B9C1C7', .92) if m is steel() else _shade(colours[i], .72)), (1.12, .92, .36))
            box(.12, 0, .22, 1.0, .13, .045, m, .02)
            torus(.6, 0, .22, .07, .025, m)


@prop
def kitchen_scale(c=GREEN, needle=40, bowl=False):
    """A round-dial kitchen scale; its plate is at z = 1.34."""
    body = plastic(c, .25)
    loft([(-.62, .42, .06, .98), (-.5, .5, .04, 1.08), (.5, .5, .04, 1.08), (.62, .42, .06, .98)], body, 5)
    disc(0, -.5, .55, .42, .07, steel(), .02)
    disc(0, -.53, .55, .37, .05, plastic('#FFFEFA', .4), .008)
    for i in range(24):
        a = math.tau * i / 24
        l = .07 if i % 6 == 0 else .035
        box(.32 * math.sin(a), -.56, .55 + .32 * math.cos(a), .014, .01, l, rubber(), .002, (0, math.degrees(a), 0))
    a = math.radians(needle)
    box(.12 * math.sin(a), -.57, .55 + .12 * math.cos(a), .035, .015, .3, plastic(RED), .008, (0, needle, 0))
    disc(0, -.58, .55, .045, .03, rubber(), .008)
    cyl(0, 0, 1.15, .14, .2, steel(), .01)
    if bowl:
        lathe(smooth([(0, 1.25), (.4, 1.27), (.72, 1.42), (.8, 1.62), (.77, 1.62), (.68, 1.45), (.38, 1.31), (0, 1.29)], 4, False), steel())
    else:
        cyl(0, 0, 1.29, .78, .08, steel(), .03)


@prop
def digital_scale(c='#F3F5F5', w=1.7):
    """A flat scale with a blank display; its plate is at z = .3."""
    box(0, 0, .13, w, 1.35, .18, plastic(c, .25), .07)
    cyl(0, .16, .26, .52, .07, steel(), .02)
    box(0, -.5, .235, .7, .22, .03, pane('#29463B'), .02)
    box(0, -.5, .255, .5, .1, .01, tex('#8CF0B4', glow=.5), .005)


@prop
def bathroom_scale(c='#F3F5F5'):
    box(0, 0, .12, 1.75, 1.6, .16, plastic(c, .22), .08)
    for s in (-1, 1):
        box(s * .48, .1, .21, .5, 1.05, .03, rubber('#59636B'), .06)
        for i in range(6):
            box(s * .48, -.28 + i * .15, .23, .4, .03, .02, rubber(), .005)
    with group(0, -.52, .2):
        cyl(0, 0, 0, .27, .05, steel(), .015)
        cyl(0, 0, .02, .235, .04, plastic('#FFFEFA', .4), .006)
        for i in range(12):
            a = math.tau * i / 12
            box(.19 * math.sin(a), .19 * math.cos(a), .045, .012, .05, .01, rubber(), .001, (0, 0, -math.degrees(a)))
        box(.04, .07, .05, .022, .2, .012, plastic(GREEN), .004, (0, 0, -30))


@prop
def milk_carton(c=GREEN, cap=True):
    card_ = plastic('#FBFAF5', .4)
    box(0, 0, .65, .66, .66, 1.3, card_, .025)
    box(0, 0, .5, .67, .67, .42, plastic(c), .02)
    shape([(-.32, 0), (.32, 0), (.05, .3), (-.05, .3)], .64, card_, .015, z=1.29)
    box(0, 0, 1.64, .09, .64, .16, card_, .015)
    if cap:
        cyl(.2, -.12, 1.47, .11, .1, plastic(c), .02, (0, 46, 0))


@prop
def gallon_jug(c=GREEN, fill='#EAF4FA', level=1):
    """A plastic jug with a moulded handle and a cap."""
    m = plastic(fill, .3)
    lathe(smooth([(0, 0), (.5, .01), (.54, .08), (.54, .85), (.46, 1.12), (.22, 1.38), (.17, 1.46), (.17, 1.56)], 5, False), m)
    tube(smooth([(.2, 0, 1.42), (.52, 0, 1.4), (.62, 0, 1.12), (.54, 0, .72)], 8, False), .075, m)
    cyl(0, 0, 1.6, .2, .15, plastic(c), .03)
    cyl(0, 0, .52, .548, .4, plastic(c, .4), .008)


@prop
def water_bottle(c=WATER, cap=GREEN, h=1.7):
    m = film(c, .4)
    lathe(smooth([(0, .02), (.27, .03), (.3, .1), (.29, .4), (.27, .5), (.3, .6), (.3, 1.05), (.2, 1.28), (.12, 1.38), (.12, 1.46)], 4, False), m)
    lathe([(0, .06), (.265, .06), (.265, 1.02), (0, 1.02)], liquid(c))
    for z in (.3, .42, .7, .82):
        torus(0, 0, z, .295, .014, film('#E6F4FC', .7))
    cyl(0, 0, .72, .31, .26, plastic('#FBFAF5', .4), .008)
    cyl(0, 0, .72, .313, .09, plastic(cap), .004)
    cyl(0, 0, 1.54, .15, .18, plastic(cap), .03)


@prop
def travel_bottle(c='#8FD3AE', cap=GREEN):
    m = plastic(c, .25)
    loft_z(m, ((0, .24, .17), (.05, .28, .2), (.7, .28, .2), (.86, .2, .16), (.92, .1, .1)))
    cyl(0, 0, 1.02, .12, .2, plastic(cap), .025)
    box(0, -.2, .42, .36, .02, .34, paper('#FFFDF6'), .02)


def loft_z(m, rows, n=32, power=3):
    """An upright soft body; each row is (z, half width, half depth)."""
    vs = []
    for z, a, b in rows:
        for i in range(n):
            t = math.tau * i / n
            c, s = math.cos(t), math.sin(t)
            vs.append((a * math.copysign(abs(c) ** (2 / power), c), b * math.copysign(abs(s) ** (2 / power), s), z))
    k = len(rows)
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k - 1) for i in range(n)]
    fs += [tuple(range(n - 1, -1, -1)), tuple((k - 1) * n + i for i in range(n))]
    return _mesh(vs, fs, m, 0, 0, 0, 0, (0, 0, 0), subdivide=1)


@prop
def pint(fill='#E9A23B', foam=True):
    vessel(.31, 1.15, .86, fill, .1)
    if foam:
        cyl(0, 0, 1.03, .385, .12, tex('#FFF9EC', '#F2E6CB', .9, 6, .6, 18), .04)
        for i in range(9):
            a = i * .7
            ball(.25 * math.cos(a), .25 * math.sin(a), 1.1, .1, tex('#FFF9EC', '#F2E6CB', .9, 6, .6, 18))


@prop
def shot_glass(fill='#C97A2B', c=GREEN):
    vessel(.24, .55, .7, fill, .06)
    torus(0, 0, .55, .3, .03, plastic(c))


@prop
def jigger():
    m = steel()
    lathe([(.34, 0), (.36, .02), (.07, .52), (.07, .58), (.3, .98), (.28, .98), (.03, .58), (.03, .52), (.32, 0)], m)
    torus(0, 0, .55, .075, .03, coin_gold())


@prop
def drink_can(c=GREEN):
    m = plastic(c, .2)
    lathe(smooth([(0, .02), (.2, .02), (.27, .1), (.27, .82), (.22, .94), (0, .94)], 3, False), m)
    cyl(0, 0, .5, .273, .3, plastic('#F7F5EE', .3), .004)
    torus(0, 0, .95, .215, .02, steel())
    cyl(0, 0, .935, .21, .02, steel(), .004)
    ball(.05, 0, .955, .07, steel(), (1.4, 1, .2))


@prop
def mason_jar(fill=SOUP, c=GREEN, level=.85):
    lathe(smooth([(0, .03), (.38, .03), (.42, .1), (.42, .95), (.34, 1.1), (.33, 1.2)], 4, False), film('#CFE6EC', .13))
    lathe([(0, .07), (.385, .07), (.385, .95 * level), (0, .95 * level)], liquid(fill))
    cyl(0, 0, 1.22, .37, .2, plastic(c), .03)
    cyl(0, 0, 1.33, .33, .04, coin_gold(), .01)
    box(0, -.41, .55, .46, .03, .36, paper('#FFFDF6'), .02)


@prop
def spice_jar(fill='#C8472B', c=GREEN):
    lathe([(0, .02), (.25, .02), (.27, .06), (.27, .72), (.22, .8)], film('#CFE6EC', .13))
    lathe([(0, .05), (.245, .05), (.245, .56), (0, .6)], tex(fill, _shade(fill, .7), .95, 12, 1, 40))
    cyl(0, 0, .88, .26, .2, plastic(c), .03)


@prop
def ice_cream_tub():
    lathe([(0, .02), (.38, .02), (.48, .72), (0, .72)], plastic('#F8C9D2', .4))
    lathe([(.4, .2), (.445, .2), (.475, .5), (.43, .5)], plastic('#FBFAF5', .4))
    torus(0, 0, .73, .48, .04, plastic('#FBFAF5', .4))
    for x, y, c in ((-.18, -.06, '#F5A9B8'), (.2, -.08, '#FFF1C9'), (.02, .16, '#9A6240')):
        ball(x, y, .82, .26, tex(c, _shade(c, .88), .8, 5, .7, 18))


@prop
def flour_bag(c='#E8D3AE'):
    m = paper(c)
    loft_z(m, ((0, .42, .3), (.06, .47, .34), (.75, .46, .33), (.98, .44, .2), (1.12, .43, .06)))
    box(0, -.02, 1.12, .88, .1, .16, m, .03)
    box(0, -.345, .48, .62, .02, .46, paper('#FFFDF6'), .03)
    for i, (x, z, a) in enumerate(((0, .66, 0), (-.06, .54, 28), (.06, .54, -28), (-.06, .42, 28), (.06, .42, -28))):
        ball(x, -.36, z, .075, tex('#D9A23B'), (.5, .3, 1), (0, a, 0))
    tube([(0, -.36, .3), (0, -.36, .6)], .012, tex('#D9A23B'))


@prop
def butter():
    box(0, 0, .03, 1.1, .62, .06, plastic('#FBFAF5', .25), .03)
    box(-.08, 0, .24, .72, .38, .36, tex('#FBE07A', '#F0CB57', .4, 2, .05, coat=.4), .03)
    box(.42, 0, .22, .07, .38, .34, tex('#FBE07A', '#F0CB57', .4, 2, .05, coat=.4), .02, (0, 24, 0))


@prop
def punch_bowl():
    lathe(smooth([(0, .12), (.3, .12), (.72, .4), (.85, .85)], 6, False), film('#CFE6EC', .15))
    lathe(smooth([(0, .16), (.29, .16), (.68, .42), (.78, .66), (0, .66)], 4, False), liquid('#E5533D'))
    torus(0, 0, .85, .85, .03, film('#CFE6EC', .75))
    cyl(0, 0, .06, .3, .12, film('#CFE6EC', .6), .03)
    for i in range(4):
        a = i * 1.7
        cyl(.42 * math.cos(a), .4 * math.sin(a), .68, .15, .04, tex('#FFB52E', '#F39A2D', .5), .01)
    tube(smooth([(.1, -.1, .62), (.4, -.15, .95), (.8, -.1, 1.4), (.95, -.1, 1.38)], 6, False), .03, steel())


# ---------- Tanks and trade ----------
@prop
def jerry_can(c=GREEN):
    m = plastic(c, .3)
    loft([(-.52, .24, .02, 1.12), (-.46, .28, 0, 1.2), (.32, .28, 0, 1.2), (.52, .24, .02, .98)], m, 7)
    for s in (-1, 1):
        a, b = (-.34, .2), (.3, .9)
        for p, q in ((a, b), ((-.34, .9), (.3, .2))):
            tube([(p[0], s * .285, p[1]), (q[0], s * .285, q[1])], .028, plastic(_shade(c, .82)))
    tube(smooth([(-.36, 0, 1.18), (-.3, 0, 1.38), (.02, 0, 1.38), (.08, 0, 1.18)], 6, False), .055, m)
    cyl(.4, 0, 1.17, .12, .22, rubber(), .03, (0, 38, 0))


@prop
def drum(c=GREEN):
    m = plastic(c, .3)
    cyl(0, 0, .85, .58, 1.66, m, .04)
    for z in (.05, .6, 1.12, 1.66):
        torus(0, 0, z, .58, .04, m)
    cyl(0, 0, 1.67, .52, .04, tex(_shade(c, .85)), .01)
    cyl(.26, -.2, 1.7, .09, .06, steel(), .015)
    cyl(0, 0, .86, .585, .22, plastic('#F7F5EE', .3), .005)
    drop(0, -.6, z=.74, s=.55, c='#2B2F33')


@prop
def keg():
    m = steel()
    lathe(smooth([(0, .1), (.44, .1), (.52, .24), (.56, .7), (.52, 1.16), (.44, 1.3), (0, 1.32)], 5, False), m)
    for z in (.42, .98):
        torus(0, 0, z, .55, .035, m)
    for z in (.05, 1.4):
        lathe([(.4, z - .06), (.44, z - .06), (.44, z + .1), (.4, z + .1)], m, closed=True)
    cyl(0, 0, .7, .575, .16, plastic(GREEN), .02)
    cyl(0, 0, 1.4, .07, .16, rubber(), .02)


@prop
def water_tote(level=.7):
    """A square tank in its cage."""
    box(0, 0, .1, 1.5, 1.2, .16, wood('#B9793F', '#83502A'), .03)
    box(0, 0, .2 + .55 * level, 1.26, .98, 1.1 * level, liquid('#6DBBE8'), .03)
    box(0, 0, .76, 1.34, 1.06, 1.14, film('#E6F2F6', .26), .06)
    for i in range(6):
        for s in (-1, 1):
            tube([(-.7 + i * .28, s * .56, .18), (-.7 + i * .28, s * .56, 1.36)], .018, steel())
            tube([(s * .7, -.56 + i * .224, .18), (s * .7, -.56 + i * .224, 1.36)], .018, steel())
    for z in (.2, .58, .96, 1.36):
        for s in (-1, 1):
            tube([(-.7, s * .56, z), (.7, s * .56, z)], .02, steel())
            tube([(s * .7, -.56, z), (s * .7, .56, z)], .02, steel())
    cyl(0, 0, 1.38, .18, .12, plastic(GREEN), .03)
    cyl(0, -.64, .3, .06, .16, plastic(GREEN), .02, (90, 0, 0))


@prop
def container(c=GREEN):
    m = plastic(c, .4)
    box(0, 0, .7, 2.6, 1.1, 1.3, m, .03)
    for i in range(17):
        for s in (-1, 1):
            box(-1.2 + i * .15, s * .56, .7, .07, .05, 1.14, m, .015)
    for i in range(5):
        box(1.31, -.42 + i * .21, .7, .04, .12, 1.14, m, .015)
    for s in (-1, 1):
        for t in (-1, 1):
            for z in (.08, 1.32):
                box(s * 1.27, t * .52, z, .14, .14, .14, steel(), .02)
    for y in (-.28, -.1, .1, .28):
        cyl(1.35, y, .7, .02, 1.16, steel(), .004)


@prop
def wheelbarrow(load='#8A5A34', c=GREEN):
    tray = plastic(c, .3)
    vs = [(-.55, -.36, .5), (.45, -.36, .42), (.45, .36, .42), (-.55, .36, .5), (-.75, -.52, .98), (.85, -.52, .98), (.85, .52, .98), (-.75, .52, .98)]
    o = _mesh(vs, [(3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], tray, 0, 0, 0, 0, (0, 0, 0), smooth=False)
    o.modifiers.new('t', 'SOLIDIFY').thickness = .04
    heap(0, 0, .9, .78, .5, load)
    cyl(1.0, 0, .3, .3, .14, rubber(), .05, (90, 0, 0))
    cyl(1.0, 0, .3, .14, .16, steel(), .02, (90, 0, 0))
    for s in (-1, 1):
        tube([(1.02, s * .12, .3), (-.3, s * .3, .47), (-1.35, s * .42, .84)], .035, wood())
        tube([(-1.15, s * .4, .78), (-1.45, s * .43, .88)], .055, rubber())
        tube([(-.35, s * .32, .46), (-.5, s * .36, .02)], .03, steel())


def heap(x, y, z, w, h, c, seed=3, grain=.09, n=130):
    """A loose pile: a mound covered with lumps."""
    rnd = random.Random(seed)
    m = [tex(c, _shade(c, .7), .9, 6, .8, 20), tex(_shade(c, 1.15), _shade(c, .85), .9, 6, .8, 20), tex(_shade(c, .82), _shade(c, .6), .9, 6, .8, 20)]
    ball(x, y, z, 1, m[0], (w, w * .62, h))
    for _ in range(n):
        a, r = rnd.uniform(0, math.tau), math.sqrt(rnd.random())
        k = math.sqrt(max(0, 1 - r * r))
        s = grain * rnd.uniform(.6, 1.3)
        box(x + w * r * math.cos(a), y + w * .62 * r * math.sin(a), z + h * k, s * 1.5, s, s * .7, rnd.choice(m), s * .25, (rnd.uniform(-40, 40), rnd.uniform(-40, 40), rnd.uniform(0, 180)))


# ---------- Speed, pressure, power ----------
@prop
def tyre(c=None):
    """A car wheel facing the camera."""
    k, m = rubber('#2A2E32'), steel()
    profile = [(.42, -.2), (.66, -.21), (.76, -.14), (.79, 0), (.76, .14), (.66, .21), (.42, .2)]
    with group(0, 0, .8, (90, 0, 0)):
        lathe(smooth(profile, 4, False), k)
        for i in range(40):
            with group(rot=(0, 0, i * 9)):
                for z, a in ((-.07, 18), (.07, -18)):
                    box(.782, 0, z, .03, .055, .11, k, .008, (a, 0, 0))
        cyl(0, 0, 0, .46, .3, tex(_shade('#CDD3D8', .7), metal=.6, rough=.3), .02)
        torus(0, 0, .17, .44, .035, m)
        for i in range(5):
            with group(rot=(0, 0, i * 72)):
                box(.24, 0, .17, .42, .13, .06, m, .025)
        cyl(0, 0, .19, .11, .06, plastic(c or GREEN), .015)


@prop
def dial(c=GREEN, needle=40, r=.6, stem=True):
    """A pressure gauge on its brass stem."""
    if stem:
        cyl(0, 0, .16, .1, .34, coin_gold(), .02)
        cyl(0, 0, .06, .17, .12, coin_gold(), .02, v=6)
    z = r + (.3 if stem else 0)
    disc(0, 0, z, r, .3, steel(), .05)
    disc(0, -.13, z, r * .88, .06, plastic('#FFFEFA', .4), .01)
    for i in range(28):
        a = math.radians(-135 + i * 10)
        l = .13 if i % 3 == 0 else .07
        box(r * .74 * math.sin(a), -.17, z + r * .74 * math.cos(a), .022 * r / .6, .012, l * r, rubber(), .002, (0, math.degrees(a), 0))
    for i in range(9):
        a = math.radians(45 + i * 10)
        box(r * .57 * math.sin(a), -.168, z + r * .57 * math.cos(a), .12 * r, .01, .06 * r, plastic(c), .003, (0, math.degrees(a), 0))
    a = math.radians(needle)
    box(r * .24 * math.sin(a), -.185, z + r * .24 * math.cos(a), .05 * r, .02, .62 * r, plastic(RED), .01, (0, needle, 0))
    disc(0, -.2, z, .08 * r, .05, rubber(), .01)


@prop
def windsock(c=GREEN):
    cyl(0, 0, 1.1, .035, 2.2, steel(), .005)
    cyl(0, 0, .05, .22, .1, stone(), .02)
    n = 5
    for i in range(n):
        m = tex(c, _shade(c, .85), .8, 5, .3) if i % 2 == 0 else tex('#FBFAF5', '#E8E4D8', .8, 5, .3)
        x0, r0, r1 = .08 + i * .26, .24 - i * .028, .24 - (i + 1) * .028
        with group(x0, 0, 2.05 - i * i * .012, (0, 90 + i * 2.5, 0)):
            lathe([(r0 - .02, 0), (r0, 0), (r1, .27), (r1 - .02, .27)], m, closed=True)
    torus(.08, 0, 2.05, .24, .02, steel(), (0, 90, 0))


@prop
def sailboat(c=GREEN):
    hull, sail = plastic('#FBFAF5', .25), tex('#FFFDF4', '#EDE8D8', .85, 3, .2)
    with group(rot=(0, 10, 0)):
        loft([(-1.0, .3, .12, .5), (-.9, .36, .02, .5), (0, .4, -.05, .48), (.75, .22, .05, .54), (1.15, .03, .36, .6)], hull, 2.6)
        loft([(-1.0, .31, .36, .46), (0, .405, .34, .44), (.75, .23, .4, .5), (1.12, .04, .48, .56)], plastic(c), 2.6)
        box(-.25, 0, .5, 1.1, .5, .05, wood(), .02)
        cyl(.05, 0, 1.55, .03, 2.2, wood(), .004)
        tube([(.05, 0, .72), (-.95, 0, .74)], .025, wood())
        for pts, m in (([(-.02, .8), (-.02, 2.55), (-.92, .8)], sail), ([(.14, .66), (.1, 2.35), (1.05, .66)], tex(c, _shade(c, .85), .8, 4, .2))):
            shape(pts if pts[1][0] < 0 else pts[::-1], .035, m, .01)


@prop
def motorboat(c=GREEN):
    hull = plastic('#FBFAF5', .22)
    loft([(-1.2, .42, .1, .55), (-1.1, .48, .02, .56), (0, .5, 0, .58), (.8, .32, .12, .66), (1.3, .04, .5, .74)], hull, 2.8)
    loft([(-1.2, .43, .3, .42), (0, .51, .3, .43), (.8, .33, .38, .52), (1.26, .06, .56, .66)], plastic(c), 2.8)
    box(-.45, 0, .58, 1.0, .72, .06, wood(), .02)
    for y in (-.18, .18):
        box(-.35, y, .7, .28, .28, .16, leather('#C98B55'), .05)
        box(-.5, y, .86, .1, .28, .32, leather('#C98B55'), .04)
    with group(.12, 0, .62, (0, -32, 0)):
        box(0, 0, .16, .03, .74, .32, film('#BFE0EE', .5), .01)
        tube([(0, -.37, .32), (0, .37, .32)], .02, steel())
    box(-1.28, 0, .6, .24, .26, .44, rubber(), .07)


@prop
def engine(c=GREEN):
    m, dark = steel(), rubber()
    box(0, 0, .62, 1.3, .8, .8, tex('#9DA6AD', '#7C858C', .35, 4, .15, metal=.6), .05)
    box(0, 0, 1.12, 1.2, .62, .28, plastic(c), .08)
    for i in range(4):
        cyl(-.42 + i * .28, 0, 1.3, .07, .14, dark, .02)
        tube(smooth([(-.42 + i * .28, -.38, .86), (-.42 + i * .28, -.62, .8), (-.35 + i * .23, -.66, .48), (0, -.62, .3)], 6, False), .06, tex('#C98F6B', '#9A5F3E', .3, 4, .1, metal=.6))
    box(0, 0, .16, 1.1, .7, .26, dark, .06)
    with group(.72, 0, 0):
        for y, z, r in ((0, .4, .24), (.02, .98, .16), (-.28, .74, .13)):
            cyl(0, y, z, r, .1, m, .02, (0, 90, 0))
            cyl(.04, y, z, r * .4, .1, dark, .02, (0, 90, 0))
        tube([(.02, .24, .42), (.02, .17, 1.0), (.02, 0, 1.15), (.02, -.4, .8), (.02, -.24, .36), (.02, 0, .16), (.02, .24, .42)], .025, dark)
    cyl(-.75, 0, .5, .3, .2, m, .03, (0, 90, 0))


@prop
def motor(c=GREEN):
    """An electric motor with a small fan on its shaft."""
    m = plastic(c, .3)
    cyl(-.2, 0, .68, .5, 1.15, m, .05, (0, 90, 0))
    for i in range(16):
        a = math.tau * i / 16
        box(-.2, .5 * math.cos(a), .68 + .5 * math.sin(a), .95, .03, .1, m, .01, (math.degrees(a) - 90, 0, 0))
    for x in (-.8, .4):
        cyl(x, 0, .68, .54, .1, rubber(), .03, (0, 90, 0))
    box(-.2, 0, .1, 1.0, .95, .12, rubber(), .03)
    box(-.2, 0, 1.24, .42, .36, .2, rubber(), .04)
    cyl(.62, 0, .68, .07, .5, steel(), .01, (0, 90, 0))
    for i in range(4):
        with group(.82, 0, .68, (i * 90, 0, 0)):
            box(0, 0, .3, .05, .26, .5, steel(), .02, (0, 0, 28))
    cyl(.84, 0, .68, .13, .16, plastic(RED), .03, (0, 90, 0))


@prop
def barrel_scale():
    """A platform scale for heavy loads; the platform is at z = .22."""
    box(0, 0, .12, 2.6, 1.6, .2, steel(), .04)
    for i in range(12):
        box(-1.15 + i * .21, 0, .225, .12, 1.4, .015, rubber('#59636B'), .003)
    cyl(1.45, .5, .85, .05, 1.5, steel(), .01)
    box(1.45, .44, 1.65, .72, .16, .46, plastic(GREEN), .06)
    box(1.45, .35, 1.66, .54, .03, .26, pane('#29463B'), .015)
    box(1.45, .33, 1.66, .36, .01, .1, tex('#8CF0B4', glow=.5), .005)


# ---------- Laboratory and electricity ----------
@prop
def flask(fill='#38C172', level=.45):
    lathe(smooth([(0, .03), (.5, .04), (.52, .12), (.16, .95), (.15, 1.3), (.19, 1.34)], 4, False), film('#CFE6EC', .15))
    lathe([(0, .07), (.47, .07), (.485, .13), (.485 - .36 * level * .9, .13 + .82 * level), (0, .13 + .82 * level)], liquid(fill))
    torus(0, 0, 1.34, .18, .03, film('#CFE6EC', .75))
    marks(.4, .3, .55, 3, DARK)
    for x, z in ((-.1, .3), (.12, .38), (.02, .24)):
        ball(x, -.3, z, .035, film('#FFFFFF', .7))


@prop
def cylinder(fill=GREEN, level=.6, h=1.6):
    vessel(.2, h, level, fill, 0)
    cyl(0, 0, .04, .36, .08, plastic(GREEN), .02, v=6)
    marks(.205, h * .15, h * .9, 13, DARK)


@prop
def beaker(fill=WATER, level=.6):
    vessel(.44, 1.05, level, fill, 0)
    marks(.45, .25, .85, 5, DARK, long=2)


@prop
def syringe(fill=GREEN):
    """Lying on the floor, pointing left."""
    with group(z=.24):
        cyl(0, 0, 0, .2, 1.2, film('#DCECF2', .32), .02, (0, 90, 0))
        cyl(-.2, 0, 0, .17, .75, liquid(fill), .01, (0, 90, 0))
        cyl(.22, 0, 0, .18, .1, rubber(), .02, (0, 90, 0))
        cyl(.66, 0, 0, .05, .85, plastic('#FBFAF5', .3), .01, (0, 90, 0))
        cyl(1.08, 0, 0, .19, .05, plastic('#FBFAF5', .3), .015, (0, 90, 0))
        box(.6, 0, 0, .06, .62, .2, plastic('#FBFAF5', .3), .02)
        cyl(-.68, 0, 0, .07, .18, plastic(GREEN), .02, (0, 90, 0))
        for i in range(8):
            box(-.48 + i * .13, -.2, .04, .014, .012, .12 if i % 2 == 0 else .07, rubber(), .002)


@prop
def multimeter(c=YELLOW):
    with group(rot=(-12, 0, 0)):
        shape(rounded(.95, 1.7, .14, 0, .85), .3, plastic(c, .35), .06)
        box(0, -.15, 1.32, .74, .05, .42, rubber(), .03)
        box(0, -.175, 1.32, .62, .02, .3, pane('#CFE3D4'), .015)
        box(.06, -.19, 1.32, .36, .01, .12, tex('#30463B'), .01)
        disc(0, -.17, .72, .26, .07, rubber(), .02)
        box(0, -.22, .76, .06, .05, .36, plastic('#FBFAF5', .3), .015, (0, 35, 0))
        for i, k in enumerate((RED, DARK)):
            disc(-.2 + i * .4, -.17, .22, .08, .05, plastic(k), .015)
    for i, k in enumerate((RED, DARK)):
        s = -1 if i == 0 else 1
        tube(smooth([(s * .2, -.2, .2), (s * .3, -.55, .12), (s * .85, -.6, .05), (s * 1.0, -.2, .3), (s * .92, -.1, .55)], 8, False), .03, plastic(k))
        tube([(s * .92, -.1, .55), (s * .84, -.1, .95)], .055, plastic(k))
        tube([(s * .84, -.1, .95), (s * .81, -.1, 1.12)], .015, steel())


@prop
def battery_cell(c=GREEN, h=1.5):
    """A single round cell, standing."""
    cyl(0, 0, h * .36, .36, h * .72, rubber('#2B2F33'), .03)
    cyl(0, 0, h * .84, .362, h * .26, plastic(c, .2), .03)
    cyl(0, 0, h + .02, .13, .12, steel(), .03)
    bolt(0, -.37, z=h * .12, s=.5)


@prop
def pylon():
    m = steel()
    base, top, h = .55, .14, 2.3
    corner = lambda s, t, k: (s * (base + (top - base) * k), t * (base + (top - base) * k), h * k)
    for s in (-1, 1):
        for t in (-1, 1):
            tube([corner(s, t, 0), corner(s, t, 1)], .028, m)
    for i in range(5):
        a, b = i / 5, (i + 1) / 5
        for s in (-1, 1):
            for p, q in (((s, -1), (s, 1)), ((-1, s), (1, s))):
                tube([corner(*p, a), corner(*q, b)], .013, m)
                tube([corner(*q, a), corner(*p, b)], .013, m)
                tube([corner(*p, b), corner(*q, b)], .013, m)
    for z, w in ((1.55, .85), (2.05, .65)):
        for y in (-.1, .1):
            tube([(-w, 0, z), (0, y, z + .14), (w, 0, z)], .022, m)
            tube([(-w, 0, z), (w, 0, z)], .022, m)
        for s in (-1, 1):
            for k in range(3):
                cyl(s * w, 0, z - .06 - k * .06, .045, .035, plastic(GREEN), .01)


@prop
def lamp(c=GREEN):
    """A desk lamp, lit, looking down to the right."""
    m = plastic(c, .25)
    cyl(-.5, 0, .05, .42, .1, m, .03)
    tube([(-.5, 0, .08), (-.75, 0, .95)], .035, steel())
    tube([(-.75, 0, .95), (.0, 0, 1.6)], .035, steel())
    ball(-.75, 0, .95, .07, m)
    ball(0, 0, 1.6, .07, m)
    with group(.12, 0, 1.56, (0, 145, 0)):
        lathe(smooth([(.08, -.1), (.12, 0), (.38, .4), (.42, .52), (.39, .52), (.34, .4), (.08, .04)], 4, False), m)
        ball(0, 0, .36, .19, tex('#FFF0A8', glow=.9))


@prop
def router():
    box(0, 0, .16, 1.5, .85, .24, plastic('#F7F8F6', .25), .09)
    for s in (-1, 0, 1):
        with group(s * .58, .34, .2, (0, s * 10, 0)):
            cyl(0, 0, .5, .045, 1.0, plastic('#F7F8F6', .25), .02)
    for i in range(5):
        ball(-.3 + i * .15, -.42, .17, .028, tex('#46E08A', glow=.8))


def signal(x, y, z, c=GREEN, n=3, s=1):
    """Wireless waves opening upwards."""
    for i in range(n):
        r = (.18 + i * .17) * s
        tube(arc(x, z, r, r, 45, 135, y, 12), .035 * s, plastic(c))


@prop
def tuning_fork():
    m = steel()
    tube(smooth([(-.2, 0, 2.1), (-.2, 0, 1.15), (-.14, 0, .92), (0, 0, .84), (.14, 0, .92), (.2, 0, 1.15), (.2, 0, 2.1)], 8, False), .07, m)
    cyl(0, 0, .52, .06, .7, m, .01)
    ball(0, 0, .14, .13, m)
    box(0, 0, .07, .9, .5, .14, wood(), .03)


@prop
def radio(c=GREEN):
    box(0, 0, .55, 1.6, .5, .95, wood(), .09)
    box(0, -.25, .55, 1.46, .05, .82, plastic(c, .35), .06)
    disc(-.36, -.28, .55, .3, .05, tex('#EFE2C4', '#D8C69E', .9, 20, 1, 60), .01)
    torus(-.36, -.3, .55, .3, .025, coin_gold(), (90, 0, 0))
    box(.36, -.28, .74, .56, .04, .26, tex('#FFF0C4', glow=.2), .02)
    box(.44, -.31, .74, .02, .02, .24, plastic(RED), .003)
    for x in (.2, .5):
        disc(x, -.3, .34, .1, .08, coin_gold(), .02)
    tube([(.6, .1, 1.0), (1.0, .1, 1.75)], .014, steel())
    tube(smooth([(-.6, 0, 1.0), (-.55, 0, 1.2), (.4, 0, 1.2), (.45, 0, 1.0)], 5, False), .04, leather())


@prop
def rocket(c=GREEN):
    body = plastic('#FBFAF5', .22)
    lathe(smooth([(0, .4), (.26, .4), (.36, .7), (.38, 1.2), (.3, 1.7), (.14, 2.1), (.01, 2.3)], 6, False), body)
    lathe(smooth([(.302, 1.69), (.24, 1.88), (.145, 2.1), (.01, 2.32)], 6, False), plastic(c))
    disc(0, -.36, 1.38, .15, .08, steel(), .02)
    disc(0, -.4, 1.38, .11, .04, pane('#6FB4DE'), .01)
    for a in (-90, 30, 150):
        with group(rot=(0, 0, a)):
            shape([(.3, .85), (.68, .42), (.68, .14), (.26, .46)][::-1], .07, plastic(c), .02)
    cyl(0, 0, .36, .17, .14, steel(), .02, r2=.22)
    lathe(smooth([(.01, -.28), (.12, -.05), (.18, .15), (.15, .3), (0, .32)], 5, False), tex('#FF8A1F', glow=.6))
    lathe(smooth([(.01, -.1), (.07, .05), (.1, .18), (0, .31)], 5, False), tex('#FFE57A', glow=.9))


@prop
def prism():
    """A glass prism splitting a beam into colours."""
    shape([(-.6, 0), (.6, 0), (0, 1.04)], .6, film('#CFEAF5', .5), .02)
    for a, b in (((-.6, 0), (0, 1.04)), ((.6, 0), (0, 1.04)), ((-.6, 0), (.6, 0))):
        tube([(a[0], -.3, a[1]), (b[0], -.3, b[1])], .015, film('#FFFFFF', .8))
    tube([(-1.5, 0, .38), (-.3, 0, .52)], .03, tex('#FFFDF0', glow=.5))
    for i, c in enumerate(('#E8443A', '#F39A2D', '#F6D13B', '#34B35A', '#3C8FE0', '#7C5BD0')):
        z = .7 - i * .16
        shape([(.28, .56 - i * .018), (.28, .53 - i * .018), (1.55, z - .08), (1.55, z + .08)], .08, tex(c, glow=.25), .008)


# ---------- Everyday things ----------
@prop
def lantern():
    red, gold = tex('#E0382C', '#B8241C', .6, 3, .1, glow=.12), coin_gold()
    for i in range(14):
        with group(z=1.1, rot=(0, 0, i * 360 / 14)):
            ball(.0, .3, 0, 1, red, (.17, .42, .52))
    for z in (.56, 1.64):
        cyl(0, 0, z, .3, .12, gold, .03)
    tube([(0, 0, 1.68), (0, 0, 2.05)], .02, gold)
    ball(0, 0, .44, .08, gold)
    for i in range(9):
        a = math.tau * i / 9
        tube([(.04 * math.cos(a), .04 * math.sin(a), .4), (.07 * math.cos(a), .07 * math.sin(a), .0)], .014, tex('#F2B632'))


@prop
def hat(c='#8A6242', band=GREEN):
    felt = tex(c, _shade(c, .75), .95, 6, .5, 60)
    lathe(smooth([(0, .1), (.5, .08), (.78, .06), (1.0, .14), (1.02, .18), (.78, .12), (.56, .14), (.53, .3), (.46, .68), (.36, .76), (0, .66)], 5, False), felt)
    lathe([(.54, .14), (.575, .15), (.55, .32), (.52, .32)], tex(band, _shade(band, .8), .7, 8, .3), closed=True)


@prop
def glasses():
    m = rubber('#5B3A25')
    for s in (-1, 1):
        shape([rounded(.62, .46, .2, s * .4, .28), rounded(.52, .36, .16, s * .4, .28)], .07, m, .02)
        shape(rounded(.52, .36, .16, s * .4, .28), .015, film('#CFEAF5', .35), .003)
        tube(smooth([(s * .7, .02, .36), (s * .72, .5, .36), (s * .7, .85, .3), (s * .66, .95, .12)], 6, False), .03, m)
    tube(smooth([(-.1, 0, .3), (0, 0, .38), (.1, 0, .3)], 5, False), .032, m)


@prop
def dog(c='#D9A05F'):
    """A sitting dog, looking at the camera's right."""
    fur, light, dark = tex(c, _shade(c, .8), .9, 5, .5, 40), tex('#FFF3DD', '#F0DFC0', .9, 5, .5, 40), rubber('#2A2320')
    ball(-.12, 0, .52, .5, fur, (.92, .85, 1.1), (0, 14, 0))
    ball(.1, 0, .62, .38, light, (.75, .8, 1.05))
    for s in (-1, 1):
        cyl(.26, s * .19, .32, .12, .64, fur, .05)
        ball(.34, s * .19, .09, .15, light, (1.3, .95, .65))
        ball(-.24, s * .36, .26, .27, fur, (1.25, .6, .95))
        ball(-.02, s * .42, .09, .13, fur, (1.7, .85, .65))
    with group(.12, 0, 1.28):
        ball(0, 0, 0, .39, fur, (1, .95, .95))
        ball(.33, 0, -.1, .22, light, (1.15, .95, .8))
        ball(.55, 0, -.02, .075, dark, (.9, 1.15, .8))
        for s in (-1, 1):
            ball(.3, s * .17, .1, .052, dark)
            ball(-.05, s * .37, -.02, .2, tex(_shade(c, .62), _shade(c, .48), .9, 5, .5, 40), (.85, .42, 1.55), (s * 10, 0, 0))
    torus(.05, 0, 1.0, .3, .05, plastic(GREEN), (0, 14, 0))
    disc(.34, -.08, .86, .08, .03, coin_gold(), .008)
    tube(smooth([(-.55, 0, .25), (-.78, .05, .45), (-.76, .1, .8)], 6, False), .075, fur)


@prop
def glove(c=GREEN):
    m = tex(c, _shade(c, .75), .9, 8, .7, 50)
    loft_z(m, ((0, .32, .13), (.1, .34, .16), (.5, .38, .17), (.85, .4, .16), (.98, .37, .12)))
    for i, (x, h, a) in enumerate(((-.28, .5, -7), (-.1, .62, -2), (.09, .6, 3), (.27, .48, 8))):
        with group(x, 0, .9, (0, a, 0)):
            cyl(0, 0, h / 2 - .05, .098, h, m, .09)
    with group(.36, 0, .5, (0, 42, 0)):
        cyl(0, 0, .2, .11, .58, m, .1)
    box(0, 0, .09, .76, .34, .2, tex(_shade(c, .7), None, .9, 12, 1, 50), .08)


@prop
def shirt(c='#F7B6C0', trim=WHITE):
    m = tex(c, _shade(c, .85), .9, 5, .4, 70)
    half = [(0, 0), (.48, 0), (.46, .9), (.78, .72), (.92, 1.02), (.5, 1.42), (.2, 1.5), (0, 1.38)]
    shape([(x, z) for x, z in half] + [(-x, z) for x, z in half[::-1][1:-1]], .16, m, .06)
    tube(smooth([(-.2, -.07, 1.48), (0, -.1, 1.34), (.2, -.07, 1.48)], 6, False), .035, tex(trim, None, .9))
    for i in range(3):
        disc(0, -.09, 1.16 - i * .26, .035, .03, tex(trim, None, .5), .008)


@prop
def height_chart():
    box(0, 0, 1.1, .62, .07, 2.2, wood('#D8A564', '#B9824A'), .03)
    for i in range(20):
        w = .3 if i % 5 == 0 else .16
        box(-.3 + w / 2, -.04, .14 + i * .1, w, .02, .022, plastic(GREEN if i % 5 == 0 else DARK), .003)
    box(.12, -.12, 1.45, .56, .2, .06, plastic(RED), .02)


@prop
def reel(c='#6C8FD0', w=1.0):
    """A bolt of cloth lying across, its end hanging down in front."""
    m = tex(c, _shade(c, .84), .9, 6, .5, 80)
    cyl(0, 0, .34, .33, w * 1.6, m, .02, (0, 90, 0))
    for s in (-1, 1):
        for r in (.1, .18, .26):
            torus(s * w * .8, 0, .34, r, .012, tex(_shade(c, .75), None, .9), (0, 90, 0))
        cyl(s * w * .82, 0, .34, .07, .12, wood(), .01, (0, 90, 0))
    for i in range(7):
        box(0, -.34 - i * .13, .035, w * 1.58, .15, .05, m, .015)


@prop
def sofa(c=GREEN):
    m = tex(c, _shade(c, .78), .9, 6, .5, 60)
    box(0, 0, .3, 2.2, .85, .3, m, .08)
    box(0, .36, .75, 2.2, .24, .8, m, .11)
    for s in (-1, 1):
        box(s * 1.1, -.02, .5, .26, .9, .62, m, .11)
        box(s * .5, -.06, .52, .95, .74, .2, m, .08)
        box(s * .5, .22, .85, .88, .16, .5, m, .08, (-10, 0, 0))
        for y in (-.32, .3):
            cyl(s * .98, y, .08, .05, .18, wood(), .01)


@prop
def track(l=3.4, lanes=3):
    clay, line = tex('#CE5B3E', '#A8432C', .9, 9, .7, 60), plastic('#FBFAF5', .5)
    box(0, 0, .04, l, .5 * lanes, .08, clay, .02)
    for i in range(lanes + 1):
        box(0, -.25 * lanes + i * .5, .083, l, .04, .012, line, .002)
    for i in range(2):
        for j in range(lanes * 3):
            if (i + j) % 2:
                box(l * .34 + i * .16, -.25 * lanes + (j + .5) * .5 / 3, .085, .16, .5 / 3, .012, plastic(GREEN), .002)


@prop
def field(fence=True, grid=False):
    """A plot of land: grass and crop rows."""
    box(0, 0, .06, 3.0, 2.2, .12, tex('#79C254', '#4E9A38', .85, 6, .9, 40), .04)
    box(.72, 0, .13, 1.4, 2.0, .06, tex('#8A5F3B', '#64401F', .95, 6, .9, 26), .03)
    for i in range(6):
        for j in range(8):
            bush(.18 + i * .22, -.85 + j * .24, z=.13, r=.075, seed=(i * j) % 3)
    if grid:
        for i in range(5):
            box(-1.4 + i * .7, 0, .19, .035, 2.12, .03, plastic(GREEN), .008)
        for j in range(4):
            box(0, -1.05 + j * .7, .19, 2.84, .035, .03, plastic(GREEN), .008)
    if fence:
        for t in range(9):
            for x, y in ((-1.44 + t * .36, 1.04), (-1.44, -1.04 + t * .26)):
                box(x, y, .3, .06, .06, .44, wood('#C98F55', '#9A6433'), .01)
        for z in (.28, .42):
            box(0, 1.04, z, 2.94, .03, .05, wood('#C98F55', '#9A6433'), .008)
            box(-1.44, 0, z, .03, 2.12, .05, wood('#C98F55', '#9A6433'), .008)


@prop
def bolt_screw(c=None):
    """A hexagon bolt lying down, its head to the left."""
    m = steel()
    with group(z=.24):
        cyl(-.55, 0, 0, .27, .22, m, .03, (0, 90, 0), v=6)
        cyl(.2, 0, 0, .13, 1.3, m, .02, (0, 90, 0))
        for i in range(15):
            torus(-.05 + i * .06, 0, 0, .13, .022, m, (0, 90, 0))
        cyl(.58, 0, 0, .25, .2, plastic(c) if c else coin_gold(), .02, (0, 90, 0), v=6)


@prop
def caliper():
    m = steel()
    box(0, 0, .72, 2.4, .07, .2, m, .015)
    shape([(-1.2, .8), (-1.2, 0), (-1.02, 0), (-.9, .5), (-.9, .8)], .08, m, .015)
    shape([(-.5, .8), (-.5, .5), (-.62, 0), (-.8, 0), (-.8, .8)][::-1], .09, plastic(GREEN), .015)
    box(-.35, -.02, .72, .7, .12, .3, plastic(GREEN), .03)
    box(-.3, -.09, .74, .42, .02, .15, pane('#CFE3D4'), .01)
    for i in range(14):
        box(.12 + i * .075, -.04, .76, .008, .01, .1 if i % 5 == 0 else .06, rubber(), .001)


@prop
def torque_wrench():
    m = steel()
    with group(rot=(0, -24, 0)):
        cyl(.9, 0, .3, .1, 1.5, m, .02, (0, 90, 0))
        cyl(1.75, 0, .3, .14, .7, rubber(), .04, (0, 90, 0))
        torus(2.12, 0, .3, .13, .03, plastic(GREEN), (0, 90, 0))
        ball(0, 0, .3, .24, m, (1.1, .7, 1))
        cyl(0, -.24, .3, .13, .3, m, .02, (90, 0, 0), v=6)
        disc(.42, -.05, .3, .28, .16, plastic('#FFFEFA', .4), .03)
        torus(.42, -.13, .3, .28, .03, plastic(GREEN), (90, 0, 0))
        box(.47, -.15, .37, .03, .02, .22, plastic(RED), .005, (0, 35, 0))


@prop
def crane_hook():
    m = steel()
    cyl(0, 0, 2.0, .025, 1.0, m, .003)
    box(0, 0, 1.35, .34, .22, .4, plastic(YELLOW), .06)
    tube(smooth([(0, 0, 1.15), (0, 0, .95), (.17, 0, .78), (.12, 0, .58), (-.06, 0, .55), (-.16, 0, .7)], 8, False), .06, m)


@prop
def pickup(c=GREEN):
    paint, glass_, chrome = plastic(c, .22), pane('#4A6B86'), steel()
    loft([(-1.7, .6, .34, .92), (-1.62, .64, .28, .95), (.3, .64, .28, .95), (1.4, .6, .28, .88), (1.72, .5, .36, .7)], paint, 5)
    box(-1.0, 0, .96, 1.15, .98, .06, rubber(), .01)
    for s in (-1, 1):
        box(-1.0, s * .56, 1.02, 1.3, .08, .18, paint, .03)
    box(-1.64, 0, 1.02, .08, 1.1, .18, paint, .03)
    loft([(-.38, .52, .9, 1.02), (-.3, .54, .9, 1.44), (.35, .54, .9, 1.44), (.82, .5, .88, .98)], glass_, 4)
    loft([(-.36, .48, 1.4, 1.46), (-.2, .53, 1.42, 1.5), (.3, .53, 1.41, 1.49), (.42, .46, 1.36, 1.42)], paint, 5)
    for s in (-1, 1):
        for x in (-1.0, 1.05):
            cyl(x, s * .56, .34, .34, .24, rubber('#23272B'), .07, (90, 0, 0))
            cyl(x, s * .6, .34, .2, .22, chrome, .03, (90, 0, 0))
        ball(1.6, s * .4, .64, .12, plastic('#FDF7DC', .1), (.7, 1, .7))
        box(.2, s * .655, .72, .14, .03, .035, chrome, .01)
    box(1.72, 0, .4, .08, .9, .1, chrome, .02)


@prop
def hot_tub():
    n = 20
    for i in range(n):
        a = math.tau * i / n
        with group(.98 * math.cos(a), .98 * math.sin(a), .5, (0, 0, math.degrees(a))):
            box(0, 0, 0, .1, .31, 1.0, wood('#B9793F', '#83502A'), .02)
    for z in (.24, .76):
        torus(0, 0, z, 1.05, .022, steel())
    cyl(0, 0, .84, .94, .06, liquid('#58B9E6'), .01)
    torus(0, 0, 1.01, .98, .07, wood('#B9793F', '#83502A'))
    rnd = random.Random(2)
    for i in range(22):
        a, r = rnd.uniform(0, 6.28), rnd.uniform(.1, .8)
        ball(r * math.cos(a), r * math.sin(a), .88, rnd.uniform(.03, .08), film('#FFFFFF', .6))


@prop
def scuba_tank(c=GREEN):
    lathe(smooth([(0, 0), (.36, .01), (.4, .08), (.4, 1.35), (.3, 1.6), (.12, 1.7), (.1, 1.78)], 5, False), plastic(c, .2))
    cyl(0, 0, .06, .43, .14, rubber(), .03)
    cyl(0, 0, .95, .405, .1, plastic('#F7F5EE', .3), .005)
    cyl(0, 0, 1.86, .1, .2, steel(), .02)
    cyl(.18, 0, 1.88, .09, .16, rubber(), .03, (0, 90, 0))
    tube(smooth([(-.08, 0, 1.86), (-.45, -.1, 1.75), (-.62, -.2, 1.1), (-.5, -.4, .7)], 8, False), .035, rubber())
    with group(-.48, -.46, .3):
        dial(0, 0, s=.34, stem=False)


@prop
def spring_scale(c=GREEN):
    """A hanging spring scale; its hook ends at z = 0."""
    tube(smooth([(0, 0, .35), (0, 0, .2), (.09, 0, .1), (.02, 0, 0), (-.08, 0, .07)], 6, False), .028, steel())
    shape(rounded(.44, 1.1, .1, 0, .9), .2, plastic(c, .28), .04)
    box(0, -.1, .92, .2, .04, .78, plastic('#FFFEFA', .4), .02)
    for i in range(9):
        box(.03, -.125, .62 + i * .075, .1 if i % 2 else .14, .01, .014, rubber(), .002)
    box(0, -.13, .8, .2, .02, .035, plastic(RED), .006)
    torus(0, 0, 1.56, .12, .028, steel(), (90, 0, 0))


@prop
def sack(c='#C9A877'):
    m = tex(c, _shade(c, .75), .95, 14, .9, 60)
    loft_z(m, ((0, .42, .34), (.1, .56, .46), (.5, .55, .45), (.82, .3, .26), (.9, .12, .11), (1.0, .2, .17), (1.08, .22, .19)))
    torus(0, 0, .9, .13, .035, tex('#8A5F3B', None, .9, 30, 1))


@prop
def pills():
    for x, y, c, a in ((-.28, .1, GREEN, 20), (.22, .16, ORANGE, -30)):
        with group(x, y, .12, (0, 0, a)):
            cyl(-.09, 0, 0, .11, .2, plastic(c, .15), .02, (0, 90, 0))
            cyl(.09, 0, 0, .11, .2, plastic('#FBFAF5', .15), .02, (0, 90, 0))
            ball(-.18, 0, 0, .11, plastic(c, .15))
            ball(.18, 0, 0, .11, plastic('#FBFAF5', .15))
    cyl(-.02, -.22, .05, .17, .1, plastic('#FBFAF5', .4), .03)


@prop
def weight():
    """A brass calibration weight."""
    cyl(0, 0, .3, .28, .6, coin_gold(), .05)
    cyl(0, 0, .64, .1, .12, coin_gold(), .02)
    ball(0, 0, .76, .15, coin_gold(), (1, 1, .7))


def half(x, y, z, r, m, side, width):
    """The lit part of a moon that faces the camera; width 1 is half of the disc, less is a crescent."""
    a = math.radians(TURN)
    n, k = 16, 24
    vs, fs = [], []
    for j in range(k + 1):
        t = math.pi * j / k
        for i in range(n + 1):
            u = math.pi / 2 * (1 - width + width * i / n)
            p, q, h = side * r * math.sin(t) * math.sin(u), -r * math.sin(t) * math.cos(u), r * math.cos(t)
            vs.append((p * math.cos(a) - q * math.sin(a), p * math.sin(a) + q * math.cos(a), h))
    row = n + 1
    fs = [(j * row + i, j * row + i + 1, (j + 1) * row + i + 1, (j + 1) * row + i) for j in range(k) for i in range(n)]
    return _mesh(vs, fs, m, 0, x, y, z, (0, 0, 0))
