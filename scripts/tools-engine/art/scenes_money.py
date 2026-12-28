"""Investing, tax, pay, pensions, property and business: one composition per tool."""
from props_works import *
from kit import _mesh, _shade
from scenes import scene
from scenes_measure import at, scene_of
from scenes_travel import on_balance


def cal(x, y, *cells, **o):
    return at(calendar, x, y, marks=cells, **o)


def coins(x, y, n, r=.34):
    return at(stack, x, y, n=n, r=r)


ALL = tuple((r, c) for r in range(3) for c in range(4))

# ---------- Codes ----------
scene_of('random-card-generator', at(cards, 0, 0, s=1.4))
scene_of('lottery-number-generator', at(grid_card, -.55, .35, s=1.15, c=ORANGE, marks=((0, 3), (1, 1), (2, 2), (3, 4), (4, 0))), at(ball_tray, .55, -.65, s=.85), at(pencil, -.85, -.85, s=.75))
scene_of('bingo-number-generator', at(bingo_cage, -.4, .35, s=1.1), at(grid_card, 1.15, -.55, s=.7))
scene_of('password-generator', at(cushion, 0, .1, s=1.25, c=RED, w=2.0, d=1.4), at(padlock, -.25, .15, z=.42, s=1.0), at(key, .75, -.05, z=.36, s=.7))
scene_of('qr-code-generator', at(qr_card, -.45, .3, s=1.15), at(phone, .85, -.35, s=1.05, screen='#EAF6EF'))


@scene('barcode-generator')
def _():
    carton(-.45, .25, s=1.55)
    striped_label(-.45, -.4, z=.32, s=.85)
    scanner(1.15, -.45, s=.95)


# ---------- Investing ----------
scene_of('future-value-calculator', coins(-1.35, 0, 1, .38), coins(-.5, 0, 3, .38), coins(.35, 0, 6, .38), coins(1.2, 0, 10, .38), at(plant, -.95, .75, s=.8, h=1.2))


@scene('npv-calculator')
def _():
    road(.2, 0, l=3.6, w=1.1)
    for x, n, r in ((-1.0, 1, .24), (-.25, 3, .29), (.6, 5, .34), (1.5, 8, .38)):
        stack(x, 0, z=.07, n=n, r=r)
    arrow(arc(.2, 1.2, 1.1, .55, 25, 155), .06)


@scene('depreciation-calculator')
def _():
    van(-.35, .55, s=.95, c=BLUE)
    for i, h in enumerate((1.0, .75, .5, .28)):
        box(-.75 + i * .5, -.75, h / 2, .46, .46, h, plastic(COLOURS[(5, 2, 4, 0)[i]]), .035)


@scene('basis-point-calculator')
def _():
    box(-.25, .1, 1.05, 2.1, .14, 2.1, wood(), .03)
    for i in range(10):
        for j in range(10):
            box(-.25 - .9 + i * .2, .0, .15 + j * .2, .18, .06, .18, plastic(GREEN if (i, j) == (6, 6) else ('#EAF3EC', '#DCEBE1')[(i + j) % 2]), .015)
    magnifier(.55, -.45, z=.12, s=1.05, c=ORANGE)


scene_of('rule-of-72-calculator', coins(-.95, .1, 4, .46), coins(.15, .1, 8, .46), at(hourglass, 1.25, .1, s=1.15))


@scene('payback-period-calculator')
def _():
    lathe([(0, .03), (.6, .03), (.82, 1.3), (.86, 1.3), (.86, 1.35), (.78, 1.33), (.56, .08), (0, .08)], steel(), -.35, .1)
    tube(arc(-.35, 1.32, .84, .7, 15, 165, y=.1), .035, steel())
    for i in range(18):
        a, d = i * 2.4, .6 * math.sqrt((i + .5) / 18)
        with group(-.35 + d * math.cos(a), .1 + d * math.sin(a), 1.12 + .05 * (i % 3), ((i * 13) % 24, (i * 7) % 24, 0)):
            coin(r=.24)
    drops_of_coins(-.35, .1, z=2.45, n=2, gap=.45)
    calendar(1.15, -.35, s=.8, marks=((0, 0), (0, 1), (0, 2)))


scene_of('bond-yield-calculator', at(scroll, -.55, .35, s=1.25), coins(.55, -.25, 5, .38), at(up_arrow, 1.35, .15, s=.95), coins(-.35, -.8, 2, .38))
scene_of('bond-price-calculator', at(scroll, -.55, .35, s=1.25), at(price_tag, .85, .0, s=.75, c=ORANGE), coins(.15, -.75, 3, .38))
scene_of('stock-profit-calculator', at(line_chart, -.15, .45, s=1.25), at(money_bag, 1.15, -.45, s=.75))


@scene('stock-average-calculator')
def _():
    for x, n in ((-1.0, 9), (0, 4), (1.0, 6)):
        stack(x, .1, n=n, r=.4)
    level(0, -.36, z=.5, s=1.45, c=GREEN)


scene_of('pvifa-calculator', at(hourglass, -1.1, .25, s=1.2), coins(-.15, -.1, 2, .32), coins(.55, -.1, 3, .36), coins(1.35, -.1, 4, .42))


@scene('ebit-calculator')
def _():
    for i, (c, w) in enumerate(((GREEN, 2.3), (BLUE, 1.8), (ORANGE, 1.3))):
        block(-.35, .1, .2 + i * .4, w, 1.0, .37, c, .04)
    stack(-.35, .1, z=1.2, n=4, r=.33)
    calculator(1.2, -.45, s=.85)


scene_of('financial-ratios-calculator', at(sheet, -.65, .45, s=1.15), at(gauge, .75, .35, s=.75, needle=40), at(magnifier, .15, -.65, s=.95))


@scene('gdp-calculator')
def _():
    factory(-.75, .55, s=.62)
    bank(.75, .55, s=.62)
    house(-.75, -.75, s=.42, coarse=True)
    container(.7, -.75, s=.5)


scene_of('wacc-calculator', at(jar, -.95, .35, layers=6, s=.8), at(jar, .55, .35, layers=3, s=.8), at(percent, .85, -.75, s=.7), coins(-.2, -.75, 4, .36))


@scene('moving-average-calculator')
def _():
    grid_board(0, .1, s=1.15)
    with group(0, .1, 0, s=1.15):
        z = (.55, 1.0, .7, 1.25, .85, 1.45, 1.1, 1.75)
        p = [(-1.05 + i * .3, v) for i, v in enumerate(z)]
        curve(p, BLUE, r=.03)
        dots(p, BLUE, r=.05)
        curve(smooth([(-1.05, .65), (-.4, .85), (.3, 1.15), (1.05, 1.5)], 8, False), ORANGE, y=-.16, r=.045)


@scene('elasticity-calculator')
def _():
    shopping_bag(-1.0, .15, s=.95, mark=False)
    shopping_bag(1.0, .15, s=.95, c=ORANGE, mark=False)
    tube(smooth([(-1.0, -.3, .6), (0, -.42, .5), (1.0, -.3, .6), (1.0, -.3, .85), (0, -.42, .75), (-1.0, -.3, .85)], 8), .05, plastic(RED))


@scene('price-to-earnings-ratio-calculator')
def _():
    on_balance(lambda: scroll(0, 0, z=.02, s=.42), lambda: stack(0, 0, z=.02, n=6, r=.2), .06, -.06)


scene_of('price-to-book-ratio-calculator', at(ledger, -.35, .2, s=1.15), at(price_tag, .85, -.35, s=.85))


@scene('eps-calculator')
def _():
    slices(8, r=1.25, x=0, y=0, h=.24, c='#F2C063')
    for i in range(8):
        a = math.radians(67.5 - i * 45)
        coin(.82 * math.cos(a), .82 * math.sin(a), z=.25, r=.2)


def coin_pipe(x, y, z=0, s=1, c='#8A939A'):
    """A pipe with a bend that pours coins at its right end."""
    m = tex(c, _shade(c, .8), .3, 4, .05, metal=.6)
    with group(x, y, z, s=s):
        tube(smooth([(-1.2, 0, 1.5), (-.1, 0, 1.5), (.35, 0, 1.45), (.45, 0, 1.0)], 7, False), .22, m)
        for q, r in (((-1.2, 0, 1.5), (0, 90, 0)), ((.45, 0, .98), (0, 0, 0))):
            cyl(*q, .28, .12, plastic(GREEN), .02, r)
        tube([(-.7, 0, 0), (-.7, 0, 1.3)], .06, plastic(DARK))
        drops_of_coins(.45, 0, z=.72, n=2, gap=.3)


@scene('price-to-cash-flow-calculator')
def _():
    coin_pipe(.15, .2, s=1.1)
    stack(.65, .2, n=3, r=.36)
    price_tag(-1.05, -.55, s=.8)
    stack(1.25, -.25, n=2, r=.36)


@scene('free-cash-flow-calculator')
def _():
    coin_pipe(-.15, .25, s=1.1)
    lathe([(0, .03), (.45, .03), (.6, .75), (.64, .75), (.64, .8), (.56, .78), (.41, .08), (0, .08)], plastic(BLUE), .35, .25)
    stack(.35, .25, z=.1, n=4, r=.32)
    stack(1.25, -.45, n=5, r=.34)


@scene('enterprise-value-calculator')
def _():
    factory(-.35, .35, s=.95)
    stack(.75, -.75, n=4, r=.36)
    sheet(-.55, -1.0, s=.55, head=RED)
    price_tag(1.55, -.2, s=.6)


@scene('net-debt-calculator')
def _():
    for i in range(9):
        box(-.7 + .02 * (i % 3), .1, .07 + i * .19, 1.15, 1.0, .15, paper('#F6D9D2' if i % 2 else '#FBF0D9'), .015)
        box(-.7 + .02 * (i % 3), -.405, .07 + i * .19, .5, .01, .06, plastic(RED), .003)
    stack(.85, 0, n=7, r=.48)
    arrow([(.85, 0, .95), (.85, 0, 1.6)], .07, plastic(GREEN), 2.4)


scene_of('dividend-payout-ratio-calculator', at(jar, -.55, .25, layers=5, s=.95), coins(.75, .15, 3, .36), at(pie, 1.15, -.65, s=.8, share=.35), coins(.35, -.65, 2, .36))


@scene('roic-calculator')
def _():
    lathe([(0, 0), (.5, 0), (.72, .7), (.78, .7), (.78, .85), (.66, .85), (.6, .72), (0, .72)], stone('#C4694A'), -.1, .1)
    cyl(-.1, .1, .74, .63, .06, tex('#6E4A2D', '#4E321C', .95, 8, .9, 30), .01)
    plant(-.1, .1, z=.76, s=1.15, h=1.4, coins=True)
    stack(1.05, -.35, n=3, r=.36)


@scene('debt-to-capital-ratio-calculator')
def _():
    block(-.35, .1, .65, 1.1, 1.1, 1.3, GREEN, .06)
    block(-.35, .1, 1.75, 1.1, 1.1, .85, RED, .06)
    pie(.95, -.35, s=1.0, share=.38, c=GREEN, on=RED)


@scene('retained-earnings-calculator')
def _():
    piggy(-.35, .2, s=1.25)
    coin(.75, -.55, z=0, r=.32)
    with group(1.25, -.25, 0, (0, 0, -20)):
        big_coin(s=.6)
    coin(.15, -.95, r=.3)


@scene('goodwill-calculator')
def _():
    on_balance(lambda: shop(0, 0, z=.02, s=.36), lambda: (stack(-.15, 0, z=.02, n=4, r=.17), heart(.2, -.1, z=.0, s=.36)), 0, 0)


@scene('discounted-cash-flow-calculator')
def _():
    box(0, .1, .06, 3.4, .95, .12, wood(*TIMBER), .03)
    for i in range(5):
        with group(-1.3 + i * .66, .1, .12):
            big_coin(s=.62 + i * .13, r=.5)


@scene('perpetuity-calculator')
def _():
    p = [(1.45 * math.cos(t) / (1 + math.sin(t) ** 2), 1.75 * math.sin(t) * math.cos(t) / (1 + math.sin(t) ** 2)) for t in [math.tau * i / 72 for i in range(73)]]
    vs, fs = [], []
    for i, (x, y) in enumerate(p):
        z = .3 + .16 * math.sin(math.tau * i / 72)
        a = p[min(i + 1, 72)] if i < 72 else p[1]
        b = p[i - 1] if i else p[71]
        l = math.dist(a, b) or 1
        nx, ny = -(a[1] - b[1]) / l * .24, (a[0] - b[0]) / l * .24
        vs += [(x - nx, y - ny, z), (x + nx, y + ny, z)]
        if i:
            fs.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
    o = _mesh(vs, fs, plastic(GREEN), 0, 0, 0, 0, (0, 0, 0))
    o.modifiers.new('t', 'SOLIDIFY').thickness = .06
    with group(.95, -.45, .5):
        big_coin(s=.62, r=.5)


scene_of('black-scholes-calculator', at(bell_curve, -.15, .75, s=1.0), at(ticket, -.45, -.35, s=.95, c=ORANGE), at(calendar, 1.05, -.35, s=.75, marks=((2, 3),)))


@scene('value-at-risk-calculator')
def _():
    bell_curve(0, .25, tail=-.55, c=RED, tail_c=GREEN, s=1.1)
    stack(-1.05, -.65, n=2, r=.34)
    stack(.6, -.65, n=5, r=.34)


@scene('capm-calculator')
def _():
    grid_board(0, .1, s=1.15)
    with group(0, .1, 0, s=1.15):
        curve([(-.78, .75), (1.1, 1.75)], GREEN, r=.045)
        dots(((-.5, .72), (-.2, 1.2), (.1, 1.05), (.45, 1.6), (.7, 1.35), (.95, 1.9)), BLUE, r=.065)
    with group(-.9, -.55, 0):
        big_coin(s=.6)


@scene('sharpe-ratio-calculator')
def _():
    mountains(-.1, .3, s=1.15, path=True)
    flag(-.12, .1, z=2.05, h=.8, s=.9)
    person(.55, -.65, z=.15, s=.45, c=ORANGE)
    height_chart(1.45, -.45, s=.8)


@scene('stock-split-calculator')
def _():
    with group(-.95, .1, 0):
        big_coin(s=1.35)
    arrow([(-.05, -.1, .75), (.45, -.1, .75)], .07)
    for i, z in enumerate((0, .75, 1.5)):
        with group(1.05, .1, z):
            big_coin(s=.58)


@scene('expense-ratio-calculator')
def _():
    jar(-.4, .25, layers=6, s=1.05)
    tap(.85, -.15, z=.55, s=.8, rz=180)
    disc(1.02, -.15, .2, .13, .05, coin_gold(), .01)
    stack(1.02, -.15, n=1, r=.2)


@scene('taxable-equivalent-yield-calculator')
def _():
    stack(-.75, .1, n=9, r=.52)
    stack(.75, .1, n=5, r=.52)
    for i in range(4):
        shape(circle(.52, 0, 0, 30, 60, 300) + [(0, 0)], .1, coin_gold(), .015, x=.75, y=.1, z=.62 + i * .112, rot=(-90, 0, 40))
    percent(1.35, -.7, s=.55, c=RED)


@scene('credit-utilization-calculator')
def _():
    for i, (c, k) in enumerate(((BLUE, .3), (GREEN, .55), (ORANGE, .85))):
        y = .65 - i * .6
        card(-.35 + i * .15, y, s=.9, c=c)
        box(1.25 + i * .1, y - .1, .62, .2, .14, 1.1, plastic('#E4EFE7'), .04)
        box(1.25 + i * .1, y - .18, .1 + 1.0 * k / 2, .12, .04, 1.0 * k, plastic((GREEN, YELLOW, RED)[i]), .02)


@scene('pmi-calculator')
def _():
    house(-.1, .2, s=.8)
    umbrella(-.1, -.05, z=.95, s=1.05)
    stack(1.15, -.7, n=2, r=.34)


scene_of('blended-rate-calculator', at(jar, -1.15, .5, layers=6, s=.66), at(jar, 0, .55, layers=4, s=.66), at(jar, 1.1, .5, layers=2, s=.66), at(mixing_bowl, 0, -.75, s=.72, fill=None), at(stack, 0, -.75, z=.06, n=5, r=.32))


@scene('balloon-payment-calculator')
def _():
    for i in range(4):
        coin(-1.45 + i * .55, 0, r=.24)
    with group(1.0, .1, 0):
        big_coin(s=.7)
        balloon(0, 0, string=.95, r=.62)


@scene('balance-transfer-calculator')
def _():
    card(-.95, .3, s=1.0, c=RED)
    card(.95, -.1, s=1.0, c=GREEN)
    arrow(arc(0, 1.05, .85, .75, 155, 25, y=-.1), .08, plastic(ORANGE))
    stack(0, .1, z=1.0, n=3, r=.26)


scene_of('finance-charge-calculator', cal(-.45, .5, (0, 0), (0, 1), (0, 2), (0, 3), s=1.25), at(card, .55, -.35, s=1.05, c=BLUE), coins(-.55, -.75, 2, .34))


@scene('daily-interest-calculator')
def _():
    for i in range(3):
        x, y = -1.1 + i * 1.05, .4 - i * .3
        tear_calendar(x, y, s=.78, c=(BLUE, ORANGE, GREEN)[i])
        disc(x, y - .2, .56, .22, .06, coin_gold(), .02)


@scene('cash-back-calculator')
def _():
    card(-.75, .35, s=1.15, c=BLUE)
    wallet(.75, -.35, s=1.05)
    for x, z, r in ((-.35, 1.45, .17), (.05, 1.75, .17), (.45, 1.6, .17), (.72, 1.2, .17)):
        disc(x, 0, z, r, .06, coin_gold(), .015)


@scene('car-affordability-calculator')
def _():
    on_balance(lambda: car(0, 0, z=.02, s=.3), lambda: (stack(-.14, 0, z=.02, n=5, r=.17), stack(.22, -.05, z=.02, n=3, r=.17)), 0, 0)


@scene('529-calculator')
def _():
    jar(-.2, .1, layers=7, s=1.05)
    grad_cap(-.2, .1, z=2.15, s=.95)
    stack(1.15, -.35, n=4, r=.36)


@scene('millionaire-calculator')
def _():
    for i, n in enumerate((2, 4, 7, 10, 14)):
        stack(-1.4 + i * .68, 0, n=n, r=.31)
    flag(1.32, 0, z=1.55, h=.85, s=.95)


scene_of('lifetime-earnings-calculator', at(road, -.35, .1, l=3.0, w=1.0), at(stack, -1.45, .1, z=.07, n=2, r=.3), at(stack, -.75, .1, z=.07, n=4, r=.3), at(stack, -.05, .1, z=.07, n=6, r=.3), at(rocking_chair, 1.45, .1, s=.95))


@scene('opportunity-cost-calculator')
def _():
    road_sign(0, .55, s=1.05, arrow_mark=False)
    tree(-1.05, .1, s=1.0)
    for a, z in ((-1.25, 1.0), (-.85, 1.15), (-1.05, 1.4), (-1.3, 1.3), (-.8, .85)):
        disc(a, -.36, z, .11, .05, coin_gold(), .01)
    shopping_bag(1.05, -.1, s=.95, c=ORANGE, mark=False)


@scene('dscr-calculator')
def _():
    apartments(-.45, .3, s=.95)
    sheet(.85, -.35, s=.95, head=RED)
    check(1.35, -.75, s=.6)


@scene('arv-calculator')
def _():
    house(-.35, .2, s=.95)
    m = steel()
    for x in (-1.45, -.35, .75):
        for y in (-1.0, -.72):
            tube([(x, y, 0), (x, y, 1.95)], .03, m)
    for z in (.7, 1.45):
        box(-.35, -.86, z, 2.35, .34, .05, planks(*TIMBER), .008)
        tube([(-1.45, -1.0, z + .3), (.75, -1.0, z + .3)], .022, m)
    ladder(1.35, -.6, h=1.9, s=.95)


@scene('actual-cash-value-calculator')
def _():
    tv(-.35, .3, s=.95)
    price_tag(1.05, -.45, s=.85, c=ORANGE)
    stack(-.35, -.75, n=3, r=.36)


scene_of('price-per-acre-calculator', at(field, -.1, .1, s=1.1, grid=True), at(price_tag, .35, -.25, z=.15, s=.7))


@scene('money-change-calculator')
def _():
    till_tray(0, 0, s=1.15)


@scene('nps-calculator')
def _():
    box(0, 0, .06, 3.4, .8, .12, wood(), .03)
    for i in range(11):
        c = RED if i < 7 else GREY if i < 9 else GREEN
        box(-1.55 + i * .31, 0, .13, .28, .7, .04, plastic(c), .02)
    for i, c in ((2, RED), (7, GREY), (9, GREEN), (10, GREEN)):
        person(-1.55 + i * .31, 0, z=.15, s=.62, c=c)


scene_of('trir-calculator', at(hard_hat, -.55, .1, s=1.25), at(report, .85, .35, s=.95), at(clock, .55, -.75, r=.42, h=60, m=0))


@scene('fte-calculator')
def _():
    for i, h in enumerate((1.0, 1.0)):
        person(-1.25 + i * .75, .1, s=1.15, c=GREEN)
    for x, y, s, c in ((.45, .1, .85, ORANGE), (.95, .1, .6, ORANGE), (1.4, .1, .72, BLUE)):
        person(x, y, s=s, c=c)
    box(0, .1, 0.02, 3.4, .9, .04, plastic(MINT), .01)


scene_of('man-hours-calculator', at(hourglass, 1.05, .15, s=1.15), at(person, -1.2, .1, s=1.0, c=GREEN), at(person, -.55, -.1, s=1.0, c=BLUE), at(person, .1, -.3, s=1.0, c=ORANGE), cal(-.55, .95, (0, 0), (0, 1), (0, 2), s=1.0))
scene_of('labor-cost-calculator', at(hard_hat, -.65, .35, s=1.05), at(envelope, .65, .2, s=1.05), coins(-.35, -.75, 4, .36), coins(.45, -.8, 6, .36))
scene_of('billable-hours-calculator', at(clock, -.4, .3, r=1.05, h=0, m=60, sector=(0, 270)), at(receipt, 1.0, -.35, s=.95))


@scene('burn-rate-calculator')
def _():
    lathe([(0, 0), (.55, 0), (.68, .1), (.6, .1), (0, .05)], coin_gold(), -.55, .1)
    stack(-.55, .1, z=.06, n=12, r=.44)
    flame(-.55, .1, z=1.45, s=.6)
    calendar(.85, -.15, s=1.0, marks=((0, 0), (0, 1), (0, 2)), c=RED)


@scene('cac-calculator')
def _():
    magnet(-.85, .1, z=.55, s=1.15)
    person(.75, -.1, s=.95, c=BLUE)
    person(1.35, .25, s=.95, c=GREEN)
    stack(-.6, -.75, n=4, r=.34)


@scene('cpa-calculator')
def _():
    megaphone(-.75, .25, z=.3, s=1.05)
    shopping_bag(1.0, -.15, s=1.0, mark=False)
    for x, z in ((.35, 1.55), (.65, 1.75), (.98, 1.6)):
        disc(x, 0, z, .16, .06, coin_gold(), .015)


@scene('cogs-calculator')
def _():
    shelves(-.45, .45, s=.92)
    carton(.95, -.45, s=.85)
    price_tag(1.45, -.85, s=.45)
    carton(.15, -.85, s=.6)


scene_of('days-payable-outstanding-calculator', cal(-.4, .4, (0, 1), (1, 2), (2, 0), s=1.35), at(receipt, .95, -.1, s=.85), at(receipt, .55, -.6, s=.7))
scene_of('loss-ratio-calculator', at(umbrella, -.35, .35, s=1.3), coins(.1, -.35, 6, .36), coins(.9, -.35, 3, .36), coins(1.5, -.55, 1, .34))


@scene('consumer-surplus-calculator')
def _():
    grid_board(0, .1, s=1.15)
    with group(0, .1, 0, s=1.15):
        curve([(-.78, 1.85), (1.05, .75)], BLUE, y=-.14, r=.035)
        curve([(-.78, 1.15), (1.05, 1.15)], DARK, y=-.14, r=.03)
        shape([(-.76, 1.18), (.34, 1.18), (-.76, 1.82)], .05, plastic(MINT), .008, y=-.09)


@scene('comparative-advantage-calculator')
def _():
    factory(-.95, .5, s=.55)
    factory(.95, .5, s=.55, c='#6E8FD0')
    apple(-.75, -.55, s=.65)
    gear(.75, -.55, r=.36)
    arrow([(-.25, -.45, .45), (.3, -.45, .45)], .045)
    arrow([(.3, -.7, .22), (-.25, -.7, .22)], .045, plastic(ORANGE))


# ---------- Property ----------
scene_of('cap-rate-calculator', at(apartments, -.5, .4, s=.95), at(percent, .95, -.1, s=.85), coins(.25, -.75, 5, .36))


@scene('gross-rent-multiplier-calculator')
def _():
    house(-.35, .5, s=.85)
    for i in range(6):
        envelope(-1.35 + i * .52, -.85 - .02 * i, s=.55, rz=-35)


@scene('loan-to-value-calculator')
def _():
    on_balance(lambda: house(0, .05, z=.02, s=.36, garden=False, coarse=True), lambda: (stack(-.15, 0, z=.02, n=5, r=.18), key(.25, 0, z=.02, s=.4)), .05, -.05)


@scene('net-effective-rent-calculator')
def _():
    calendar(-.45, .35, s=1.35, marks=tuple(q for q in ALL if q != (0, 0)), ring=(0, 0))
    room_key(.95, .1, s=1.05)
    stack(.6, -.75, n=4, r=.36)


@scene('real-estate-commission-calculator')
def _():
    house(-.4, .4, s=.9)
    for_sign(1.25, .15, s=.85, c=RED)
    stack(.35, -.95, n=6, r=.34)
    stack(1.1, -.95, n=2, r=.34)


scene_of('mortgage-points-calculator', at(house, -.45, .35, s=.9), at(percent, 1.1, -.25, s=.85, c=ORANGE), coins(.25, -.95, 4, .34))
scene_of('arm-mortgage-calculator', at(house, -.45, .4, s=.88), at(gauge, 1.1, .1, s=.75, needle=30), at(calendar, .55, -.95, s=.6, marks=((0, 1),)))
scene_of('biweekly-mortgage-calculator', at(house, -.55, .4, s=.85), cal(.95, -.15, (0, 0), (0, 1), (0, 2), (0, 3), (2, 0), (2, 1), (2, 2), (2, 3), s=.95), coins(-.1, -1.0, 3, .32))
scene_of('commercial-lease-calculator', at(shop, -.35, .4, s=1.0), at(for_sign, 1.25, .05, s=.85), at(sheet, .55, -.9, s=.55))


@scene('lease-mileage-calculator')
def _():
    road(0, .3, l=3.8, w=1.35)
    car(-.25, .3, z=.07, s=.9, c=GREEN)
    odometer(.35, -.8, s=1.05)


scene_of('miles-per-year-calculator', at(car, -.45, .45, s=.95, c=RED), cal(1.0, .15, (1, 1), s=.85), at(odometer, .1, -.75, s=1.0))


@scene('floor-area-ratio-calculator')
def _():
    box(0, 0, .07, 3.0, 2.3, .14, tex('#79C254', '#4E9A38', .85, 6, .9, 40), .04)
    tube([(-1.4, -1.05, .17), (1.4, -1.05, .17), (1.4, 1.05, .17), (-1.4, 1.05, .17)], .035, plastic(ORANGE), True)
    apartments(-.25, .2, z=.14, s=.9)


scene_of('occupancy-rate-calculator', at(hotel, -.35, .25, s=1.1, floors=5), at(room_key, 1.05, -.35, s=1.0))

# ---------- Business ----------
scene_of('price-to-sales-ratio-calculator', at(cash_register, -.5, .25, s=1.1), at(price_tag, 1.05, -.35, s=.85))
scene_of('revenue-calculator', at(shop, -.45, .45, s=.95), at(cash_register, .85, -.55, s=.72), coins(-.45, -.85, 4, .34))
scene_of('future-salary-calculator', cal(-.75, .55, (0, 0), (1, 1), (2, 2), s=1.1), coins(-.25, -.55, 2, .34), coins(.45, -.5, 4, .34), coins(1.15, -.45, 7, .34))
scene_of('lead-time-calculator', at(factory, -.85, .55, s=.72), at(truck, .65, -.35, s=.75), at(stopwatch, -.75, -.75, s=.65))


@scene('cycle-time-calculator')
def _():
    conveyor(0, .25, s=1.0, items=3, item=lambda x, z: gear(x, 0, z=z, r=.24))
    stopwatch(.95, -.65, s=.8)


scene_of('takt-time-calculator', at(conveyor, 0, .35, s=1.0, items=4), at(metronome, .85, -.75, s=.62))
scene_of('dimensional-weight-calculator', at(digital_scale, -.2, .15, s=1.4), at(carton, -.25, .35, z=.42, s=1.2), at(tape, .95, -.85, s=.8))
scene_of('leasingfaktor-calculator', at(car, -.35, .4, s=1.0, c=BLUE), at(price_tag, 1.15, -.35, s=.75), coins(-.55, -.75, 3, .36), coins(.25, -.8, 5, .36))
scene_of('checkbook-calculator', at(cheque, -.25, .35, s=1.2), at(passbook, .85, -.55, s=.7), at(pencil, -.35, -.65, s=.95))


@scene('pivot-point-calculator')
def _():
    grid_board(0, .1, s=1.15, axes=False)
    with group(0, .1, 0, s=1.15):
        curve([(-1.2, 1.08), (1.2, 1.08)], ORANGE, r=.035)
        for i, (a, b) in enumerate(((1.2, 1.75), (.35, .95), (1.25, 1.55), (.6, .95), (1.2, 1.9), (.25, .9))):
            c = GREEN if a > 1 else RED
            x = -.95 + i * .38
            box(x, -.12, (a + b) / 2, .2, .08, b - a, plastic(c), .02)
            box(x, -.11, (a + b) / 2, .03, .03, b - a + .2, plastic(DARK), .005)


scene_of('real-interest-rate-calculator', coins(-.85, .1, 7, .45), at(balloon, .65, .1, string=.9, r=.62, c=ORANGE), at(percent, .15, -.65, s=.55))


@scene('residual-income-calculator')
def _():
    stack(-.75, .15, n=9, r=.46)
    stack(.45, .15, n=3, r=.46)
    receipt(1.25, -.35, s=.75)
    minus(-.15, -.65, z=.0, s=.6)


@scene('margin-call-calculator')
def _():
    seesaw(0, 0, a=10, s=1.1)
    with group(0, 0, .64, (0, 10, 0), 1.1):
        scroll(-.95, 0, z=.08, s=.6)
        with group(1.0, 0, .08):
            sheet(s=.62, head=RED)
    bell(.2, -.85, s=.55)


@scene('stock-beta-calculator')
def _():
    for x, a, c in ((-.85, .16, GREEN), (.85, .42, ORANGE)):
        with group(x, .1, 0, s=.95):
            grid_board(0, 0, w=1.56, h=1.8, axes=False)
            p = [(-.7 + i * .2, 1.0 + a * (0, .8, -.4, 1, -.6, .7, -.2, 1.2)[i] + i * .04 - .1) for i in range(8)]
            curve(p, c, r=.04)


@scene('market-value-added-calculator')
def _():
    box(-.35, .2, .55, 1.95, 1.3, 1.1, stone('#E6D9BF'), .04)
    factory(-.35, .2, z=1.1, s=.62)
    stack(1.15, -.35, n=5, r=.4)


@scene('portfolio-beta-calculator')
def _():
    mixing_bowl(-.3, .15, s=1.3, fill=None)
    for x, y, s, c in ((-.6, .05, .75, '#EFC8A0'), (-.1, .1, .95, '#F4E7CF'), (.2, .25, .7, '#D9A77A'), (-.4, .4, .85, '#F4E7CF'), (.05, -.1, .6, '#EFC8A0')):
        egg(x, y, z=.62, s=s, c=c)
    weight(1.1, -.35, s=.9)
    weight(1.55, .0, s=.6)


@scene('unemployment-rate-calculator')
def _():
    for i in range(5):
        x, y = -1.3 + i * .65, .15 * (i % 2)
        person(x, y, s=.95, c=GREEN if i != 3 else GREY)
        if i != 3:
            briefcase(x + .1, y - .42, s=.32)


@scene('parking-ratio-calculator')
def _():
    apartments(-.95, .6, s=.72)
    box(.55, -.1, .04, 2.3, 1.9, .08, tex('#4B5157', '#383D42', .95, 12, .8, 80), .02)
    for j, y in enumerate((.4, -.55)):
        for i in range(5):
            box(-.45 + i * .5, y, .083, .025, .72, .006, plastic(WHITE), 0)
        for i in range(4):
            if (i, j) != (2, 1):
                with group(-.2 + i * .5, y, .085, (0, 0, 90)):
                    car(s=.24, c=COLOURS[(i + j * 2) % 6])


@scene('marginal-cost-calculator')
def _():
    conveyor(-.15, .25, s=1.0, items=3)
    carton(1.55, -.35, s=.6)
    plus(1.05, -.65, s=.5)
    stack(.35, -.8, n=3, r=.32)


@scene('net-operating-working-capital-calculator')
def _():
    on_balance(lambda: (carton(-.18, 0, z=.02, s=.36), carton(.22, -.05, z=.02, s=.28)), lambda: (receipt(-.15, 0, z=.02, s=.38), receipt(.2, -.1, z=.02, s=.32)), .05, -.05)


@scene('churn-rate-calculator')
def _():
    revolving_door(-.15, .25, s=.95)
    for x, y, c in ((-1.4, -.45, GREEN), (-1.0, -.95, GREEN), (.95, -.75, RED)):
        person(x, y, s=.72, c=c)


scene_of('eoq-calculator', at(pallet_boxes, -.55, .35, s=.9), cal(1.15, -.35, (0, 1), (1, 1), (2, 1), s=.9))
scene_of('grp-calculator', at(tv, -.6, .45, s=.85), at(billboard, 1.05, .35, s=.75, c=GREEN), at(person, -.35, -.75, s=.6, c=ORANGE), at(person, .15, -.75, s=.6, c=BLUE), at(person, .65, -.75, s=.6, c=GREEN))
scene_of('mpc-calculator', at(wallet, -.15, .45, s=1.0), at(shopping_bag, -1.0, -.45, s=.85, mark=False, c=ORANGE), at(piggy, .95, -.45, s=.7), coins(-.1, -.75, 2, .3))
scene_of('receivables-turnover-calculator', at(receipt, -.95, .4, s=1.0), at(receipt, -.55, .2, s=1.0), at(clock, .65, .35, r=.8, h=60, m=0), coins(.25, -.7, 4, .34), coins(.95, -.7, 2, .34))


@scene('revenue-growth-calculator')
def _():
    for i, (h, c) in enumerate(((.7, YELLOW), (1.05, ORANGE), (1.5, BLUE), (2.05, GREEN))):
        block(-1.2 + i * .6, .1, h / 2, .5, .5, h, c)
    shopping_bag(1.35, -.35, s=.75)
    stack(.6, -.75, n=3, r=.3)




@scene('sales-commission-calculator')
def _():
    briefcase(-.45, .35, s=1.05)
    price_tag(.95, .05, s=.95)
    stack(-.35, -.7, n=6, r=.36)
    stack(.55, -.75, n=2, r=.36)
    percent(1.35, -.75, s=.5)


@scene('hhi-calculator')
def _():
    a = 90
    for deg, c in ((150, GREEN), (85, BLUE), (55, ORANGE), (35, PURPLE), (20, RED), (15, YELLOW)):
        m = math.radians(a - deg / 2)
        d = .08
        shape([(0, 0)] + circle(1.25, 0, 0, max(5, deg // 5), a - deg + .6, a - .6), .3, painted(c), .03, x=d * math.cos(m), y=d * math.sin(m), z=.16, rot=(-90, 0, 0))
        a -= deg


@scene('attrition-rate-calculator')
def _():
    door(-.35, .3, s=1.0, open_=55)
    person(.75, -.55, s=.95, c=ORANGE)
    carton(1.05, -.95, z=.0, s=.4)
    person(-1.35, -.25, s=.95, c=GREEN)


@scene('deadweight-loss-calculator')
def _():
    grid_board(0, .1, s=1.15)
    with group(0, .1, 0, s=1.15):
        curve([(-.78, 1.9), (1.05, .7)], BLUE, y=-.15, r=.035)
        curve([(-.78, .7), (1.05, 1.9)], GREEN, y=-.15, r=.035)
        shape([(-.3, 1.02), (.13, 1.3), (-.3, 1.58)], .05, plastic(RED), .008, y=-.09)


@scene('economic-profit-calculator')
def _():
    stack(-.85, .1, n=9, r=.46)
    minus(-.05, -.3, z=.1, s=.6)
    clock(.75, .3, r=.6, h=60, m=0)
    piggy(1.05, -.65, s=.55)


scene_of('ending-inventory-calculator', at(shelves, -.35, .35, s=1.0, fill=(1, 1, 1, 0, 1, 0, 0, 0, 0)), at(report, 1.1, -.45, s=.85))


@scene('gini-coefficient-calculator')
def _():
    grid_board(0, .1, s=1.15)
    with group(0, .1, 0, s=1.15):
        curve([(-.78, .57), (1.05, 1.9)], GREEN, r=.04)
        p = [(-.78 + 1.83 * t, .57 + 1.33 * t ** 2.6) for t in [i / 24 for i in range(25)]]
        curve(p, ORANGE, r=.04)
        for i in (8, 14, 19):
            disc(p[i][0], -.17, p[i][1], .1, .05, coin_gold(), .012)


@scene('website-ad-revenue-calculator')
def _():
    laptop(-.25, .35, s=1.25)
    megaphone(1.25, -.15, s=.6)
    stack(-.35, -.8, n=3, r=.34)
    stack(.4, -.85, n=5, r=.34)


scene_of('futures-contract-calculator', at(scroll, -.75, .45, s=1.1), at(drum, .65, .2, s=1.0), at(calendar, -.05, -.75, s=.6, marks=((2, 2),)))
scene_of('engagement-rate-calculator', at(phone, -.45, .15, s=1.3), at(heart, .65, .1, z=.75, s=.75), at(speech, .75, -.45, s=.7, c=BLUE))
scene_of('streaming-royalties-calculator', at(headphones, -.55, .35, s=1.05), at(phone, .65, .1, s=.95), at(note, .65, -.12, z=.45, s=.45, c=GREEN), coins(.05, -.75, 3, .34))


@scene('pert-calculator')
def _():
    box(0, .1, .06, 3.3, 1.7, .12, wood(), .03)
    for j, (x, l, c) in enumerate(((-1.4, 1.1, GREEN), (-.65, 1.35, BLUE), (.35, 1.15, ORANGE))):
        y = .65 - j * .55
        box(x + l / 2, y, .23, l, .32, .2, plastic(c), .06)
        for k, q in enumerate((.45, .75, 1.0)):
            ball(x + l * q, y, .36, .07, plastic(WHITE if k != 1 else YELLOW))
    flag(1.5, -.45, z=.12, h=1.1, s=.9)


scene_of('impact-factor-calculator', at(books, -.35, .1, s=1.4), at(books, -.3, .1, z=1.02, s=1.2), at(up_arrow, 1.35, -.1, s=.95))
scene_of('dpmo-calculator', at(conveyor, 0, .3, s=1.0, items=4, bad=2), at(magnifier, .5, -.55, s=1.0))

# ---------- Work, tax, pensions ----------
scene_of('13th-month-pay-calculator', at(calendar, -.45, .4, s=1.35, marks=ALL), at(gift, 1.0, .1, s=.75), coins(.45, -.8, 4, .36))
scene_of('social-security-contributions-calculator', at(receipt, -.75, .4, s=1.2), at(umbrella, .65, .35, s=1.0), coins(.1, -.65, 4, .36), coins(.85, -.65, 2, .36))
scene_of('unemployment-benefit-calculator', at(receipt, -1.05, .45, s=.95), at(receipt, -.45, .3, s=.95), at(receipt, .15, .15, s=.95), at(calendar, 1.15, .1, s=.75, marks=((1, 1),)), coins(.55, -.75, 3, .34))
scene_of('vacation-pay-calculator', at(umbrella, -.65, .35, s=1.25), cal(.75, .35, (1, 0), (1, 1), (1, 2), (1, 3), s=.95), coins(.0, -.75, 4, .36), coins(.8, -.8, 2, .36))
scene_of('severance-pay-calculator', at(door, -.6, .4, s=.95, c=BLUE), at(envelope, .65, -.05, s=.95), coins(.2, -.8, 4, .36), at(calendar, 1.35, .75, s=.75, marks=((0, 0), (1, 0), (2, 0))))
scene_of('dsr-calculator', at(clock, -.5, .4, r=.95, h=0, m=60, sector=(0, 120)), cal(.95, -.1, (0, 3), (1, 3), (2, 3), s=.9), coins(-.1, -.8, 2, .36))
scene_of('poland-pension-calculator', at(sheet, -.75, .4, s=1.15), at(up_arrow, .3, .2, s=1.0), cal(1.15, -.05, (0, 2), s=.75), coins(-.1, -.75, 4, .36))
scene_of('ppk-calculator', at(jar, -.55, .25, layers=5, s=.95, lid=False), at(receipt, .85, .1, s=.95), at(percent, 1.25, -.65, s=.5), coins(.35, -.75, 2, .34))
scene_of('capital-gains-tax-calculator', at(house, -.75, .5, s=.62), at(scroll, .55, .45, s=.85), at(up_arrow, 1.45, .1, s=.8), coins(.2, -.7, 5, .36), at(percent, -.6, -.8, s=.55, c=RED))
scene_of('car-tax-calculator', at(car, -.2, .4, s=1.0, c=GREEN), at(cloud, -1.45, .1, z=.2, s=.55, c='#C3CAD0'), at(calendar, 1.1, -.55, s=.7, marks=((1, 1),)), coins(.1, -.85, 3, .34))
scene_of('maternity-leave-calculator', cal(-.55, .45, (0, 0), (0, 1), (0, 2), (0, 3), (1, 0), (1, 1), (1, 2), (1, 3), s=1.2, c=PURPLE), at(teddy, .85, .15, s=.95), at(baby_bottle, .15, -.75, s=.7))
scene_of('notice-period-calculator', at(calendar, -.45, .45, s=1.25, ring=(2, 2), marks=((1, 0), (1, 1), (1, 2), (1, 3), (2, 0), (2, 1), (2, 2))), at(envelope, .85, -.1, s=.85), at(badge, .1, -.8, s=.7))
scene_of('sick-pay-calculator', cal(-.55, .5, (0, 1), (0, 2), (0, 3), s=1.2), at(thermometer, .65, .3, s=.95, c=RED), at(cup, .85, -.65, s=.75, fill='#B86A2C'), coins(-.15, -.75, 3, .34))
scene_of('401k-calculator', at(jar, -.55, .25, layers=6, s=1.0, lid=False), at(line_chart, .95, .65, s=.8), coins(.6, -.55, 3, .34), coins(1.3, -.5, 5, .34))
scene_of('ira-calculator', at(piggy, -.45, .2, s=1.15), cal(.95, .6, (1, 1), s=.95), coins(.55, -.7, 4, .34))
scene_of('fgts-calculator', at(vault, -.45, .25, s=1.0), at(calendar, 1.05, .5, s=.85, marks=((0, 0), (1, 0), (2, 0))), coins(.6, -.7, 2, .34), coins(1.3, -.65, 4, .34))


@scene('ptu-calculator')
def _():
    slices(2, r=.85, lift=(0,), x=-.65, y=.15, h=.42, c='#E58BA0', on=ORANGE)
    calendar(.85, .55, s=.95, marks=((1, 1),))
    stack(.45, -.65, n=4, r=.34)
    stack(1.15, -.6, n=4, r=.34)


scene_of('ike-ikze-calculator', at(vault, -.55, .3, s=.95), at(gauge, .85, .45, s=.65, needle=50), at(receipt, 1.15, -.35, s=.7), coins(.35, -.75, 5, .34))
scene_of('commuter-allowance-calculator', at(house, -1.15, .55, s=.5, coarse=True), at(apartments, 1.15, .65, s=.55), at(road, 0, -.35, l=3.7, w=1.1), at(car, -.55, -.35, z=.07, s=.62, c=RED), coins(1.0, -.35, 3, .3))
scene_of('company-car-tax-calculator', at(car, -.3, .35, s=1.05, c='#4B5560'), at(charger_plug, 1.35, .15, s=.75), at(key, .45, -.75, s=.7), at(percent, -.5, -.8, s=.6, c=RED))
scene_of('parental-benefit-calculator', at(stroller, -.55, .25, s=1.1), at(teddy, .65, -.05, s=.75), cal(1.15, .75, (0, 0), (0, 1), s=.8), coins(.05, -.8, 3, .34))
scene_of('statutory-pension-calculator', coins(-1.35, -.35, 2, .32), coins(-.65, -.35, 4, .32), coins(.05, -.35, 6, .32), at(sheet, -.65, .55, s=1.0), at(rocking_chair, 1.05, .1, s=1.05))
scene_of('survivor-pension-calculator', at(table, 0, .2, w=2.2, d=1.2, h=.7), at(cup, -.55, .25, z=.7, s=.62, c=BLUE), at(cup, .45, .3, z=.7, s=.62, c=GREEN), at(envelope, -.05, -.1, z=.7, s=.5), at(stack, .85, -.05, z=.7, n=2, r=.22))
scene_of('trade-tax-calculator', at(shop, -.75, .45, s=.8), at(bank, .85, .5, s=.7), at(calculator, .75, -.65, s=.65), coins(-.25, -.75, 4, .36))
scene_of('train-delay-compensation-calculator', at(train, -.15, .35, s=1.0), at(clock, .95, .95, z=.85, r=.45, h=60, m=0), at(ticket, -.45, -.75, s=.72), coins(.75, -.75, 3, .34))
scene_of('deposit-return-deadline-calculator', at(calendar, -.45, .45, s=1.25, ring=(2, 1), marks=((2, 1),)), at(room_key, .95, .15, s=.9), at(envelope, .25, -.75, s=.65), coins(1.1, -.7, 2, .34))
scene_of('international-driving-permit-checker', at(passport, -.6, .35, s=1.1, c='#7D8790'), at(car, .75, .35, s=.6, c=BLUE), at(card, .35, -.6, s=.75, c=PINK), at(key, 1.35, -.5, s=.6))


@scene('pet-travel-document-checklist')
def _():
    dog(-.55, .2, s=1.15)
    passport(.65, .1, s=.95, c='#2F6FA8')
    check(1.25, -.55, s=.7)


scene_of('etias-eta-checker', at(passport, -.55, .3, s=1.15), at(phone, .55, .0, s=.95), at(check, .55, -.2, z=.45, s=.5), at(suitcase, 1.3, .35, s=.7, c=ORANGE))
scene_of('bike-leasing-calculator', at(bike, -.15, .45, s=1.05), at(padlock, 1.0, -.55, s=.55), at(receipt, -.85, -.45, s=.7), coins(.15, -.75, 3, .32))
scene_of('plusvalia-municipal-calculator', at(house, -.75, .3, s=.75), at(bank, .85, .45, s=.65), coins(.25, -.8, 4, .34), at(percent, 1.1, -.75, s=.5))
scene_of('selic-monetary-correction-calculator', cal(-.55, .5, (0, 0), (1, 1), (2, 2), s=1.15), coins(.15, -.35, 3, .36), coins(.95, -.3, 6, .36), at(up_arrow, 1.6, -.1, s=.75))
scene_of('embassy-finder', at(bank, -.55, .4, s=.95), at(pin, .85, .0, s=1.05), at(passport, .25, -.8, s=.62), at(flag, 1.45, .75, h=2.0, c=BLUE))


# ---------- Redrawn from the first look ----------
@scene('currency-converter')
def _():
    banknote(-.75, .75, z=.05, s=.95, c='#5DB07E')
    banknote(.85, .75, z=.05, s=.95, c='#6C9BD8')
    big_coin(-.7, -.1, r=.72)
    coin(.85, .02, z=.66, r=.66, tilt=90, m=steel(), core=tex('#B4BCC3', '#8E979F', .3, 3, .08, metal=.75))
    arrow(arc(.05, 1.35, .8, .5, 150, 30, y=-.2), .06)
    arrow([(x, -.95, z) for x, _, z in arc(.05, .32, .8, .22, 330, 210)], .06, plastic(ORANGE))


@scene('early-payment-discount-calculator')
def _():
    calendar(.55, .75, s=1.05, marks=((0, 1),), ring=(0, 1))
    receipt(-.85, .25, s=1.05)
    price_tag(1.05, -.55, s=.75, c=ORANGE, mark='percent')
    stack(-.3, -.75, n=5, r=.36)
    stack(.35, -.95, n=2, r=.36)


@scene('emi-calculator')
def _():
    calendar(-.75, .85, s=1.15, marks=((0, 0), (1, 0), (2, 0)))
    car(.6, .15, s=.72)
    for i in range(4):
        stack(-1.3 + i * .72, -.95 - i * .04, n=3, r=.32, seed=i + 1)


@scene('fd-calculator')
def _():
    jar(-.55, .25, layers=7, s=1.0)
    calendar(1.05, .7, s=.85, marks=((2, 3),), ring=(2, 3))
    padlock(.75, -.55, s=.75)
    stack(-.15, -1.05, n=3, r=.36)


@scene('freight-class-calculator')
def _():
    barrel_scale(0, .1, s=1.05)
    pallet_boxes(-.15, .1, z=.25, s=.95)
    tape(.75, -1.05, s=.85)


@scene('old-currency-to-euro-converter')
def _():
    dark, band = wood('#8A5228', '#5C3316'), tex('#B58A3C', '#7C5A20', .35, 4, .3, 30, metal=.8)
    x0 = -.65
    box(x0, .2, .42, 1.6, 1.0, .8, dark, .04)
    for i in range(3):
        box(x0, -.305, .15 + i * .27, 1.58, .02, .012, rubber('#3A2112'), 0)
    with group(x0, .7, .82, (-62, 0, 0)):
        shape([(-.5 + .5 - .5 * math.cos(math.radians(a)) - .5, .42 * math.sin(math.radians(a))) for a in range(0, 181, 10)], 1.6, dark, .03, y=0, x=0, z=0, rot=(0, 0, 90))
    for x in (x0 - .58, x0 + .58):
        box(x, .2, .42, .16, 1.04, .84, band, .02)
        for z in (.14, .42, .7):
            ball(x, -.33, z, .035, steel())
    box(x0, -.33, .66, .3, .06, .34, band, .03)
    cyl(x0, -.37, .66, .045, .04, rubber(), .005, (90, 0, 0))
    silver, copper = (steel(), tex('#B4BCC3', '#8E979F', .3, 3, .08, metal=.75)), (tex('#C9793F', '#8E4C22', .3, 3, .1, metal=.75), tex('#B5682F', '#7E421C', .35, 3, .1, metal=.75))
    rnd = random.Random(6)
    for i in range(34):
        m, k = rnd.choice((silver, copper))
        coin(x0 + rnd.uniform(-.55, .55), .2 + rnd.uniform(-.3, .3), z=.82 + rnd.uniform(0, .16), r=.2, tilt=rnd.uniform(-35, 35), lean=rnd.uniform(-35, 35), m=m, core=k)
    for i, (m, k) in enumerate((silver, copper, copper)):
        coin(-1.25 + i * .42, -.75 + .1 * (i % 2), z=0, r=.24, m=m, core=k)
    arrow([(.3, -.35, .55), (.8, -.5, .55)], .07)
    stack(1.35, -.1, n=8, r=.4)
    stack(1.0, -.85, n=4, r=.4)


@scene('time-card-calculator')
def _():
    m, d = tex('#3F9A6B', '#2F7B54', .45, 3, .15, 60, coat=.3), plastic(DARK)
    box(-.5, .3, 1.0, 1.6, .9, 2.0, m, .1)
    box(-.5, .3, .06, 1.75, 1.05, .12, d, .04)
    clock(-.5, -.18, z=.78, s=.62, h=-90, m=0)
    box(-.5, -.17, .52, 1.2, .06, .1, d, .02)
    with group(-.5, -.3, .02):
        box(0, -.02, .36, .9, .03, .66, paper('#FBF3DF'), .01)
        for i in range(3):
            for q in range(3):
                box(-.27 + q * .27, -.04, .5 - i * .16, .19, .012, .08, tex((GREEN, ORANGE, '#C9D0D5')[(i + q) % 3]), .003)
    punch_card(1.05, -.1, s=.85)
    pen(.55, -.95, s=.85)


@scene('time-until-calculator')
def _():
    calendar(-.55, .65, s=1.2, marks=((1, 2),), ring=(1, 2))
    hourglass(1.05, .1, s=.95)
    clock(.2, -.65, s=.5, h=-52, m=60, bells=True, c=ORANGE)
