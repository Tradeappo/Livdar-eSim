"""Loans, savings, building, garden, kitchen and clothes: one composition per tool."""
from props_home import *
from kit import _shade
from scenes import scene
from scenes_measure import at, scene_of
from scenes_travel import on_balance, swap

# ---------- Loans and cars ----------
scene_of('auto-loan-calculator', at(car, -.35, .35, s=1.0, c=BLUE), at(key, 1.35, -.15, z=.0, s=.75), at(stack, .35, -.85, n=4, r=.36), at(stack, -.45, -.95, n=2, r=.36))
scene_of('loan-apr-calculator', at(sheet, -.35, .4, s=1.2), at(magnifier, .55, -.35, s=1.15), at(stack, -.75, -.75, n=3, r=.36))
scene_of('interest-rate-calculator', at(calculator, -.75, .4, s=1.05), at(stack, .35, .1, n=6, r=.38), at(stack, 1.2, .1, n=6, r=.38), at(percent, .75, -.75, s=.55))
scene_of('refinance-calculator', at(house, 0, .45, s=.82), at(sheet, -.85, -.95, s=.72, head=RED), at(sheet, .95, -.95, s=.5), at(stack, .2, -1.1, n=3, r=.28))
scene_of('car-lease-calculator', at(car, -.35, .45, s=1.0, c=RED), at(calendar, 1.05, -.55, s=.8, marks=((1, 1),)), at(sheet, -.6, -.85, s=.55, stand=-62), at(pen, -.35, -1.0, z=.05, s=.6))
scene_of('rent-affordability-calculator', at(apartments, -.6, .5, s=.85), at(room_key, .95, .35, z=.1, s=1.05), at(stack, .0, -.75, n=5, r=.32), at(stack, .75, -.8, n=3, r=.32), at(stack, 1.45, -.85, n=1, r=.32))
scene_of('rental-property-cash-flow-calculator', at(house, -.35, .4, s=.88), at(for_sign, 1.15, .1, s=.85), at(stack, .3, -1.0, n=4, r=.32), at(stack, 1.0, -.95, n=6, r=.32))
scene_of('retirement-savings-calculator', at(deck_chair, .55, .5, s=1.05), at(piggy, -.7, -.05, s=.95), at(stack, .45, -.9, n=3, r=.34), at(stack, 1.2, -.85, n=5, r=.34))
scene_of('concrete-calculator', at(wheelbarrow, .1, .55, s=1.0, load='#9FA2A1'), at(bag, -1.25, .35, s=.95, c='#C9C4B8', band=GREY), at(trowel, .55, -.65, s=1.0))
scene_of('mulch-calculator', at(garden_bed, 0, 0, s=1.1), at(bag, 1.15, .95, s=1.0, c='#8A5F3B', band=GREEN), at(rake, -1.2, .95, s=.85))
scene_of('stair-calculator', at(staircase, -.1, .3, s=1.0), at(square_rule, .45, -.95, s=.8), at(pencil, -.85, -.9, s=.85))
scene_of('cubic-meter-calculator', at(container, 0, .75, s=.95), at(carton, -.75, -.3, s=1.0), at(carton, .1, -.5, s=.72), at(tape, 1.05, -.6, s=.85))
scene_of('tank-volume-calculator', at(water_tank, 0, .1, s=1.15))
scene_of('tire-size-calculator', at(tyre, -.65, .3, s=1.15), at(tyre, .85, .15, s=.92, c=ORANGE), at(tape, .25, -.8, s=.8))
scene_of('fuel-economy-calculator', at(gauge, -.45, .55, s=1.15, needle=40), at(car, .45, -.5, s=.85, c=GREEN), at(nozzle, 1.45, .55, s=.75))
scene_of('final-grade-calculator', at(books, -.65, -.2, s=1.05), at(target, .75, .3, s=1.0))
scene_of('closing-cost-calculator', at(house, -.4, .4, s=.88), at(sheet, 1.0, -.15, s=.72), at(pen, .3, -1.0, s=.8), at(stack, -.6, -1.0, n=4, r=.32))
scene_of('prorated-salary-calculator', at(calendar, -.45, .45, s=1.3, marks=((0, 0), (0, 1), (0, 2), (0, 3), (1, 0), (1, 1))), at(briefcase, 1.0, .0, s=.72), at(stack, .1, -.85, n=3, r=.34), at(stack, .85, -.95, n=2, r=.34))
scene_of('dividend-yield-calculator', at(scroll, -.65, .4, s=1.1), at(plant, .85, .15, z=.2, s=1.2, coins=True), at(stack, .85, .15, n=2, r=.45), at(stack, .05, -.75, n=4, r=.36))
scene_of('savings-rate-calculator', at(piggy, -.45, .15, s=1.1), at(bars, 1.15, .15, s=.8, heights=(.6, 1.05, 1.6)), at(stack, .5, -.85, n=3, r=.34))
scene_of('jet-lag-calculator', at(clock, -.45, .2, s=1.0, r=.85, bells=True), at(airliner, .55, .1, z=1.85, s=.62), at(cushion, .75, -.55, s=.8))
scene_of('asphalt-calculator', at(slab_drive, 0, 0, s=1.15), at(road_roller, -.1, .05, z=.2, s=.78))
scene_of('pool-volume-calculator', at(pool, 0, .1, s=1.05), at(hose, 1.25, -1.05, s=.6))
scene_of('deck-calculator', at(deck_frame, -.1, .3, s=1.0), at(drill, .75, -1.05, s=.72))
scene_of('paver-calculator', at(patio, -.1, .2, s=1.05), at(brick_pallet, 1.15, .75, s=.62), at(mallet, .55, -.65, z=.12, s=.6))
scene_of('fence-calculator', at(lawn, 0, .1, w=3.2, d=1.3), at(fence_row, -.15, .25, z=.12, s=1.05, gate=True), at(shovel, 1.45, -.1, z=.1, s=.75), at(bag, -.95, -.55, z=.12, s=.7, c='#C9C4B8', band=GREY))
scene_of('sod-calculator', at(lawn, -.55, .1, w=2.0, d=1.7, strips=4), at(sod_rolls, .95, .1, s=.95), at(rake, -.95, .6, z=.1, s=.8))
scene_of('board-foot-calculator', at(planks_stack, -.1, .4, s=1.05), at(tape, .85, -.6, s=.85), at(pencil, -.45, -.65, s=.9))
scene_of('roof-pitch-calculator', at(roof_frame, 0, .3, s=1.05), at(set_square, .25, -.95, s=.75))
scene_of('drywall-calculator', at(panels, -.2, .35, s=1.15, n=7), at(paint_tin, -.65, .45, z=.63, s=.62, c='#F7F6F2'), at(drill, .55, .2, z=.62, s=.72), at(trowel, .55, -.95, s=.85))
scene_of('siding-calculator', at(buildable_wall, -.15, .3, s=1.1), at(ladder, 1.05, -.1, s=.95, h=2.3), at(tape, .15, -.7, s=.75))
scene_of('cat-age-calculator', at(cushion, 0, .1, s=1.3, w=2.2, d=1.3), at(cat, -.45, .15, z=.2, s=1.0), at(cat, .65, 0, z=.2, s=.62, c='#9AA3AA'), at(yarn, .25, -1.0, s=.7))
scene_of('jeans-size-converter', at(jeans, -.35, .3, s=1.35), at(soft_tape, .7, -.6, s=.95))
scene_of('gas-mark-converter', at(oven, -.45, .3, s=1.0), at(oven_glove, 1.05, -.1, s=.85), at(bread, .5, -1.05, s=.62))
scene_of('roast-cooking-time-calculator', at(roast, -.2, .2, s=1.05), at(thermometer, 1.05, .35, s=.75, c=RED), at(stopwatch, .75, -.85, s=.7))
scene_of('recipe-scaler', at(mixing_bowl, -.5, .3, s=1.15), at(egg, .65, .0, s=.8), at(egg, 1.0, -.2, s=.8), at(measuring_cup, 1.05, .6, s=.8, fill='#FFF9EA'), at(spoons, .25, -.95, n=3, s=.85))
scene_of('clothing-size-converter', at(dress, -.55, .25, s=1.0), at(folded, .8, .15, s=.85, c=BLUE), at(soft_tape, .55, -.75, s=.85))
scene_of('livret-a-calculator', at(passbook, .65, -.75, s=.85), at(piggy, -.55, .35, s=1.0), at(stack, .5, .4, n=3, r=.34), at(stack, 1.25, .45, n=6, r=.34))
scene_of('cetes-calculator', at(scroll, -.75, .5, s=.9), at(scroll, .1, .15, s=.9), at(hourglass, 1.15, .25, s=.95), at(stack, .75, -.75, n=4, r=.34), at(stack, -.1, -.95, n=2, r=.34))
scene_of('cdb-cdi-calculator', at(bank, -.35, .35, s=.95), at(up_arrow, 1.35, .05, s=.8), at(stack, .3, -.95, n=3, r=.32), at(stack, 1.0, -.95, n=5, r=.32))


@scene('lease-vs-buy-car-calculator')
def _():
    on_balance(lambda: calendar(0, 0, z=.02, s=.36, marks=((1, 1),)), lambda: (key(-.12, 0, z=.02, s=.5), stack(.28, -.05, n=3, r=.14)), .0, .0)
    car(0, -.75, s=.62, c=GREEN)


@scene('debt-to-income-ratio-calculator')
def _():
    on_balance(lambda: (stack(-.18, 0, z=.02, n=6, r=.17), stack(.2, -.05, z=.02, n=4, r=.17)), lambda: (house(-.08, .05, z=.02, s=.34, garden=False, coarse=True), card(.3, -.3, z=.03, s=.3)), .12, -.12)


@scene('home-equity-loan-calculator')
def _():
    house(-.35, .4, s=.95)
    pie(1.35, -.55, s=1.15, share=.4)
    stack(.15, -1.0, n=5, r=.32)
    stack(-.6, -1.05, n=3, r=.32)


@scene('heloc-calculator')
def _():
    house(-.5, .4, s=.9)
    tube([(1.75, -.4, 0), (1.75, -.4, 1.35)], .07, coin_gold())
    tap(1.4, -.4, z=1.35, s=1.15)
    drops_of_coins(1.15, -.4, z=.95, n=2, gap=.26)
    mixing_bowl(1.15, -.4, s=.6, fill=None)
    stack(1.15, -.4, z=.06, n=4, r=.24)


@scene('mortgage-payoff-calculator')
def _():
    house(-.35, .4, s=.95)
    ribbon(-.35, -.75, .62, s=1.05)
    for i, n in enumerate((6, 4, 2)):
        stack(.45 + i * .55, -.95 + i * .2, n=n, r=.26)
    key(1.35, .25, s=.8)


@scene('present-value-calculator')
def _():
    hourglass(-.85, .3, s=1.3)
    stack(.25, -.35, n=3, r=.4)
    stack(1.15, .15, n=8, r=.4)
    arrow(arc(.7, 1.05, .55, .55, 30, 165, y=-.15), .065)


@scene('recurring-deposit-calculator')
def _():
    jar(-.65, .15, layers=5, s=.95, lid=False)
    drops_of_coins(-.65, .15, z=2.65, n=2, gap=.32)
    for i in range(4):
        envelope(.55 + i * .26, .45 - i * .4, s=.66)


@scene('swp-calculator')
def _():
    jar(-.6, .3, layers=6, s=1.0)
    with group(.5, -.05, .75, (0, 0, 180)):
        tap()
    drops_of_coins(.72, -.05, z=.42, n=1)
    stack(.72, -.05, n=2, r=.2)
    calendar(1.55, .55, s=.75, marks=((1, 1),))
    hourglass(-.55, -1.05, s=.55)


@scene('rent-to-income-ratio-calculator')
def _():
    apartments(-.6, .4, s=.95)
    pie(.75, -.1, s=1.35, share=.3, c=MINT, on=ORANGE)
    room_key(1.55, -.55, s=.5)
    stack(-.1, -.95, n=3, r=.3)


@scene('gravel-calculator')
def _():
    heap(-.25, .2, 0, 1.25, .95, '#A3A6A8', grain=.12, n=520)
    shovel(.95, .15, s=1.0)
    for i in range(5):
        ball(-1.0 + i * .5, -1.0 + .06 * (i % 2), .1, .16, stone(('#B9B4AA', '#9CA0A2')[i % 2]), (1.2, .9, .7))


@scene('roofing-calculator')
def _():
    roof_frame(-.35, .55, s=.9)
    with group(-.35, .55, 0, s=.9):
        with group(-.78, 0, .74, (0, -34, 0)):
            for i in range(5):
                for j in range(5):
                    box(-.72 + i * .33, -.72 + j * .36, .02 * (i % 2), .36, .35, .05, tex(_shade('#B4553C', 1 + .06 * ((i + j) % 3 - 1)), None, .9, 8, .7, 60), .012)
    ladder(1.35, .1, s=.95)
    shingles(.35, -.95, s=.72)


@scene('btu-calculator')
def _():
    air_con(-.25, .1, s=1.15)
    sun(1.2, .3, z0=2.3, r=.36)
    thermometer(1.25, -.25, s=.72, c=BLUE, level=.35)


@scene('inches-to-fraction-calculator')
def _():
    box(0, .35, .14, 3.3, .8, .28, planks(*TIMBER), .02)
    with group(.95, .1, .28):
        tape(s=1.0, l=2.2)
    pencil(-.75, -.4, s=.95)


@scene('ethanol-vs-gasoline-calculator')
def _():
    on_balance(lambda: nozzle(.0, 0, z=.05, s=.5, c=GREEN), lambda: nozzle(.0, 0, z=.05, s=.5, c=ORANGE), .08, -.08)
    car(0, -.75, s=.6, c=BLUE)


@scene('bike-gear-ratio-calculator')
def _():
    m = steel()
    for x, r, n in ((-.75, .72, 30), (.95, .36, 16)):
        cyl(x, 0, .95, r, .06, m, .01, (90, 0, 0))
        cyl(x, -.02, .95, r * .72, .07, plastic('#5B636B'), .01, (90, 0, 0))
        for i in range(n):
            t = math.tau * i / n
            box(x + r * 1.03 * math.cos(t), 0, .95 + r * 1.03 * math.sin(t), .06, .05, .06, m, .012, (0, -math.degrees(t), 0))
    for k, r in enumerate((.3, .24, .18)):
        cyl(.95, .1 + k * .1, .95, r + .16, .04, m, .01, (90, 0, 0))
    for i in range(5):
        with group(-.75, -.05, .95, (0, i * 72, 0)):
            box(0, 0, .3, .13, .06, .56, m, .03)
    cyl(-.75, -.08, .95, .13, .12, coin_gold(), .02, (90, 0, 0))
    with group(-.75, -.12, .95, (0, 35, 0)):
        box(0, 0, -.45, .12, .07, 1.0, m, .03)
        box(0, -.16, -.95, .36, .3, .1, rubber(), .03)
    path = arc(-.75, .95, .79, .79, 78, 282, n=26) + arc(.95, .95, .42, .42, -78, 78, n=14)
    ring = path + [path[0]]
    pts = []
    for a, b in zip(ring, ring[1:]):
        k = max(1, round(math.dist(a, b) / .1))
        pts += [((a[0] + (b[0] - a[0]) * i / k), (a[-1] + (b[-1] - a[-1]) * i / k)) for i in range(k)]
    for i, (a, b) in enumerate(zip(pts, pts[1:] + pts[:1])):
        box((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, math.dist(a, b) * 1.05, .1 if i % 2 else .06, .06, tex('#7D858C', metal=.7), .015, (0, -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), 0))
    gauge(.35, -.75, s=.5)


@scene('data-size-converter')
def _():
    for i, (k, c) in enumerate(((.3, BLUE), (.48, GREEN), (.72, ORANGE), (1.0, PURPLE))):
        box((-1.6, -1.15, -.48, .48)[i], .1, k / 2, k, k, k, plastic(c), .05)
    phone(1.5, -.1, s=.9)
    sim(-.95, -.8, s=.7)


@scene('download-time-calculator')
def _():
    laptop(-.35, .4, s=1.15)
    hourglass(1.25, .1, s=1.0)
    arrow([(-.35, -.25, 1.75), (-.35, -.25, .85)], .12, plastic(GREEN), 2.3)


@scene('grade-calculator')
def _():
    on_balance(lambda: notebook_plan(0, 0, z=.05, s=.42), lambda: (books(0, 0, z=.02, s=.4),), -.08, .08)
    report(-.2, -.8, s=.62)
    apple(.65, -.85, s=.55)


@scene('german-grade-to-gpa-converter')
def _():
    diploma(-.75, .2, z=.05, s=1.0)
    diploma(.85, -.35, z=.05, s=1.0)
    arrow(arc(.05, .7, .8, .75, 160, 25), .08)
    grad_cap(-.75, .25, z=.42, s=.75)
    globe(.95, .75, s=.55)


@scene('day-of-the-year-calculator')
def _():
    tear_calendar(0, .2, s=1.15)
    for i in range(16):
        a = math.radians(i * 22.5 + 11)
        disc(1.5 * math.cos(a), .2, .95 + 1.05 * math.sin(a), .1, .07, plastic(GREEN if i > 5 else GREY), .02)
    sun(-1.35, -.6, r=.27, z0=.5)
    snowflake(1.35, -.6, z=.1, r=.35)


@scene('annuity-calculator')
def _():
    jar(-.85, .35, layers=6, s=.95)
    for i in range(4):
        envelope(.35 + i * .32, .6 - i * .42, s=.7)
        disc(.35 + i * .32, .58 - i * .42, .78, .16, .05, coin_gold(), .012)
    calendar(-.2, -.95, s=.55, marks=((0, 0), (1, 1), (2, 2)))


@scene('budget-calculator')
def _():
    for x, l, c in ((-1.05, 6, GREEN), (0, 4, BLUE), (1.0, 2, ORANGE)):
        jar(x, .45, layers=l, s=.62)
        disc(x, -.17, .6, .17, .05, plastic(c), .015)
    wallet(-.45, -.75, s=.85)
    shopping_bag(.85, -.75, s=.65, mark=False)


@scene('pension-calculator')
def _():
    on_balance(lambda: money_bag(0, 0, z=.02, s=.48), lambda: [envelope(-.24 + i * .16, .15 - i * .14, z=.03, s=.32) for i in range(4)], .06, -.06)
    rocking_chair(0, -.85, s=.5)


@scene('world-clock')
def _():
    for x, h, c in ((-1.15, 10, BLUE), (0, 60, GREEN), (1.15, -70, ORANGE)):
        clock(x, .45, z=.95, r=.52, h=h, m=0, c=c)
    globe(0, -.35, s=.82)
    sun(-1.15, -.35, r=.25, z0=.5)
    moon(1.05, -.35, z=.2, r=.3)
