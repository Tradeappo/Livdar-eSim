"""The objects the Toolkit illustrations are made of. See kit.py for the conventions.

No prop carries text, digits, brands, flags, currency signs or faces."""
import math, random
from kit import *
from kit import _mesh


# ---------- Money ----------
@prop
def coin(r=.34, flat=True):
    with group(rot=(0, 0, 0) if flat else (90, 0, 0)):
        cyl(0, 0, .06, r, .12, coin_gold(), .025)
        torus(0, 0, .12, r * .8, .022, coin_gold())
        cyl(0, 0, .118, r * .42, .02, coin_core(), .008)


@prop
def stack(n=4, r=.34, seed=1):
    rnd = random.Random(seed * 31 + n)
    for i in range(n):
        coin(rnd.uniform(-.02, .02), rnd.uniform(-.02, .02), z=i * .125, r=r)


def stacks(x, y, heights, gap=.78, r=.34):
    for i, n in enumerate(heights):
        stack(x + i * gap, y, n=n, r=r, seed=i + 1)


@prop
def big_coin(r=.6):
    cyl(0, 0, r, r, .18, coin_gold(), .045, (90, 0, 0), 96)
    torus(0, -.09, r, r * .82, .035, coin_gold(), (90, 0, 0))
    disc(0, -.09, r, r * .44, .04, coin_core(), .015)


@prop
def banknote(c='#5DB07E', w=1.6, h=.84):
    box(0, 0, h / 2, w, .06, h, c, .02)
    shape([rounded(w - .16, h - .16, .05, 0, h / 2), rounded(w - .24, h - .24, .04, 0, h / 2)], .03, PAPER, .004, y=-.03)
    disc(0, -.03, h / 2, h * .25, .04, PAPER, .01)
    for s in (-1, 1):
        disc(s * w * .33, -.03, h / 2, .06, .04, PAPER, .01)


@prop
def card(c=GREEN, chip=True):
    shape(rounded(1.7, 1.06, .13, 0, .53), .08, c, .02)
    if chip:
        box(-.52, -.045, .62, .3, .03, .22, mat('#F0A915', .28, .45), .02)
        box(0, -.042, .87, 1.68, .02, .14, DARK, .005)
        for i in range(3):
            box(-.5 + i * .32, -.042, .25, .22, .02, .07, WHITE, .008)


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
        lathe([(0, .03), (.78, .03), (.93, .1), (.97, .26), (.97, 1.62), (.9, 1.82), (.74, 1.93), (.72, 2.05), (.67, 2.05), (.69, 1.9), (.85, 1.78), (.92, 1.6), (.92, .28), (.88, .15), (.75, .09), (0, .09)], glass())
        if lid:
            cyl(0, 0, 2.14, .8, .26, GREEN, .06)
            cyl(0, 0, 2.3, .68, .08, DEEP, .03)
        rnd = random.Random(5)
        for l in range(layers):
            for q in range(6):
                a = 2 * math.pi * q / 6 + l * .55
                coin(.5 * math.cos(a), .5 * math.sin(a), z=.14 + l * .17 + rnd.uniform(0, .03), r=.31, tilt=rnd.uniform(-14, 14), lean=rnd.uniform(-14, 14))
            coin(0, 0, z=.16 + l * .17, r=.3, tilt=rnd.uniform(-10, 10))


@prop
def money_bag(c='#C99A62'):
    lathe(smooth([(0, .02), (.6, .04), (.8, .35), (.72, .85), (.4, 1.2), (.24, 1.34), (.36, 1.52), (.42, 1.62), (.3, 1.6), (.12, 1.45)], 6, False), mat(c, .7))
    torus(0, 0, 1.34, .25, .055, DEEP)
    disc(0, -.8, .55, .24, .1, coin_gold(), .02)


@prop
def wallet():
    box(0, 0, .55, 1.7, .4, 1.1, WALNUT, .1)
    box(0, -.03, .5, 1.72, .42, .72, WOOD, .09)
    box(.62, -.2, .52, .55, .12, .3, WALNUT, .05)
    disc(.55, -.28, .52, .08, .05, coin_gold())


@prop
def price_tag(c=GREEN, string=True, h=1.7, w=1.1):
    shape([smooth_corner_tag(w, h), circle(.1, 0, h - .3)], .12, c, .03)
    torus(0, -.06, h - .3, .13, .03, steel(), (90, 0, 0))
    if string:
        tube(smooth([(0, -.08, h - .3), (.12, -.16, h + .05), (.42, -.05, h + .22), (.6, .1, h + .02)], 8, False), .025, CREAM)


def smooth_corner_tag(w, h):
    return [(-w / 2, .08), (-w / 2 + .08, 0), (w / 2 - .08, 0), (w / 2, .08), (w / 2, h - .42), (.24, h), (-.24, h), (-w / 2, h - .42)]


@prop
def percent(c=GREEN, h=1.7):
    for x, z in ((-.42, h * .74), (.42, h * .26)):
        torus(x, 0, z, h * .15, h * .065, c, (90, 0, 0))
    a = Vector((-.42, 0, .07 * h)), Vector((.42, 0, .93 * h))
    tube([tuple(a[0]), tuple(a[1])], h * .062, c)


@prop
def envelope(c=CREAM):
    box(0, 0, .5, 1.5, .1, 1.0, c, .03)
    shape([(-.72, .97), (.72, .97), (0, .38)], .05, '#E6D2AE', .015, y=-.06)
    disc(0, -.09, .5, .12, .05, RED, .02)


# ---------- Paper ----------
@prop
def calendar(marks=(), c=GREEN, rows=3, ring=None, ring_colour=RED, coins=()):
    """marks, coins: (row, column) cells shown green or with a coin; ring: a ring around a cell."""
    with group(0, .62, 0, (12, 0, 0)):
        box(0, 0, .85, 1.7, .09, 1.62, '#DAD8D2', .05)
    with group(rot=(-12, 0, 0)):
        box(0, 0, .85, 1.7, .09, 1.62, WHITE, .05)
        box(0, -.012, 1.5, 1.72, .115, .36, c, .05)
        for r in range(rows):
            for q in range(4):
                cx, cz = -.57 + q * .38, 1.08 - r * (.34 if rows == 3 else .27)
                box(cx, -.05, cz, .25, .04, .21 if rows == 3 else .17, c if (r, q) in marks else '#BFC3C6', .025)
                if (r, q) in coins:
                    coin(cx, -.02, z=cz - .15, r=.15, tilt=90)
        if ring:
            torus(-.57 + ring[1] * .38, -.08, 1.08 - ring[0] * .34, .2, .035, ring_colour, (90, 0, 0))
        for q in (-.5, 0, .5):
            torus(q, .08, 1.7, .13, .035, mat(DARK, .3, .4), (0, 90, 0))


@prop
def sheet(c=PAPER, head=DEEP, lines=5, tick=False, cross=False, w=1.3, h=1.75, seal=False, stand=-10):
    with group(rot=(stand, 0, 0)):
        f = .3
        shape([(-w / 2, 0), (w / 2, 0), (w / 2, h - f), (w / 2 - f, h), (-w / 2, h)], .07, c, .015)
        shape([(w / 2 - f, h), (w / 2 - f, h - f), (w / 2, h - f)], .06, '#E3D3B4', .01, y=-.03)
        box(-w / 2 + .36, -.045, h - .27, .42, .03, .13, head, .02)
        for i in range(lines):
            box(-.06 if i % 3 else 0, -.045, h - .56 - i * .2, w - (.44 if i % 3 else .3), .03, .07, GREY, .015)
        if tick:
            check(w / 2 - .2, -.12, s=.42, z=.04)
        if cross:
            disc(w / 2 - .2, -.1, .22, .2, .08, RED, .02)
        if seal:
            disc(w / 2 - .3, -.07, .3, .17, .07, RED, .02)


@prop
def report(rows=5, circles=False, ring=RED):
    with group(rot=(-10, 0, 0)):
        box(0, 0, 1.0, 1.5, .09, 2.0, CREAM, .05)
        box(0, -.02, 1.8, 1.52, .1, .36, GREEN, .05)
        for i in range(rows):
            z = 1.42 - i * .27
            if circles:
                box(-.2, -.06, z, .75, .04, .1, GREY, .02)
                disc(.45, -.06, z, .1, .05, MINT if i != 2 else GREEN, .015)
            else:
                box(-.48, -.06, z, .26, .04, .13, DEEP, .02)
                w = (.7, .5, .8, .4, .6)[i % 5]
                box(-.24 + w / 2, -.06, z, w, .04, .13, MINT if i % 2 else GREEN, .02)
        if circles:
            torus(.45, -.1, 1.42 - 2 * .27, .18, .03, ring, (90, 0, 0))


@prop
def receipt(w=.85, h=1.6, tick=False, lines=5):
    n = 7
    zig = [(w / 2 - i * w / n, .09 if i % 2 else 0) for i in range(n + 1)]
    shape([(-w / 2, h), (w / 2, h)] + zig, .06, WHITE, .008)
    box(-.1, -.035, h - .2, w * .5, .02, .1, DEEP, .01)
    for i in range(lines):
        box(-w * .16, -.035, h - .45 - i * .18, w * .42, .02, .06, GREY, .01)
        box(w * .3, -.035, h - .45 - i * .18, w * .16, .02, .06, MID, .01)
    if tick:
        check(w / 2, -.12, s=.4, z=.05)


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
def pin(c=GREEN, h=1.5):
    r = h * .3
    outline = [(0, 0)] + circle(r, 0, h - r, 40, -28, 208)
    shape([outline, circle(r * .42, 0, h - r)], h * .2, c, h * .055)


@prop
def flag(c=GREEN, h=1.5):
    cyl(0, 0, h / 2, .045, h, mat(WHITE, .3), .01)
    ball(0, 0, h, .075, coin_gold())
    wave = [(x, h - .08 + .05 * math.sin(x * 6)) for x in [i * .09 for i in range(11)]]
    shape(wave + [(x, z - .55) for x, z in reversed(wave)], .07, c, .02, x=.03)


@prop
def sun(r=.55, c=YELLOW, rays=10, z0=None, half=False):
    zc = z0 if z0 is not None else (0 if half else r * 1.75)
    ball(0, 0, zc, r, mat(c, .4, 0, 0, .25))
    for i in range(rays):
        a = 2 * math.pi * i / rays
        if half and math.sin(a) < .05:
            continue
        x, z = math.cos(a), math.sin(a)
        with group(x * r * 1.5, 0, zc + z * r * 1.5, (0, 90 - math.degrees(a), 0)):
            cyl(0, 0, 0, r * .12, r * .36, ORANGE if c == YELLOW else c, r * .08)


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
    for i in range(3):
        a = math.radians(i * 60 + 90)
        dx, dz = math.cos(a), math.sin(a)
        tube([(-dx * r, 0, r - dz * r), (dx * r, 0, r + dz * r)], .055, c)
        for s in (-1, 1):
            ball(s * dx * r, 0, r + s * dz * r, .055, c)
            for t in (-1, 1):
                b = a + t * math.radians(50) + (math.pi if s < 0 else 0)
                x0, z0 = s * dx * r * .58, r + s * dz * r * .58
                p = (x0 + math.cos(b) * r * .32, 0, z0 + math.sin(b) * r * .32)
                tube([(x0, 0, z0), p], .042, c)
                ball(*p, .042, c)


@prop
def wind(c=SKY):
    for z, l, r in ((1.0, 1.0, .24), (.62, 1.35, .2), (.28, .8, .15)):
        s = 1 if z != .28 else -1
        tube([(-.9, 0, z), (l - .9, 0, z)] + [(l - .9 + r * math.sin(math.radians(t)), 0, z + s * r - s * r * math.cos(math.radians(t))) for t in range(10, 250, 10)], .06, c)


@prop
def drop(c='#58AEE6', r=.2):
    lathe(smooth([(0, 0), (r * .7, r * .18), (r, r * .85), (r * .62, r * 1.75), (.012, r * 2.8)], 8, False), mat(c, .12))


@prop
def leaf(c='#2FA35B', l=1.8):
    side = [(l * t, l * .27 * math.sin(math.pi * t ** .8)) for t in [i / 24 for i in range(25)]]
    with group(rot=(0, -38, 0)):
        shape(side + [(a, -b) for a, b in reversed(side[1:-1])], .12, c, .04)
        tube([(-.35, -.05, 0), (l * .93, -.08, 0)], .03, '#BFE8C8')
        for i in range(1, 6):
            for s in (-1, 1):
                x = l * (.12 + i * .13)
                tube([(x, -.075, 0), (x + .15, -.075, s * l * .17 * math.sin(math.pi * (x / l) ** .8))], .016, '#BFE8C8')


# ---------- Time ----------
def _hands(r, h, m, y, c=DARK, second=None):
    for a, l, w in ((h, .5, .1), (m, .7, .07)):
        t = math.radians(a)
        box(r * l / 2 * math.sin(t), y, r * l / 2 * math.cos(t), w * r, .035, l * r, c, .012, (0, a, 0))
    disc(0, y - .02, 0, .09 * r, .06, second or RED, .012)


@prop
def clock(r=.95, h=-52, m=60, c=GREEN, feet=False, bells=False, inner=False, sector=None):
    zc = r + (.1 if feet or bells else 0)
    with group(z=zc, rot=(-5, 0, 0)):
        disc(0, 0, 0, r, .34, c, .07)
        disc(0, -.17, 0, r * .84, .04, WHITE, .01)
        if sector:
            shape([(0, 0)] + circle(r * .8, 0, 0, 30, *sector), .03, '#7ED3A0', .003, y=-.19)
        for i in range(12):
            a = i * 30
            l = .16 if i % 3 == 0 else .08
            t = math.radians(a)
            box(r * .7 * math.sin(t), -.2, r * .7 * math.cos(t), .05 if i % 3 else .07, .03, l * r, DARK, .008, (0, a, 0))
            if inner:
                disc(r * .48 * math.sin(t), -.2, r * .48 * math.cos(t), .035, .03, GREEN, .005)
        _hands(r, h, m, -.22)
    if feet or bells:
        for s in (-1, 1):
            cyl(s * r * .55, 0, .14, .08, .32, DARK if bells else DEEP, .02, (0, s * -22, 0))
    if bells:
        for s in (-1, 1):
            with group(s * r * .62, 0, zc + r * .84, (0, s * 36, 0)):
                ball(0, 0, 0, r * .3, mat('#F0A915', .25, .5), (1, 1, .72))
                cyl(0, 0, r * .25, .04, .12, DARK, .01)
        cyl(0, 0, zc + r * 1.12, .04, .3, DARK, .01)
        ball(0, 0, zc + r * 1.12 + .16, .08, DARK)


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
def airliner(c=WHITE, accent=GREEN):
    """Flies to the right, seen from the side."""
    with group(rot=(0, 0, 0)):
        loft([(-1.55, .05, .14, .24), (-1.2, .15, .04, .3), (-.7, .24, -.18, .29), (0, .27, -.24, .29), (.8, .27, -.24, .29), (1.2, .22, -.2, .23), (1.42, .12, -.13, .1), (1.5, .04, -.06, .02)], c, 2.1)
        for s in (-1, 1):
            shape([(.42, s * .1), (.02, s * .1), (-.72, s * 1.5), (-.46, s * 1.5)], .08, accent, .03, z=-.1, flat=True)
            shape([(-1.05, s * .05), (-1.35, s * .05), (-1.62, s * .58), (-1.46, s * .58)], .06, accent, .02, z=.2, flat=True)
            cyl(.02, s * .62, -.24, .12, .4, MID, .04, (0, 90, 0))
            for i in range(7):
                disc(-.62 + i * .23, s * .262, .1, .05, .03, NAVY, .008)
        shape([(-1.0, .2), (-1.42, .2), (-1.72, .92), (-1.46, .92)], .09, accent, .03)
        box(1.24, 0, .1, .16, .3, .1, NAVY, .03, (0, 24, 0))


@prop
def globe(r=.8, stand=True):
    z = r + (.4 if stand else 0)
    ball(0, 0, z, r, mat('#3F92D9', .3))
    rnd = random.Random(4)
    for lon, lat, w in ((-120, 28, .42), (-105, 42, .36), (-92, 12, .24), (-70, -18, .34), (-66, -36, .2), (-30, 48, .3), (-20, 12, .36), (-8, -14, .28), (-46, 66, .22), (8, 40, .34), (-134, 52, .2)):
        a, b = math.radians(lon), math.radians(lat)
        d = Vector((math.cos(b) * math.cos(a), math.cos(b) * math.sin(a), math.sin(b)))
        o = ball(0, 0, 0, w * r, mat('#48B05C', .5), (1, rnd.uniform(.7, 1), .14))
        o.location = d * r * .985 + Vector((0, 0, z))
        o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    if stand:
        tube(arc(0, z, r * 1.14, r * 1.14, -80, 95), .05, coin_gold())
        cyl(.1, 0, .2, .07, .36, coin_gold(), .02)
        cyl(.1, 0, .06, .45, .12, WOOD, .04)


@prop
def suitcase(c=GREEN, h=1.5, w=1.1, tag=None, handle=True):
    box(0, 0, h / 2 + .14, w, .56, h, c, .13)
    for i in (-1, 0, 1):
        box(i * w * .27, -.28, h / 2 + .14, .07, .06, h * .78, DEEP if c == GREEN else M(c), .025)
    for s in (-1, 1):
        if handle:
            cyl(s * w * .2, .08, h + .42, .035, .62, steel(), .005)
        for y in (-.18, .18):
            cyl(s * w * .36, y, .1, .1, .1, DARK, .02, (0, 90, 0))
    if handle:
        box(0, .08, h + .74, w * .52, .12, .1, DARK, .04)
    else:
        tube([(-.2, 0, h + .12), (-.2, 0, h + .34), (.2, 0, h + .34), (.2, 0, h + .12)], .045, DARK)
    if tag:
        price_tag(w * .55, -.32, s=.3, z=h * .72, c=tag)


@prop
def cruise_ship():
    shape([(-1.7, .8), (-1.5, .05), (1.3, .05), (1.95, .8)], .8, NAVY, .08)
    box(.02, 0, .82, 3.3, .78, .08, RED, .02)
    for i, (l, x) in enumerate(((2.7, -.1), (2.2, -.2), (1.5, -.3))):
        box(x, 0, 1.03 + i * .33, l, .64 - i * .08, .31, WHITE, .05)
        for q in range(int(l / .32)):
            box(x - l / 2 + .24 + q * .32, -.33 + i * .04, 1.05 + i * .33, .16, .03, .14, SKY, .02)
    for x in (-.75, -.15):
        cyl(x, 0, 2.02, .2, .5, RED, .03)
        cyl(x, 0, 2.2, .205, .13, DARK, .02)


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
    lathe([(0, 0), (.42, 0), (.3, .5), (.24, 1.5), (.3, 1.62), (0, 1.62)], CREAM)
    cyl(0, 0, 1.68, .5, .12, DEEP, .03)
    cyl(0, 0, 1.94, .42, .42, mat('#6FB4DE', .12), .03, v=10, r2=.55)
    cyl(0, 0, 2.2, .62, .12, DEEP, .04)
    cyl(0, 0, 2.5, .03, .5, RED, .005)
    for z in (.45, .9, 1.3):
        box(0, -.3 + z * .04, z, .16, .06, .16, SKY, .02)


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
    box(0, 0, .9, 1.6, .14, 1.6, WHITE, .09)
    disc(0, -.07, .9, .58, .08, '#E4E3DD', .02)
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
def car(c=RED, electric=False):
    """Drives to the right, seen from the side."""
    shape(smooth(CAR, 5), 1.16, mat(c, .28), .11)
    shape(smooth([(-.88, .92), (-.64, 1.2), (-.22, 1.21), (-.22, .92)], 3), 1.2, mat('#35506B', .12), .02)
    shape(smooth([(-.1, .92), (-.1, 1.21), (.24, 1.21), (.52, .92)], 3), 1.2, mat('#35506B', .12), .02)
    for x in (-.86, .88):
        for y in (-.52, .52):
            cyl(x, y, .32, .32, .22, DARK, .06, (90, 0, 0))
            cyl(x, y * 1.02, .32, .17, .23, steel(), .03, (90, 0, 0))
    for y in (-.36, .36):
        box(1.44, y, .62, .1, .22, .14, mat('#FFF3C4', .2), .04)
        box(-1.46, y, .66, .08, .2, .12, mat('#A81F1B', .3), .03)
    box(0, 0, .3, 2.7, 1.0, .1, DARK, .03)
    box(-.02, -.6, .76, .2, .03, .05, steel(), .01)
    if electric:
        bolt(-.02, -.62, s=.3, z=.38, c=WHITE)


@prop
def road(l=4.2, w=1.5, y0=0):
    box(0, y0, .03, l, w, .06, mat('#5B636B', .8), .02)
    for s in (-1, 1):
        box(0, y0 + s * (w / 2 - .09), .065, l, .05, .02, WHITE, .004)
    n = int(l / .7)
    for i in range(n):
        box(-l / 2 + (i + .5) * l / n, y0, .065, .38, .07, .02, WHITE, .004)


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
    with group(z=.62):
        cyl(0, 0, 0, .3, .7, c, .08, (0, 90, 0))
        cyl(.42, 0, 0, .24, .2, DARK, .03, (0, 90, 0))
        for y, z in ((-.1, .07), (.1, .07), (0, -.1)):
            cyl(.55, y, z, .045, .16, steel(), .01, (0, 90, 0))
        box(-.35, 0, -.32, .26, .24, .62, c, .09, (0, 24, 0))
        tube(smooth([(-.48, 0, -.52), (-.7, 0, -.56), (-1.05, .1, -.52), (-1.25, .3, -.35)], 8, False), .075, DARK)


@prop
def nozzle(c=RED):
    """A fuel pump nozzle, pointing left."""
    with group(z=.7):
        box(.12, 0, 0, .75, .3, .34, c, .1)
        tube(smooth([(-.2, 0, .02), (-.55, 0, .04), (-.78, 0, -.1), (-.92, 0, -.36)], 8, False), .085, steel())
        box(.48, 0, -.32, .26, .26, .7, DARK, .09, (0, -22, 0))
        tube(smooth([(.3, 0, -.12), (.12, 0, -.3), (.2, 0, -.52), (.42, 0, -.56)], 8, False), .035, DARK)
        tube(smooth([(.62, 0, -.6), (.85, 0, -.64), (1.15, .1, -.55), (1.35, .3, -.35)], 8, False), .085, DARK)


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
    shape(outline, .26, WHITE, .08, z=.13, flat=True)
    shape([(a * .98, b * .98) for a, b in outline], .08, GREEN if c != GREEN else DEEP, .02, z=.04, flat=True)
    loft([(-1.0, .2, .22, .98), (-.85, .28, .2, 1.12), (-.5, .29, .2, 1.05), (-.15, .29, .2, .92), (.25, .31, .2, .72), (.65, .34, .2, .56), (.98, .3, .2, .47), (1.16, .14, .22, .36)], c, 2.5)
    ball(-.62, 0, 1.06, .24, DARK, (1.35, .8, .35), (0, 10, 0))
    for i in range(4):
        x = -.12 + i * .2
        z = .93 - i * .1
        tube([(x, -.2, z - .03), (x + .02, 0, z + .03), (x, .2, z - .03)], .035, YELLOW)
    shape([(-.55, .34), (.1, .3), (.55, .4), (.0, .44), (-.42, .62)], .03, WHITE, .008, y=-.315)
    box(-1.02, 0, .8, .07, .22, .4, WHITE, .03, (0, 6, 0))


@prop
def road_sign(c=GREEN, h=1.9, arrow_mark=True):
    cyl(0, .06, h / 2, .06, h, steel(), .01)
    shape(rounded(1.7, .85, .12, 0, h - .35), .1, c, .025)
    shape([rounded(1.56, .71, .08, 0, h - .35), rounded(1.48, .63, .07, 0, h - .35)], .03, WHITE, .004, y=-.05)
    if arrow_mark:
        arrow([(-.42, -.09, h - .35), (.25, -.09, h - .35)], .06, WHITE)


# ---------- Home ----------
@prop
def house(c=CREAM, roof=RED, garden=True):
    if garden:
        box(0, 0, .07, 2.55, 2.0, .14, mat('#4FAE3D', .7), .06)
    box(0, .1, .78, 1.65, 1.4, 1.3, c, .04)
    shape([(-.81, 0), (.81, 0), (0, .86)], 1.36, c, .02, y=.1, z=1.42)
    a, l = math.degrees(math.atan2(.86, .81)), 1.42
    for s in (-1, 1):
        box(s * .5, .1, 1.93, l, 1.72, .12, mat(roof, .5), .04, (0, s * a, 0))
    box(.45, .45, 2.2, .26, .26, .7, c, .03)
    box(.45, .45, 2.56, .34, .34, .1, mat(roof, .5), .03)
    box(.02, -.62, .5, .42, .08, .76, '#9A5B34', .03)
    ball(.15, -.68, .5, .035, coin_gold())
    for x in (-.5, .52):
        box(x, -.61, .86, .4, .07, .44, WHITE, .02)
        box(x, -.64, .86, .29, .05, .33, mat(SKY, .15), .01)
        box(x, -.665, .86, .03, .03, .33, WHITE, 0)
        box(x, -.665, .86, .29, .03, .03, WHITE, 0)
    disc(0, -.62, 1.72, .15, .08, mat(SKY, .15))
    torus(0, -.65, 1.72, .16, .03, WHITE, (90, 0, 0))
    if garden:
        for x, y, r in ((-.95, -.72, .27), (-1.02, -.3, .22), (.88, -.72, .24), (1.05, -.35, .27), (-.6, -.82, .19)):
            ball(x, y, .12 + r * .75, r, mat('#3C9A35', .75))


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
    for x in (-.62, .62):
        box(x, 0, 1.15, .14, .2, 2.3, WHITE, .03)
    box(0, 0, 2.34, 1.38, .2, .14, WHITE, .03)
    box(0, .1, 1.14, 1.12, .04, 2.26, '#FCE9BE', .01)
    with group(.55, -.05, 0, (0, 0, 58)):
        box(-.55, 0, 1.14, 1.1, .1, 2.22, c, .03)
        for z in (.62, 1.62):
            box(-.55, -.05, z, .72, .05, .72, DEEP, .03)
        ball(-.96, -.1, 1.08, .07, coin_gold())
    box(0, -.2, .03, 1.4, .5, .06, CARD, .02)


@prop
def key(c=None, l=1.5):
    m = c or coin_gold()
    torus(0, 0, l - .32, .27, .085, m, (90, 0, 0))
    cyl(0, 0, (l - .55) / 2, .075, l - .55, m, .02)
    for z, w in ((.1, .3), (.3, .22)):
        box(w / 2, 0, z, w, .12, .12, m, .025)
    disc(0, 0, l - .62, .12, .14, m, .03)


@prop
def bulb(on=True):
    with group(rot=(0, 0, 0)):
        lathe(smooth([(.24, .5), (.27, .72), (.52, 1.1), (.55, 1.45), (.36, 1.78), (.02, 1.9)], 8, False), mat('#FFD75E' if on else '#E8EEF2', .15, 0, 0, .35 if on else 0))
        for i in range(4):
            torus(0, 0, .16 + i * .1, .22, .055, steel())
        cyl(0, 0, .28, .2, .4, steel(), .02)
        cyl(0, 0, .05, .12, .1, DARK, .02)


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
    cyl(0, 0, .62, .62, 1.24, steel(), .03)
    cyl(0, 0, .6, .632, .72, c, .01)
    torus(0, 0, 1.24, .6, .045, steel())
    cyl(0, 0, 1.2, .55, .04, c, .01)
    tube(arc(0, 1.0, .64, .72, 200, 340, -.12), .028, steel())
    ball(.28, -.6, 1.12, .11, c, (1, .4, 1.4))


@prop
def roller(c='#6CC08B'):
    cyl(0, 0, 1.7, .22, 1.1, mat(c, .8), .06, (0, 90, 0))
    tube([(.55, 0, 1.7), (.75, 0, 1.7), (.75, 0, 1.3), (0, 0, 1.1), (0, 0, .85)], .04, steel())
    cyl(0, 0, .45, .11, .9, ORANGE, .04)


@prop
def half_wall(c='#8ED3A8'):
    box(0, 0, 1.15, 2.7, .16, 2.3, WHITE, .03)
    edge = [(.15 + .1 * math.sin(i * 1.4), .02 + i * 2.26 / 24) for i in range(25)]
    shape([(-1.33, .02)] + edge + [(-1.33, 2.28)], .05, c, .01, y=-.09)
    box(0, -.12, .12, 2.7, .1, .24, '#E7E3D8', .02)


@prop
def tiles(n=4, m=3):
    box(0, 0, .04, n * .66 + .1, m * .66 + .1, .08, '#D9D4C8', .02)
    for i in range(n):
        for j in range(m):
            if (i, j) == (n - 1, 0):
                continue
            box((i - (n - 1) / 2) * .66, (j - (m - 1) / 2) * .66, .12, .6, .6, .1, (CREAM, '#EAD6B4')[(i + j) % 2], .03)
    with group((n - 1) / 2 * .66 + .12, -(m - 1) / 2 * .66 - .1, .42, (22, 14, 6)):
        box(0, 0, 0, .6, .6, .1, GREEN, .03)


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
def briefcase(c=WOOD):
    box(0, 0, .65, 1.7, .5, 1.2, mat(c, .5), .1)
    box(0, 0, .82, 1.73, .53, .1, WALNUT, .03)
    tube([(-.3, 0, 1.2), (-.3, 0, 1.45), (.3, 0, 1.45), (.3, 0, 1.2)], .055, WALNUT)
    for s in (-1, 1):
        box(s * .5, -.27, .82, .2, .06, .22, coin_gold(), .025)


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
        ball(0, 0, z + .74, .08, mat('#FFB02E', .4, 0, 0, .8), (1, 1, 1.7))


@prop
def basket(c=GREEN):
    """A shopping basket with groceries."""
    for i, z in enumerate((.1, .3, .5, .7)):
        w = 1.5 + i * .1
        d = .9 + i * .06
        for s in (-1, 1):
            box(0, s * d / 2, z, w, .07, .11, c, .025)
            box(s * w / 2, 0, z, .07, d, .11, c, .025)
    for i in range(6):
        for s in (-1, 1):
            box(-.7 + i * .28, s * .5, .42, .06, .07, .72, c, .02, (s * -7, 0, 0))
    box(0, 0, .05, 1.5, .9, .06, DEEP, .02)
    box(-.4, .1, .75, .42, .3, 1.0, '#F4EFE2', .04)
    box(-.4, .1, .82, .43, .31, .4, SKY, .02)
    ball(.12, -.1, .8, .24, RED)
    ball(.5, .02, .78, .23, ORANGE)
    cyl(.28, .25, 1.0, .1, 1.1, '#E2B06A', .08, (0, 22, 0))
    tube([(-.88, 0, .76), (-.72, 0, 1.45), (.72, 0, 1.45), (.88, 0, .76)], .055, DEEP)


@prop
def plant(h=1.3, leaves=5, coins=False):
    tube(smooth([(0, 0, 0), (.05, 0, h * .4), (-.03, 0, h * .75), (.02, 0, h)], 8, False), .05, '#3C9A35')
    for i in range(leaves):
        s = 1 if i % 2 else -1
        z = h * (.4 + .6 * i / (leaves - 1))
        l = .52 - .05 * i
        ball(s * l * .8, -.02, z + .14, l, '#34A853', (1, .5, .2), (0, s * -28, 0))


@prop
def bars(heights=(.6, .95, 1.35, 1.8), c=GREEN, w=.36, gap=.48):
    for i, h in enumerate(heights):
        box((i - (len(heights) - 1) / 2) * gap, 0, h / 2, w, w, h, c if i == len(heights) - 1 else MINT, .05)


@prop
def line_chart(pts=((0, .3), (.5, .7), (1, .6), (1.6, 1.4)), c=GREEN, w=2.0, h=1.7, tip=True):
    box(0, 0, h / 2, w, .1, h, WHITE, .05)
    for i in range(1, 4):
        box(0, -.055, h * i / 4, w - .24, .02, .025, GREY, .003)
    k = (w - .4) / max(p[0] for p in pts)
    line = [(-w / 2 + .2 + a * k, -.13, b) for a, b in pts]
    (arrow if tip else tube)(line, .06, c)
    for p in line[:-1] if tip else line:
        ball(*p, .1, c)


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
    lathe([(0, 0), (.62, 0), (.62, .14), (.36, .16), (.12, 2.2), (.02, 2.28)], WHITE)
    for i in range(7):
        z = .45 + i * .24
        torus(0, 0, z, .365 - (z - .16) * .1177, .012, GREEN if i == 3 else MID)


@prop
def gold_ring(r=.55, stone=False):
    torus(0, 0, r + .08, r, .085, mat('#F0A915', .16, .8), (90, 0, 0))
    if stone:
        cyl(0, 0, 2 * r + .28, .2, .2, mat('#BFE6FA', .05), .02, v=8, r2=.26)


@prop
def thermometer(level=.62, c=GREEN, h=2.1):
    """Stands upright, slightly leaning back."""
    with group(rot=(-4, 0, 0)):
        shape(rounded(.62, h, .3, 0, h / 2), .18, WHITE, .06)
        ball(0, -.12, .36, .2, mat(c, .2))
        cyl(0, -.12, .36 + (h - .75) / 2, .085, h - .75, glass('#E8F2F6'), .03)
        cyl(0, -.13, .36 + (h - .8) * level / 2, .07, (h - .8) * level, mat(c, .2), .02)
        for i in range(7):
            box(.21, -.1, .7 + i * (h - 1.05) / 6, .1 if i % 2 else .15, .03, .035, DARK, .005)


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
