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
    line_chart(.35, .5, pts=((0, 1.35), (.5, 1.05), (1, .72), (1.6, .3)), s=1.2)
    stacks(-1.05, -.35, (6, 4), gap=.8, r=.4)
    coin(.62, -.62, r=.4)


@scene('compound-interest-calculator')
def _():
    jar(0, 0, layers=7, lid=False)
    plant(0, 0, z=1.25, h=1.35, leaves=5, s=1.45)
    stack(1.15, -.55, n=2, r=.4)
    big_coin(-1.05, -.75, r=.42)


@scene('inflation-calculator')
def _():
    basket(-.35, 0, s=1.1)
    up_arrow(1.25, .1, h=2.1, w=1.05)


@scene('paint-calculator')
def _():
    half_wall(.1, .75, s=1.05)
    paint_tin(-.75, -.35, s=1.0)
    roller(.62, -.2, s=1.0, lean=-14)


@scene('tile-calculator')
def _():
    with group(z=.95, rot=(30, 0, 0)):
        tiles(rz=-10, n=4, m=3)


@scene('square-footage-calculator')
def _():
    with group(z=.35, rot=(30, 0, 0)):
        notebook_plan(rz=-6)
        pencil(-.75, -.72, rz=24, z=.05, l=1.0)
    tape(1.3, -1.0, s=.75, l=1.3)


@scene('percentage-calculator')
def _():
    percent(-.35, -.35, s=1.25)
    receipt(.85, .45, s=1.3)


@scene('discount-calculator')
def _():
    price_tag(-.35, 0, s=1.2, lean=-10, mark='percent')
    with group(.95, -.45, .02, (0, -16, 0)):
        scissors(s=1.05)


@scene('age-calculator')
def _():
    calendar(.6, .75, marks=((1, 2),), ring=(1, 2), s=1.15)
    cake(-.35, -.45, s=1.1)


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
    clock(0, .35, h=60, m=0, r=1.15)
    airliner(-.25, -.75, z=1.05, s=.95, lean=-14, tilt=14)
    sun(-1.3, .5, r=.3, z0=2.35)
    moon(1.05, .5, z=2.05, r=.36)


# ---------- Trip money ----------
@scene('tip-calculator')
def _():
    bill_folder()


@scene('points-value-calculator')
def _():
    with group(-.2, .35, .12, (0, -9, 0), 1.45):
        card(c=NAVY)
        star(.48, -.05, z=.52, r=.24)
    stack(-.75, -.6, n=3, r=.38)
    big_coin(.45, -.7, r=.44)
    star(1.35, .2, z=1.35, r=.34)


@scene('cruise-drink-package-calculator')
def _():
    sea(-.2, .1, w=4.3, d=1.9)
    cruise_ship(-.35, .1, z=.2, s=1.05)
    cocktail(1.15, -1.25, s=1.25)
    big_coin(.2, -1.25, r=.42)


# ---------- On the trip ----------
@scene('travel-adapter-checker')
def _():
    socket(-.85, .55, s=1.4)
    adapter(.75, -.2, s=1.2)


@scene('driving-side-by-country')
def _():
    with group(z=.6, rot=(22, 0, 0)):
        road(l=4.4, w=2.7)
        car(-1.05, .66, z=.07, s=.72, c=GREEN)
        car(1.05, -.66, z=.07, s=.72, rz=180, c=RED)


@scene('itinerary-overlap-checker')
def _():
    calendar(-.45, .75, marks=((0, 2), (0, 3), (1, 0)), s=1.1)
    calendar(.35, -.15, marks=((1, 0), (1, 1), (1, 2)), c=BLUE, s=1.1)
    warning(1.0, -.85, s=.85)


# ---------- Weather ----------
@scene('sunrise-sunset-calculator')
def _():
    clock(.15, .95, z=.35, r=1.1, h=-90, m=0)
    sun(-.95, .25, r=.62, half=True, z=.3)
    ground(0, -.1, w=4.0, h=.72)
    with group(1.05, -.35, .3):
        tree(s=.85, seed=4)


@scene('feels-like-temperature-calculator')
def _():
    sun(-.75, .6, r=.6, z0=1.75)
    thermometer(-.05, 0, c=RED, level=.7, s=1.15)
    wind(1.0, -.2, z=.35, s=1.15)


@scene('dew-point-calculator')
def _():
    leaf(-1.15, .2, z=.2, l=2.7)
    for x, z, r in ((-.62, .55, .17), (-.1, .8, .2), (.2, 1.35, .15), (.62, 1.5, .12)):
        ball(x, .08, z, r, tex('#9AD6F6', '#5FB2E4', .04, 1, 0, coat=1), (1, .6, 1))
    drop(-.15, -.45, r=.27)
    thermometer(1.2, -.2, level=.5, s=1.1)


# ---------- Home ----------
@scene('rent-increase-calculator')
def _():
    house(-.35, 0, s=1.0)
    up_arrow(1.4, -.1, h=2.2, w=1.0)


@scene('move-in-cost-calculator')
def _():
    door_open(-.25, .35, s=1.05)
    key(.62, -.55, l=1.6, lean=-16)
    stack(1.15, -.35, n=5, r=.38)


@scene('electricity-cost-calculator')
def _():
    bulb(-.05, .1, s=1.25)
    plug(-1.15, -.2, s=1.15)
    big_coin(.75, -.65, r=.52)


@scene('mortgage-calculator')
def _():
    house(0, 0)
    stack(-1.05, -1.25, n=6, r=.36)
    stack(-.2, -1.5, n=4, r=.36)
    stack(.6, -1.7, n=2, r=.36)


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
    books(-.35, 0, s=1.1)
    grad_cap(-.35, 0, z=1.02, rz=8, s=1.1)
    globe(.95, -.55, r=.58)


@scene('gpa-calculator')
def _():
    report(-.1, .1, s=1.1)
    pencil(.95, -.35, z=1.05, lean=-72, l=1.7)


@scene('german-grade-points-converter')
def _():
    report(-.2, .2, circles=True, ring=GREEN, s=1.1)
    grad_cap(.6, -.75, s=.95, rz=10)


# ---------- Driving ----------
@scene('ev-vs-petrol-cost-calculator')
def _():
    charger_plug(-.55, .75, s=1.25)
    nozzle(1.0, -.25, s=1.15)
    stack(-1.05, -.45, n=2, r=.38)
    stack(-.15, -.85, n=5, r=.38)


@scene('fuel-range-calculator')
def _():
    gauge(-.35, .55, needle=55, s=1.15)
    with group(.75, -.35, .55, (28, 0, 0)):
        bend(0, 0, s=1.1)
    pin(1.3, .9, z=1.1, s=.65)


@scene('carpool-cost-calculator')
def _():
    car(0, .3, c=GREEN, s=1.2)
    for i, c in enumerate((BLUE, ORANGE, RED)):
        person(-1.05 + i * .95, -.95, c=c, h=.85)
        coin(-.62 + i * .95, -1.05, r=.27)


# ---------- Time ----------
@scene('time-zone-converter')
def _():
    globe(-.15, .45, r=1.0, stand=False)
    clock(-1.05, -.45, r=.68, h=-60, m=0)
    clock(.95, -.6, r=.68, h=95, m=0, c=BLUE)
    arrow(arc(-.1, 1.35, 1.35, .95, 160, 22, -.2), .075, plastic(GREEN))


@scene('days-between-dates-calculator')
def _():
    calendar(-.85, .35, ring=(0, 1), marks=((0, 1),), ring_colour=DEEP)
    calendar(.95, -.1, ring=(2, 2), marks=((2, 2),), ring_colour=DEEP, c=BLUE)
    arrow(arc(.02, 1.75, .85, .62, 165, 18, 0), .07, plastic(ORANGE))


@scene('business-days-calculator')
def _():
    with group(-.3, .3, 0, (-12, 0, 0)):
        box(0, 0, 1.0, 2.5, .1, 1.95, WHITE, .05)
        box(0, -.02, 1.78, 2.52, .12, .4, GREEN, .05)
        for r in range(3):
            for q in range(7):
                box(-1.02 + q * .34, -.06, 1.27 - r * .4, .25, .04, .27, (MINT if r != 1 else GREEN) if q < 5 else GREY, .025)
        for q in (-.8, 0, .8):
            torus(q, .08, 1.98, .13, .035, steel(), (0, 90, 0))
    briefcase(.75, -.6, s=.95)


# ---------- Pay and saving ----------
@scene('salary-converter')
def _():
    banknote(-.25, .55, z=.05, s=1.55, lean=-4)
    stack(-.85, -.35, n=6, r=.4)
    stack(.02, -.6, n=3, r=.4)
    calendar(1.25, .1, marks=((0, 3), (1, 3), (2, 3)), s=.85)


@scene('pay-raise-calculator')
def _():
    stacks(-1.0, -.1, (2, 4, 6), gap=.86, r=.41)
    up_arrow(1.35, .35, h=2.3, w=1.15)


@scene('overtime-calculator')
def _():
    clock(-.2, .2, r=1.15, h=150, m=0, sector=(-60, 90))
    stack(.65, -.65, n=4, r=.4)
    coin(-.25, -1.15, r=.4)


@scene('simple-interest-calculator')
def _():
    line_chart(.35, .5, pts=((0, .35), (.5, .68), (1, 1.01), (1.5, 1.34)), s=1.2)
    stack(-1.0, -.35, n=7, r=.42)
    coin(-.1, -.75, r=.42)


@scene('cd-calculator')
def _():
    vault(-.75, .5, s=.95)
    stacks(.35, -.35, (2, 3, 5), gap=.66, r=.3)
    padlock(-.55, -.75, s=.7)
    calendar(1.2, .75, marks=((1, 1),), s=.95)


@scene('sip-calculator')
def _():
    calendar(-.75, .75, marks=((0, 0), (1, 0), (2, 0)), s=1.1)
    stacks(-1.15, -.35, (1, 3, 5), gap=.86, r=.42)
    stack(1.35, -.35, n=7, r=.42)
    plant(1.35, -.35, z=.8, h=.8, leaves=3, s=1.35)


# ---------- Debt ----------
def steps_down(x, y, heights=(5, 4, 2, 1), gap=.7):
    stacks(x, y, heights, gap=gap, r=.32)


@scene('debt-payoff-calculator')
def _():
    card(-.35, .75, z=.35, lean=-7, c=BLUE, s=1.45)
    steps_down(-1.3, -.2)
    check(1.45, -.55, s=.8)


@scene('credit-card-interest-calculator')
def _():
    card(-.1, .35, z=.12, lean=-8, s=1.6, c=PURPLE)
    percent(1.0, -.35, s=.85, c=RED)
    stack(-.85, -.5, n=4, r=.38)
    coin(-.05, -.75, r=.38)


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
    receipt(.45, .5, s=1.4)
    price_tag(-.75, -.05, s=1.1, lean=-8, mark='percent')
    plus(.25, -.6, s=.8, c=ORANGE)


@scene('margin-calculator')
def _():
    price_tag(-.75, .1, s=1.3, lean=-8)
    pie(.45, .55, s=1.05)
    stack(.65, -.25, n=6, r=.42)
    stack(1.4, -.7, n=2, r=.42)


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
    ring_sizer(-.35, .25, s=1.15)
    gold_ring(.6, -.45, r=.62, stone=True)


@scene('celsius-to-fahrenheit')
def _():
    sun(-.8, .45, r=.62, z0=1.25)
    snowflake(.95, .1, z=.3, r=.8)
    thermometer(0, -.1, c=RED, s=1.2)


@scene('kg-to-lbs')
def _():
    suitcase(0, 0, s=1.2, h=1.25, w=1.5, handle=False, c=BLUE)
    luggage_scale(.0, 0, z=1.75, s=1.05)


@scene('km-to-miles')
def _():
    with group(.45, 0, .75, (32, 0, 0)):
        bend(0, 0, s=1.35)
    road_sign(-.95, -.2, arrow_mark=False)
