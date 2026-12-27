"""Maths, statistics, physics, electricity, health and everyday helpers: one composition per tool."""
from props_science import *
from scenes import scene
from scenes_measure import at, scene_of
from scenes_travel import on_balance, swap


def lean(x, y, h=2.0, a=18, f=ladder, **o):
    """Something tall leaning to the right against a wall."""
    with group(x, y, 0, (0, a, 0)):
        f(0, 0, h=h, **o)


# ---------- Numbers ----------
@scene('fraction-calculator')
def _():
    pie_dish(-.75, .3, s=.95)
    slices(4, r=.78, lift=(1,), x=.95, y=-.2, h=.24)


@scene('quadratic-equation-solver')
def _():
    grid_board(0, .1, s=1.15)
    p = [(x / 20, .57 + .95 * ((x / 20) ** 2) - .42) for x in range(-24, 25)]
    with group(0, .1, 0, s=1.15):
        curve([(x, z) for x, z in p if z < 2.0], ORANGE, r=.045)
        for s in (-1, 1):
            bead(s * .665, .57, GREEN, r=.1)


@scene('pythagorean-theorem-calculator')
def _():
    a, b = 1.2, .9
    c = math.hypot(a, b)
    with group(-.25, 0, .95):
        shape([(0, 0), (a, 0), (0, b)], .3, plastic(YELLOW), .02)
        shape([(0, -a - .04), (a, -a - .04), (a, -.04), (0, -.04)], .3, plastic(BLUE), .02)
        shape([(-b - .04, 0), (-.04, 0), (-.04, b), (-b - .04, b)], .3, plastic(GREEN), .02)
        n = (b / c * .04, a / c * .04)
        shape([(a + n[0], n[1]), (a + b + n[0], a + n[1]), (b + n[0], b + a + n[1]), (n[0], b + n[1])], .3, plastic(ORANGE), .02)


scene_of('scientific-notation-converter', at(planet, .55, .3, s=1.25), at(atom, -1.2, -.4, s=.62), at(magnifier, -.6, -.7, s=.9))


@scene('roman-numeral-converter')
def _():
    m = stone('#E6D9BF')
    box(0, 0, .1, 2.6, .95, .2, m, .03)
    for x in (-.95, .95):
        lathe([(0, 0), (.24, 0), (.24, .08), (.18, .14), (.165, 1.0), (.24, 1.08), (.24, 1.18), (0, 1.18)], m, x, 0, .2)
        for i in range(12):
            a = math.tau * i / 12
            cyl(x + .165 * math.cos(a), .165 * math.sin(a), .75, .022, .9, m, 0)
    box(0, 0, 1.5, 2.5, .6, .2, m, .03)
    shape([(-1.3, 0), (1.3, 0), (0, .5)], .6, m, .03, z=1.62)
    leaf_ = plastic(GREEN, .4)
    for s in (-1, 1):
        for i in range(9):
            t = math.radians(-70 + i * 19)
            with group(s * .34 * math.cos(t), -.35, .85 + .42 * math.sin(t), (0, -s * (math.degrees(t) + 60), 0)):
                ball(0, 0, 0, 1, leaf_, (.055, .04, .13))


@scene('gcf-lcm-calculator')
def _():
    for x, k, n, c in ((-.7, .6, 3, BLUE), (.35, .45, 4, ORANGE)):
        for i in range(n):
            box(x, 0, k / 2 + i * k, .75, .75, k - .02, plastic(c), .04)
    box(-.15, -.45, 1.8, 2.3, .06, .07, plastic(GREEN), .02)
    flag(1.2, -.2, h=1.95, s=1.0)


@scene('prime-factorization-calculator')
def _():
    m = wood()
    tube(smooth([(0, 0, 0), (0, 0, .8)], 4, False), .13, m)
    ends = []
    for s in (-1, 1):
        tube(smooth([(0, 0, .7), (s * .35, 0, 1.0), (s * .7, 0, 1.25)], 6, False), .09, m)
        for t in (-1, 1):
            e = (s * .7 + t * .38, -.05 * t, 1.85)
            tube(smooth([(s * .7, 0, 1.22), (s * .7 + t * .22, 0, 1.45), e], 6, False), .06, m)
            ends.append(e)
    for e, c in zip(ends, (RED, ORANGE, RED, BLUE)):
        ball(*e, .3, plastic(c, .15))
    for x, z in ((-.7, 1.28), (.7, 1.28), (0, .85)):
        bush(x, .12, z=z, r=.22, seed=2)
    ball(0, 0, 0, 1, tex('#79C254', '#4E9A38', .85, 6, .9, 40), (.9, .6, .12))


@scene('square-root-calculator')
def _():
    box(0, 0, .55, 2.0, 2.0, .16, tex('#6E4A2D', '#4E321C', .95, 8, .9, 30), .03)
    for i in range(4):
        for j in range(4):
            box(-.72 + i * .48, -.72 + j * .48, .68, .46, .46, .12, plastic(GREEN if (i + j) % 2 else MINT), .03)
    m = wood('#8A5A34', '#5F3A1E')
    for x in (-.55, -.1, .35, .7):
        tube(smooth([(x * .5, -.9, .55), (x, -1.0, .32), (x * 1.3, -.95, .12), (x * 1.5 + .1, -1.0, .03)], 6, False), .05, m)
    plant(0, 0, z=.72, h=1.1, leaves=5, s=1.1)


@scene('long-division-calculator')
def _():
    stack(-.85, .55, n=9, r=.42)
    stack(-.1, .75, n=7, r=.42)
    for i in range(5):
        box(-1.35 + i * .68, -.55, .03, .62, .62, .06, plastic(MINT), .02)
        stack(-1.35 + i * .68, -.55, z=.06, n=3, r=.24)
    coin(.95, .45, r=.3)
    coin(1.35, .2, r=.3)


@scene('ratio-calculator')
def _():
    on_balance(lambda: [box(-.17 + i * .34, 0, .19, .3, .3, .3, plastic(BLUE), .03) for i in range(2)], lambda: [box(-.3 + i * .3, 0, .16, .27, .27, .27, plastic(ORANGE), .03) for i in range(3)], 0, 0)


@scene('percent-error-calculator')
def _():
    target(-.6, .25, s=1.1, off=(.2, .16))
    beaker(.85, -.25, s=1.05, fill='#8FD3AE', level=.5)


@scene('completing-the-square-calculator')
def _():
    m = plastic(GREEN)
    shape([(-1.0, 0), (.45, 0), (.45, .55), (1.0, .55), (1.0, 2.0), (-1.0, 2.0)][::1], .35, m, .04)
    with group(1.05, -.35, .02, (0, 14, 0)):
        box(0, 0, .26, .5, .35, .5, plastic(ORANGE), .04)


@scene('decimal-to-fraction-converter')
def _():
    m = tex('#6B3E22', '#4C2914', .35, 3, .15, coat=.5)
    for i in range(4):
        for j in range(2):
            gap = .35 if (i, j) in ((2, 0), (3, 0), (3, 1)) else 0
            x, y = -.95 + i * .56 + gap, -.1 + j * .56 - (0 if not gap else .1)
            box(x, y, .13, .54, .54, .22, m, .05)
            box(x, y, .25, .36, .36, .06, m, .025)
    ruler(0, -.85, l=3.0, w=.42)


@scene('exponent-calculator')
def _():
    k = .3
    for i, n in enumerate((1, 2, 4, 8)):
        for j in range(n):
            box(-1.0 + i * .62, 0, k / 2 + j * k, .5, .5, k - .015, plastic(COLOURS[i]), .035)


# ---------- Statistics ----------
@scene('mean-median-mode-calculator')
def _():
    for i, h in enumerate((.45, .7, .95, .95, 1.4)):
        box(-1.1 + i * .55, .1, h / 2, .46, .5, h, wood(*TIMBER) if i != 2 else plastic(GREEN), .03)
    magnifier(.95, -.75, s=.85)


scene_of('standard-deviation-calculator', at(bell_curve, 0, .2, s=1.05, c=GREEN), at(ruler, 0, -.45, l=3.0, w=.4))


@scene('z-score-calculator')
def _():
    bell_curve(0, 0, tail=.62, tail_c=ORANGE, s=1.1)
    z = .1 + 1.5 * math.exp(-(.62 / .54) ** 2 / 2)
    flag(.68, 0, z=z * 1.1 - .02, h=.95, s=.95, c=RED)


@scene('average-calculator')
def _():
    for x, n in ((-1.0, 9), (0, 5), (1.0, 7)):
        stack(x, 0, n=n, r=.4)
    level(0, -.42, z=.62, s=1.4)


@scene('slope-calculator')
def _():
    grid_board(0, .1, s=1.15)
    with group(0, .1, 0, s=1.15):
        curve([(-.78, .57), (.78, 1.61)], GREEN, r=.045)
        for x, z in ((-.78, .57), (.78, 1.61)):
            bead(x, z, RED, r=.1)
        curve([(-.78, .57), (.78, .57)], ORANGE, r=.022)
        curve([(.78, .57), (.78, 1.61)], ORANGE, r=.022)


@scene('midpoint-calculator')
def _():
    grid_board(0, .1, s=1.15)
    with group(0, .1, 0, s=1.15):
        curve([(-.98, .5), (.98, 1.75)], BLUE, r=.045)
        for x, z, c, r in ((-.98, .5, DARK, .1), (.98, 1.75, DARK, .1), (0, 1.125, ORANGE, .16)):
            bead(x, z, c, r=r)


# ---------- Geometry ----------
@scene('right-triangle-calculator')
def _():
    set_square(-.95, .1, s=1.35, c=GREEN)
    protractor(.35, -.75, s=.62)
    pencil(.95, -.95, s=.75)


@scene('triangle-calculator')
def _():
    m = wood(*TIMBER)
    p = [(-1.35, .15), (1.25, .15), (.35, 1.95)]
    for a, b in ((0, 1), (1, 2), (2, 0)):
        tube([(p[a][0], 0, p[a][1]), (p[b][0], 0, p[b][1])], .085, m)
    for x, z in p:
        ball(x, 0, z, .15, plastic(RED))
    protractor(-1.0, -.2, z=.1, s=.6)
    compasses(1.25, -.7, s=.62)


@scene('circle-calculator')
def _():
    with group(-.1, .1, 0):
        cyl(0, 0, .1, 1.25, .2, plastic(MINT), .05)
        torus(0, 0, .14, 1.27, .04, plastic(ORANGE))
    ruler(-.1, .1, z=.2, l=2.4, w=.3)
    compasses(-.1, .1, z=.26, s=.95)


@scene('sphere-volume-calculator')
def _():
    ball(-.65, .1, .95, .72, plastic(ORANGE, .2))
    torus(-.65, .1, .24, .42, .08, wood())
    cyl(-.65, .1, .08, .55, .16, wood(), .03)
    jug(.85, 0, s=1.05)


@scene('cylinder-volume-calculator')
def _():
    cyl(-.65, .15, .95, .65, 1.85, plastic(GREEN), .06)
    for z in (.12, 1.8):
        torus(-.65, .15, z, .65, .035, steel())
    jug(.85, -.05, s=1.05)


@scene('cone-volume-calculator')
def _():
    cone(-.55, .25, s=1.35)
    heap(.65, -.25, 0, .55, .5, '#E8CE9A', grain=.05, n=300)
    measuring_cup(1.15, .75, s=.8, fill='#E8CE9A')


@scene('trapezoid-area-calculator')
def _():
    out = [(-1.45, -.7), (1.45, -.7), (.8, .8), (-.8, .8)]
    slab(0, 0, c='#8A5F3B', outline=out, t=.16, s=1.05)
    slab(0, 0, z=.1, c='#6DBB4B', outline=out, t=.16, s=.94)
    for i in range(5):
        plant(-.85 + i * .42, -.25, z=.26, h=.4, leaves=3, s=.7)
    for i in range(3):
        plant(-.4 + i * .42, .35, z=.26, h=.4, leaves=3, s=.7)
    tape(.6, -1.15, s=.75, l=2.0)


@scene('parallelogram-area-calculator')
def _():
    slab(0, .1, c=BLUE, outline=[(-1.4, -.65), (.75, -.65), (1.4, .75), (-.75, .75)], t=.22)
    tube([(-1.35, -.52, .26), (1.35, .82, .26)], .025, plastic(YELLOW))
    ruler(-.3, -.95, l=2.3, w=.35)
    protractor(1.2, -.5, s=.5)


scene_of('molecular-weight-calculator', at(molecule, -.55, .3, s=1.05, kind='chain'), at(digital_scale, .85, -.45, s=.85), at(salt_dish, .85, -.35, z=.26, s=.7))


@scene('ideal-gas-law-calculator')
def _():
    cyl(-.55, .1, .75, .62, 1.4, film('#D3ECF2', .2), .03)
    for z in (.05, 1.45):
        torus(-.55, .1, z, .62, .045, steel())
    cyl(-.55, .1, 1.2, .59, .14, plastic(GREEN), .03)
    cyl(-.55, .1, 1.7, .07, .9, steel(), .02)
    cyl(-.55, .1, 2.17, .3, .1, plastic(GREEN), .03)
    rnd = random.Random(4)
    for i in range(14):
        a, d = rnd.uniform(0, math.tau), rnd.uniform(.1, .48)
        ball(-.55 + d * math.cos(a), .1 + d * math.sin(a), rnd.uniform(.15, 1.0), .085, plastic((RED, BLUE)[i % 2], .15))
    dial(.75, -.2, s=1.0)


@scene('density-calculator')
def _():
    beaker(-.45, .15, s=1.55, level=.7, fill='#7CC4EC')
    cyl(-.62, .05, 1.19, .17, .2, wood('#D9A86C', '#B98045'), .03, (0, 80, 20))
    box(-.3, -.05, .22, .32, .32, .32, steel(), .02)
    box(.85, -.05, .32, .62, .62, .62, wood(), .04)


@scene('kinetic-energy-calculator')
def _():
    ramp(-.35, .1, l=2.8, h=1.25, d=1.1)
    with group(-.65, .1, .8, (0, 24, 0)):
        car(s=.55, c=RED)
    stopwatch(1.25, -.65, s=.7)


@scene('wavelength-frequency-calculator')
def _():
    wave(0, .1, z=.7, c=BLUE, l=3.0, a=.42, n=2)
    wave(0, .5, c=ORANGE, l=3.0, a=.2, n=5, w=.2)


@scene('ohms-law-calculator')
def _():
    battery_cell(-1.0, .3, s=1.05)
    bulb(1.05, .3, s=.9)
    multimeter(.05, -.35, s=.72)
    tube(smooth([(-.9, .1, .1), (-.5, -.2, .05), (0, .55, .05), (.6, .5, .05), (1.0, .3, .12)], 8, False), .035, plastic(RED))


scene_of('watt-hour-calculator', at(laptop, -.35, .45, s=1.1), at(power_bank, .8, -.35, s=.75), at(phone, 1.35, .15, s=.6), at(bolt, -.35, -.55, z=.0, s=.55))


@scene('force-calculator')
def _():
    ramp_c = plastic(BLUE)
    box(-.05, 0, .5, 1.6, .9, .16, ramp_c, .05)
    carton(-.05, 0, z=.58, s=.95)
    for x in (-.55, .45):
        for y in (-.42, .42):
            cyl(x, y, .2, .2, .12, rubber(), .04, (90, 0, 0))
            cyl(x, y, .2, .09, .14, steel(), .02, (90, 0, 0))
    arrow([(-1.75, -.1, .9), (-.7, -.1, .9)], .11, plastic(GREEN), 2.2)
    lunar(1.45, .35, z=1.55, s=.75)


@scene('one-rep-max-calculator')
def _():
    for x in (-.55, .55):
        box(x, .1, .75, .12, .12, 1.5, plastic(DARK), .02)
        box(x, .1, .04, .2, 1.1, .08, plastic(DARK), .02)
        box(x, -.02, 1.36, .12, .34, .07, plastic(DARK), .02)
    barbell(0, -.05, z=.86, s=1.0)


@scene('half-life-calculator')
def _():
    for i in range(4):
        l = 1.2 / 2 ** i
        x = -1.35 + i * .72
        cyl(x, .2, .04 + l / 2, .27, l, liquid(GREEN), .02)
        cyl(x, .2, .74, .3, 1.42, film('#D3ECF2', .2), .05)
        torus(x, .2, 1.45, .3, .03, film('#D3ECF2', .6))
    fossil(1.35, -.4, s=.62)
    hourglass(.35, -.75, s=.6)


@scene('speed-of-sound-calculator')
def _():
    ground(0, .1, w=3.4, h=.9)
    house(1.0, 0, z=.35, s=.36, garden=False, coarse=True)
    cloud(-.65, 0, z=1.6, s=1.15, c='#8E9BAA')
    bolt(-.65, -.15, z=.75, s=.85)
    for i in range(3):
        tube(arc(-.35, 1.1, .4 + i * .28, .4 + i * .28, -48, 30, y=-.2), .035, plastic(GREEN))


@scene('energy-converter')
def _():
    on_balance(lambda: (battery_cell(-.18, 0, z=.02, s=.32), apple(.2, 0, z=.02, s=.32)), lambda: (flame(-.15, 0, z=.02, s=.48), bulb(.22, 0, z=.02, s=.32)), 0, 0)


scene_of('number-base-converter', at(abacus, -.45, .3, s=1.05), at(switches, .85, -.6, s=.8))
scene_of('binary-to-text-converter', at(bulbs_row, -.1, .55, z=.0, s=1.15), at(blank_tiles, .1, -.45, s=1.05))
scene_of('unix-timestamp-converter', at(calendar, -.55, .45, s=1.2, marks=((1, 1),)), at(stopwatch, .55, -.35, s=1.0), at(globe, 1.45, .4, s=.6))


@scene('ip-subnet-calculator')
def _():
    router(0, .55, s=1.05)
    for i in range(4):
        x = -1.35 + i * .9
        tube(smooth([(x * .35, .3, .2), (x * .6, 0, .06), (x, -.4, .1)], 6, False), .035, plastic(DARK))
        box(x, -.6, .27, .55, .5, .5, plastic(COLOURS[i]), .06)
        for k in range(2):
            ball(x - .1 + k * .2, -.86, .38, .035, tex(WHITE, glow=1))


@scene('leap-year-checker')
def _():
    calendar(-.45, .35, s=1.35, ring=(2, 3), marks=((2, 3),))
    frog(.95, -.45, s=1.0)


scene_of('character-counter', at(phone, -.6, .1, s=1.25), at(speech, .65, .2, z=.65, s=1.05), at(pencil, .35, -.75, s=.95))
scene_of('number-to-words-converter', at(cheque, -.15, .25, s=1.3), at(pen, .45, -.65, s=1.05))
scene_of('hex-color-converter', at(palette, -.15, .1, s=1.4), at(brush, .85, .85, s=.95, c=BLUE))
scene_of('aspect-ratio-calculator', at(screen, -.55, .6, s=1.15, w=2.0, h=1.05), at(phone, 1.15, .1, s=.95), at(screen, .15, -.55, s=.7, w=1.1, h=1.1, c=ORANGE))

# ---------- Body ----------
scene_of('bmi-calculator', at(bathroom_scale, -.15, .1, s=1.2, c='#BFE3CC'), at(soft_tape, .75, -.95, s=.85), at(height_chart, 1.05, 1.0, s=.9))
scene_of('bmr-calculator', at(sofa, 0, .3, s=1.15), at(cushion, -.55, .1, z=.55, s=.38), at(gauge, .75, -.65, s=.7))
scene_of('body-fat-calculator', at(mirror, -.75, .4, s=1.15), at(soft_tape, .5, -.35, s=1.15))


@scene('tdee-calculator')
def _():
    mixing_bowl(-.75, .35, s=.95, fill='#7DB843')
    for x, y, c in ((-.9, .2, RED), (-.55, .3, RED), (-.7, .55, ORANGE)):
        ball(x, y, .78, .14, plastic(c, .2))
    sneaker(.75, .15, s=.85, c=BLUE)
    gauge(.35, -.75, s=.62)


@scene('ideal-weight-calculator')
def _():
    on_balance(lambda: weight(0, 0, z=.02, s=.62), lambda: [weight(-.2 + i * .4, 0, z=.02, s=.42) for i in range(2)], 0, 0)


@scene('due-date-calculator')
def _():
    calendar(-.45, .35, s=1.3, ring=(1, 2), marks=((1, 2),), c=BLUE)
    with group(.95, -.4, .0):
        ball(0, 0, 1.05, .32, plastic(YELLOW, .2))
        torus(0, 0, 1.05, .32, .05, plastic(ORANGE))
        cyl(0, 0, .5, .065, .8, plastic(WHITE), .03)
        torus(0, 0, .14, .13, .045, plastic(GREEN), (90, 0, 0))


@scene('ovulation-calculator')
def _():
    with group(-.25, .2, 1.1):
        for i in range(28):
            a = i * 360 / 28
            c = ORANGE if 12 <= i <= 14 else MINT if 8 <= i <= 17 else '#F3E3C8'
            a0 = 90 - a
            shape(circle(1.05, 0, 0, 3, a0 - 11.6, a0 - .6) + circle(.68, 0, 0, 3, a0 - 11.6, a0 - .6)[::-1], .16, plastic(c), .015)
        disc(0, 0, 0, .6, .1, plastic(WHITE), .02)
        shape([(-.05, 0), (.05, 0), (.05, .42), (0, .55), (-.05, .42)], .05, plastic(DARK), .01, y=-.09, rot=(0, 160, 0))
        ball(0, -.1, 0, .09, coin_gold())
    plant(1.15, -.35, h=.8, leaves=3)
    for i in range(6):
        a = math.radians(i * 60)
        ball(1.17 + .17 * math.cos(a), -.42, .95 + .17 * math.sin(a), 1, plastic(PINK), (.12, .06, .12))
    ball(1.17, -.48, .95, .09, plastic(YELLOW))


@scene('pregnancy-week-calculator')
def _():
    for i in range(4):
        with group(-1.05 + i * .62, .45 - i * .12, 0, (-12, 0, 0)):
            box(0, 0, .55, .55, .06, 1.05, paper('#FFFFFF'), .03)
            box(0, -.035, .98, .55, .03, .2, plastic(COLOURS[i]), .02)
            box(0, -.035, .45, .3, .02, .3, plastic(MINT), .05)
    heart(-.55, -.55, s=.62, c='#F07F8E')
    baby_bottle(.85, -.55, s=.75)


@scene('target-heart-rate-calculator')
def _():
    heart(-.55, .3, s=1.35)
    tube([(-1.35, -.02, .85), (-.95, -.02, .85), (-.82, -.02, 1.2), (-.62, -.02, .5), (-.48, -.02, .85), (.25, -.02, .85)], .04, plastic(WHITE))
    stopwatch(.85, -.25, s=.95)
    sneaker(.15, -1.05, s=.55)


@scene('water-intake-calculator')
def _():
    pint(-.75, .1, s=1.35, fill=WATER)
    water_bottle(.25, .3, s=1.2)
    orange_half(.95, -.4, s=.75)


@scene('calories-burned-calculator')
def _():
    flame(-1.15, .5, s=1.35)
    sneaker(.35, -.3, s=1.1)


@scene('body-surface-area-calculator')
def _():
    m = wood(*TIMBER)
    cyl(-.35, .2, .06, .5, .12, wood(), .03)
    with group(-.35, .2, .12):
        ball(0, 0, 1.95, 1, m, (.17, .17, .22))
        cyl(0, 0, 1.7, .05, .12, m, .01)
        lathe(smooth([(.005, .98), (.18, 1.0), (.17, 1.2), (.27, 1.5), (.2, 1.64), (.005, 1.68)], 5, False), m)
        lathe(smooth([(.005, .78), (.2, .8), (.22, .92), (.005, .98)], 5, False), m)
        for s in (-1, 1):
            for a, b, r in (((s * .12, 0, .8), (s * .15, -.02, .43), .075), ((s * .15, -.02, .4), (s * .16, 0, .06), .06), ((s * .3, 0, 1.52), (s * .48, 0, 1.2), .06), ((s * .48, 0, 1.17), (s * .55, -.12, .85), .05)):
                tube([a, b], r, m)
                ball(*b, r * 1.05, m)
            ball(s * .3, 0, 1.53, .085, m)
            ball(s * .56, -.13, .78, .07, m)
            ball(s * .16, -.07, .03, 1, m, (.07, .14, .05))
    soft_tape(.75, -.6, s=1.05)


# ---------- Travel and shopping extras ----------
@scene('gold-value-calculator')
def _():
    digital_scale(-.1, .1, s=1.4)
    shape([(-.55, 0), (.55, 0), (.42, .28), (-.42, .28)], .5, coin_gold(), .04, x=-.35, y=.3, z=.42)
    with group(.65, .1, .42):
        gold_ring(s=.72)
    magnifier(1.35, -.85, s=.75)


scene_of('passport-photo-size-by-country', at(frame_photo, -.5, .3, s=1.15), at(passport, .85, .2, s=.95), at(scissors, .55, -.85, s=.8), at(ruler, -.55, -.75, l=1.9, w=.35))


@scene('motorway-vignette-checker')
def _():
    ground(0, .85, w=3.4, h=.8)
    road(0, 0, l=3.8, w=1.35)
    car(-.35, 0, z=.07, s=.85, c=BLUE)
    road_sign(1.25, .75, s=1.0)
    shape(rounded(.62, .7, .1, 0, .4), .1, plastic(ORANGE), .02, x=1.05, y=-1.0)
    shape([smooth([(-.2, .4), (0, .62), (.2, .4), (0, .18)], 5)], .03, plastic(WHITE), .008, x=1.05, y=-1.06)


scene_of('minimum-wage-by-country', at(globe, -.6, .4, s=1.05), at(clock, .75, .35, r=.72, h=60, m=0), at(stack, .15, -.65, n=5, r=.36), at(stack, .95, -.7, n=3, r=.36))
scene_of('eu-import-vat-calculator', at(van, -.25, .5, s=1.0, c=BLUE), at(carton, .75, -.65, s=.85), at(percent, -.65, -.85, s=.6, c=ORANGE))
scene_of('city-tourist-tax-calculator', at(hotel, -.65, .4, s=.85, floors=4), at(bell, .65, -.1, s=.8), at(room_key, 1.35, .3, s=.75), at(stack, .15, -.9, n=3, r=.34))


# ---------- More maths ----------
scene_of('scientific-calculator', at(calculator, -.45, .3, s=1.45), at(protractor, .95, -.3, s=.72), at(pencil, .45, -.9, s=.85))


@scene('log-calculator')
def _():
    for i, h in enumerate((.75, 1.15, 1.38, 1.52, 1.6)):
        box(-1.1 + i * .52, .35, h / 2, .5, .8, h, wood(*TIMBER), .03)
    snail(-.05, .2, z=1.36, s=.38)
    slide_rule(.05, -.75, s=1.0)


@scene('trig-calculator')
def _():
    torus(-.6, 0, 1.0, .8, .06, plastic(GREEN), (90, 0, 0))
    a = math.radians(42)
    p = (-.6 + .8 * math.cos(a), 0, 1.0 + .8 * math.sin(a))
    tube([(-.6, 0, 1.0), p], .05, plastic(DARK))
    tube([(p[0], 0, 1.0), p], .045, plastic(RED))
    tube([(-.6, 0, 1.0), (p[0], 0, 1.0)], .045, plastic(BLUE))
    ball(*p, .1, plastic(ORANGE))
    ball(-.6, 0, 1.0, .08, plastic(DARK))
    box(-.6, .05, .09, .9, .4, .18, wood(), .03)
    wave(1.15, 0, z=.45, l=1.5, a=.5, n=1, w=.35, c=ORANGE)


@scene('rounding-calculator')
def _():
    m = wood(*TIMBER)
    out = smooth([(-1.6, .25), (-1.1, .28), (-.5, .75), (0, 1.05), (.5, .75), (1.1, .28), (1.6, .25)], 8, False)
    shape(out + [(1.6, 0), (-1.6, 0)], .7, m, .03)
    for x, z, c in ((.28, 1.14, ORANGE), (.72, .8, ORANGE), (1.38, .42, ORANGE), (-.6, .87, BLUE), (-1.38, .42, BLUE)):
        ball(x, -.05, z, .17, plastic(c, .12))
    flag(0, .1, z=1.0, h=.8, s=.8)


@scene('significant-figures-calculator')
def _():
    cylinder(-1.0, .3, s=1.25)
    ball_tray(.35, .2, colours=(GREEN, GREEN, GREEN, GREY, GREY), w=2.1)
    magnifier(.35, -.45, s=1.15)


@scene('big-number-calculator')
def _():
    ground(0, .4, w=3.8, h=.5)
    for i in range(7):
        c = COLOURS[i % 6]
        x, y, k = 1.35 - i * .5, -.75 + i * .22, 1 - i * .085
        box(x, y, .42 * k + .02 * i, .44 * k, .42 * k, .4 * k, plastic(c), .05)
        for s in (-1, 1):
            cyl(x + s * .12 * k, y - .22 * k, .1 * k + .02 * i, .1 * k, .05, rubber(), .01, (90, 0, 0))
    cyl(1.37, -.75, .74, .09, .28, plastic(DARK), .02)


@scene('long-multiplication-calculator')
def _():
    box(0, 0, .06, 2.9, 1.9, .12, wood(), .03)
    box(0, 0, .13, 2.7, 1.7, .03, paper('#FBF6EA'), .01)
    for i in range(10):
        box(-1.35 + i * .3, 0, .147, .012, 1.7, .004, tex(MINT), 0)
    for j in range(6):
        box(0, -.75 + j * .3, .147, 2.7, .012, .004, tex(MINT), 0)
    for i, n in enumerate((1, 2, 4, 3)):
        for k in range(n):
            box(-.9 + i * .6, .15, .29 + k * .28, .3, .3, .27, plastic(COLOURS[i]), .025)
    arrow(arc(.6, 1.25, .3, .4, 10, 165, y=.15), .045)


@scene('expanded-form-calculator')
def _():
    k = .115
    box(-1.05, .1, .575, 1.15, 1.15, 1.15, plastic(GREEN), .02)
    line = plastic(DEEP)
    for i in range(1, 10):
        box(-1.05 - .575 + i * k, -.478, .575, .012, .006, 1.15, line, 0)
        box(-1.05, -.478, i * k, 1.15, .006, .012, line, 0)
        box(-.472, .1 - .575 + i * k, .575, .006, .012, 1.15, line, 0)
        box(-.472, .1, i * k, .006, 1.15, .012, line, 0)
    for j in range(2):
        with group(.1 + j * .28, .1, 0):
            box(0, 0, .575, k, 1.15, 1.15, plastic(BLUE), .015)
            for i in range(1, 10):
                box(0, -.576, i * k, k, .006, .012, plastic(NAVY), 0)
    for j in range(3):
        box(.82 + j * .2, -.1, .575, k, k, 1.15, plastic(ORANGE), .012)
        for i in range(1, 10):
            box(.82 + j * .2, -.1 - k / 2, i * k, k, .006, .012, plastic('#B4561A'), 0)
    for j in range(4):
        box(.75 + (j % 2) * .28, -.55 - (j // 2) * .26, .09, .17, .17, .17, plastic(RED), .02)


@scene('matrix-calculator')
def _():
    def tray(cs):
        box(0, 0, .06, 1.5, 1.5, .12, wood(), .03)
        for i in range(4):
            box(-.72 + i * .48, 0, .17, .05, 1.5, .14, wood(), .01)
            box(0, -.72 + i * .48, .17, 1.5, .05, .14, wood(), .01)
        for i in range(9):
            ball(-.48 + (i % 3) * .48, -.48 + (i // 3) * .48, .26, .16, plastic(cs[i % len(cs)], .12))
    with group(-.55, .3, .05, (0, 0, 0), 1.0):
        with group(rot=(48, 0, 0), z=.55):
            tray((BLUE, GREEN, BLUE, ORANGE))
    with group(.85, -.6, 0, s=.95):
        tray((GREEN, ORANGE, RED, BLUE))


@scene('cubic-equation-solver')
def _():
    grid_board(0, .1, s=1.15)
    with group(0, .1, 0, s=1.15):
        p = [(x / 30, .57 + 1.15 * ((x / 30) ** 3 - .72 * (x / 30)) + .28) for x in range(-32, 33)]
        curve([(x, z) for x, z in p if .1 < z < 2.0], PURPLE, r=.045)
        roots = [a[0] for a, b in zip(p, p[1:]) if (a[1] - .57) * (b[1] - .57) <= 0]
        for x in roots:
            bead(x, .57, ORANGE, r=.1)


@scene('combinations-permutations-calculator')
def _():
    podium(-.05, .35, s=1.05)
    for x, z, c in ((-.78, .58, RED), (-.05, .95, YELLOW), (.68, .37, BLUE)):
        ball(x, .35, z + .24, .24, plastic(c, .12))
    ball_tray(.05, -.6, s=1.0, colours=(GREEN, RED, PURPLE, YELLOW, BLUE))


@scene('probability-calculator')
def _():
    die(-.65, .1, s=1.25, c=RED)
    with group(.75, 0, 1.45, (0, 28, 0)):
        big_coin(0, 0, z=-.6, r=.6)
    die(.55, -.65, s=.62, c=BLUE, faces=(2, 4, 6))


@scene('confidence-interval-calculator')
def _():
    bell_curve(0, .15, s=1.1, bands=(GREEN, '#D5D9D6'))
    for s in (-1, 1):
        box(s * .62, -.35, .55, .07, .07, 1.0, plastic(ORANGE), .02)
        box(s * .53, -.35, 1.03, .24, .07, .07, plastic(ORANGE), .02)
        box(s * .53, -.35, .08, .24, .07, .07, plastic(ORANGE), .02)


@scene('deviation-score-calculator')
def _():
    report(-.75, .45, s=1.05)
    bell_curve(.75, .15, s=.75, c=BLUE)
    flag(1.05, .15, z=.9, h=.8, s=.8)
    pencil(.3, -.75, s=.9)


@scene('stem-and-leaf-plot-generator')
def _():
    tube([(-.35, 0, .05), (-.35, 0, 2.2)], .07, tex('#5BA83A'))
    m = plastic('#4DB848')
    for j, n in enumerate((2, 4, 5, 3, 1)):
        z = 2.0 - j * .43
        ball(-.35, 0, z, .11, plastic(ORANGE))
        tube([(-.35, 0, z), (-.35 + n * .33, 0, z)], .03, tex('#5BA83A'))
        for i in range(n):
            with group(-.05 + i * .33, -.02, z + .1, (0, 25, 0)):
                ball(0, 0, 0, 1, m, (.09, .05, .17))
    box(0, .05, .03, 2.0, .6, .06, wood(), .02)


@scene('factor-calculator')
def _():
    for (a, b), x, y, c in (((1, 12), -1.35, .1, BLUE), ((2, 6), -.6, .1, ORANGE), ((3, 4), .5, .1, GREEN)):
        for i in range(a):
            for j in range(b):
                box(x + i * .23, y, .1 + j * .19, .22, .3, .18, plastic(c), .025)
    magnifier(1.05, -.55, s=.95)


@scene('lcd-calculator')
def _():
    slices(2, r=.5, lift=(0,), x=-1.2, y=.65, h=.18, on=BLUE)
    slices(3, r=.5, lift=(0,), x=.05, y=.75, h=.18, on=ORANGE)
    slices(4, r=.5, lift=(0,), x=1.3, y=.55, h=.18, on=PURPLE)
    slices(12, r=.8, lift=(0, 1, 2, 3, 4), x=.1, y=-.7, h=.2)


@scene('fraction-converter')
def _():
    slices(8, r=.95, lift=(0, 1, 2), x=-.6, y=.1, h=.26)
    jug(1.0, .15, s=.95, fill=ORANGE, level=.375)


@scene('area-calculator')
def _():
    box(0, 0, .05, 3.0, 2.1, .1, wood(), .03)
    box(0, 0, .11, 2.85, 1.95, .03, paper('#FBF6EA'), .01)
    for i in range(10):
        box(-1.35 + i * .3, 0, .127, .012, 1.95, .004, tex(MINT), 0)
    for j in range(7):
        box(0, -.9 + j * .3, .127, 2.85, .012, .004, tex(MINT), 0)
    slab(-.75, .45, z=.12, c=BLUE, outline=[(-.6, -.3), (.6, -.3), (.6, .3), (-.6, .3)])
    slab(.75, .45, z=.12, c=ORANGE, outline=[(-.55, -.4), (.55, -.4), (-.2, .45)])
    cyl(-.75, -.45, .2, .42, .16, plastic(RED), .03)
    poly_tile(.65, -.45, z=.12, c=GREEN, r=.45)


@scene('perimeter-calculator')
def _():
    box(0, .1, .07, 2.6, 1.7, .14, tex('#79C254', '#4E9A38', .85, 6, .9, 40), .04)
    p = [(-1.2, -.65), (1.2, -.65), (1.2, .85), (-1.2, .85)]
    for x, y in p:
        cyl(x, y, .4, .06, .62, wood(), .02)
        ball(x, y, .73, .08, plastic(RED))
    tube([(x, y, .55) for x, y in p], .03, plastic(ORANGE), True)
    tree(-.5, .3, z=.12, s=.62)
    tape(.75, -1.05, s=.75)


@scene('rectangle-calculator')
def _():
    m = wood()
    for x in (-1.25, 1.25):
        box(x, .1, 1.0, .18, .16, 2.0, m, .03)
    for z in (.09, 1.91):
        box(0, .1, z, 2.68, .16, .18, m, .03)
    box(0, .15, 1.0, 2.4, .04, 1.7, paper('#E6F3EC'), .01)
    tube([(-1.18, .02, .16), (1.18, .02, 1.84)], .028, plastic(ORANGE))
    set_square(.35, -.6, s=.85)


@scene('regular-polygon-calculator')
def _():
    poly_tile(-.75, .3, n=6, c=GREEN, r=.8)
    poly_tile(.75, .45, n=8, c=RED, r=.72, turn_=22.5)
    poly_tile(.1, -.75, n=5, c=BLUE, r=.62, turn_=90)


scene_of('cuboid-calculator', at(crate, -.35, .3, s=1.3), at(tape, .85, -.65, s=.85, l=1.9), at(jug, 1.25, .6, s=.75))


@scene('cube-calculator')
def _():
    k = 1.5
    box(-.35, .1, k / 2 + .02, k, k, k, film('#BFE6D2', .28), .03)
    c = [(-.35 + sx * k / 2, .1 + sy * k / 2, .02 + sz * k) for sx in (-1, 1) for sy in (-1, 1) for sz in (0, 1)]
    for i in range(8):
        for j in range(i + 1, 8):
            if sum(abs(a - b) > .01 for a, b in zip(c[i], c[j])) == 1:
                tube([c[i], c[j]], .03, plastic(GREEN))
    tube([c[0], c[7]], .045, plastic(ORANGE))
    for q in (c[0], c[7]):
        ball(*q, .09, plastic(RED))
    die(1.05, -.6, s=.62, c=BLUE)


scene_of('triangular-prism-calculator', at(tent, -.35, .35, s=1.05), at(tri_prism, .95, -.55, s=.72, c=YELLOW))


@scene('hemisphere-calculator')
def _():
    lathe([(.95 * math.cos(math.radians(a)), 1.0 + .95 * math.sin(math.radians(a))) for a in range(-88, 1, 8)] + [(.88 * math.cos(math.radians(a)), 1.0 + .88 * math.sin(math.radians(a))) for a in range(0, -89, -8)], plastic(BLUE, .2), -.6, .15)
    cyl(-.6, .15, .04, .35, .1, plastic(BLUE, .2), .02)
    ball(-.6, .15, .92, 1, liquid(WATER), (.87, .87, .02))
    lathe([(.7 * math.cos(math.radians(a)), .08 + .7 * math.sin(math.radians(a))) for a in range(0, 90, 6)], plastic(ORANGE, .2), .95, -.45)
    ball(.95, -.45, .82, .09, plastic(ORANGE))


@scene('rhombus-calculator')
def _():
    with group(-.3, 0, 1.2):
        shape([(0, -1.15), (.85, 0), (0, 1.15), (-.85, 0)], .16, plastic(ORANGE), .04)
        tube([(0, -.1, -1.1), (0, -.1, 1.1)], .03, plastic(WHITE))
        tube([(-.8, -.1, 0), (.8, -.1, 0)], .03, plastic(WHITE))
        ball(0, -.12, 0, .08, plastic(RED))
    protractor(.85, -.45, s=.75)


@scene('distance-between-points-calculator')
def _():
    grid_board(0, .1, s=1.15)
    with group(0, .1, 0, s=1.15):
        curve([(-.78, .83), (.78, 1.35)], ORANGE, r=.022)
        for x, z in ((-.78, .83), (.78, 1.35)):
            pin(x, -.2, z=z, s=.36)
    ruler(0, -.75, l=2.6, w=.35)


@scene('line-intersection-calculator')
def _():
    grid_board(0, .1, s=1.15)
    with group(0, .1, 0, s=1.15):
        curve([(-1.05, .5), (1.05, 1.75)], BLUE, r=.045)
        curve([(-1.0, 1.8), (.95, .3)], GREEN, y=-.13, r=.045)
        bead(-.033, 1.105, RED, y=-.2, r=.14)


scene_of('coordinate-converter', at(globe, -.2, .1, s=1.4), at(pin, .85, -.55, s=.95))


@scene('bearing-calculator')
def _():
    globe(.65, .35, s=1.05)
    with group(-.6, -.15, .02):
        cyl(0, 0, .12, .85, .24, coin_gold(), .05)
        cyl(0, 0, .25, .74, .02, plastic(WHITE), 0)
        for i in range(24):
            a = math.tau * i / 24
            box(.64 * math.cos(a), .64 * math.sin(a), .265, .14 if i % 6 == 0 else .07, .02, .008, tex(DARK), 0, (0, 0, math.degrees(a)))
        for k, c in ((0, RED), (180, NAVY)):
            shape([(-.11, 0), (.11, 0), (0, .56)], .03, plastic(c), .005, z=.3, rot=(-90, 0, k - 35))
        cyl(0, 0, .32, .07, .06, coin_gold(), .02)


scene_of('scale-calculator', at(city_map, -.1, .55, s=1.15, route=False), at(train, .15, -.35, s=.62), at(ruler, 0, -.95, l=2.8, w=.35))


# ---------- Motion ----------
@scene('potential-energy-calculator')
def _():
    for x in (-1.1, .5):
        box(x, .2, 1.1, .12, .3, 2.2, wood(), .02)
    box(-.3, .2, 2.2, 1.85, .3, .14, wood(), .02)
    cyl(-.3, .2, 1.98, .2, .14, plastic(GREEN), .02, (90, 0, 0))
    tube([(-.3, .12, 1.8), (-.3, .12, 1.45)], .022, tex('#C9B38A'))
    weight(-.3, .12, z=.72, s=.95)
    box(-.3, .1, .06, 2.0, .9, .12, stone(), .03)
    spring(1.15, -.35, h=1.0)
    ball(1.15, -.35, 1.2, .2, plastic(ORANGE))


@scene('free-fall-calculator')
def _():
    height_chart(-.6, .2, s=1.2)
    for i, (z, k) in enumerate(((2.3, .3), (1.95, .5), (1.4, .75))):
        ball(.3, 0, z, .24, film('#F6A562', k * .6))
    ball(.3, 0, .62, .26, plastic(ORANGE, .15))
    stopwatch(1.05, -.45, s=.75)


scene_of('average-velocity-calculator', at(road, 0, .15, l=3.9, w=1.35), at(car, -.55, .15, z=.07, s=.8, c=ORANGE), at(flag, 1.45, .35, z=.05, h=1.7), at(stopwatch, .85, -.85, s=.75))
scene_of('acceleration-calculator', at(road, 0, .2, l=3.9, w=1.35), at(convertible, -.15, .2, z=.07, s=.95), at(gauge, .85, -.85, s=.6, needle=20))

# ---------- Electricity ----------
scene_of('voltage-drop-calculator', at(cable_drum, -.75, .4, s=.95), at(cable_cut, .55, -.65, s=.9), at(bulb, 1.25, .35, s=.85))
scene_of('resistor-color-code-calculator', at(resistor, 0, 0, s=1.45))
scene_of('mixing-ratio-calculator', at(jerry_can, -.75, .35, s=1.1, c=RED), at(jug, .55, .1, s=.95, fill=OIL), at(travel_bottle, 1.3, -.35, s=.75, c='#5B3A25', cap=YELLOW))
scene_of('pool-salt-calculator', at(pool, -.1, .2, s=.95), at(sack, 1.05, -.75, s=.75, c='#DDE7EA'), at(salt_dish, .2, -1.05, s=.65))


@scene('aquarium-volume-calculator')
def _():
    box(0, .1, .16, 2.55, 1.25, .2, tex('#E8CE9A', '#CFAE74', .95, 10, .9, 40), .03)
    box(0, .1, .78, 2.5, 1.2, 1.1, film('#7CC4EC', .3), .01)
    box(0, .1, .86, 2.6, 1.3, 1.6, film('#DDF1F7', .1), .02)
    for z in (.05, 1.68):
        for y in (-.55, .75):
            box(0, y, z, 2.68, .07, .09, plastic(DARK), .02)
        for x in (-1.3, 1.3):
            box(x, .1, z, .07, 1.35, .09, plastic(DARK), .02)
    for x, y, z, c, d in ((-.55, -.2, .95, ORANGE, 1), (.45, -.1, 1.1, YELLOW, -1), (.1, -.3, .6, RED, 1)):
        ball(x, y, z, 1, plastic(c, .15), (.2, .08, .13))
        shape([(-d * .15, 0), (-d * .34, .13), (-d * .34, -.13)][::d], .03, plastic(c), .01, x=x, y=y, z=z)
        ball(x + d * .12, y - .07, z + .03, .025, tex(DARK))
    for x in (-1.0, .95):
        for k in range(3):
            tube(smooth([(x + k * .09, .3, .2), (x + k * .09 + .07, .3, .6), (x + k * .09 - .05, .3, 1.0 + k * .12)], 6, False), .03, plastic('#3BA64F'))


# ---------- Everyday ----------
@scene('money-counter')
def _():
    for i, (c, n) in enumerate(((GREEN, 9), (BLUE, 7), (ORANGE, 5))):
        banknote(-1.0 + i * .95, .5, c=c, n=n, s=.9, rz=90)
    for i, n in enumerate((6, 5, 4, 2)):
        stack(-1.1 + i * .72, -.65, n=n, r=.31)


scene_of('attendance-percentage-calculator', at(calendar, -.45, .45, s=1.3, marks=((0, 0), (0, 1), (0, 3), (1, 0), (1, 1), (1, 2), (2, 0))), at(backpack, .95, -.15, s=.8, c=BLUE))
scene_of('test-grade-calculator', at(report, -.55, .35, s=1.3), at(apple, .85, -.15, s=.95), at(pen, .45, -.85, s=.9, c=RED))


@scene('weton-calculator')
def _():
    with group(-.4, .25, 1.1):
        cyl(0, 0, 0, 1.1, .16, wood(), .04, (90, 0, 0))
        for i in range(5):
            shape(circle(.98, 0, 0, 10, i * 72 + 2, i * 72 + 70) + circle(.42, 0, 0, 6, i * 72 + 4, i * 72 + 68)[::-1], .06, wood(('#C98F55', '#8F5A2C')[i % 2] if i < 4 else '#B9793F', '#6B3F1E'), .015, y=-.1)
            a = math.radians(i * 72 + 36)
            ball(.7 * math.cos(a), -.14, .7 * math.sin(a), .1, plastic(COLOURS[i]))
        ball(0, -.1, 0, 1, coin_gold(), (.28, .12, .28))
    with group(1.0, -.4, .0):
        for i, (x, y, z) in enumerate(((0, 0, .1), (.38, -.25, .08), (-.1, -.42, .08))):
            for k in range(5):
                a = math.radians(k * 72 + i * 20)
                ball(x + .13 * math.cos(a), y + .13 * math.sin(a), z, 1, plastic('#FFFDF6'), (.12, .1, .035), (0, 0, k * 72 + i * 20))
            ball(x, y, z + .03, .055, plastic(YELLOW))


@scene('selamatan-calculator')
def _():
    m = wood('#C99A5B', '#9A6B34')
    cyl(-.2, .15, .08, 1.15, .14, m, .05)
    for i in range(3):
        torus(-.2, .15, .12 + i * .06, 1.13 + i * .02, .045, m)
    ball(-.2, .15, .16, 1, plastic('#4DB848', .5), (1.0, 1.0, .06))
    lathe(smooth([(.52, .16), (.36, .75), (.12, 1.3), (.005, 1.42)], 6, False), tex('#F6C94A', '#E3A82A', .9, 18, .9, 60), -.2, .15)
    for i in range(8):
        a = math.tau * i / 8
        ball(-.2 + .78 * math.cos(a), .15 + .78 * math.sin(a), .26, .14, plastic((RED, ORANGE, '#EFC8A0', '#7DB843')[i % 4]), (1, 1, .75))
    cyl(1.25, -.35, .4, .16, .8, tex('#FBF3E0', None, .5), .03)
    flame(1.25, -.35, z=.8, s=.3)


@scene('t9-text-converter')
def _():
    with group(-.45, .1, .05, (-10, 0, 0)):
        box(0, 0, 1.15, 1.05, .3, 2.3, plastic(BLUE), .15)
        box(0, -.15, 1.72, .8, .04, .62, plastic(DARK), .04)
        box(0, -.175, 1.72, .7, .02, .52, tex('#B9D98A', '#A3C672', .3), .02)
        for r in range(4):
            for c in range(3):
                box(-.28 + c * .28, -.16, 1.12 - r * .24, .22, .08, .16, plastic(WHITE), .05)
        cyl(.35, 0, 2.38, .05, .35, plastic(DARK), .02)
    speech(.95, .1, z=.75, s=.9, c=GREEN)


@scene('zodiac-sign-calculator')
def _():
    ball(0, .1, 1.15, .62, tex(NAVY, '#1B2C52', .4, 2, .1, coat=.5))
    rnd = random.Random(6)
    for _ in range(26):
        a, b = rnd.uniform(-1.3, 1.3), rnd.uniform(-1.1, 1.1)
        q = (.625 * math.sin(a) * math.cos(b), .1 - .625 * math.cos(a) * math.cos(b), 1.15 + .625 * math.sin(b))
        ball(*q, rnd.uniform(.015, .035), tex('#FFE58A', glow=1.2))
    for i in range(12):
        a = math.radians(i * 30 + 15)
        disc(1.15 * math.cos(a), .1, 1.2 + 1.15 * math.sin(a), .17, .08, plastic(COLOURS[i % 6]), .02)
        disc(1.15 * math.cos(a), .04, 1.2 + 1.15 * math.sin(a), .1, .04, coin_gold(), .01)


scene_of('todays-date', at(calendar, -.65, .55, s=1.15, ring=(1, 1), marks=((1, 1),)), at(tear_calendar, .75, .25, s=.95, c=BLUE), at(clock, .15, -.55, z=.0, r=.42, h=60, m=0, feet=True))
scene_of('plywood-calculator', at(panels, -.1, .25, s=1.2, c='#D9AE74', d2='#C08F52'), at(saw, .1, .2, z=.58, s=.78), at(tape, .85, -.95, s=.7))
scene_of('board-and-batten-calculator', at(batten_wall, -.1, .35, s=1.1), at(level, .15, -.45, s=.95), at(tape, 1.15, -.65, s=.65))
scene_of('savings-bond-calculator', at(scroll, -.7, .5, s=1.15), at(stack, .35, .05, n=2, r=.36), at(stack, 1.1, .05, n=5, r=.36), at(ribbon, -.7, .15, z=.35, s=.6), at(hourglass, .55, -.85, s=.65))
scene_of('ppf-calculator', at(passbook, -.8, .1, s=1.0), at(stack, .15, .35, n=2, r=.33), at(stack, .85, .35, n=4, r=.33), at(stack, 1.55, .35, n=6, r=.33), at(plant, .55, -.65, s=.8, h=1.0))
scene_of('poland-e8-points-calculator', at(report, -.65, .45, s=1.1), at(bars, .85, .35, s=.85), at(diploma, .35, -.6, z=.0, s=.75), at(pencil, -.55, -.75, s=.85))


# ---------- Random ----------
def hand(x, y, z=0, s=1, rz=0):
    """An open hand, palm up, reaching from the right."""
    skin = tex('#E8B48E', '#D99C74', .6, 3, .1)
    with group(x, y, z, (0, 0, rz), s):
        ball(0, 0, .1, 1, skin, (.5, .4, .13))
        for i in range(4):
            tube(smooth([(-.35, -.27 + i * .18, .12), (-.65, -.3 + i * .2, .16), (-.92 + abs(i - 1.5) * .06, -.32 + i * .21, .28)], 5, False), .085, skin)
            ball(-.92 + abs(i - 1.5) * .06, -.32 + i * .21, .28, .085, skin)
        tube(smooth([(.1, -.3, .12), (-.12, -.55, .2), (-.3, -.62, .33)], 5, False), .09, skin)
        ball(-.3, -.62, .33, .09, skin)
        cyl(.62, 0, .1, .21, .6, skin, .05, (0, 90, 0))
        cyl(1.0, 0, .1, .28, .4, plastic(GREEN), .06, (0, 90, 0))


@scene('coin-flipper')
def _():
    hand(.1, 0, s=1.15)
    with group(-.1, 0, 1.55, (0, 24, 0)):
        big_coin(0, 0, z=-.6, r=.6)
    for s in (-1, 1):
        tube(arc(-.1, 1.55, .85, .85, 25 if s > 0 else 205, 65 if s > 0 else 245), .035, plastic(GREEN))


@scene('random-number-generator')
def _():
    lathe([(.92 * math.cos(math.radians(a)), 1.25 + .92 * math.sin(math.radians(a))) for a in range(-88, 89, 6)], film('#D3ECF2', .18), -.35, .2)
    rnd = random.Random(8)
    for i in range(26):
        a, d = rnd.uniform(0, math.tau), .62 * math.sqrt(rnd.random())
        z = .72 + .24 * (i // 9) + rnd.uniform(-.05, .05)
        ball(-.35 + d * math.cos(a), .2 + d * math.sin(a), z, .17, plastic(COLOURS[i % 6], .12))
    cyl(-.35, .2, .15, .75, .3, plastic(GREEN), .06)
    cyl(-.35, .2, 2.2, .12, .14, coin_gold(), .03)
    ball(.75, -.45, .2, .2, plastic(ORANGE, .12))
    ball(1.2, -.2, .2, .2, plastic(BLUE, .12))


scene_of('dice-roller', at(die, -.85, .25, s=1.0, c=RED), at(poly_die, .45, .4, s=1.15, c=BLUE), at(poly_die, .45, -.75, s=.85, kind='octa', c=GREEN))


@scene('random-name-picker')
def _():
    m = tex('#2B2F36', '#1D2025', .7, 6, .3, 60)
    lathe([(0, .04), (.62, .04), (.72, 1.2), (1.15, 1.25), (1.15, 1.31), (.68, 1.28), (.58, .1), (0, .1)], m, -.1, .1)
    torus(-.1, .1, .98, .71, .05, plastic(RED))
    for i, (x, y, a, c) in enumerate(((-.35, .1, -20, '#FBF0D9'), (.1, .2, 15, '#D9EFE1'), (-.1, -.05, 40, '#FBE0C8'))):
        box(x, y, 1.28, .42, .05, .5, paper(c), .01, (0, a, 0))
    with group(.55, -.25, 1.75, (0, 24, 0)):
        for s in (-1, 1):
            with group(0, 0, 0, (0, 0, s * 12)):
                box(s * .24, 0, 0, .48, .025, .5, paper('#FBF0D9'), .005)
        box(-.24, -.045, .05, .26, .008, .04, tex(MID), 0)
        box(.2, -.045, .05, .26, .008, .04, tex(MID), 0)


@scene('random-letter-generator')
def _():
    with group(-.65, .3, .0, (0, 0, 0)):
        sack(0, 0, s=1.45, c='#7FA98C')
    k = planks('#EBCB94', '#D3AC6C')
    for x, y, a, z in ((.35, .1, 20, 0), (.75, -.35, -15, 0), (.15, -.55, 40, 0), (1.2, .1, 5, 0), (.6, -.05, -30, .17), (-.5, -.85, 12, 0), (1.05, -.8, 33, 0)):
        with group(x, y, z, (0, 0, a)):
            box(0, 0, .08, .36, .36, .16, k, .04)
