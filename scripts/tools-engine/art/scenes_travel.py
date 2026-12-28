"""Trips, transport, stays, trip money and work: one composition per tool."""
from props_travel import *
from scenes import scene


def swap(x, z, r=.5, y=-.2, w=.08, c=GREEN, c2=DEEP):
    """Two arrows chasing each other around a circle."""
    arrow(arc(x, z, r, r, 170, 25, y), w, plastic(c), 2.3)
    arrow(arc(x, z, r, r, -10, -155, y), w, plastic(c2), 2.3)


def on_balance(left, right, dl=0, dr=0):
    """left, right: functions drawing what stands on each pan."""
    balance(left=dl, right=dr)
    for side, d, f in ((-1, dl, left), (1, dr, right)):
        x, y, z = pan(side, d)
        with group(x, y, z):
            f()


# ---------- Time on the move ----------
@scene('walking-time-calculator')
def _():
    stopwatch(-.55, .55, s=1.25)
    sneaker(.25, -.45, s=.95)


@scene('work-hours-calculator')
def _():
    clock(-.35, .35, h=150, m=0, r=1.1)
    with group(.85, -.45, 0, s=1.0):
        punch_card()


@scene('mileage-reimbursement-calculator')
def _():
    gauge(-.45, .4, needle=60, s=1.1)
    receipt(.85, -.15, tick=True, s=1.1)


@scene('per-diem-calculator')
def _():
    calendar(-.35, .55, marks=((1, 1),), s=1.2)
    suitcase(.75, -.4, s=.8)
    big_coin(-.55, -.65, r=.42)


@scene('medical-travel-budget-planner')
def _():
    calendar(-.65, .6, marks=((1, 2),), s=1.15)
    suitcase(.55, -.25, s=1.0, c='#3E7FC1')
    with group(.42, -.68, .72):
        disc(0, 0, 0, .27, .06, plastic(WHITE), .02)
        plus(0, -.05, z=-.17, s=.42)


@scene('treatment-quote-comparison')
def _():
    sheet(-.6, .35, s=1.1, seal=True, head=BLUE)
    sheet(.6, -.2, s=1.1, tick=True)


@scene('hiking-time-calculator')
def _():
    mountains(0, .3, path=True, s=1.05)
    stopwatch(1.0, -.95, s=.8)


@scene('cycling-time-calculator')
def _():
    bike(0, 0)
    stopwatch(1.15, -.95, s=.72)


@scene('driving-time-calculator')
def _():
    clock(-.1, .85, z=.25, h=60, m=0, r=1.05)
    road(0, -.4, l=3.4, w=1.5)
    car(0, -.4, z=.07, s=.85, c=BLUE)


@scene('car-cost-per-km-calculator')
def _():
    car(.1, .35, s=1.05)
    road_sign(1.35, -.5, s=.72, arrow_mark=False)
    stack(-1.0, -.65, n=5, r=.38)
    stack(-.15, -.85, n=2, r=.38)


@scene('car-rental-cost-calculator')
def _():
    calendar(-.45, .75, marks=((0, 2), (0, 3), (1, 0)), s=1.1)
    car(.35, -.2, s=.72, c=BLUE)
    with group(-.95, -.75, 0):
        key(0, 0, l=1.1, lean=-14)
    coin(1.15, -.95, r=.36)


@scene('parking-cost-calculator')
def _():
    parking_meter(-1.05, -.3, s=1.0)
    car(.45, .1, s=.85, c=BLUE)
    stack(-.35, -.8, n=3, r=.3)


@scene('ev-charging-time-calculator')
def _():
    charging_post(-1.35, .45, s=1.0)
    car(.55, .05, s=.95, c='#F4F6F7')
    battery(.05, -1.05, s=.55, level=3)


@scene('ev-range-calculator')
def _():
    battery(-.75, .2, s=.95, level=3)
    with group(.95, -.1, .5, (26, 0, 0)):
        bend(0, 0, s=.95)
    pin(1.45, 1.0, z=.95, s=.62)


@scene('taxi-fare-calculator')
def _():
    taxi(0, .2, s=1.0)
    receipt(-1.15, -.75, s=.7)
    stack(-.25, -.95, n=3, r=.34)
    coin(.55, -1.05, r=.34)


# ---------- Stays ----------
@scene('hotel-cost-calculator')
def _():
    hotel(.35, .6, floors=4, s=.85)
    bell(-.65, -.5, s=.72)
    stack(.6, -.85, n=4, r=.36)


@scene('pass-break-even-calculator')
def _():
    def singles():
        for i, a in enumerate((-16, 0, 14)):
            ticket(-.1 + i * .1, .12 - i * .08, z=.03, s=.52, lean=a, c=ORANGE)
    on_balance(lambda: card(0, 0, z=.03, s=.72, lean=-5, c=BLUE), singles, .1, -.1)


@scene('currency-exchange-cost-calculator')
def _():
    banknote(-.45, .55, s=1.5, lean=-5)
    banknote(.45, -.25, s=1.5, lean=3, c='#6F9BD8')
    swap(0, 1.75, r=.42, y=-.1)
    coin(-.95, -.65, r=.36)


@scene('money-transfer-comparison')
def _():
    house(-1.35, .2, s=.62)
    house(1.35, .2, s=.62)
    tube_ = arc(0, .95, 1.35, .95, 150, 30, -.2, 13)
    for p in tube_[1:-1:2]:
        ball(*p, .05, plastic(GREEN))
    paper_plane(.1, -.35, z=1.95, s=.72, lean=-12, tilt=20)
    big_coin(0, -.95, r=.45)


@scene('rental-yield-calculator')
def _():
    house(-.45, .1, s=.85)
    bars(1.25, -.15, s=.95)
    stack(.35, -1.2, n=3, r=.34)


@scene('freelance-rate-calculator')
def _():
    laptop(-.2, .35, s=1.15)
    calendar(1.15, .55, marks=((0, 1), (1, 1)), s=.8)
    stack(1.0, -.75, n=4, r=.36)
    coin(.2, -.95, r=.36)


@scene('equity-vesting-calculator')
def _():
    for i in range(4):
        box(-1.2 + i * .75, 0, .2 + i * .2, .74, 1.0, .4 + i * .4, wood('#B9793F', '#83502A'), .03)
    for i in range(4):
        sheet(-1.2 + i * .75, .05, z=.4 + i * .4, s=.44, seal=True, lines=4)
    check(1.45, -.75, s=.7)


@scene('bonus-proration-calculator')
def _():
    gift(-.45, .2, s=1.05)
    pie(.95, -.1, s=1.05)
    coin(.15, -.95, r=.38)


@scene('leave-accrual-calculator')
def _():
    calendar(-.55, .45, marks=((0, 0), (0, 1), (0, 2), (0, 3), (1, 0), (1, 1)), s=1.2)
    umbrella(.85, -.1, s=.95)


@scene('date-calculator')
def _():
    calendar(-.3, .5, marks=((1, 1),), s=1.3)
    plus(.65, -.45, s=.95)
    minus(1.35, -.75, s=.85, z=.12)


@scene('power-bank-wh-calculator')
def _():
    power_bank(-.55, .2, s=1.15)
    airliner(.55, -.35, z=.85, s=.8, lean=-14, tilt=14)


@scene('baggage-size-calculator')
def _():
    sizer(0, 0, s=1.1)
    suitcase(0, 0, z=.05, s=1.02, h=1.5, w=1.15, handle=False)


@scene('road-trip-budget-calculator')
def _():
    convertible(0, .2, s=1.1)
    suitcase(-1.15, .2, z=1.02, s=.42, handle=False, c=ORANGE)
    stack(-.85, -.85, n=4, r=.36)
    stack(0, -1.0, n=2, r=.36)


@scene('cruise-budget-calculator')
def _():
    sea(0, .1, w=4.3, d=1.9)
    cruise_ship(-.1, .1, z=.2, s=1.1)
    stack(-1.05, -1.25, n=4, r=.36)
    stack(-.2, -1.35, n=2, r=.36)


@scene('destination-wedding-budget-calculator')
def _():
    palm(-1.0, .5, s=1.15)
    cake(.3, 0, tiers=2, candle=False, s=1.05, c='#FBE4E4')
    gold_ring(1.05, -.95, r=.3, stone=True)
    coin(.2, -1.1, r=.36)


@scene('relocation-budget-calculator')
def _():
    carton(-.75, .3, s=1.15)
    carton(-.65, .3, z=.92, s=.8, rz=10)
    globe(.75, .15, r=.62)
    stack(.2, -.8, n=4, r=.36)


@scene('international-school-cost-calculator')
def _():
    school(0, .3, s=1.0)
    globe(1.3, -.75, r=.38)
    stack(-1.15, -.85, n=4, r=.32)


@scene('pet-travel-cost-calculator')
def _():
    crate(-.1, .15, s=1.25)
    paw(1.15, -.65, s=.75)
    stack(-1.05, -.85, n=3, r=.36)


@scene('camping-trip-budget-calculator')
def _():
    tent(-.35, .45, s=1.05)
    campfire(.95, -.65, s=.72)
    pine(-1.55, 1.0, s=1.1)
    stack(-.35, -1.15, n=3, r=.32)


@scene('ski-trip-budget-calculator')
def _():
    mountains(-.1, .7, s=1.0)
    skis(.35, -.65, s=.82)
    stack(-1.05, -.85, n=3, r=.34)


@scene('theme-park-budget-calculator')
def _():
    ferris_wheel(-.3, .4, s=1.05)
    ticket(.75, -.55, z=.02, s=.75, lean=-8, c=ORANGE)
    stack(-.5, -.8, n=3, r=.34)


@scene('conference-trip-budget-calculator')
def _():
    briefcase(-.25, .2, s=1.1)
    badge(.95, -.3, s=.95)
    stack(-.35, -.75, n=3, r=.36)


@scene('team-retreat-budget-calculator')
def _():
    cabin(-.25, .5, s=1.0)
    pine(-1.5, .7, s=1.15)
    pine(1.15, 1.1, s=1.3, seed=2)
    cyl(.95, -.8, .42, .5, .07, wood(), .02)
    cyl(.95, -.8, .2, .08, .4, wood(), .01)
    for a in (200, 270, 340):
        t = math.radians(a)
        person(.95 + .78 * math.cos(t), -.8 + .62 * math.sin(t), s=.62, c={200: BLUE, 270: ORANGE, 340: RED}[a])
    stack(.95, -.8, z=.46, n=2, r=.2)


# ---------- Flights ----------
@scene('flight-cost-calculator')
def _():
    ticket(-.1, .35, z=.05, s=1.45, lean=-8)
    stack(-.75, -.55, n=5, r=.38)
    stack(.1, -.75, n=3, r=.38)
    price_tag(1.05, -.35, s=.6, lean=-10, c=ORANGE)


@scene('when-to-leave-for-the-airport-calculator')
def _():
    door_open(-.75, .55, s=1.0)
    clock(.35, -.25, r=.62, h=-60, m=0, bells=True, c=RED)
    airliner(1.0, .3, z=1.55, s=.62, lean=-14, tilt=14)
    suitcase(-.45, -.75, s=.5)


@scene('layover-calculator')
def _():
    hourglass(0, -.35, s=1.35)
    airliner(-.95, .6, z=.75, s=.72, lean=8, tilt=10)
    airliner(1.0, .35, z=1.55, s=.72, lean=-14, tilt=10, accent=BLUE)


@scene('sightseeing-day-planner')
def _():
    city_map(-.1, .35, s=1.2)
    pin(-.75, -.1, z=.62, s=.42)
    pin(.1, -.2, z=1.05, s=.42, c=BLUE)
    pin(.85, -.1, z=1.35, s=.42, c=ORANGE)
    clock(.95, -.75, r=.5, h=60, m=0)


@scene('days-abroad-calculator')
def _():
    calendar(-.6, .55, marks=((0, 1), (0, 2), (0, 3), (1, 0)), s=1.15)
    passport(.45, -.1, s=1.05, lean=8)
    stamp(-.45, -.85, s=.75)


@scene('payment-plan-calculator')
def _():
    calendar(0, .4, marks=((0, 0), (1, 1), (2, 2)), s=1.45)
    for i in range(3):
        stack(-.95 + i * .85, -.7 - i * .1, n=3 - i, r=.36)


@scene('travel-mode-comparison')
def _():
    train(-.75, 1.2, s=.9)
    bus(.55, -.5, s=.72)
    airliner(.1, .6, z=1.95, s=.85, lean=-8, tilt=14)


@scene('rent-vs-commute-calculator')
def _():
    on_balance(lambda: house(0, 0, s=.44, garden=False), lambda: train(0, 0, s=.34), .06, -.06)


@scene('accommodation-cost-comparison')
def _():
    on_balance(lambda: hotel(0, 0, s=.42, floors=3), lambda: apartments(0, 0, s=.5, floors=3), -.05, .05)


@scene('refundable-vs-non-refundable-calculator')
def _():
    ticket(-.35, .5, z=.75, s=1.15, lean=-6)
    ticket(.25, -.15, z=.02, s=1.15, lean=5, c='#8A949C')
    swap(1.15, 1.35, r=.38, y=-.1)


@scene('savings-goal-calculator')
def _():
    piggy(-.3, .1, s=1.2)
    flag(1.05, .25, h=2.0)
    stack(.75, -.75, n=4, r=.36)
    coin(-.05, -.95, r=.36)


@scene('travel-budget-pace-calculator')
def _():
    gauge(-.3, .55, s=1.15, needle=65)
    wallet(.6, -.35, s=.95)
    coin(-.6, -.75, r=.38)


@scene('quote-comparison-calculator')
def _():
    sheet(-.95, .55, s=1.0, head=BLUE)
    sheet(-.05, .15, s=1.0, head=ORANGE)
    sheet(.85, -.25, s=1.0, tick=True)


@scene('city-comparison-scorecard')
def _():
    skyline(-1.15, .5, s=.72)
    skyline(1.2, .35, s=.72, c=('#E9736A', '#5FB6A6', '#F2B84B'))
    report(.05, -.45, s=.78)


# ---------- Home, moving, work ----------
@scene('moving-volume-calculator')
def _():
    van(-.05, .35, s=1.05)
    carton(-.95, -.75, s=.7)
    carton(-.9, -.75, z=.56, s=.48, rz=12)
    carton(.05, -.95, s=.62, rz=-8)


@scene('heating-cost-calculator')
def _():
    radiator(-.15, .2, s=1.15)
    thermometer(1.25, -.35, s=.82, c=RED, level=.7)
    stack(-.65, -.6, n=4, r=.36)
    coin(.15, -.75, r=.36)


@scene('job-offer-comparison')
def _():
    on_balance(lambda: briefcase(0, 0, s=.55), lambda: (briefcase(-.14, .05, s=.5), stack(.32, -.12, n=4, r=.16)), -.12, .12)


@scene('contractor-vs-employee-calculator')
def _():
    on_balance(lambda: hard_hat(0, 0, s=.68, c='#2F8FD8'), lambda: badge(0, 0, s=.46), .05, -.05)


@scene('flight-emissions-calculator')
def _():
    cloud(-1.25, .35, z=.12, s=.95, c='#C9D0D6')
    airliner(.25, 0, z=1.05, s=1.0, lean=-12, tilt=14)
    leaf(.35, -.55, z=.15, l=1.35)


@scene('pet-crate-size-calculator')
def _():
    crate(-.1, .2, s=1.3)
    tape(.75, -.8, s=.8, l=1.5)


@scene('pack-weight-calculator')
def _():
    backpack(0, 0, s=1.05)
    luggage_scale(0, .1, z=2.35, s=.95)


@scene('travel-data-usage-calculator')
def _():
    phone(-.35, .2, s=1.25)
    for i in range(4):
        h = .22 + i * .2
        box(-.6 + i * .18, .1, .62 + h / 2, .12, .05, h, plastic(GREEN), .02)
    sim(.7, -.35, s=1.15)
    globe(1.3, .55, r=.42, stand=False)


@scene('airport-information-lookup')
def _():
    mountains(-.5, 1.15, s=.95)
    road(.1, -.55, l=3.8, w=1.0)
    tower(1.15, .45, s=.85)
    airliner(-.55, -.55, z=.42, s=.72)


@scene('total-travel-time-calculator')
def _():
    stopwatch(0, .1, s=1.3)
    airliner(-1.05, -.35, z=.75, s=.72, lean=-16, tilt=12)
    airliner(1.15, .2, z=1.85, s=.72, lean=-10, tilt=12, accent=BLUE)


@scene('road-trip-planner')
def _():
    with group(0, .2, .75, (36, 0, 0)):
        bend(0, 0, s=1.5)
    pin(-.8, -.35, z=.3, s=.62)
    pin(.1, .35, z=1.0, s=.55, c=ORANGE)
    pin(1.15, .95, z=1.55, s=.5, c=BLUE)
    car(.55, -1.05, s=.55)


@scene('bike-commute-savings-calculator')
def _():
    bike(0, .1, load=lambda: piggy(0, 0, z=.06, s=.36))
    stack(-.95, -.8, n=4, r=.34)
    stack(-.1, -.95, n=2, r=.34)


# ---------- Trip papers and claims ----------
@scene('vat-refund-calculator')
def _():
    shopping_bag(-.45, .3, s=1.15)
    receipt(.65, .1, s=1.0)
    stack(.35, -.7, n=3, r=.36)
    coin(-.55, -.8, r=.36)


@scene('travel-expense-report-calculator')
def _():
    report(-.35, .35, s=1.15)
    receipt(.75, -.15, s=.95, tick=True)
    coin(-.05, -.85, r=.36)


@scene('bill-split-by-income-calculator')
def _():
    house(0, .55, s=.92)
    stack(-1.05, -.95, n=6, r=.38)
    stack(.55, -1.2, n=3, r=.38)


@scene('emergency-contact-card-generator')
def _():
    with group(-.25, .15, .05, (0, -6, 0), 1.3):
        shape(rounded(1.7, 1.06, .1, 0, .53), .07, plastic('#FBFAF5', .3), .02)
        box(0, -.04, .9, 1.68, .02, .2, plastic(RED), .01)
        plus(-.48, -.05, z=.28, s=.5)
        for i, w in enumerate((.72, .6, .66)):
            box(-.05 + w / 2, -.04, .62 - i * .18, w, .012, .055, tex('#A9B0B6'), .003)
    phone(.95, -.55, s=.78)
    plus(.95, -.63, z=.5, s=.42)


@scene('accessible-travel-checklist')
def _():
    wheelchair(-.55, .15, s=1.1)
    suitcase(.75, .45, s=.85, c=ORANGE)
    report(.95, -.65, s=.55)


@scene('baby-travel-checklist')
def _():
    stroller(-.4, .2, s=1.2)
    suitcase(1.0, .45, s=.8, c=BLUE)
    baby_bottle(.55, -.75, s=.72)


@scene('flight-delay-compensation-calculator')
def _():
    departure_board(-.1, .55, s=1.15)
    airliner(.35, -.45, z=.62, s=.78, lean=-10, tilt=12)
    stack(-.95, -.6, n=4, r=.36)


@scene('passport-validity-checker')
def _():
    calendar(-.55, .6, marks=((2, 3),), s=1.15)
    passport(.4, -.05, s=1.1, lean=7)
    check(1.15, -.7, s=.62)


@scene('eu-duty-free-allowance-checker')
def _():
    shopping_bag(-.5, .3, s=1.15, mark=False)
    star(-.5, -.1, z=.45, s=.72)
    bottle(.45, -.2, s=1.15)
    carton(1.15, -.35, s=.55)


@scene('cash-declaration-checker')
def _():
    sheet(-.5, .45, s=1.15, head=BLUE, seal=True)
    banknote(.45, -.2, s=1.15, lean=4, n=12)
    pen(-.55, -.55, z=.42, lean=-24)


@scene('baggage-claim-deadline-calculator')
def _():
    carousel(-.1, -.15, s=1.0)
    suitcase(-.55, -.15, z=.36, s=.8)
    suitcase(.65, -.1, z=.36, s=.62, c=ORANGE, handle=False)
    calendar(.35, 1.05, ring=(1, 2), marks=((1, 2),), s=1.15)


# ---------- Across borders ----------
@scene('iban-checker')
def _():
    with group(-.4, .35, .75, rot=(-14, 0, -4), s=1.3):
        card(0, 0, c=GREEN)
    magnifier(.75, -.5, s=1.05, c=ORANGE)


@scene('international-phone-number-converter')
def _():
    globe(-.45, .4, r=1.0)
    red, dark = tex('#D9553F', '#B8432F', .35, 3, .1, 60, coat=.5), rubber()
    with group(.8, -.65, .32, rot=(0, 0, 18)):
        tube(smooth([(-.72, 0, .3), (-.5, 0, .46), (0, 0, .5), (.5, 0, .46), (.72, 0, .3)], 8, False), .14, red)
        for s in (-1, 1):
            cyl(s * .74, 0, .12, .3, .3, red, .08)
            cyl(s * .74, 0, -.05, .25, .1, dark, .03)
    tube([(.02 - .85 * i / 240, -.95 - .12 * i / 240 + .1 * math.cos(i * .26), .13 + .1 * math.sin(i * .26)) for i in range(241)], .024, dark)


@scene('eu-roaming-data-calculator')
def _():
    suitcase(-.6, .45, c='#3E7CB1', s=1.05)
    phone(.7, -.35, s=1.0)
    with group(.7, -.44, .3):
        for i in range(4):
            box(-.24 + i * .16, 0, .2 + i * .1, .1, .03, .2 + i * .2, tex(GREEN if i < 3 else '#C9D0D5'), .015)


@scene('purchasing-power-parity-calculator')
def _():
    on_balance(lambda: (stack(-.16, 0, z=.02, n=6, r=.2), stack(.24, -.08, z=.02, n=4, r=.2)), lambda: shopping_bag(0, 0, z=.02, s=.52, c=ORANGE, mark=False), 0, 0)
