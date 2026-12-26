"""One composition per tool, from its brief in docs/seo-microtools/ILLUSTRATION_MANIFEST.md."""
from props import *

SCENES = {}


def scene(slug):
    def add(f):
        SCENES[slug] = f
        return f
    return add


# ---------- Hub headliners ----------
@scene('loan-calculator')
def _():
    line_chart(.55, .3, pts=((0, 1.35), (.5, 1.05), (1, .72), (1.6, .3)), s=1.15)
    stacks(-1.3, -.45, (5, 3), gap=.74, r=.36)
    coin(.5, -1.0, r=.34)


@scene('compound-interest-calculator')
def _():
    jar(0, 0, layers=6, lid=False)
    plant(0, 0, z=1.1, h=1.9, leaves=6, s=.95)
    coin(1.25, -.35, r=.36)
    coin(-1.2, -.5, z=.34, tilt=74, rz=24, r=.34)


@scene('inflation-calculator')
def _():
    basket(-.35, 0, s=1.1)
    up_arrow(1.25, .1, h=2.1, w=1.05)


@scene('paint-calculator')
def _():
    half_wall(0, .7)
    paint_tin(-.75, -.4, s=.85)
    roller(.85, -.15, s=.85, rz=0, lean=-14)


@scene('tile-calculator')
def _():
    with group(z=.95, rot=(24, 0, 0)):
        tiles(rz=-14, n=4, m=3)


@scene('square-footage-calculator')
def _():
    with group(z=.35, rot=(30, 0, 0)):
        notebook_plan(rz=-6)
        pencil(-.75, -.72, rz=24, z=.05, l=1.0)
    tape(1.3, -1.0, s=.75, l=1.3)


@scene('percentage-calculator')
def _():
    percent(-.35, 0, s=1.25)
    receipt(1.2, .15, rz=-10, s=1.05)


@scene('discount-calculator')
def _():
    with group(-.4, 0, .1, (0, -10, 0)):
        shape([(-.6, .08), (-.52, 0), (.0, 0), (.24, .42), (.6, .3), (.6, 1.4), (.26, 1.85), (-.26, 1.85), (-.6, 1.4), (-.6, .08)], .13, GREEN, .03)
        torus(0, -.07, 1.5, .13, .035, steel(), (90, 0, 0))
        disc(0, -.06, 1.5, .1, .03, DEEP, .005)
        tube(smooth([(0, -.09, 1.5), (.1, -.17, 1.95), (.4, -.05, 2.15), (.6, .1, 1.95)], 8, False), .028, CREAM)
    with group(1.05, -.3, .05, (0, -14, 0)):
        scissors(s=.95)


@scene('age-calculator')
def _():
    cake(-.65, -.2)
    calendar(1.05, .4, marks=((1, 2),), ring=(1, 2), s=.95)


# ---------- Flights ----------
@scene('flight-distance-calculator')
def _():
    globe(0, 0, s=1.15, r=.85, stand=False)
    dots = arc(0, 1.05, 1.62, 1.28, 158, 22, -.2, 15)
    for i, p in enumerate(dots):
        if not 5 < i < 11:
            ball(*p, .05, GREEN)
    airliner(.02, -.25, z=2.42, s=.5, rz=-6, tilt=22)
    pin(-1.52, -.2, z=.78, s=.5)
    pin(1.52, -.2, z=.78, s=.5)


@scene('nearest-airport-finder')
def _():
    for r, c in ((1.55, '#CDEBD6'), (1.12, '#A6DDB9'), (.68, MINT)):
        cyl(-.35, 0, .03 + (1.55 - r) * .06, r, .06, c, .02)
    pin(-.35, 0, z=.1, s=1.15)
    tower(1.15, .2, s=.75)


@scene('flight-arrival-time-calculator')
def _():
    clock(0, 0, h=60, m=0, r=.95)
    sun(-1.2, -.1, r=.24, z0=1.5)
    moon(1.02, -.15, z=1.2, r=.3)
    airliner(.05, .1, z=2.65, s=.85, tilt=16, lean=9, rz=-8)


# ---------- Trip money ----------
@scene('tip-calculator')
def _():
    box(0, 0, .08, 2.5, 1.5, .16, DARK, .07)
    box(0, 0, .15, 2.3, 1.3, .06, '#565D65', .03)
    receipt(-.4, .2, z=.17, tilt=-14, s=.95)
    stack(.45, -.2, n=3, z=.17, r=.3)
    coin(-.25, -.42, z=.17, r=.27)
    with group(1.0, -.35, .15):
        disc(0, 0, .45, .45, .14, GREEN, .04)
        percent(0, -.09, z=.19, c=WHITE, s=.31)


@scene('points-value-calculator')
def _():
    with group(-.75, .1, .35, (0, -8, 0), 1.1):
        card(chip=False)
        box(0, -.042, .2, 1.68, .02, .14, DEEP, .005)
        star(-.45, -.05, z=.45, r=.2)
    star(.38, -.2, z=1.35, r=.34)
    star(.92, -.25, z=.78, r=.3)
    big_coin(1.35, -.3, z=0, r=.36)
    coin(.55, -.65, r=.32)


@scene('cruise-drink-package-calculator')
def _():
    waves(-.25, 0, w=4.0)
    cruise_ship(-.35, 0, z=.12, s=.95)
    cocktail(1.45, -1.05, s=1.0)
    big_coin(.55, -1.15, r=.34)


# ---------- On the trip ----------
@scene('travel-adapter-checker')
def _():
    socket(-.85, .2, s=1.1)
    adapter(.75, -.1, s=1.0)
    for x, w in ((.1, .07), (.42, .07)):
        box(1.25 + x, -.75, .2, w, .2, .34, steel(), .02)
    box(1.5, -.75, .07, .62, .34, .14, DEEP, .05)


@scene('driving-side-by-country')
def _():
    with group(z=.6, rot=(26, 0, 0)):
        road(l=3.8, w=2.2)
        car(-.75, .52, z=.06, s=.62, c=GREEN)
        car(.85, -.52, z=.06, s=.62, rz=180, c=RED)


@scene('itinerary-overlap-checker')
def _():
    calendar(-.55, .35, marks=((0, 2), (0, 3), (1, 0)), rows=3)
    calendar(.55, -.25, marks=((1, 0), (1, 1), (1, 2)), c=BLUE, rows=3)
    warning(1.35, -.75, s=.62)


# ---------- Weather ----------
@scene('sunrise-sunset-calculator')
def _():
    clock(.0, .7, z=.5, r=1.05, h=-90, m=0)
    sun(-.62, -.05, r=.6, half=True, z=.42)
    hill(.0, -.15, w=4.0, h=.62)
    hill(1.0, -.45, w=2.2, h=.48, c='#3FA652')


@scene('feels-like-temperature-calculator')
def _():
    thermometer(-.15, 0, c=RED, level=.7)
    sun(-1.2, .1, r=.42, z0=1.55)
    wind(1.2, 0, z=.35, s=.95)


@scene('dew-point-calculator')
def _():
    leaf(-1.2, 0, z=.25, l=2.2)
    for x, z, r in ((-.72, .5, .14), (-.25, .72, .17), (.0, 1.18, .13)):
        ball(x, -.14, z, r, mat('#7CC6F2', .08), (1, .55, 1))
    drop(-.15, -.35, r=.2)
    thermometer(1.25, .05, level=.5, s=.95)
    box(1.55, -.12, 1.0, .3, .08, .09, GREEN, .03)


# ---------- Home ----------
@scene('rent-increase-calculator')
def _():
    house(-.35, 0, s=1.0)
    up_arrow(1.4, -.1, h=2.2, w=1.0)


@scene('move-in-cost-calculator')
def _():
    door_open(-.55, .2)
    key(.75, -.35, l=1.35, lean=-18)
    stack(1.4, -.5, n=4, r=.34)
    stack(.35, -.95, n=2, r=.32)


@scene('electricity-cost-calculator')
def _():
    bulb(.0, .15, s=1.1)
    plug(-1.45, 0, s=1.0)
    big_coin(1.2, -.2, r=.48)


@scene('mortgage-calculator')
def _():
    calendar(-.95, .5, marks=((0, 0), (1, 0), (2, 0)), s=1.2)
    house(.55, -.1, s=.85)
    stack(1.85, -.55, n=4, r=.3)
    stack(-.95, -.75, n=2, r=.3)


@scene('home-affordability-calculator')
def _():
    balance(left=.12, right=-.12)
    x, y, z = pan(-1, .12)
    house(x, y, z=z, s=.46, garden=False)
    x, y, z = pan(1, -.12)
    stack(x - .16, y, z=z, n=5, r=.24, seed=2)
    stack(x + .26, y - .12, z=z, n=3, r=.22)


@scene('rent-vs-buy-calculator')
def _():
    balance()
    x, y, z = pan(-1)
    key(x, y, z=z + .02, l=1.0, s=.95, lean=12)
    x, y, z = pan(1)
    house(x, y, z=z, s=.46, garden=False)


# ---------- Study ----------
@scene('study-abroad-budget-calculator')
def _():
    books(-.45, 0)
    grad_cap(-.45, 0, z=.92, rz=8)
    globe(1.3, -.1, r=.5)


@scene('gpa-calculator')
def _():
    report(-.2, .1)
    pencil(1.15, -.2, z=.95, lean=-72, l=1.3)


@scene('german-grade-points-converter')
def _():
    report(-.35, .1, circles=True, ring=GREEN)
    grad_cap(1.1, -.45, s=.75, rz=10)


# ---------- Driving ----------
@scene('ev-vs-petrol-cost-calculator')
def _():
    balance()
    x, y, z = pan(-1)
    charger_plug(x + .12, y, z=z + .05, s=.62)
    x, y, z = pan(1)
    nozzle(x + .05, y, z=z + .02, s=.62)


@scene('fuel-range-calculator')
def _():
    gauge(-.55, .3, needle=55)
    with group(1.0, -.2, .55, (28, 0, 0)):
        bend(0, 0, s=1.0)
    pin(1.52, 1.0, z=1.2, s=.5)


@scene('carpool-cost-calculator')
def _():
    car(0, .3, c=GREEN, s=1.15)
    for i, c in enumerate((BLUE, ORANGE, RED)):
        person(-.55 + i * .5, .3, z=1.52, c=c, h=.62)
        stack(-1.0 + i * 1.0, -1.0, n=2, r=.3, seed=i)


# ---------- Time ----------
@scene('time-zone-converter')
def _():
    clock(-1.0, 0, r=.85, h=-60, m=0)
    clock(1.0, 0, r=.85, h=95, m=0, c=BLUE)
    arrow(arc(0, 1.55, 1.0, .85, 165, 25, -.1), .075, GREEN)


@scene('days-between-dates-calculator')
def _():
    calendar(-1.05, 0, ring=(0, 1), marks=((0, 1),), ring_colour=DEEP)
    calendar(1.05, 0, ring=(2, 2), marks=((2, 2),), ring_colour=DEEP)
    tube([(-1.05, -.1, 1.95), (-1.05, -.1, 2.25), (1.05, -.1, 2.25), (1.05, -.1, 1.95)], .06, GREEN)


@scene('business-days-calculator')
def _():
    with group(-.3, .3, 0, (-12, 0, 0)):
        box(0, 0, 1.0, 2.5, .1, 1.95, WHITE, .05)
        box(0, -.02, 1.78, 2.52, .12, .4, GREEN, .05)
        for r in range(3):
            for q in range(7):
                box(-1.02 + q * .34, -.06, 1.27 - r * .4, .25, .04, .27, (MINT if r != 1 else GREEN) if q < 5 else GREY, .025)
        for q in (-.8, 0, .8):
            torus(q, .08, 1.98, .13, .035, mat(DARK, .3, .4), (0, 90, 0))
    briefcase(1.05, -.55, s=.72)


# ---------- Pay and saving ----------
@scene('salary-converter')
def _():
    banknote(-.55, .35, z=.35, s=1.15, lean=-6)
    stack(-.75, -.35, n=4, r=.36)
    stack(.05, -.5, n=2, r=.36)
    with group(1.15, 0, .95):
        arrow(arc(0, 0, .58, .58, 170, 25), .085, GREEN, 2.3)
        arrow(arc(0, 0, .58, .58, -10, -155), .085, DEEP, 2.3)


@scene('pay-raise-calculator')
def _():
    stacks(-1.1, 0, (2, 4, 6), gap=.8, r=.36)
    up_arrow(1.35, 0, h=2.1, w=1.0)


@scene('overtime-calculator')
def _():
    clock(-.3, .1, r=1.1, h=150, m=0, sector=(-60, 90))
    big_coin(1.2, -.45, r=.48)


@scene('simple-interest-calculator')
def _():
    line_chart(.55, .3, pts=((0, .35), (.5, .68), (1, 1.01), (1.5, 1.34)), s=1.15)
    stack(-1.25, -.35, n=5, r=.38)


@scene('cd-calculator')
def _():
    vault(-.75, .5, s=.95)
    stacks(.35, -.35, (2, 3, 5), gap=.66, r=.3)
    padlock(-.55, -.75, s=.7)
    calendar(1.2, .75, marks=((1, 1),), s=.95)


@scene('sip-calculator')
def _():
    calendar(-1.15, .6, marks=((0, 0), (1, 0), (2, 0)), s=.95)
    stacks(-.75, -.4, (1, 2, 4, 6), gap=.76, r=.34)
    plant(1.53, -.4, z=.75, h=.85, leaves=4, s=.95)


# ---------- Debt ----------
def steps_down(x, y, heights=(5, 4, 2, 1), gap=.7):
    stacks(x, y, heights, gap=gap, r=.32)


@scene('debt-payoff-calculator')
def _():
    card(-.85, .65, z=.75, lean=-7, c=BLUE, s=1.1)
    steps_down(-1.35, -.3)
    check(1.6, -.35, s=.85)


@scene('credit-card-interest-calculator')
def _():
    card(-.2, .3, z=1.2, lean=-6, s=1.15, c=PURPLE)
    for i, h in enumerate((1.1, .85, .6, .35)):
        box(-1.0 + i * .62, -.35, h / 2, .5, .45, h, GREEN if i == 3 else (RED, ORANGE, YELLOW)[i], .05)


@scene('debt-consolidation-calculator')
def _():
    card(-.6, .28, z=.95, lean=-16, c=BLUE, s=.8)
    card(.55, .2, z=.95, lean=14, c=ORANGE, s=.8)
    receipt(0, .12, z=.75, s=.85)
    folder(0, 0, s=1.1)
    box(0, -.27, 1.18, .42, .1, .2, steel(), .04)


# ---------- Later life ----------
@scene('retirement-runway-calculator')
def _():
    with group(rot=(0, 0, -6)):
        road(l=4.6, w=1.7)
        for i in range(6):
            for s in (-1, 1):
                ball(-2.0 + i * .8, s * .98, .07, .07, YELLOW)
        piggy(-.75, 0, z=.06, s=.85)
        airliner(1.35, .1, z=1.45, s=.6, lean=-14, tilt=16)


@scene('fire-calculator')
def _():
    rnd = random.Random(3)
    for layer, r in enumerate((1.25, 1.0, .75, .5, .25)):
        n = max(1, round(2 * math.pi * r / .55))
        for i in range(n):
            a = 2 * math.pi * i / n + layer
            coin(r * math.cos(a), r * .8 * math.sin(a), z=.02 + layer * .2, r=.36, tilt=-24 * math.sin(a) + rnd.uniform(-6, 6), lean=24 * math.cos(a) + rnd.uniform(-6, 6))
        cyl(0, 0, layer * .2 + .1, r * .95, .22, coin_core(), .05)
    flag(0, 0, z=.95, h=1.5)


@scene('inheritance-share-calculator')
def _():
    frame_photo(-.95, .7, s=1.0)
    cake(.15, -.2, cut=True, candle=False, s=.95)
    key(1.4, -.2, l=1.2, lean=12)
    stamp(-1.25, -.55, s=.8)


# ---------- Business ----------
@scene('sales-tax-vat-calculator')
def _():
    receipt(.85, .2, s=1.25, rz=-6)
    price_tag(-.7, 0, s=1.05, lean=-8)
    plus(-.02, -.55, s=.8, c=ORANGE)


@scene('margin-calculator')
def _():
    with group(-.25, 0, .05, (0, -8, 0), 1.25):
        k = [(-.55, .08), (-.47, 0), (.47, 0), (.55, .08)]
        shape(k + [(.55, .92), (-.55, .62)], .13, GREY, .025)
        shape([(-.55, .66), (.55, .96), (.55, 1.28), (.24, 1.7), (-.24, 1.7), (-.55, 1.28)], .13, GREEN, .025)
        torus(0, -.07, 1.4, .13, .03, steel(), (90, 0, 0))
        disc(0, -.06, 1.4, .1, .03, DEEP, .005)
        tube(smooth([(0, -.09, 1.4), (.12, -.17, 1.76), (.42, -.05, 1.92), (.6, .1, 1.72)], 8, False), .026, CREAM)
    stack(1.15, -.35, n=4, r=.36)


@scene('break-even-calculator')
def _():
    chalkboard(-1.05, .8, s=1.1)
    with group(y=.0):
        box(0, 0, .3, 3.6, .9, .6, WOOD, .06)
        box(0, 0, .64, 3.8, 1.05, .12, WALNUT, .04)
    balance(.75, .0, z=.7, s=.72, left=.0, right=.0)
    x, y, z = pan(-1)
    stack(.75 + x * .72, y * .72, z=.7 + z * .72, n=4, r=.22)
    x, y, z = pan(1)
    receipt(.75 + x * .72, y * .72, z=.7 + z * .72, s=.48)
    carton(-1.25, -.05, z=.7, s=.62)
    carton(-1.2, -.05, z=1.2, s=.42, rz=12)


# ---------- Sizes and units ----------
@scene('shoe-size-converter')
def _():
    ruler(0, -.1, l=3.1, w=1.35, z=0)
    sneaker(0, .1, z=.09, s=1.1)


@scene('bra-size-calculator')
def _():
    folded(.55, .25, n=2, c=PINK, s=1.0)
    soft_tape(.35, -.55, s=.95)
    for i, c in enumerate((MINT, GREEN, DEEP)):
        price_tag(-1.55 + i * .66, .75 + i * .06, s=.55, c=c, string=False, lean=(-6, 0, 6)[i])


@scene('ring-size-converter')
def _():
    ring_sizer(-.5, .1)
    gold_ring(.8, -.2, r=.5)


@scene('celsius-to-fahrenheit')
def _():
    thermometer(0, 0, s=1.05)
    sun(-1.25, .05, r=.42, z0=1.1)
    snowflake(1.3, .05, z=.45, r=.62)


@scene('kg-to-lbs')
def _():
    suitcase(0, 0, s=.95, h=1.25, w=1.25, handle=False, c=BLUE)
    luggage_scale(.0, 0, z=1.55, s=1.05)


@scene('km-to-miles')
def _():
    with group(.45, 0, .75, (32, 0, 0)):
        bend(0, 0, s=1.35)
    road_sign(-.95, -.2, arrow_mark=False)
