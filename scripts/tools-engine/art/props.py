"""The objects the Toolkit illustrations are made of. See kit.py for the conventions.

No prop carries text, digits, brands, flags, currency signs or faces."""
import math, random
from pathlib import Path
from mathutils import Quaternion
from kit import *
from kit import _mesh, _shade


# ---------- Money ----------
@prop
def coin(r=.34, m=None, core=None):
    m, core = m or coin_gold(), core or coin_core()
    n = 60
    edge = [(r * (1 if i % 2 else .972) * math.cos(math.pi * i / n), r * (1 if i % 2 else .972) * math.sin(math.pi * i / n)) for i in range(2 * n)]
    shape(edge, .105, m, .012, z=.055, flat=True)
    torus(0, 0, .105, r * .86, .02, m)
    cyl(0, 0, .1, r * .76, .02, core, .005)
    shape([(r * (.42 if i % 2 == 0 else .19) * math.sin(math.pi * i / 5), r * (.42 if i % 2 == 0 else .19) * math.cos(math.pi * i / 5)) for i in range(10)], .05, m, .015, z=.115, flat=True)


@prop
def stack(n=4, r=.34, seed=1):
    rnd = random.Random(seed * 31 + n)
    for i in range(n):
        coin(rnd.uniform(-.025, .025), rnd.uniform(-.025, .025), z=i * .112, r=r, rz=rnd.uniform(0, 90))


def stacks(x, y, heights, gap=.78, r=.34):
    for i, n in enumerate(heights):
        stack(x + i * gap, y, n=n, r=r, seed=i + 1)


@prop
def big_coin(r=.6):
    """A coin standing on its edge, its face to the camera."""
    coin(0, r * .16, z=r, r=r / 1.0, s=1, tilt=90, rz=0)


@prop
def banknote(c='#5DB07E', w=1.6, h=.84, n=5):
    """A thin bundle of notes, fanned a little."""
    for i in range(n):
        a = (i - n + 1) * 1.6
        with group(0, .03 * i, 0, (0, -a, 0)):
            box(0, 0, h / 2, w, .018, h, paper(_shade(c, 1.12) if i % 2 else c), .004)
    ink, light = paper(_shade(c, .62)), paper('#E9F5EC')
    for g, m in ((.1, light), (.17, ink)):
        shape([rounded(w - g, h - g, .05, 0, h / 2), rounded(w - g - .035, h - g - .035, .04, 0, h / 2)], .012, m, .002, y=-.012)
    for r in (.29, .245):
        torus(0, -.014, h / 2, h * r, .009, ink, (90, 0, 0))
    disc(0, -.012, h / 2, h * .22, .015, light, .004)
    shape([(h * (.15 if i % 2 == 0 else .07) * math.sin(math.pi * i / 6), h / 2 + h * (.15 if i % 2 == 0 else .07) * math.cos(math.pi * i / 6)) for i in range(12)], .02, ink, .003, y=-.016)
    for s in (-1, 1):
        for q in (-1, 1):
            disc(s * w * .37, -.012, h / 2 + q * h * .26, .055, .016, ink, .004)
        for i in range(4):
            tube([(s * w * .24 + .03 * math.sin(k * 1.2 + i), -.012, h * (.24 + .52 * k / 14)) for k in range(15)], .005, ink)


@prop
def card(c=GREEN, chip=True):
    body, line = tex(c, _shade(c, .8), .22, 1.4, 0, coat=.8), tex('#EEF1F2', metal=.4, rough=.3)
    shape(rounded(1.7, 1.06, .1, 0, .53), .055, body, .015)
    for i in range(5):
        tube([(x, -.029, .53 + .3 * math.sin(x * 1.7 + 1) + (i - 2) * .05) for x in [-.8 + k * .08 for k in range(21)]], .005, tex(_shade(c, 1.25)))
    if chip:
        gold = coin_gold()
        shape(rounded(.3, .24, .05, -.55, .62), .03, gold, .008, y=-.026)
        for z in (.58, .66):
            box(-.55, -.043, z, .28, .006, .008, tex('#8A5A12'), .001)
        for x in (-.61, -.49):
            box(x, -.043, .62, .008, .006, .22, tex('#8A5A12'), .001)
        for i in range(3):
            tube(arc(-.35, .62, .07 + i * .055, .07 + i * .055, -45, 45, -.03), .009, line)
        for i in range(4):
            for k in range(4):
                box(-.66 + i * .36 + k * .068, -.032, .33, .042, .02, .075, line, .008)
        box(-.42, -.03, .15, .56, .014, .045, line, .004)
        shape(rounded(.26, .17, .03, .62, .17), .014, line, .004, y=-.028)


@prop
def piggy(c=PINK):
    loft([(-.86, .3, .62, 1.12), (-.7, .52, .4, 1.38), (-.2, .66, .28, 1.52), (.35, .62, .32, 1.5), (.75, .42, .5, 1.34), (.95, .26, .64, 1.14)], c, 2.2)
    for x in (-.45, .42):
        for y in (-.32, .32):
            cyl(x, y, .22, .15, .44, c, .05)
    cyl(1.02, 0, .88, .2, .2, '#EE8596', .05, (0, 90, 0))
    for y in (-.08, .08):
        ball(1.12, y, .9, .035, DARK)
    for y in (-.3, .3):
        cyl(.52, y, 1.5, .17, .3, '#EE8596', .03, (y * 50, 20, 0), r2=.03)
        ball(.8, y * 1.02, 1.12, .055, DARK)
    tube([(-.86 - .1 * i / 8 - .06 * math.cos(i), .08 * math.sin(i * .8), .92 + .1 * math.sin(i * .8 + 1)) for i in range(12)], .03, '#EE8596')
    box(-.1, 0, 1.52, .5, .09, .06, DARK, .02)


def jar(x, y, layers=6, s=1, lid=True, z=0):
    with group(x, y, z, s=s):
        lathe([(.7, .02), (.9, .06), (.97, .2), (.97, 1.62), (.9, 1.82), (.74, 1.93), (.74, 2.02)], film('#D3ECE6', .2))
        for r, h, w in ((.74, 2.04, .05), (.74, 1.94, .025), (.88, .06, .05)):
            torus(0, 0, h, r, w, film('#C4E4DC', .55))
        for a in (232, 246):
            t = math.radians(a)
            tube([(.965 * math.cos(t), .965 * math.sin(t), .35), (.965 * math.cos(t), .965 * math.sin(t), 1.55)], .02 if a == 246 else .04, film('#FFFFFF', .6))
        if lid:
            cyl(0, 0, 2.14, .8, .26, GREEN, .06)
            cyl(0, 0, 2.3, .68, .08, DEEP, .03)
        rnd = random.Random(5)
        for l in range(layers):
            for q in range(6):
                a = 2 * math.pi * q / 6 + l * .55
                coin(.52 * math.cos(a), .52 * math.sin(a), z=.1 + l * .17 + rnd.uniform(0, .03), r=.36, tilt=rnd.uniform(-16, 16), lean=rnd.uniform(-16, 16))
            coin(0, 0, z=.12 + l * .17, r=.34, tilt=rnd.uniform(-10, 10))


@prop
def money_bag(c='#C99A62'):
    lathe(smooth([(0, .02), (.6, .04), (.8, .35), (.72, .85), (.4, 1.2), (.24, 1.34), (.36, 1.52), (.42, 1.62), (.3, 1.6), (.12, 1.45)], 6, False), mat(c, .7))
    torus(0, 0, 1.34, .25, .055, DEEP)
    disc(0, -.8, .55, .24, .1, coin_gold(), .02)


@prop
def wallet():
    skin, dark, thread = leather(), leather('#6B381D', '#45210F'), tex('#E8C48A')
    for i, c in enumerate(('#5DB07E', '#8FCBA4')):
        box(.02 - i * .06, .05 + i * .06, .8 + i * .05, 1.5, .03, .8, paper(c), .006)
    box(0, .14, .55, 1.7, .09, 1.1, skin, .04)
    box(0, -.02, .47, 1.7, .26, .94, skin, .1)
    stitches([(-.77, .87), (-.77, .08), (.77, .08), (.77, .87), (-.77, .87)], -.153, thread)
    box(.62, -.16, .5, .5, .08, .28, dark, .05)
    disc(.5, -.21, .5, .08, .05, coin_gold(), .02)


@prop
def price_tag(c=GREEN, string=True, h=1.7, w=1.1, mark=None):
    """mark: 'percent' puts a raised percent sign on the tag."""
    card_ = tex(c, _shade(c, .84), .5, 3, .2, 60)
    shape([smooth_corner_tag(w, h), circle(.1, 0, h - .3)], .12, card_, .03)
    if h > 1:
        k = w * .39
        stitches([(-k, .1), (k, .1), (k, h - .62)], -.066, tex('#DDF3E4'))
        stitches([(-k, .1), (-k, h - .62)], -.066, tex('#DDF3E4'))
    torus(0, -.06, h - .3, .13, .035, coin_gold(), (90, 0, 0))
    if mark == 'percent':
        percent(0, -.09, z=.24, s=.5, c=WHITE)
    if string:
        rope = tex('#EBD9B4', '#B99F6D', .9, 30, 1)
        tube(smooth([(0, -.08, h - .3), (.12, -.16, h + .05), (.42, -.05, h + .22), (.6, .1, h + .02)], 8, False), .032, rope)


def smooth_corner_tag(w, h):
    return [(-w / 2, .08), (-w / 2 + .08, 0), (w / 2 - .08, 0), (w / 2, .08), (w / 2, h - .42), (.24, h), (-.24, h), (-w / 2, h - .42)]


@prop
def percent(c=GREEN, h=1.7):
    m = plastic(c, .25)
    for x, z in ((-.42, h * .74), (.42, h * .26)):
        torus(x, 0, z, h * .15, h * .068, m, (90, 0, 0))
    tube([(-.42, 0, .07 * h), (.42, 0, .93 * h)], h * .064, m)


@prop
def envelope(c=CREAM):
    box(0, 0, .5, 1.5, .1, 1.0, c, .03)
    shape([(-.72, .97), (.72, .97), (0, .38)], .05, '#E6D2AE', .015, y=-.06)
    disc(0, -.09, .5, .12, .05, RED, .02)


# ---------- Paper ----------
@prop
def calendar(marks=(), c='#0F9A58', rows=3, ring=None, ring_colour=RED, coins=()):
    """A desk calendar. marks: (row, column) cells shown in colour; ring: a ring around a cell."""
    top, metal, page = plastic(c, .3), steel(), paper('#FFFFFF')
    with group(0, .72, 0, (15, 0, 0)):
        box(0, 0, .82, 1.72, .05, 1.64, cardboard(), .02)
    with group(rot=(-14, 0, 0)):
        for i in range(5):
            box(.004 * (i % 2), .05 - i * .02, .83 - .004 * i, 1.7, .017, 1.62, page, .004)
        box(0, -.02, 1.5, 1.74, .14, .36, top, .04)
        for r in range(rows):
            for q in range(4):
                x, z = -.6 + q * .4, 1.08 - r * .36
                box(x, -.045, z, .29, .025, .24, plastic(c, .35) if (r, q) in marks else tex('#C9D0D5', '#B8C0C6', .5), .02)
        if ring:
            torus(-.6 + ring[1] * .4, -.075, 1.08 - ring[0] * .36, .225, .03, tex(ring_colour, coat=.5), (90, 0, 0))
        for q in (-.55, 0, .55):
            torus(q, .1, 1.7, .15, .032, metal, (0, 90, 0))
            cyl(q, -.095, 1.58, .045, .02, rubber(), .004, (90, 0, 0))


@prop
def sheet(c='#FFFCF4', head=DEEP, lines=6, tick=False, seal=False, w=1.35, h=1.8, stand=-10):
    """A few sheets clipped together."""
    with group(rot=(stand, 0, 0)):
        for i, a in ((2, 3.0), (1, -2.0)):
            box(.02 * i, .03 * i, h / 2, w, .02, h, paper(), .004, (0, a, 0))
        f = .26
        shape([(-w / 2, 0), (w / 2, 0), (w / 2, h - f), (w / 2 - f, h), (-w / 2, h)], .03, paper(c), .006)
        shape([(w / 2 - f, h), (w / 2 - f, h - f), (w / 2, h - f)], .03, paper('#E9DCC2'), .006, y=-.02)
        box(-w * .2, -.022, h * .85, w * .4, .012, .11, plastic(head, .6), .003)
        for i in range(lines):
            box(-.05 if i % 3 else 0, -.022, h * .72 - i * h * .105, w * (.68 if i % 3 else .78), .01, .055, tex('#A9B0B6'), .003)
        if seal:
            disc(w * .27, -.04, h * .16, .17, .05, tex('#C8342B', '#A3241D', .4, 5, .4), .02)
        if tick:
            check(w / 2 - .2, -.12, s=.42, z=.04)


@prop
def report(rows=5, circles=False, ring=RED):
    """A clipboard with a marked sheet."""
    ink, lead = tex('#59616A'), tex('#A9B0B6')
    with group(rot=(-10, 0, 0)):
        box(0, .03, 1.02, 1.62, .08, 2.14, wood('#B9793F', '#83502A'), .05)
        for i, a in ((1, 1.5), (0, 0)):
            box(0, -.02 - .012 * (1 - i), .98, 1.44, .014, 1.94, paper('#FFFEF9'), .003, (0, a, 0))
        box(-.28, -.042, 1.68, .66, .012, .12, plastic(GREEN, .6), .003)
        for i in range(rows):
            z = 1.4 - i * .27
            if circles:
                box(-.5, -.042, z, .16, .01, .06, ink, .003)
                box(-.06, -.042, z, .6, .01, .045, lead, .003)
                disc(.48, -.05, z, .1, .04, plastic(GREEN if i == 2 else '#A9DFBD', .4), .015)
            else:
                box(-.5, -.042, z, .22, .01, .07, ink, .003)
                w = (.7, .5, .8, .4, .6)[i % 5]
                box(.08, -.04, z, .86, .01, .12, tex('#E3E9E5'), .003)
                box(-.35 + w / 2, -.052, z, w, .03, .12, plastic('#6CC08B' if i % 2 else GREEN, .4), .012)
        if circles:
            torus(.48, -.09, 1.4 - 2 * .27, .18, .03, plastic(ring), (90, 0, 0))
        box(0, -.07, 2.0, .66, .1, .16, steel(), .035)
        box(0, -.09, 2.12, .3, .09, .16, steel(), .04)


@prop
def receipt(w=1.0, h=1.65, lines=6, tick=False):
    """A till receipt leaning back a little, its top edge curling."""
    m = paper('#F6E8CC')  # cream: white paper disappears on a white card
    n = 26
    prof = [(.1 * (i / n) + .32 * max(0, (i / n - .8) / .2) ** 2 * .35, h * i / n) for i in range(n + 1)]
    vs = []
    for y, z in prof:
        vs += [(-w / 2, y, z), (w / 2, y, z), (-w / 2, y + .02, z), (w / 2, y + .02, z)]
    fs = []
    for i in range(n):
        a, b = 4 * i, 4 * i + 4
        fs += [(a, a + 1, b + 1, b), (a + 3, a + 2, b + 2, b + 3), (a + 1, a + 3, b + 3, b + 1), (a + 2, a, b, b + 2)]
    fs += [(0, 2, 3, 1), (4 * n, 4 * n + 1, 4 * n + 3, 4 * n + 2)]
    _mesh(vs, fs, m, 0, 0, 0, 0, (0, 0, 0), smooth=False)
    lean = -math.degrees(math.atan(.1 / h))
    with group(rot=(lean, 0, 0)):
        box(-w * .16, -.012, h * .8, w * .46, .012, h * .06, plastic('#0F8F55', .6), .003)
        for i in range(lines):
            z = h * (.68 - i * .095)
            box(-w * .15, -.012, z, w * (.5 if i % 2 == 0 else .42), .01, h * .03, tex('#9AA1A7'), .002)
            box(w * .32, -.012, z, w * .18, .01, h * .03, tex('#59616A'), .002)
        if tick:
            check(w / 2, -.12, s=.42, z=.05)


@prop
def folder(c=GREEN):
    box(0, .12, .72, 1.9, .06, 1.44, DEEP, .03)
    box(-.55, .12, 1.48, .7, .06, .18, DEEP, .03)
    for i, (x, h) in enumerate(((-.2, 1.72), (.25, 1.62))):
        box(x, .03 - i * .04, h / 2, 1.2, .03, h, (PAPER, WHITE)[i], .01)
        for k in range(2):
            box(x, .0 - i * .04, h - .12 - k * .12, .8, .02, .05, GREY, .005)
    box(0, -.14, .56, 1.92, .07, 1.12, c, .04, (8, 0, 0))


@prop
def books(colours=(GREEN, ORANGE, BLUE)):
    for i, c in enumerate(colours):
        with group((-.06, .07, -.02)[i % 3], 0, i * .3, (0, 0, (4, -5, 3)[i % 3])):
            box(.03, 0, .15, 1.6, 1.0, .2, PAPER, .02)
            for z in (.03, .27):
                box(0, 0, z, 1.7, 1.12, .06, c, .025)
            box(-.84, 0, .15, .07, 1.12, .3, c, .03)


@prop
def city_map(route=True):
    for i in range(4):
        with group(-.96 + i * .64, 0, 0, (0, 0, 24 if i % 2 else -24)):
            box(0, 0, .72, .7, .05, 1.44, PAPER if i % 2 else '#EFE3C6', .015)
            box((.08, -.1, .1, -.06)[i], -.03, .9, .3, .02, .34, '#B5DDB0', .01)
            box(0, -.03, .42, .7, .02, .07, SKY, .005)
            box((-.12, .15, -.1, .1)[i], -.032, .72, .06, .02, 1.36, WHITE, .005)


@prop
def notebook_plan():
    """A floor plan drawn on a sheet lying on the floor."""
    box(0, 0, .03, 2.6, 1.9, .06, PAPER, .02)
    with group(z=.09):
        wall = DEEP
        for x, y, sx, sy in ((0, .75, 2.2, .08), (0, -.75, 2.2, .08), (-1.1, 0, .08, 1.58), (1.1, .3, .08, .98), (-.1, .32, .08, .86), (-.65, -.1, .9, .08), (.62, -.1, .55, .08)):
            box(x, y, 0, sx, sy, .1, wall, .015)
        box(-.62, .35, -.03, .8, .7, .03, '#CDEBD6', .01)
        box(.5, .35, -.03, 1.05, .7, .03, '#FBE3B8', .01)
        box(0, -.42, -.03, 2.1, .52, .03, '#D6E8F5', .01)


@prop
def pencil(l=1.4, c=YELLOW):
    with group(z=.09, rot=(0, 90, 0)):
        cyl(0, 0, 0, .09, l, c, .015, v=6)
        cyl(0, 0, l / 2 + .12, .09, .24, '#EFD3A6', .003, r2=.03)
        cyl(0, 0, l / 2 + .25, .032, .08, DARK, 0, r2=.004)
        cyl(0, 0, -l / 2 - .04, .095, .12, steel(), .01)
        cyl(0, 0, -l / 2 - .16, .09, .14, PINK, .03)


@prop
def pen(l=1.3, c=NAVY):
    with group(z=.09, rot=(0, 90, 0)):
        cyl(0, 0, 0, .09, l, c, .02)
        cyl(0, 0, l / 2 + .12, .085, .24, coin_gold(), .01, r2=.02)
        cyl(0, 0, -l * .22, .1, .1, coin_gold(), .015)


@prop
def ticket(c=GREEN, w=1.7, h=.86, plane_mark=False):
    n = [(-w / 2, 0), (w / 2, 0)] + [(w / 2 - .11 * math.sin(math.radians(a)), h / 2 - .11 * math.cos(math.radians(a))) for a in range(0, 181, 15)] + [(w / 2, h), (-w / 2, h)] + [(-w / 2 + .11 * math.sin(math.radians(a)), h / 2 + .11 * math.cos(math.radians(a))) for a in range(0, 181, 15)]
    shape(n, .07, c, .012)
    for i in range(5):
        box(w * .2, -.036, .12 + i * .155, .03, .02, .08, WHITE, .005)
    box(-.22, -.036, h * .62, w * .42, .02, .12, WHITE, .01)
    box(-.32, -.036, h * .32, w * .3, .02, .08, MINT if c != MINT else WHITE, .01)


# ---------- Signs and marks ----------
@prop
def check(c=GREEN, badge=True):
    if badge:
        disc(0, 0, .5, .5, .16, c, .05)
        tube([(-.22, -.1, .5), (-.05, -.1, .33), (.25, -.1, .68)], .06, WHITE)
        for p in ((-.22, -.1, .5), (-.05, -.1, .33), (.25, -.1, .68)):
            ball(*p, .06, WHITE)
    else:
        tube([(-.4, 0, .5), (-.1, 0, .16), (.45, 0, .95)], .12, c)
        for p in ((-.4, 0, .5), (-.1, 0, .16), (.45, 0, .95)):
            ball(*p, .12, c)


@prop
def up_arrow(h=1.7, w=.9, c=GREEN, d=.22):
    shape([(-w * .24, 0), (w * .24, 0), (w * .24, h * .56), (w / 2, h * .56), (0, h), (-w / 2, h * .56), (-w * .24, h * .56)], d, c, .05)


@prop
def plus(c=GREEN, w=.8, t=.26):
    a, b = w / 2, t / 2
    shape([(b, 0), (b, a - b), (a, a - b), (a, a + b), (b, a + b), (b, w), (-b, w), (-b, a + b), (-a, a + b), (-a, a - b), (-b, a - b), (-b, 0)], .2, c, .04)


@prop
def minus(c=RED, w=.8, t=.26):
    box(0, 0, w / 2, w, .2, t, c, .05)


@prop
def equals(c=DARK, w=.6):
    for z in (.2, .5):
        box(0, 0, z, w, .16, .15, c, .04)


@prop
def warning():
    p = [(-.8, .1), (-.72, 0), (.72, 0), (.8, .1), (.08, 1.36), (-.08, 1.36)]
    shape(p, .16, YELLOW, .05)
    shape([(-.07, .5), (.07, .5), (.1, .98), (-.1, .98)], .06, DARK, .02, y=-.09)
    disc(0, -.09, .3, .09, .06, DARK, .02)


@prop
def star(c=GOLD, r=.45):
    shape([(r * (1 if i % 2 == 0 else .48) * math.sin(math.pi * i / 5), r + r * (1 if i % 2 == 0 else .48) * math.cos(math.pi * i / 5)) for i in range(10)], .16, c, .05)


@prop
def bolt(c=YELLOW, h=1.2):
    shape([(a * h, b * h) for a, b in ((-.05, 0), (.3, .56), (.06, .56), (.2, 1), (-.16, 1), (-.32, .42), (-.06, .42))], .18, c, .035)


@prop
def pin(c=RED, h=1.5):
    r = h * .3
    m = tex(c, _shade(c, .86), .25, 2, 0, coat=.6)
    shape([[(0, 0)] + circle(r, 0, h - r, 40, -28, 208), circle(r * .42, 0, h - r)], h * .2, m, h * .055)


@prop
def flag(c=GREEN, h=1.5):
    cyl(0, 0, h / 2, .045, h, mat(WHITE, .3), .01)
    ball(0, 0, h, .075, coin_gold())
    wave = [(x, h - .08 + .05 * math.sin(x * 6)) for x in [i * .09 for i in range(11)]]
    shape(wave + [(x, z - .55) for x, z in reversed(wave)], .07, c, .02, x=.03)


@prop
def sun(r=.55, c=YELLOW, rays=12, z0=None, half=False):
    zc = z0 if z0 is not None else (0 if half else r * 1.75)
    ball(0, 0, zc, r, tex(c, '#FFB21E' if c == YELLOW else None, .3, 1.5, .1, 12, coat=.4, glow=.3))
    for i in range(rays):
        a = 2 * math.pi * i / rays
        if half and math.sin(a) < .05:
            continue
        k = 1.42 if i % 2 else 1.5
        with group(math.cos(a) * r * k, 0, zc + math.sin(a) * r * k, (0, 90 - math.degrees(a), 0)):
            cyl(0, 0, 0, r * .15, r * (.3 if i % 2 else .46), plastic(ORANGE if c == YELLOW else c), r * .03, r2=r * .05)


@prop
def moon(r=.6, c='#F7DC8B'):
    # Outer circle minus a smaller one to its right; `cut` is the angle where they meet, seen from each centre.
    d, inner = r * .5, r * .84
    x = (d * d + r * r - inner * inner) / (2 * d)
    cut, back = math.degrees(math.acos(x / r)), math.degrees(math.atan2(math.sqrt(r * r - x * x), x - d))
    a = circle(r, 0, r, 40, cut + 7, 353 - cut)
    b = circle(inner, d, r, 40, back + 9, 351 - back)[::-1]
    shape(a + b, r * .4, c, r * .06)


@prop
def cloud(c='#E3EFF8', s2=1):
    for x, z, r in ((-.5, .3, .32), (0, .45, .46), (.48, .32, .34), (.05, .24, .3)):
        ball(x, 0, z, r, mat(c, .6), (1, .7, .9))


@prop
def snowflake(c='#7FC4EE', r=.6):
    ice = tex('#A9DCF8', '#6BB6E8', .08, 3, .15, 20, coat=1)
    for i in range(6):
        with group(0, 0, r, (0, i * 60, 0)):
            tube([(0, 0, 0), (0, 0, r)], .05, ice)
            ball(0, 0, r, .068, ice)
            for k, l in ((.4, .24), (.68, .3)):
                for s in (-1, 1):
                    tube([(0, 0, r * k), (s * r * l, 0, r * (k + l * .75))], .036, ice)
                    ball(s * r * l, 0, r * (k + l * .75), .04, ice)
    disc(0, 0, r, .12, .12, ice, .03)


@prop
def wind(c=SKY):
    for z, l, r in ((1.0, 1.0, .24), (.62, 1.35, .2), (.28, .8, .15)):
        s = 1 if z != .28 else -1
        tube([(-.9, 0, z), (l - .9, 0, z)] + [(l - .9 + r * math.sin(math.radians(t)), 0, z + s * r - s * r * math.cos(math.radians(t))) for t in range(10, 250, 10)], .06, c)


@prop
def drop(c='#58AEE6', r=.2):
    lathe(smooth([(0, 0), (r * .7, r * .18), (r, r * .85), (r * .62, r * 1.75), (.012, r * 2.8)], 8, False), mat(c, .12))


@prop
def leaf(c='#3BA64F', l=1.8):
    side = [(l * t, l * .27 * math.sin(math.pi * t ** .8)) for t in [i / 24 for i in range(25)]]
    vein = tex('#B9DE9B')
    with group(rot=(0, -38, 0)):
        shape(side + [(a, -b) for a, b in reversed(side[1:-1])], .09, tex(c, _shade(c, .68), .3, 4, .45, 22, coat=.4), .04)
        tube(smooth([(-.4, .04, -.06), (0, -.05, 0), (l * .5, -.065, .01), (l * .96, -.045, 0)], 6, False), .026, vein)
        for i in range(1, 9):
            for s in (-1, 1):
                x = l * (.06 + i * .09)
                e = l * .235 * math.sin(math.pi * (x / l + .09) ** .8)
                tube(smooth([(x, -.052, 0), (x + .1, -.056, s * e * .5), (x + .25, -.05, s * e)], 4, False), .011, vein)


# ---------- Time ----------
def _hands(r, h, m, y, c=DARK, second=None):
    for a, l, w in ((h, .5, .1), (m, .7, .07)):
        t = math.radians(a)
        box(r * l / 2 * math.sin(t), y, r * l / 2 * math.cos(t), w * r, .035, l * r, c, .012, (0, a, 0))
    disc(0, y - .02, 0, .09 * r, .06, second or RED, .012)


@prop
def clock(r=.95, h=-52, m=60, c='#0F9A58', feet=False, bells=False, inner=False, sector=None):
    zc = r + (.1 if feet or bells else 0)
    rim, face, ink = plastic(c, .25), paper('#FFFFFF'), rubber('#22282D')
    with group(z=zc, rot=(-5, 0, 0)):
        disc(0, .05, 0, r * .96, .4, rim, .1)
        torus(0, -.15, 0, r * .92, r * .085, rim, (90, 0, 0))
        torus(0, -.17, 0, r * .84, r * .022, steel(), (90, 0, 0))
        disc(0, -.13, 0, r * .85, .06, face, .005)
        if sector:
            shape([(0, 0)] + circle(r * .76, 0, 0, 30, *sector), .012, plastic('#7ED3A0', .5), .002, y=-.168)
        for i in range(60 if r > .7 else 12):
            hour = i % (5 if r > .7 else 1) == 0
            a = i * (6 if r > .7 else 30)
            t, l = math.radians(a), (.13 if hour else .05) * r
            box(r * .72 * math.sin(t), -.168, r * .72 * math.cos(t), (.045 if hour else .015) * r, .014, l, ink, .002, (0, a, 0))
        for a, l, w, y in ((h, .44, .075, -.19), (m, .62, .05, -.21)):
            t = math.radians(a)
            box(r * l * .42 * math.sin(t), y, r * l * .42 * math.cos(t), w * r, .02, l * r * 1.16, ink, .008, (0, a, 0))
        disc(0, -.22, 0, .065 * r, .05, plastic(RED), .01)
    if feet or bells:
        for s in (-1, 1):
            cyl(s * r * .55, 0, .13, .07, .32, steel(), .03, (0, s * -22, 0))
    if bells:
        for s in (-1, 1):
            with group(s * r * .62, 0, zc + r * .84, (0, s * 36, 0)):
                ball(0, 0, 0, r * .3, coin_gold(), (1, 1, .72))
                cyl(0, 0, r * .25, .04, .12, steel(), .01)
        cyl(0, 0, zc + r * 1.12, .04, .3, steel(), .01)
        ball(0, 0, zc + r * 1.12 + .16, .08, steel())


@prop
def stopwatch(r=.72, c=GREEN, m=48):
    cyl(0, 0, 2 * r + .14, .11, .26, steel(), .03)
    cyl(0, 0, 2 * r + .3, .2, .15, c, .04)
    with group(r * .78, 0, r * 1.76, (0, 42, 0)):
        cyl(0, 0, .06, .08, .26, steel(), .02)
    with group(z=r):
        disc(0, 0, 0, r, .32, c, .07)
        disc(0, -.16, 0, r * .84, .04, WHITE, .01)
        shape([(0, 0)] + circle(r * .72, 0, 0, 20, 90 - m, 90), .03, MINT, .003, y=-.185)
        for i in range(12):
            t = math.radians(i * 30)
            box(r * .7 * math.sin(t), -.19, r * .7 * math.cos(t), .05, .03, .1, DARK, .008, (0, i * 30, 0))
        t = math.radians(m)
        box(r * .28 * math.sin(t), -.21, r * .28 * math.cos(t), .06, .035, r * .62, RED, .012, (0, m, 0))
        disc(0, -.22, 0, .08, .06, DARK, .012)


@prop
def hourglass(c=WOOD, sand='#E9B54A'):
    for z in (.07, 1.33):
        cyl(0, 0, z, .46, .13, mat(c, .5), .03)
    for a in (40, 160, 280):
        cyl(.37 * math.cos(math.radians(a)), .37 * math.sin(math.radians(a)), .7, .035, 1.2, mat(c, .5), .005)
    p = [(.27, .14), (.3, .25), (.28, .45), (.13, .62), (.05, .7), (.13, .78), (.28, .95), (.3, 1.15), (.27, 1.26)]
    lathe(p + [(r - .025, z) for r, z in reversed(p)], glass(), closed=True)
    lathe([(0, .15), (.24, .15), (.265, .26), (.2, .4), (0, .5)], mat(sand, .7))
    lathe([(0, .72), (.05, .75), (.2, .92), (0, .88)], mat(sand, .7))


@prop
def punch_card():
    with group(rot=(-9, 0, 0)):
        box(0, 0, 1.1, 1.25, .08, 2.2, CREAM, .04)
        box(0, -.02, 1.98, 1.27, .09, .36, DEEP, .04)
        disc(0, -.05, 1.98, .08, .06, WHITE, .01)
        for i in range(5):
            for q in range(3):
                box(-.38 + q * .38, -.05, 1.55 - i * .29, .26, .03, .17, (GREEN if (i * 3 + q) % 4 else MINT) if i < 4 else GREY, .02)


# ---------- Travel ----------
@prop
def airliner(accent='#0F8F55'):
    """Flies to the right, seen from the side."""
    body, paint, window_ = plastic('#F6F7F8', .22), plastic(accent, .28), pane('#23394F')
    loft([(-1.75, .03, .2, .3), (-1.45, .11, .04, .32), (-1.0, .2, -.13, .31), (-.4, .255, -.23, .3), (.7, .255, -.23, .3), (1.15, .225, -.2, .26), (1.42, .15, -.15, .15), (1.56, .05, -.07, .02)], body, 2)
    for s in (-1, 1):
        shape([(.55, s * .12), (-.05, s * .12), (-.72, s * 1.62), (-.5, s * 1.66)], .07, body, .028, z=-.1, flat=True)
        shape([(-.5, s * 1.46), (-.68, s * 1.52), (-.86, s * 1.72), (-.72, s * 1.74)], .09, paint, .03, z=-.06, flat=True)
        shape([(-1.15, s * .04), (-1.48, s * .04), (-1.74, s * .66), (-1.56, s * .68)], .05, body, .02, z=.2, flat=True)
        cyl(.12, s * .66, -.27, .135, .46, body, .05, (0, 90, 0))
        cyl(.35, s * .66, -.27, .115, .03, rubber('#30363C'), .01, (0, 90, 0))
        cyl(.1, s * .66, -.27, .139, .1, paint, .005, (0, 90, 0))
        for i in range(12):
            disc(-.92 + i * .15, s * .249, .09, .032, .03, window_, .008)
        box(-.2, s * .256, -.02, 2.2, .012, .035, paint, .004)
        box(1.24, s * .1, .135, .13, .14, .08, window_, .025, (0, 28, s * 18))
    shape([(-1.05, .24), (-1.5, .24), (-1.84, 1.0), (-1.58, 1.0)], .07, paint, .028)


@prop
def globe(r=.8, stand=True, lon=5):
    """The real continents (Natural Earth, public domain, painted in earth.jpg); lon is the meridian at the front."""
    z = r + (.4 if stand else 0)
    o = ball(0, 0, z, r, WHITE)
    o.data.materials.clear()
    m = bpy.data.materials.new('earth')
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    t = m.node_tree.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(str(Path(__file__).parent / 'earth.jpg'))
    m.node_tree.links.new(t.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value, b.inputs['Coat Weight'].default_value = .32, .4
    o.data.materials.append(m)
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Quaternion((math.cos(math.radians(TURN)), math.sin(math.radians(TURN)), 0), math.radians(24)) @ Quaternion((0, 0, 1), math.radians(TURN - 90 - lon))
    if stand:
        tube(arc(0, z, r * 1.12, r * 1.12, -78, 95), .045, coin_gold())
        cyl(.08, 0, .2, .07, .36, coin_gold(), .02)
        cyl(.08, 0, .06, .45, .12, wood(), .04)


@prop
def suitcase(c='#2FB893', h=1.6, w=1.3, handle=True):
    shell, corner, metal = tex(c, _shade(c, .82), .32, 2, .05, 120, coat=.5), rubber(), steel()
    for s in (-1, 1):
        box(0, s * .17, h / 2 + .17, w, .32, h, shell, .12)
    box(0, 0, h / 2 + .17, w + .01, .05, h + .01, corner, .1)
    for s in (-1, 1):
        for i in range(7):
            box((i - 3) * w * .125, s * .335, h / 2 + .17, .05, .05, h * .8, shell, .024)
        for x in (-1, 1):
            for z in (0, 1):
                ball(x * (w / 2 - .1), s * .24, .27 + z * (h - .2), .135, corner, (1, .85, 1))
    for x in (-1, 1):
        for y in (-1, 1):
            box(x * w * .36, y * .2, .13, .13, .13, .1, corner, .03)
            cyl(x * w * .36, y * .2, .08, .08, .07, rubber('#3E444A'), .02, (0, 90, 0))
        if handle:
            cyl(x * w * .2, .1, h + .5, .032, .72, metal, .005)
    if handle:
        box(0, .1, h + .88, w * .54, .13, .12, corner, .05)
    tube(smooth([(-.2, -.02, h + .17), (-.18, -.02, h + .27), (.18, -.02, h + .27), (.2, -.02, h + .17)], 6, False), .045, corner)
    box(w * .28, -.375, h * .72 + .17, .2, .03, .12, metal, .02)


@prop
def cruise_ship():
    white, blue, glass_ = plastic('#FBFBF8', .3), plastic(NAVY, .25), pane('#4F8DB8')
    shape([(-1.7, .8), (-1.62, .3), (-1.4, .05), (1.2, .05), (1.6, .35), (2.05, .84)], .8, blue, .09)
    shape([(-1.72, .8), (-1.7, .68), (1.86, .68), (2.05, .84)], .83, white, .02)
    shape([(-1.42, .04), (1.22, .04), (1.36, .16), (-1.52, .16)], .82, plastic(RED), .02)
    for q in range(14):
        disc(-1.45 + q * .2, -.4, .47, .045, .04, white, .01)
        disc(-1.45 + q * .2, -.41, .47, .03, .04, glass_, .004)
    for i, (l, x) in enumerate(((2.8, -.12), (2.45, -.2), (1.95, -.26), (1.3, -.34))):
        z, d = .98 + i * .27, .7 - i * .07
        box(x, 0, z, l, d, .25, white, .06)
        box(x, 0, z + .13, l + .06, d + .06, .035, white, .012)
        for q in range(int(l / .2)):
            box(x - l / 2 + .16 + q * .2, -d / 2, z, .12, .03, .13, glass_, .012)
        box(x + l / 2, 0, z + .02, .03, d - .16, .11, glass_, .01)
        for q in range(int(l / .12)):
            box(x - l / 2 + .06 + q * .12, -d / 2 - .025, z + .19, .012, .012, .1, steel(), .001)
        box(x, -d / 2 - .025, z + .24, l, .014, .014, steel(), .002)
    for q in range(5):
        ball(-.95 + q * .36, -.4, .87, .085, plastic(ORANGE), (1.7, .7, .8))
    for x in (-.8, -.25):
        with group(x, 0, 2.02, (0, -8, 0)):
            cyl(0, 0, .1, .17, .5, plastic(RED), .03)
            cyl(0, 0, .3, .176, .13, rubber(), .02)
    cyl(.28, 0, 2.15, .02, .5, white, .004)


@prop
def waves(w=3.6, c='#4FA9E2'):
    for y, z in ((-.62, .26), (.55, .36)):
        n = 60
        top = [(-w / 2 + w * i / n, z + .08 * math.sin(i * 2 * math.pi / 12 + y)) for i in range(n + 1)]
        shape([(w / 2, 0), (-w / 2, 0)] + top, .3, mat(c, .2), .05, y=y)


@prop
def cocktail(c='#F59A3C'):
    lathe([(0, 0), (.32, 0), (.32, .04), (.05, .09), (.04, .62), (.52, 1.3), (.49, 1.3), (.03, .68), (0, .66)], glass('#E8F4F8'))
    lathe([(0, .7), (.03, .7), (.41, 1.2), (0, 1.2)], mat(c, .15))
    cyl(.12, 0, 1.28, .02, 1.1, GREEN, .003, (0, 25, 0))
    disc(-.48, 0, 1.38, .2, .06, YELLOW, .02)


@prop
def tower():
    wall, trim = tex('#F4E7CF', '#DCC8A4', .75, 3, .3, 40), plastic(DEEP)
    box(0, 0, .12, 1.3, 1.0, .24, wall, .03)
    box(0, 0, .26, 1.36, 1.06, .06, trim, .02)
    lathe([(0, .2), (.4, .2), (.29, .6), (.24, 1.5), (.34, 1.66), (0, 1.66)], wall)
    cyl(0, 0, 1.7, .56, .1, trim, .03)
    for i in range(20):
        a = i * math.tau / 20
        cyl(.52 * math.cos(a), .52 * math.sin(a), 1.82, .012, .16, steel(), .002)
    torus(0, 0, 1.9, .52, .016, steel())
    cyl(0, 0, 1.96, .38, .44, pane(), .02, v=12, r2=.5)
    for i in range(12):
        a = i * math.tau / 12
        tube([(.385 * math.cos(a), .385 * math.sin(a), 1.75), (.505 * math.cos(a), .505 * math.sin(a), 2.17)], .022, plastic(WHITE))
    cyl(0, 0, 2.23, .58, .12, trim, .04)
    cyl(0, 0, 2.32, .34, .1, plastic(WHITE), .03)
    cyl(0, 0, 2.62, .025, .6, plastic(RED), .005)
    ball(0, 0, 2.93, .05, plastic(RED))
    torus(.16, 0, 2.45, .1, .02, steel(), (0, 60, 30))
    for a in (-60, 0, 60):
        for z in (.72, 1.05, 1.36):
            t = math.radians(a - 60)
            r = .3 - (z - .5) * .05
            with group(r * math.cos(t), r * math.sin(t), z, (0, 0, a + 30)):
                box(0, 0, 0, .15, .05, .18, plastic(WHITE), .01)
                box(0, -.02, 0, .1, .05, .13, pane(), .005)


@prop
def passport(c='#8E2A45'):
    box(0, 0, .85, 1.2, .16, 1.7, c, .06)
    torus(0, -.09, 1.0, .33, .025, coin_gold(), (90, 0, 0))
    tube([(-.33, -.09, 1.0), (.33, -.09, 1.0)], .018, coin_gold())
    tube(arc(0, 1.0, .16, .33, 0, 360, -.09), .018, coin_gold())
    box(0, -.09, .42, .55, .02, .07, coin_gold(), .01)


@prop
def sizer():
    for x in (-.86, .86):
        for y in (-.5, .5):
            cyl(x, y, 1.0, .06, 2.0, GREEN, .02)
    for z in (.08, 1.96):
        for y in (-.5, .5):
            cyl(0, y, z, .06, 1.72, GREEN, .02, (0, 90, 0))
        for x in (-.86, .86):
            cyl(x, 0, z, .06, 1.0, GREEN, .02, (90, 0, 0))


@prop
def power_bank():
    box(0, 0, .8, .92, .28, 1.6, mat('#2F3B45', .35), .12)
    bolt(0, -.15, s=.55, z=.5, h=1.1)
    for i in range(4):
        disc(-.24 + i * .16, -.14, .24, .045, .04, GREEN if i < 3 else MID, .01)
    box(.18, 0, 1.6, .22, .12, .05, steel(), .01)


@prop
def socket():
    rim = plastic('#CDE8D8', .35)
    box(0, .02, .9, 1.6, .12, 1.6, rim, .05)
    box(0, -.04, .9, 1.36, .12, 1.36, plastic('#F1F2EE'), .06)
    disc(0, -.08, .9, .58, .08, '#DEDDD6', .02)
    disc(0, -.1, .9, .48, .06, '#CFCEC8', .02)
    for s in (-1, 1):
        disc(s * .2, -.13, .9, .075, .04, DARK, .005)


@prop
def adapter():
    box(0, 0, .5, 1.0, .8, 1.0, GREEN, .13)
    disc(0, -.4, .52, .3, .06, WHITE, .02)
    for s in (-1, 1):
        disc(s * .13, -.44, .52, .05, .03, DARK, .004)
        box(s * .2, 0, 1.12, .1, .2, .34, steel(), .02)


@prop
def camera_tripod():
    for a in (-90, 30, 150):
        t = math.radians(a)
        tube([(0, 0, 1.25), (.62 * math.cos(t), .62 * math.sin(t), .05)], .05, DARK)
    cyl(0, 0, 1.28, .14, .16, DARK, .03)
    box(0, 0, 1.72, 1.15, .42, .74, mat('#454C54', .4), .08)
    box(0, 0, 1.92, 1.17, .44, .16, CREAM, .03)
    disc(0, -.32, 1.66, .32, .34, DARK, .04)
    disc(0, -.49, 1.66, .24, .06, mat('#4A7FB8', .08), .02)
    box(.02, 0, 2.15, .4, .3, .16, DARK, .04)


@prop
def skyline(c=('#4F86D9', '#F0A36B', '#8779D9', '#5FB6A6'), dome=False):
    for i, (x, h, w) in enumerate(((-1.25, 1.1, .6), (-.6, 1.65, .62), (.75, 1.35, .6), (1.4, .95, .6))):
        box(x, .2, h / 2, w, .6, h, c[i], .05)
        for r in range(int(h / .32)):
            for s in (-1, 1):
                box(x + s * .14, -.11, .24 + r * .3, .13, .04, .16, '#FCEFC7', .015)
    if dome:
        box(.08, 0, .5, .95, .9, 1.0, CREAM, .05)
        lathe(smooth([(.44, 1.0), (.5, 1.25), (.3, 1.62), (.02, 1.85)], 8, False), DEEP, .08, 0)
        cyl(.08, 0, 1.95, .02, .25, coin_gold(), .003)
        for r in (-1, 1):
            cyl(.08 + r * .66, -.3, .95, .1, 1.9, WHITE, .02)
            lathe([(.15, 1.9), (.15, 1.96), (.09, 2.1), (.005, 2.32)], DEEP, .08 + r * .66, -.3)
        shape([(-.16, 0), (.16, 0), (.16, .38), (0, .6), (-.16, .38)], .05, WALNUT, .015, x=.08, y=-.46)
    else:
        box(.08, .1, .95, .64, .6, 1.9, GREEN, .05)
        for r in range(5):
            for s in (-1, 1):
                box(.08 + s * .15, -.22, .28 + r * .33, .14, .04, .18, '#FCEFC7', .015)


@prop
def hill(w=2.6, h=.9, c='#58B368'):
    ball(0, 0, 0, 1, mat(c, .7), (w / 2, .75, h))


@prop
def mountains():
    for x, y, h, w in ((-.55, .2, 1.8, 1.0), (.55, .35, 1.35, .9)):
        cyl(x, y, h / 2, w, h, mat('#7C8FA5', .7), .04, v=7, r2=.03)
        cyl(x, y, h * .85, w * .37, h * .34, WHITE, .02, v=7, r2=.03)


# ---------- On the road ----------
CAR = [(-1.45, .28), (-1.5, .5), (-1.42, .82), (-1.0, .9), (-.72, 1.28), (.3, 1.3), (.72, .92), (1.35, .78), (1.5, .6), (1.48, .28)]


@prop
def car(c='#E2463A', electric=False):
    """Drives to the right."""
    paint, glass_, trim, chrome = tex(c, _shade(c, .9), .2, 1, 0, coat=.8), pane('#4A6B86'), rubber(), steel()
    loft([(-1.72, .5, .34, .72), (-1.62, .62, .26, .86), (-1.1, .68, .22, .93), (-.3, .7, .2, .93), (.6, .7, .2, .9), (1.25, .66, .22, .8), (1.64, .56, .26, .66), (1.74, .44, .34, .56)], paint, 4)
    loft([(-1.22, .5, .8, .92), (-.86, .56, .8, 1.26), (-.4, .56, .8, 1.36), (.12, .55, .8, 1.33), (.5, .54, .8, 1.08), (.86, .5, .78, .86)], glass_, 3.6)
    loft([(-.98, .46, 1.18, 1.25), (-.75, .52, 1.26, 1.36), (-.35, .53, 1.33, 1.42), (.05, .52, 1.31, 1.4), (.24, .46, 1.22, 1.3)], paint, 4)
    for s in (-1, 1):
        for a, b in (((-1.06, .92), (-.8, 1.29)), ((-.3, .92), (-.3, 1.36))):
            tube([(a[0], s * (.56 if a[0] == b[0] else .5), a[1]), (b[0], s * (.52 if a[0] == b[0] else .45), b[1])], .035, paint)
        for x in (-1.02, 1.04):
            cyl(x, s * .6, .33, .385, .2, trim, .02, (90, 0, 0))
            cyl(x, s * .63, .32, .32, .24, rubber('#23272B'), .07, (90, 0, 0))
            cyl(x, s * .66, .32, .2, .22, chrome, .03, (90, 0, 0))
            for i in range(5):
                a = math.radians(i * 72)
                box(x + .11 * math.cos(a), s * .775, .32 + .11 * math.sin(a), .16, .012, .035, rubber('#5B636B'), .004, (0, -i * 72, 0))
        for x in (-.32, .52):
            box(x, s * .695, .58, .012, .02, .52, trim, .003)
        for x in (-.52, .3):
            box(x, s * .71, .74, .15, .03, .035, chrome, .012)
        box(.62, s * .68, .98, .12, .16, .11, paint, .04)
        ball(1.55, s * .42, .6, .13, plastic('#FDF7DC', .1), (.7, 1, .7))
        box(-1.66, s * .42, .7, .1, .2, .13, plastic('#B3211B', .2), .035)
        box(0, s * .69, .27, 2.0, .04, .07, trim, .015)
    box(1.7, 0, .48, .08, .5, .12, trim, .03)
    box(1.74, 0, .34, .04, .8, .06, trim, .02)
    box(-1.72, 0, .5, .04, .36, .1, paper('#FFFFFF'), .01)


@prop
def road(l=4.2, w=1.5, y0=0):
    asphalt, paint, kerb = tex('#5B6067', '#43484E', .9, 9, .9, 70), tex('#FFFDF3', '#DDD9C8', .7, 12, .2), stone('#C6C1B6')
    box(0, y0, .02, l, w, .1, asphalt, .015)
    for s in (-1, 1):
        box(0, y0 + s * (w / 2 - .13), .073, l, .045, .012, paint, .003)
        n = int(l / .42)
        for i in range(n):
            box(-l / 2 + (i + .5) * l / n, y0 + s * (w / 2 + .05), .05, l / n * .97, .12, .17, kerb, .025)
    n = int(l / .7)
    for i in range(n):
        box(-l / 2 + (i + .5) * l / n, y0, .073, .38, .06, .012, paint, .003)


@prop
def bend(c='#5B636B'):
    """A road curving away from the camera."""
    mid = smooth([(-.45, -1.4), (.12, -.75), (.18, 0), (-.18, .65), (.12, 1.4)], 9, False)
    left, right = [], []
    for i, (a, b) in enumerate(mid):
        a2, b2 = mid[min(i + 1, len(mid) - 1)]
        a1, b1 = mid[max(i - 1, 0)]
        d = Vector((a2 - a1, b2 - b1)).normalized()
        left.append((a - d.y * .38, b + d.x * .38))
        right.append((a + d.y * .38, b - d.x * .38))
    n = len(mid)
    vs = [(a, b, z) for z in (0, .1) for side in (left, right) for a, b in side]
    fs = []
    for i in range(n - 1):
        l0, r0, l1, r1 = i, n + i, 2 * n + i, 3 * n + i
        fs += [(l1, l1 + 1, r1 + 1, r1), (l0, r0, r0 + 1, l0 + 1), (l0, l0 + 1, l1 + 1, l1), (r0, r1, r1 + 1, r0 + 1)]
    fs += [(0, 2 * n, 3 * n, n), (n - 1, 2 * n - 1, 4 * n - 1, 3 * n - 1)]
    _mesh(vs, fs, mat(c, .8), 0, 0, 0, 0, (0, 0, 0), smooth=False)
    for i in range(2, len(mid) - 2, 5):
        a, b = mid[i]
        a2, b2 = mid[i + 1]
        box(a, b, .11, .2, .06, .02, WHITE, .004, (0, 0, math.degrees(math.atan2(b2 - b, a2 - a))))


@prop
def charger_plug(c=GREEN):
    """An electric car plug on its cable, pointing right."""
    shell, grip, metal = plastic(c, .28), rubber(), steel()
    with group(z=.72):
        loft([(-.42, .2, -.2, .22), (-.3, .29, -.28, .3), (.25, .31, -.3, .32), (.36, .27, -.26, .28)], shell, 2.6)
        torus(.3, 0, 0, .29, .035, grip, (0, 90, 0))
        cyl(.46, 0, 0, .25, .26, grip, .03, (0, 90, 0))
        cyl(.585, 0, 0, .2, .04, rubber('#14171A'), .005, (0, 90, 0))
        for i in range(7):
            a = math.tau * i / 6
            y, z = (0, 0) if i == 6 else (.12 * math.cos(a), .12 * math.sin(a))
            cyl(.64, y, z, .038, .14, metal, .012, (0, 90, 0))
        tube(smooth([(-.3, 0, -.02), (-.5, 0, -.2), (-.58, 0, -.5), (-.6, 0, -.6)], 8, False), .15, shell)
        tube(smooth([(-.36, -.02, -.12), (-.5, -.05, -.3), (-.55, -.05, -.52)], 8, False), .115, grip)
        ball(-.02, -.02, .31, .09, grip, (1.5, 1, .5))
        shape([(-.03, .13), (-.13, -.02), (-.02, -.02), (-.05, -.15), (.1, .03), (0, .03), (.05, .13)], .03, plastic(YELLOW), .006, y=-.31)
        tube(smooth([(-.6, 0, -.58), (-.72, 0, -.64), (-1.05, .1, -.64), (-1.3, .4, -.62), (-1.1, .8, -.62)], 10, False), .08, grip)


@prop
def nozzle(c=RED):
    """A fuel pump nozzle, pointing left."""
    shell, grip, metal = plastic(c, .28), rubber(), steel()
    with group(z=.78):
        loft([(-.3, .12, -.12, .12), (-.18, .17, -.18, .18), (.3, .19, -.2, .2), (.55, .15, -.2, .13)], shell, 3)
        tube(smooth([(-.26, 0, 0), (-.58, 0, .03), (-.8, 0, -.1), (-.96, 0, -.4)], 8, False), .085, metal)
        for i in range(5):
            torus(-.3 - i * .035, 0, .008, .092, .018, metal, (0, 90, 0))
        tube(smooth([(.42, 0, -.06), (.56, 0, -.3), (.62, 0, -.56)], 8, False), .125, grip)
        tube(smooth([(.3, 0, -.16), (.1, 0, -.3), (.14, 0, -.54), (.36, 0, -.64), (.6, 0, -.6)], 8, False), .04, shell)
        tube(smooth([(.28, 0, -.16), (.26, 0, -.34), (.36, 0, -.48)], 6, False), .03, metal)
        torus(.63, 0, -.6, .1, .035, metal)
        tube(smooth([(.62, 0, -.58), (.72, 0, -.68), (1.05, .1, -.7), (1.3, .4, -.69), (1.1, .8, -.69)], 10, False), .085, grip)


@prop
def gauge(r=1.0, needle=48, zones=((180, 130, RED), (130, 80, YELLOW), (80, 0, GREEN))):
    """A dial with a half circle scale; needle in degrees from straight up, right is full."""
    disc(0, .02, r, r, .3, DARK, .07)
    disc(0, -.14, r, r * .87, .06, WHITE, .01)
    for a, b, c in zones:
        shape(circle(r * .74, 0, 0, 24, b, a) + circle(r * .54, 0, 0, 24, b, a)[::-1], .04, c, .006, y=-.18, z=r)
    t = math.radians(needle)
    box(r * .3 * math.sin(t), -.22, r + r * .3 * math.cos(t), .07, .04, r * .66, DARK, .015, (0, needle, 0))
    disc(0, -.23, r, .12, .07, RED, .02)
    box(0, -.18, r * .5, r * .5, .04, r * .16, GREY, .02)


@prop
def sneaker(c=GREEN):
    """Points right."""
    outline = smooth([(-1.05, 0), (-.95, -.3), (-.4, -.32), (.2, -.36), (.8, -.4), (1.2, -.18), (1.2, .15), (.8, .36), (.2, .3), (-.4, .3), (-.95, .3)], 6)
    knit, suede, sole, lace = tex(c, _shade(c, .74), .8, 9, .8, 60), leather(_shade(c, .72)), plastic('#FAFAF5', .5), tex('#FFFDF4', '#E6E2D3', .8, 20, .4)
    shape(outline, .24, sole, .08, z=.15, flat=True)
    shape([(a * 1.01, b * 1.02) for a, b in outline], .035, suede, .01, z=.19, flat=True)
    shape([(a * .98, b * .98) for a, b in outline], .08, rubber(), .02, z=.04, flat=True)
    loft([(-1.0, .2, .22, .98), (-.85, .28, .2, 1.12), (-.5, .29, .2, 1.05), (-.15, .29, .2, .92), (.25, .31, .2, .72), (.65, .34, .2, .56), (.98, .3, .2, .47), (1.16, .14, .22, .36)], knit, 2.5)
    loft([(.72, .352, .2, .47), (.92, .335, .2, .43), (1.08, .26, .2, .39), (1.2, .12, .22, .33)], suede, 2.5)
    loft([(-1.06, .16, .22, .8), (-.95, .265, .2, .9), (-.72, .3, .2, .78), (-.62, .298, .2, .6)], suede, 2.5)
    torus(-.62, 0, 1.075, .2, .075, suede, (0, 9, 0))
    ball(-.62, 0, 1.06, .2, rubber('#1E2225'), (1.25, .95, .2), (0, 10, 0))
    loft([(-.3, .1, .98, 1.2), (-.18, .13, .9, 1.12), (.2, .13, .72, .86), (.52, .11, .58, .7)], suede, 2.5)
    for i in range(5):
        x, z = -.2 + i * .165, 1.0 - i * .085
        for s in (-1, 1):
            tube([(x, s * .23, z - .11), (x + .1, -s * .02, z + .06 - i * .008)], .028, lace)
            ball(x, s * .235, z - .11, .035, steel())
    for s in (-1, 1):
        tube(smooth([(-.24, 0, 1.12), (-.3, s * .16, 1.2), (-.14, s * .3, 1.08), (-.2, s * .05, 1.1)], 6, False), .025, lace)
    stitches([(-.82, .5), (-.5, .74), (-.18, .66), (.2, .36), (.62, .36)], -.315, lace)


@prop
def road_sign(c=GREEN, h=1.9, arrow_mark=True):
    cyl(0, .06, h / 2, .06, h, steel(), .01)
    shape(rounded(1.7, .85, .12, 0, h - .35), .1, c, .025)
    shape([rounded(1.56, .71, .08, 0, h - .35), rounded(1.48, .63, .07, 0, h - .35)], .03, WHITE, .004, y=-.05)
    if arrow_mark:
        arrow([(-.42, -.09, h - .35), (.25, -.09, h - .35)], .06, WHITE)


# ---------- Home ----------
@prop
def house(garden=True, coarse=False):
    """About 3 wide with its garden. coarse: fewer tiles, for a small house in a scene."""
    wall, trim = tex('#F6E6C6', '#EBD5AC', .75, 3, .25, 60), plastic('#FBFAF5', .45)
    if garden:
        box(0, 0, .06, 3.1, 2.7, .12, tex('#79C254', '#4E9A38', .8, 7, .8, 50), .05)
        box(0, -1.06, .13, .62, .62, .05, stone('#D9CDB8'), .02)
    box(0, 0, .2, 1.98, 1.68, .18, stone('#B9AE9E'), .02)
    box(0, 0, .92, 1.86, 1.56, 1.4, wall, .02)
    shape([(-.93, 0), (.93, 0), (0, .98)], 1.54, wall, .01, z=1.6)
    with group(z=2.7):
        for side in (-1, 1):
            tiled_slope(1.62, 1.98, math.degrees(math.atan2(.98, .93)), side, *((5, 6) if coarse else (9, 10)))
    for j in range(9):
        cyl(0, -.88 + j * .22, 2.76, .085, .23, tex('#C94532', '#A93224', .5, 2, .15), .02, (90, 0, 0))
    box(.52, .42, 2.6, .34, .34, .8, tex('#C98F6B', '#A66C4A', .8, 8, .5), .02)
    box(.52, .42, 3.02, .44, .44, .09, trim, .02)
    cyl(.52, .42, 3.1, .1, .14, tex('#B5553A', '#8E3E28'), .01)
    box(0, -.8, .72, .6, .08, 1.06, trim, .02)
    box(0, -.83, .7, .48, .07, .98, wood(), .015)
    for x in (-.11, .11):
        for z, h in ((.46, .34), (.88, .3)):
            box(x, -.87, z, .15, .03, h, wood(), .02)
    ball(.18, -.9, .68, .03, coin_gold())
    box(0, -1.0, .17, .74, .4, .1, stone(), .02)
    box(0, -1.02, 1.36, .86, .42, .06, tex('#C94532', '#A93224', .5, 2, .15), .02, (14, 0, 0))
    window(-.6, -.79, z=1.0)
    window(.6, -.79, z=1.0)
    window(0, -.79, z=1.95, w=.34, h=.38)
    window(.94, -.35, 90, z=1.0)
    window(.94, .38, 90, z=1.0)
    if garden:
        for i, (x, y, r) in enumerate(((-1.12, -.98, .3), (-.72, -1.06, .24), (.68, -1.08, .25), (1.2, -1.0, .3), (1.28, -.4, .26), (1.3, .2, .3), (-1.3, -.4, .28))):
            bush(x, y, z=.1, r=r, seed=i)
        tree(-1.2, .75, s=1.25, seed=9)


@prop
def apartments(c='#6E8FD0', floors=5):
    h = floors * .42 + .2
    box(0, 0, h / 2, 1.5, 1.1, h, c, .06)
    box(0, 0, h + .04, 1.62, 1.2, .12, NAVY, .03)
    for f in range(floors):
        for q in range(3):
            if f == 0 and q == 1:
                box(0, -.56, .3, .34, .06, .56, WALNUT, .02)
            else:
                box(-.46 + q * .46, -.56, .36 + f * .42, .26, .06, .27, '#FCEFC7', .02)


@prop
def door_open(c=GREEN):
    trim, leaf_ = plastic('#FBFAF5', .45), plastic(c, .35)
    for x in (-.66, .66):
        box(x, 0, 1.2, .18, .26, 2.4, trim, .03)
        box(x, -.13, 1.2, .07, .05, 2.36, trim, .012)
    box(0, 0, 2.46, 1.62, .28, .18, trim, .03)
    box(0, -.04, 2.58, 1.74, .36, .07, trim, .02)
    box(0, .12, 1.2, 1.16, .03, 2.36, tex('#FFE9B5', '#FFDF96', .8, glow=.35), .005)
    with group(.56, -.1, .06, (0, 0, 62)):
        box(-.55, 0, 1.12, 1.1, .1, 2.24, leaf_, .02)
        for z, h in ((.5, .66), (1.55, 1.0)):
            for x in (-.8, -.3):
                box(x, -.045, z, .38, .05, h, plastic(DEEP), .02)
                box(x, -.062, z, .28, .05, h - .1, leaf_, .025)
        cyl(-.99, -.07, 1.02, .07, .03, coin_gold(), .01, (90, 0, 0))
        ball(-.99, -.14, 1.02, .075, coin_gold())
        box(-.99, -.055, .86, .05, .02, .1, coin_gold(), .008)
    box(0, -.05, .03, 1.66, .5, .08, stone(), .02)
    box(.0, -.78, .03, 1.1, .66, .06, tex('#B98A55', '#8E6234', .95, 14, 1, 60), .03)


@prop
def key(c=None, l=1.5):
    m = c or tex('#F2B632', '#D08A12', .2, 3, .06, metal=.8)
    torus(0, 0, l - .32, .27, .08, m, (90, 0, 0))
    torus(0, 0, l - .32, .15, .03, m, (90, 0, 0))
    for i in range(4):
        a = math.tau * i / 4
        tube([(.15 * math.cos(a), 0, l - .32 + .15 * math.sin(a)), (.27 * math.cos(a), 0, l - .32 + .27 * math.sin(a))], .035, m)
    cyl(0, 0, (l - .55) / 2, .07, l - .55, m, .02)
    for z in (.04, l - .62, l - .74):
        torus(0, 0, z, .075, .035, m)
    shape([(0, .1), (.3, .1), (.3, .24), (.22, .24), (.22, .3), (.3, .3), (.3, .46), (.18, .46), (.18, .38), (0, .38)], .09, m, .018)


@prop
def bulb(on=True):
    glow_ = tex('#FFD95F' if on else '#E8EEF2', '#FFC02E' if on else '#D3DCE2', .06, 1.2, 0, coat=1, glow=.45 if on else 0)
    lathe(smooth([(.24, .5), (.27, .72), (.52, 1.1), (.55, 1.45), (.36, 1.78), (.02, 1.9)], 8, False), glow_)
    n = 60
    tube([(.225 * math.cos(i * math.tau / 15), .225 * math.sin(i * math.tau / 15), .12 + i * .38 / n) for i in range(n + 1)], .035, steel())
    cyl(0, 0, .3, .215, .42, steel(), .02)
    cyl(0, 0, .5, .25, .06, steel(), .02)
    lathe([(0, 0), (.07, 0), (.17, .1), (0, .1)], rubber())


@prop
def plug(c=WHITE):
    """A mains plug, pins up."""
    for s in (-1, 1):
        cyl(s * .17, 0, 1.12, .055, .5, steel(), .02)
    cyl(0, 0, .72, .38, .45, c, .1)
    lathe([(.38, .55), (.2, .22), (.1, .12), (0, .12)], c)
    tube(smooth([(0, 0, .16), (.02, 0, .08), (.4, -.1, .07), (.85, .1, .07), (1.2, .4, .07)], 8, False), .06, DARK)


@prop
def carton(sx=1, sy=.8, sz=.8, c=CARD):
    box(0, 0, sz / 2, sx, sy, sz, mat(c, .6), .035)
    box(0, 0, sz / 2, .15, sy + .012, sz + .012, mat('#EBCB9A', .5), .01)


@prop
def crate():
    """A pet travel crate."""
    box(0, 0, .3, 1.9, 1.3, .6, mat('#D8DDE0', .4), .1)
    box(0, 0, 1.0, 1.84, 1.26, .8, GREEN, .16)
    box(-.05, -.6, .78, 1.15, .1, .95, DARK, .06)
    for i in range(6):
        cyl(-.5 + i * .18, -.68, .78, .025, .88, steel(), .004)
    for z in (.55, 1.0):
        cyl(-.05, -.68, z, .025, 1.05, steel(), .004, (0, 90, 0))
    tube([(-.3, 0, 1.4), (-.3, 0, 1.62), (.3, 0, 1.62), (.3, 0, 1.4)], .06, DEEP)


@prop
def tape(c=YELLOW, l=1.6, out=True):
    """A tape measure with its blade out to the left, on the floor."""
    disc(0, 0, .5, .5, .42, c, .1)
    box(-.22, 0, .24, .56, .44, .48, c, .08)
    disc(0, -.24, .5, .3, .05, DARK, .02)
    if out:
        box(-.4 - l / 2, 0, .06, l, .26, .035, '#FFE27A', .008)
        for i in range(int(l / .12)):
            box(-.55 - i * .12, -.08 if i % 4 else -.04, .082, .018, .09 if i % 4 else .17, .008, DARK, 0)
        box(-.42 - l, 0, .1, .05, .28, .16, steel(), .015)


@prop
def soft_tape(c=GREEN, turns=1.8):
    """A tailor's tape measure curled on the floor, its end running to the left."""
    pts = []
    for i in range(70):
        a = 2 * math.pi * turns * i / 69
        r = .34 + .4 * i / 69
        pts.append((r * math.cos(a), r * math.sin(a)))
    n = pts[-1]
    pts += smooth([n, (n[0] - .5, n[1] - .5), (n[0] - 1.2, n[1] - .55), (n[0] - 1.8, n[1] - .3)], 10, False)[1:]
    vs, fs = [], []
    for i, (a, b) in enumerate(pts):
        a2, b2 = pts[min(i + 1, len(pts) - 1)]
        a1, b1 = pts[max(i - 1, 0)]
        d = Vector((a2 - a1, b2 - b1)).normalized() * .02
        for sx, h in ((1, 0), (1, .34), (-1, .34), (-1, 0)):
            vs.append((a - d.y * sx, b + d.x * sx, h + .02))
    for i in range(len(pts) - 1):
        fs += [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for j in range(4)]
    _mesh(vs, fs, c, 0, 0, 0, 0, (0, 0, 0), smooth=False)
    for i in range(4, len(pts), 5):
        a, b = pts[i]
        a2, b2 = pts[i - 1]
        ang = math.degrees(math.atan2(b2 - b, a2 - a))
        box(a, b, .28, .025, .055, .13, WHITE, 0, (0, 0, ang))


@prop
def paint_tin(c='#6CC08B'):
    metal, wet = steel(), tex(c, _shade(c, .95), .08, 1, 0, coat=1)
    cyl(0, 0, .62, .62, 1.24, metal, .03)
    cyl(0, 0, .58, .632, .74, paper('#FFFDF6'), .01)
    cyl(0, 0, .5, .637, .34, plastic(c), .01)
    for z in (.04, 1.2):
        torus(0, 0, z, .62, .035, metal)
    torus(0, 0, 1.25, .56, .045, metal)
    cyl(0, 0, 1.19, .54, .06, wet, .01)
    for s in (-1, 1):
        ball(s * .63, 0, .98, .09, metal, (.5, 1, 1))
    tube(arc(0, .98, .7, .78, 180, 360, -.12), .024, metal)
    cyl(0, -.12, .2, .05, .3, wood(), .02, (0, 90, 0))
    for x, l, r in ((-.1, .5, .06), (.08, .34, .05), (.22, .62, .07), (.36, .28, .045)):
        y = -math.sqrt(.65 ** 2 - x * x)
        tube([(x, y + .02, 1.28), (x, y, 1.24), (x, y, 1.24 - l)], r, wet)
        ball(x, y, 1.24 - l, r * 1.25, wet)


@prop
def roller(c='#6CC08B'):
    fleece = tex(c, _shade(c, .72), .9, 14, 1, 45)
    cyl(0, 0, 1.7, .24, 1.1, fleece, .09, (0, 90, 0))
    for s in (-1, 1):
        cyl(s * .55, 0, 1.7, .1, .05, rubber(), .015, (0, 90, 0))
    tube(smooth([(.55, 0, 1.7), (.76, 0, 1.68), (.76, 0, 1.32), (.05, 0, 1.12), (0, 0, .85)], 6, False), .036, steel())
    lathe([(0, 0), (.09, 0), (.12, .06), (.1, .3), (.13, .62), (.09, .84), (.06, .9), (0, .9)], plastic(ORANGE))
    for i in range(6):
        torus(0, 0, .2 + i * .07, .11, .012, rubber())


@prop
def half_wall(c='#8ED3A8'):
    box(0, 0, 1.15, 2.7, .16, 2.3, tex('#F6F3EA', '#E6E0D0', .85, 4, .35, 50), .03)
    edge = [(.15 + .13 * math.sin(i * 1.4), .3 + i * 1.98 / 24) for i in range(25)]
    shape([(-1.33, .28)] + edge + [(-1.33, 2.28)], .03, tex(c, _shade(c, .9), .5, 3, .5, 26, stretch=(1, 1, .4)), .01, y=-.085)
    box(0, -.12, .14, 2.7, .1, .28, plastic(WHITE), .025)
    box(0, -.15, .03, 2.7, .12, .06, plastic(WHITE), .02)


@prop
def tiles(n=4, m=3):
    rnd = random.Random(6)
    box(0, 0, .04, n * .66 + .1, m * .66 + .1, .08, stone('#BDB6A8'), .02)
    looks = [tex(c, d, .16, s, .02, 30, coat=.7) for c, d, s in (('#F7EBD3', '#DDC49B', 3), ('#EFDCBB', '#CFAF80', 4), ('#FBF2E0', '#E3CDA6', 2.5))]
    for i in range(n):
        for j in range(m):
            if (i, j) != (n - 1, 0):
                box((i - (n - 1) / 2) * .66, (j - (m - 1) / 2) * .66, .12, .61, .61, .1, rnd.choice(looks), .022, (0, 0, rnd.choice((0, 90, 180))))
    with group((n - 1) / 2 * .66 + .12, -(m - 1) / 2 * .66 - .1, .42, (22, 14, 6)):
        box(0, 0, 0, .61, .61, .1, tex('#2A9E63', '#16703F', .14, 4, .02, coat=.8), .022)


@prop
def scissors(c=RED):
    """Open scissors standing on their handles."""
    for s in (-1, 1):
        with group(0, -.03 * s, .95, (0, s * 17, 0)):
            shape([(-.07, -.1), (.07, -.1), (.05, .8), (-.02, .95), (-.07, .8)], .05, steel(), .012)
            box(0, 0, -.25, .1, .06, .4, c, .02)
            torus(s * .04, 0, -.66, .22, .065, c, (90, 0, 0))
    disc(0, -.07, .95, .07, .06, coin_gold(), .015)


# ---------- Work, study, celebration ----------
@prop
def briefcase():
    skin, dark, thread, brass = leather(), leather('#5E3019', '#3B1C0D'), tex('#E8C48A'), coin_gold()
    box(0, 0, .65, 1.7, .5, 1.24, skin, .12)
    shape([(-.86, 1.24), (.86, 1.24), (.86, .74), (.6, .52), (-.6, .52), (-.86, .74)], .06, skin, .025, y=-.26)
    stitches([(-.79, 1.16), (-.79, .77), (-.57, .59), (.57, .59), (.79, .77), (.79, 1.16)], -.297, thread)
    for s in (-1, 1):
        box(s * .48, -.29, .66, .19, .06, .56, dark, .025)
        box(s * .48, -.33, .5, .25, .05, .2, brass, .03)
        box(s * .48, -.36, .5, .11, .04, .1, steel(), .015)
        box(s * .3, 0, 1.29, .12, .2, .07, brass, .02)
        for z in (.12, 1.18):
            ball(s * .78, -.2, z, .1, brass, (1, 1, .8))
    tube(smooth([(-.3, 0, 1.3), (-.28, 0, 1.5), (.28, 0, 1.5), (.3, 0, 1.3)], 8, False), .06, dark)


@prop
def balance(left=0, right=0):
    """A balance; left, right: how far each pan hangs below level. Pans are at x = -1.15 and 1.15; pan height is balance_pan(side drop)."""
    cyl(0, .1, .07, .62, .14, DEEP, .04)
    cyl(0, .1, .12 + 1.05, .08, 2.1, GREEN, .02)
    tube([(-1.15, .1, 2.15 - left), (0, .1, 2.2), (1.15, .1, 2.15 - right)], .065, GREEN)
    ball(0, .1, 2.26, .14, coin_gold())
    for x, d in ((-1.15, left), (1.15, right)):
        top = 2.15 - d
        ball(x, .1, top, .075, coin_gold())
        for a in (90, 210, 330):
            t = math.radians(a)
            tube([(x, .1, top), (x + .62 * math.cos(t), .1 + .5 * math.sin(t), top - 1.25)], .014, coin_gold())
        lathe([(0, 0), (.45, .02), (.72, .12), (.74, .16), (.7, .16), (.44, .06), (0, .05)], coin_gold(), x, .1, top - 1.38)


def pan(side, drop=0):
    """Position (x, y, z) of the surface of a pan of balance()."""
    return side * 1.15, .1, 2.15 - drop - 1.33


@prop
def grad_cap(c=NAVY):
    lathe([(.5, 0), (.52, .05), (.5, .4), (0, .4)], c)
    box(0, 0, .46, 1.35, 1.35, .09, c, .02, (0, 0, 45))
    ball(0, 0, .52, .06, GREEN)
    tube([(0, 0, .53), (.72, -.32, .52), (.74, -.34, .12)], .025, GREEN)
    cyl(.74, -.34, .02, .07, .28, GREEN, .01, r2=.03)


@prop
def apple(c=RED):
    lathe(smooth([(0, .06), (.2, 0), (.42, .25), (.45, .52), (.28, .72), (.08, .66), (0, .6)], 6, False), mat(c, .25))
    cyl(.02, 0, .76, .025, .26, WALNUT, .005, (0, 12, 0))
    ball(.16, 0, .84, .13, GREEN, (1, .5, .3), (0, -25, 0))


@prop
def gift(c=GREEN):
    box(0, 0, .58, 1.5, 1.2, 1.16, c, .05)
    box(0, 0, 1.22, 1.64, 1.34, .26, c, .05)
    box(0, 0, .66, .26, 1.24, 1.34, GOLD, .02)
    box(0, 0, 1.23, .27, 1.37, .28, GOLD, .03)
    for s in (-1, 1):
        with group(s * .28, 0, 1.52, (0, s * 28, 0)):
            torus(0, 0, 0, .22, .075, GOLD, (90, 0, 0))
    ball(0, 0, 1.45, .13, GOLD)


@prop
def pie(share=.35, c=MINT, on=GREEN, r=.6):
    a = 360 * share
    shape([(0, 0)] + circle(r, 0, 0, 40, 90, 450 - a), .2, c, .03, z=r)
    d = math.radians(90 - a / 2)
    shape([(0, 0)] + circle(r, 0, 0, 24, 90 - a, 90), .2, on, .03, x=.1 * math.cos(d), z=r + .1 * math.sin(d), y=-.04)


@prop
def umbrella(c=GREEN):
    n = 8
    with group(z=2.35, rot=(0, 12, 0)):
        prof = smooth([(1.25, 0), (1.05, .28), (.6, .56), (.01, .7)], 6, False)
        for q in range(n):
            vs, fs = [], []
            k, w = len(prof), 6
            for i in range(w + 1):
                t = 2 * math.pi * (q + i / w) / n
                dip = -.07 * math.sin(math.pi * i / w)
                vs += [(r * math.cos(t), r * math.sin(t), z + dip * (1 - j / k)) for j, (r, z) in enumerate(prof)]
            for i in range(w):
                fs += [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) for j in range(k - 1)]

            _mesh(vs, fs, c if q % 2 else WHITE, 0, 0, 0, 0, (0, 0, 0))
        cyl(0, 0, -.85, .05, 3.0, WOOD, .01)
        ball(0, 0, .75, .08, WOOD)
    ball(-.42, 0, 0, .7, mat('#F1D79B', .9), (1.2, .9, .3))


@prop
def cake(tiers=1, candle=True, cut=False, c=PINK):
    r = .85
    z = 0
    cyl(0, 0, .04, 1.05, .08, WHITE, .02)
    for i in range(tiers):
        if cut:
            for q in range(4):
                t = math.radians(45 + 90 * q)
                o = .09 if q != 3 else .3
                with group(o * math.cos(t), o * math.sin(t), .08, (0, 0, 90 * q)):
                    for h, m in ((0, '#E8B878'), (.24, WHITE), (.32, '#E8B878'), (.56, c)):
                        shape([(0, 0)] + circle(r, 0, 0, 18, 0, 90), .24 if m == '#E8B878' else .1 if m == WHITE else .14, m, .02, z=h + .1, flat=True)
        else:
            cyl(0, 0, z + .4, r, .66, '#FBE7C6', .05)
            cyl(0, 0, z + .7, r * 1.02, .16, c, .06)
            for q in range(12):
                t = 2 * math.pi * q / 12
                ball(r * 1.0 * math.cos(t), r * 1.0 * math.sin(t), z + .6, .1, c, (1, 1, 1.5 if q % 2 else 2.1))
            for q in range(8):
                t = 2 * math.pi * q / 8
                ball(r * .74 * math.cos(t), r * .74 * math.sin(t), z + .82, .09, WHITE)
        z += .7
        r *= .66
    if candle:
        cyl(0, 0, z + .36, .06, .5, GREEN, .01)
        ball(0, 0, z + .74, .08, mat('#FFB02E', .4, 0, .8), (1, 1, 1.7))


@prop
def basket(c=GREEN):
    """A shopping basket with groceries."""
    m = plastic(c, .35)
    for i, z in enumerate((.1, .26, .42, .58, .76)):
        w, d = 1.5 + i * .08, .9 + i * .05
        for s in (-1, 1):
            box(0, s * d / 2, z, w + .05, .06, .09 if i < 4 else .15, m, .025)
            box(s * w / 2, 0, z, .06, d, .09 if i < 4 else .15, m, .025)
    for i in range(11):
        for s in (-1, 1):
            box(-.7 + i * .14, s * .5, .42, .045, .06, .72, m, .018, (s * -7, 0, 0))
    box(0, 0, .05, 1.5, .9, .06, plastic(DEEP), .02)
    milk = plastic('#FBFAF5', .4)
    box(-.48, .1, .8, .4, .34, 1.0, milk, .03)
    box(-.48, .1, .8, .41, .35, .36, plastic('#4FA3DC'), .02)
    shape([(-.2, 0), (.2, 0), (.03, .2), (-.03, .2)], .34, milk, .012, x=-.48, y=.1, z=1.3)
    for x, y, r, a in ((.05, -.12, .23, '#D93B33'), (.43, -.16, .22, '#E4572F')):
        ball(x, y, .85, r, tex(a, '#A8201F' if a == '#D93B33' else '#D98A1E', .2, 2, 0, coat=.7), (1, 1, .92))
        tube([(x, y, 1.03), (x + .03, y, 1.12)], .016, wood())
        ball(x + .1, y, 1.11, .08, tex('#4FA63F'), (1.2, .6, .18), (0, -20, 0))
    crust = tex('#D9954A', '#A8621F', .75, 5, .7, 20)
    with group(.3, .25, 1.05, (0, 22, 0)):
        ball(0, 0, 0, 1, crust, (.13, .13, .72))
        for i in range(4):
            box(0, -.11, -.1 + i * .17, .17, .05, .035, tex('#F3D9A4', rough=.8), .015, (0, 28, 0))
    for i in range(5):
        a = i * 1.26
        ball(.68 + .1 * math.cos(a), .12 + .1 * math.sin(a), .95 + .05 * (i % 2), .16, tex('#6CBF4B', '#3C8F31', .6, 6, .6, 16), (1, 1, 1.2))
    for s in (-1, 1):
        ball(s * .9, 0, .8, .08, plastic(DEEP))
    tube(smooth([(-.9, 0, .8), (-.8, 0, 1.4), (-.4, 0, 1.62), (.4, 0, 1.62), (.8, 0, 1.4), (.9, 0, .8)], 8, False), .05, plastic(DEEP))
    tube([(-.36, 0, 1.62), (.36, 0, 1.62)], .075, rubber())


@prop
def plant(h=1.3, leaves=5, coins=False):
    tube(smooth([(0, 0, 0), (.05, 0, h * .4), (-.03, 0, h * .75), (.02, 0, h)], 8, False), .045, tex('#5BA83A'))
    m, vein = tex('#4DB848', '#2C8A35', .3, 4, .4, 16, coat=.5), tex('#BFE59B')
    for i in range(leaves + 2):
        a = i * 137.5
        z = h * (.32 + .68 * i / (leaves + 1))
        l = .62 - .045 * i
        with group(0, 0, z, (0, 0, a)):
            with group(rot=(35 if a % 360 > 180 else -35, -30 - i * 5, 0)):
                vs = []
                for t in (k / 14 for k in range(15)):
                    half = l * (.42 * math.sin(math.pi * t ** .75) + .004)
                    vs += [(l * t, q * half, (.3 * abs(q)) * half - .35 * (l * t) ** 2) for q in (-1, -.5, 0, .5, 1)]
                fs = [(k * 5 + q, k * 5 + 5 + q, k * 5 + 6 + q, k * 5 + 1 + q) for k in range(14) for q in range(4)]
                o = _mesh(vs, fs, m, 0, 0, 0, 0, (0, 0, 0), smooth=True)
                thick = o.modifiers.new('t', 'SOLIDIFY')
                thick.thickness = .025
                tube([(l * t, 0, .03 - .35 * (l * t) ** 2) for t in (0, .25, .5, .75, .95)], .012, vein)


@prop
def bars(heights=(.6, .95, 1.35, 1.8), c=GREEN, w=.36, gap=.48):
    for i, h in enumerate(heights):
        box((i - (len(heights) - 1) / 2) * gap, 0, h / 2, w, w, h, c if i == len(heights) - 1 else MINT, .05)


@prop
def line_chart(pts=((0, .3), (.5, .7), (1, .6), (1.6, 1.4)), c=GREEN, w=2.0, h=1.7, tip=True):
    """A chart pinned to a wooden board, its line raised above the paper."""
    box(0, .02, h / 2, w + .22, .12, h + .22, wood('#B9793F', '#83502A'), .04)
    box(0, -.055, h / 2, w, .03, h, paper('#FFFEF9'), .008)
    grid = tex('#C3D3CA')
    for i in range(1, 7):
        box(0, -.073, h * i / 7, w - .12, .008, .012, grid, .001)
    for i in range(1, 9):
        box(-w / 2 + w * i / 9, -.073, h / 2, .012, .008, h - .12, grid, .001)
    k = (w - .4) / max(p[0] for p in pts)
    line = [(-w / 2 + .2 + a * k, -.15, b) for a, b in pts]
    shape([(line[0][0], .08)] + [(p[0], p[2]) for p in line] + [(line[-1][0], .08)], .035, plastic('#A9DFBD', .5), .008, y=-.085)
    (arrow if tip else tube)(line, .06, plastic(c))
    for p in line[:-1] if tip else line:
        ball(*p, .1, plastic(c))
    for s in (-1, 1):
        ball(s * (w / 2 - .1), -.1, h - .08, .06, plastic(RED, .2))


@prop
def calculator(c=DARK):
    with group(rot=(-14, 0, 0)):
        box(0, 0, .8, 1.15, .16, 1.6, c, .09)
        box(0, -.08, 1.3, .92, .04, .34, '#BFE3C8', .02)
        for r in range(4):
            for q in range(4):
                box(-.36 + q * .24, -.1, .94 - r * .24, .18, .06, .17, GREEN if q == 3 else WHITE if r < 4 else GREY, .03)


@prop
def padlock(c=GOLD):
    box(0, 0, .36, .82, .36, .68, mat(c, .3, .35), .1)
    tube([(-.24, 0, .6), (-.24, 0, .95)] + arc(0, .95, .24, .24, 180, 0, 0, 16) + [(.24, 0, .6)], .075, steel())
    disc(0, -.185, .42, .085, .03, DARK, .005)
    box(0, -.185, .28, .07, .03, .22, DARK, .01)


@prop
def vault():
    box(0, 0, 1.1, 2.1, .9, 2.0, mat('#7E8B98', .4), .1)
    disc(0, -.48, 1.1, .82, .2, steel(), .05)
    torus(0, -.58, 1.1, .7, .04, MID, (90, 0, 0))
    for i in range(3):
        a = math.radians(i * 60 + 30)
        tube([(-.4 * math.cos(a), -.68, 1.1 - .4 * math.sin(a)), (.4 * math.cos(a), -.68, 1.1 + .4 * math.sin(a))], .05, coin_gold())
    torus(0, -.68, 1.1, .3, .05, coin_gold(), (90, 0, 0))
    disc(0, -.7, 1.1, .11, .14, coin_gold(), .03)
    for s in (-1, 1):
        box(s * .75, 0, .06, .3, .8, .12, DARK, .03)


@prop
def magnifier(c=GREEN):
    with group(z=1.25, rot=(0, -38, 0)):
        torus(0, 0, 0, .58, .09, c, (90, 0, 0))
        disc(0, 0, 0, .54, .05, glass('#E3F3FA'), .02)
        cyl(0, 0, -.72, .07, .26, steel(), .01)
        cyl(0, 0, -1.12, .12, .66, WALNUT, .05)


@prop
def frame_photo():
    with group(rot=(-12, 0, 0)):
        shape([rounded(1.5, 1.2, .06, 0, .6), rounded(1.2, .9, .03, 0, .6)], .14, WOOD, .03)
        box(0, .02, .6, 1.24, .03, .94, '#CFE6F5', .005)
        for x, r, h, c in ((-.3, .13, .34, BLUE), (0, .13, .4, GREEN), (.28, .1, .24, ORANGE)):
            ball(x, -.03, .3 + h, r, '#E9B78E', (1, .4, 1))
            ball(x, -.03, .22, .2 if r > .11 else .15, c, (1, .3, 1.2))


@prop
def stamp(c=RED):
    box(0, 0, .12, .8, .55, .24, DARK, .04)
    lathe(smooth([(.3, .24), (.16, .4), (.13, .62), (.27, .9), (.2, 1.12), (.01, 1.2)], 6, False), mat(c, .35))


@prop
def rocking_chair(c=WOOD):
    m = mat(c, .5)
    for y in (-.42, .42):
        tube(arc(0, 1.65, 1.6, 1.6, 238, 304, y), .05, m)
        for x, z1 in ((-.42, .8), (.42, 1.15)):
            cyl(x, y, .45 + (z1 - .8) / 2, .05, .8 + (z1 - .8), m, .01)
        cyl(0, y, 1.14, .05, 1.0, m, .02, (0, 90, 0))
    box(0, 0, .75, 1.0, .95, .1, m, .04)
    box(.05, 0, .84, .85, .8, .12, GREEN, .05)
    with group(-.45, 0, .75, (0, -12, 0)):
        for y in (-.4, .4):
            cyl(0, y, .65, .05, 1.35, m, .01)
        for y in (-.2, 0, .2):
            cyl(0, y, .65, .03, 1.2, m, .005)
        box(0, 0, 1.28, .09, .95, .2, m, .04)


@prop
def shop():
    box(0, .1, .85, 2.2, 1.0, 1.7, CREAM, .04)
    box(-.35, -.42, .82, 1.15, .06, .8, mat(SKY, .15), .02)
    box(.7, -.42, .62, .5, .06, 1.15, DEEP, .02)
    for i in range(7):
        with group(-.99 + i * .33, -.62, 1.5, (32, 0, 0)):
            box(0, 0, 0, .33, .7, .07, GREEN if i % 2 == 0 else WHITE, .02)
            cyl(0, -.34, 0, .165, .07, GREEN if i % 2 == 0 else WHITE, .02)
    box(0, .1, 1.78, 2.34, 1.12, .16, DEEP, .04)


@prop
def chalkboard():
    for x in (-.8, .8):
        box(x, .1, .75, .09, .09, 1.6, WOOD, .02)
    shape([rounded(1.8, 1.25, .06, 0, 1.05), rounded(1.6, 1.05, .03, 0, 1.05)], .12, WOOD, .025)
    box(0, .02, 1.05, 1.62, .04, 1.08, '#2E5A46', .01)
    tube([(-.65, -.05, .72), (.65, -.05, 1.42)], .03, '#9BE3B5')
    tube([(-.65, -.05, .98), (.65, -.05, 1.12)], .025, YELLOW)


@prop
def van(c=GREEN):
    shape([(-1.5, .3), (.55, .3), (.55, 1.65), (-1.5, 1.65)], 1.16, WHITE, .08)
    box(-.48, 0, .62, 2.06, 1.18, .2, c, .03)
    shape(smooth([(.5, .3), (.5, 1.42), (.95, 1.42), (1.3, .92), (1.5, .82), (1.52, .3)], 2), 1.12, mat(c, .28), .09)
    shape([(.72, .92), (.72, 1.28), (.94, 1.28), (1.18, .92)], 1.16, mat('#35506B', .12), .02)
    for x in (-.92, .98):
        for y in (-.52, .52):
            cyl(x, y, .32, .32, .22, DARK, .06, (90, 0, 0))
            cyl(x, y * 1.02, .32, .17, .23, steel(), .03, (90, 0, 0))
    box(1.5, -.34, .6, .08, .2, .14, mat('#FFF3C4', .2), .04)


@prop
def person(c=GREEN, h=1.0):
    """A plain game-piece figure."""
    lathe(smooth([(.3 * h, 0), (.3 * h, .08 * h), (.2 * h, .3 * h), (.13 * h, .68 * h), (.02, .74 * h)], 6, False), c)
    ball(0, 0, .86 * h, .19 * h, c)


# ---------- Wear and measure ----------
@prop
def ruler(l=2.6, c=WHITE, w=.5, tick=GREEN):
    """A ruler flat on the floor."""
    box(0, 0, .04, l, w, .08, c, .02)
    n = int(l / .13)
    for i in range(1, n):
        k = .3 if i % 5 == 0 else .16
        box(-l / 2 + i * l / n, -w / 2 + k / 2 + .02, .084, .025, k, .01, tick if i % 5 == 0 else MID, 0)


@prop
def folding_ruler(c=YELLOW):
    p = [(-1.2, .1), (-.75, 1.25), (-.2, .1), (.35, 1.25), (.9, .1)]
    for i in range(4):
        (a, b), (c1, d) = p[i], p[i + 1]
        l = math.hypot(c1 - a, d - b)
        with group((a + c1) / 2, .04 * (-1) ** i, (b + d) / 2, (0, math.degrees(math.atan2(c1 - a, d - b)), 0)):
            box(0, 0, 0, .2, .07, l + .2, c if i % 2 else '#F6D27C', .03)
            for q in range(int(l / .14)):
                box(-.05, -.04, -l / 2 + .1 + q * .14, .08 if q % 3 else .13, .01, .02, DARK, 0)
    for i, (a, b) in enumerate(p[1:-1]):
        disc(a, -.07, b, .07, .06, steel(), .015)


@prop
def shirt(c='#F7B6C0', trim=WHITE):
    s = [(-.42, 0), (.42, 0), (.44, .85), (.72, .68), (.92, 1.0), (.42, 1.42), (.2, 1.46), (.1, 1.36), (-.1, 1.36), (-.2, 1.46), (-.42, 1.42), (-.92, 1.0), (-.72, .68), (-.44, .85)]
    shape(s, .22, c, .08)
    box(0, -.11, .3, .84, .03, .09, trim, .01)


@prop
def folded(c=MINT, n=3):
    for i in range(n):
        box(0, 0, .11 + i * .21, 1.2 - i * .04, .85, .2, (c, CREAM, PINK)[i % 3], .09)


@prop
def ring_sizer():
    """A jeweller's stepped ring stick on a wooden foot."""
    lathe([(0, 0), (.56, 0), (.58, .1), (.5, .2), (.3, .24), (.26, .34), (0, .34)], wood('#9A5F33', '#653A1C'))
    metal = steel()
    lathe([(0, .3), (.33, .3), (.1, 2.2), (.06, 2.28), (0, 2.3)], metal)
    for i in range(13):
        z = .46 + i * .13
        torus(0, 0, z, .33 - (z - .3) * .121, .007, rubber())
    torus(0, 0, 1.0, .3, .062, coin_gold(), (6, 0, 0))


@prop
def gold_ring(r=.55, stone=False):
    gold = tex('#F6BE3E', '#E29A1B', .14, 2, 0, metal=.85)
    torus(0, 0, r + .06, r, .08, gold, (90, 0, 0))
    if stone:
        z = 2 * r + .2
        cyl(0, 0, z - .03, .06, .12, gold, .01, v=20, r2=.15)
        gem = tex('#D8F1FC', '#8CCDEB', .03, 7, 0, coat=1)
        cyl(0, 0, z + .1, .02, .2, gem, .002, v=8, r2=.25)
        cyl(0, 0, z + .25, .25, .1, gem, .002, v=8, r2=.16)
        for a in (45, 135, 225, 315):
            t = math.radians(a)
            tube([(.1 * math.cos(t), .1 * math.sin(t), z), (.235 * math.cos(t), .235 * math.sin(t), z + .24)], .022, gold)


@prop
def thermometer(level=.62, c=GREEN, h=2.1):
    """An outdoor thermometer on a wooden board, leaning back a little."""
    red, ink = tex(c, _shade(c, .8), .1, 1, 0, coat=.8), rubber()
    with group(rot=(-4, 0, 0)):
        shape(rounded(.74, h, .16, 0, h / 2), .12, wood('#B9793F', '#83502A'), .035)
        shape(rounded(.58, h - .16, .12, 0, h / 2), .05, plastic('#FFFEFA', .4), .012, y=-.07)
        ball(0, -.15, .34, .16, red)
        cyl(0, -.14, .3 + (h - .62) / 2, .062, h - .62, glass('#E8F2F6'), .03)
        cyl(0, -.15, .36 + (h - .8) * level / 2, .044, (h - .8) * level, red, .02)
        torus(0, -.14, .53, .075, .018, steel())
        torus(0, -.14, h - .42, .075, .018, steel())
        n = 25
        for i in range(n):
            w = .13 if i % 6 == 0 else .07
            for s in (-1, 1):
                box(s * (.1 + w / 2), -.1, .62 + i * (h - 1.15) / (n - 1), w, .012, .013 if i % 6 else .022, ink, .002)
        cyl(0, -.09, h - .15, .035, .03, steel(), .008, (90, 0, 0))


@prop
def luggage_scale():
    """A hand scale, its hook at the origin."""
    tube(smooth([(-.02, 0, .32), (-.02, 0, .14), (.12, 0, .02), (.2, 0, .14)], 8, False), .04, steel())
    box(0, 0, .72, .52, .3, .78, GREEN, .11)
    disc(0, -.16, .74, .19, .05, WHITE, .02)
    box(.05, -.2, .79, .035, .03, .16, RED, .008, (0, 35, 0))
    box(0, 0, 1.3, 1.3, .24, .22, DARK, .1)
    box(0, 0, 1.15, .18, .16, .2, DARK, .02)


def cone_arrow_up(x, y, z0, z1, r=.1, c=GREEN):
    arrow([(x, y, z0), (x, y, z1)], r, c)


@prop
def bush(r=.3, seed=1, light='#5CB53F', dark='#2F7D2A'):
    rnd = random.Random(seed)
    m = tex(light, dark, .65, 5, .6, 14)
    for _ in range(16):
        a, h = rnd.uniform(0, 6.28), rnd.random()
        k = r * .62 * math.sqrt(1 - h * h * .8)
        ball(k * math.cos(a), k * math.sin(a), r * .35 + h * r * .75, r * rnd.uniform(.34, .5), m)


@prop
def tree(seed=1):
    cyl(0, 0, .35, .07, .7, wood('#8A5A34', '#5F3B20'), .01)
    bush(0, 0, z=.5, r=.5, seed=seed, light='#6CC04A', dark='#37892F')


@prop
def window(w=.36, h=.5, shutters=True):
    frame_, glass_ = plastic('#FBFAF5', .45), pane()
    box(0, 0, 0, w, .1, h, frame_, .02)
    box(0, -.03, 0, w - .12, .08, h - .12, glass_, .005)
    box(0, -.06, 0, .035, .05, h - .1, frame_, .005)
    box(0, -.06, 0, w - .1, .05, .035, frame_, .005)
    box(0, -.08, -h / 2 - .02, w + .12, .14, .06, frame_, .015)
    if shutters:
        for s in (-1, 1):
            box(s * (w / 2 + .1), -.02, 0, .16, .06, h + .02, plastic('#1F8A56', .45), .015)


def tiled_slope(length, depth, turn, side, rows=9, cols=10, seed=4):
    """Roof tiles from the ridge at the origin down one side (-1 left, 1 right)."""
    rnd = random.Random(seed + side)
    m = [tex('#D8503B', '#B83A2A', .5, 2, .15), tex('#C94532', '#A93224', .5, 2, .15), tex('#E05C45', '#C4412F', .5, 2, .15)]
    with group(rot=(0, side * turn, 0)):
        box(side * length / 2, 0, 0, length, depth, .05, m[1], .01)
        for i in range(rows):
            for j in range(cols):
                box(side * (.1 + i * (length - .08) / rows), -depth / 2 + (j + .5) * depth / cols, .05, length / rows * 1.3, depth / cols * .96, .05, rnd.choice(m), .02, (0, side * 5, 0))


def stitches(points, y, m, gap=.075):
    """Sewing thread along a line drawn on a face that looks at the camera."""
    for (x0, z0), (x1, z1) in zip(points, points[1:]):
        d = math.hypot(x1 - x0, z1 - z0)
        n = max(1, round(d / gap))
        for i in range(n):
            t = (i + .5) / n
            box(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, gap * .62, .014, .016, m, .004, (0, -math.degrees(math.atan2(z1 - z0, x1 - x0)), 0))


@prop
def sea(w=4.0, d=2.4):
    """A slab of water with waves on it."""
    n, k = 60, 36
    top = [[(-w / 2 + w * i / n, -d / 2 + d * j / k, .34 + .045 * math.sin(i * .5 + j * .22 + math.sin(j * .3)) + .03 * math.sin(i * .23 - j * .55)) for i in range(n + 1)] for j in range(k + 1)]
    vs = [v for r in top for v in r]
    row = n + 1
    fs = [(j * row + i, j * row + i + 1, (j + 1) * row + i + 1, (j + 1) * row + i) for j in range(k) for i in range(n)]
    ring = [i for i in range(row)] + [j * row + n for j in range(1, k + 1)] + [k * row + i for i in range(n - 1, -1, -1)] + [j * row for j in range(k - 1, 0, -1)]
    base = len(vs)
    vs += [(vs[i][0], vs[i][1], 0) for i in ring]
    m = len(ring)
    fs += [(ring[i], base + i, base + (i + 1) % m, ring[(i + 1) % m]) for i in range(m)] + [tuple(base + i for i in range(m - 1, -1, -1))]
    _mesh(vs, fs, tex('#3FA0DC', '#2175B4', .1, 3, .5, 9, coat=1), 0, 0, 0, 0, (0, 0, 0), smooth=True)


@prop
def ground(w=2.6, h=.9, seed=2):
    """A grassy hill with a few bushes and a tree."""
    ball(0, 0, 0, 1, tex('#7CC655', '#4B9A39', .85, 5, .9, 30), (w / 2, .75, h))
    rnd = random.Random(seed)
    for i in range(4):
        x = rnd.uniform(-.32, .32) * w
        z = h * math.sqrt(max(0, 1 - (2 * x / w) ** 2 - .16))
        bush(x, -.3, z=z - .08, r=.13, seed=i)


@prop
def bill_folder():
    """An open leather bill folder with the receipt and the coins left on it."""
    skin, thread = leather('#7A3F22', '#4F2512'), tex('#E2B27A')
    box(0, 0, .05, 2.7, 1.75, .1, skin, .05)
    with group(0, .86, .06, (64, 0, 0)):
        box(0, .86, 0, 2.7, 1.72, .1, skin, .05)
        for i in range(34):
            box(-1.24 + i * .075, 1.62, .055, .045, .012, .012, thread, 0)
    for i in range(34):
        box(-1.24 + i * .075, -.8, .105, .045, .012, .012, thread, 0)
    receipt(-.62, .36, z=.1, tilt=-14)
    stack(.45, .1, z=.1, n=5, seed=2)
    stack(1.0, -.32, z=.1, n=3, seed=4)
    coin(.35, -.55, z=.1)
