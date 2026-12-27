"""Mechanics, electricity, chemistry, statistics, geometry and number tools: one composition per tool."""
from kit import _shade
from props_works import *
from scenes import scene
from scenes_measure import at, scene_of
from scenes_travel import on_balance


def cal(x, y, *cells, **o):
    return at(calendar, x, y, marks=cells, **o)


def coins(x, y, n, r=.34, z=0):
    return at(stack, x, y, z=z, n=n, r=r)


def board(paint, s=1.15, **o):
    """A squared board with `paint` drawn on it. The board spans x -1.3 to 1.3 and z .1 to 2."""
    grid_board(0, .1, s=s, **o)
    with group(0, .1, 0, s=s):
        paint()


def push(x0, x1, y, z, r=.06, c=GREEN):
    arrow([(x0, y, z), (x1, y, z)], r, plastic(c))


# ---------- Mechanics ----------
@scene('friction-calculator')
def _():
    box(0, 0, .07, 3.2, 1.3, .14, stone('#B9AE9C'), .03)
    crate(.15, .05, z=.14, s=1.0)
    push(-1.5, -.65, .05, .6, .09)
    push(1.45, .85, -.35, .25, .06, RED)


scene_of('pressure-calculator', at(dial, .55, .2, s=1.25, needle=60), at(weight, -.85, .1, s=1.45))


@scene('work-calculator')
def _():
    for y in (-.5, .5):
        tube([(-1.1, y, 0), (-1.1, y, 2.3)], .07, wood())
    cyl(-1.1, 0, 2.2, .26, .34, wood(), .02, (90, 0, 0))
    tube([(-.84, 0, 2.2), (-.84, 0, 1.45)], .025, rubber('#8A6A42'))
    crate(-.84, -.02, z=.75, s=.75)
    arrow([(.15, 0, .15), (.15, 0, 1.7)], .09)
    ruler(1.05, .2, l=2.2, w=.4, rz=-20)


scene_of('momentum-calculator', at(bowling_ball, -.65, .1, s=1.35), at(bowling_pin, .75, .35, s=.9), at(bowling_pin, 1.2, .0, s=.9))


@scene('centripetal-force-calculator')
def _():
    cyl(0, 0, .05, 1.25, .1, wood(), .03)
    tube([(1.0 * math.cos(a), 1.0 * math.sin(a), .13) for a in [math.tau * i / 48 for i in range(49)]], .025, plastic(GREY))
    cyl(0, 0, .3, .09, .5, steel(), .02)
    tube([(0, 0, .42), (.78, -.55, .32)], .028, rubber('#8A6A42'))
    ball(.8, -.57, .32, .2, plastic(ORANGE))
    arrow([(.95 * math.cos(a) * 1.0, .95 * math.sin(a), .3) for a in [math.radians(d) for d in range(-10, 75, 6)]], .05, plastic(BLUE))


@scene('angular-velocity-calculator')
def _():
    cyl(0, 0, .1, 1.2, .2, wood(*TIMBER), .05)
    cyl(0, 0, .23, 1.02, .05, rubber('#22262A'), .02)
    for r in (.5, .68, .86):
        tube([(r * math.cos(a), r * math.sin(a), .257) for a in [math.tau * i / 48 for i in range(49)]], .008, rubber('#4A5157'))
    cyl(0, 0, .26, .33, .03, plastic(ORANGE), .01)
    cyl(0, 0, .3, .04, .12, steel(), .01)
    arrow([(1.38 * math.cos(a), 1.38 * math.sin(a), .22) for a in [math.radians(d) for d in range(-100, -10, 6)]], .06)


@scene('angular-acceleration-calculator')
def _():
    with group(-.2, .1, 1.15):
        wheel(0, 0, 1.0, y=0, tyre=.08, spokes=24)
    tube([(-.2, -.25, 1.15), (-.75, -.35, 0)], .05, steel())
    tube([(-.2, -.25, 1.15), (.35, -.35, 0)], .05, steel())
    cyl(-.2, -.1, 1.15, .09, .36, steel(), .02, (90, 0, 0))
    arrow(arc(-.2, 1.15, 1.3, 1.3, 70, -20, y=0), .07)
    gauge(1.2, -.55, s=.6)


@scene('gravitational-force-calculator')
def _():
    ball(-.7, .1, .85, .85, tex('#5E9BD0', '#4F9A5B', .7, 2.5, .15, 40))
    ball(1.15, .1, 1.05, .38, stone('#B8BABD'))
    push(.2, .72, 0, 1.18, .045, ORANGE)
    push(.72, .22, 0, .86, .045, ORANGE)


scene_of('pendulum-calculator', at(pendulum, -.25, .1, s=1.0), at(stopwatch, 1.05, -.5, s=.75))
scene_of('efficiency-calculator', at(motor, -.45, .25, s=1.15), at(bolt, -1.35, -.45, s=.55), at(bulb, 1.05, .0, s=.75), at(pie, .35, -.75, s=.7, share=.78, c=GREEN, on=GREY))


@scene('braking-distance-calculator')
def _():
    road(0, .1, l=4.0, w=1.35)
    car(-.75, .1, z=.07, s=.85, c=RED)
    for y in (-.15, .35):
        box(-1.65, y, .078, .7, .09, .012, rubber('#15181A'), 0)
    for q in (.7, 1.15, 1.6):
        cone(q, -.35, z=.07, s=.28, c=ORANGE)


scene_of('engine-displacement-calculator', at(engine, -.45, .25, s=1.25), at(measuring_cup, 1.1, -.3, s=.8))


@scene('escape-velocity-calculator')
def _():
    ball(-.55, .1, .75, .95, tex('#D88B57', '#B3643A', .85, 3, .5, 30))
    with group(.35, 0, 1.45, (0, 42, 0)):
        rocket(s=.62)
    tube(smooth([(-.1, -.3, 1.35), (.1, -.2, 1.45), (.38, 0, 1.55)], 6, False), .06, plastic('#E9EDEF'))


@scene('lever-calculator')
def _():
    seesaw(0, 0, a=9, s=1.15)
    with group(0, 0, .74, (0, 9, 0)):
        crate(1.2, 0, z=.05, s=.7)
        weight(-1.3, 0, z=.05, s=.7)


scene_of('terminal-velocity-calculator', at(parachute, -.35, .1, s=1.1), at(cloud, .95, .35, z=.9, s=.65), at(feather, 1.15, -.5, s=.75))


@scene('thermal-expansion-calculator')
def _():
    for y, x in ((.35, 0), (-.15, 0)):
        box(-.95, y, .1, 1.55, .16, .2, steel(), .02)
        box(1.0, y, .1, 1.55, .16, .2, steel(), .02)
    for x in (-1.5, -.85, -.35, .45, .95, 1.5):
        box(x, .1, .03, .26, 1.0, .07, wood(*TIMBER), .02)
    thermometer(.1, .85, s=1.0, c=RED)
    flame(1.35, -.65, s=.45)
    push(-.32, -.06, -.45, .15, .035, ORANGE)
    push(.4, .16, -.45, .15, .035, ORANGE)


@scene('earth-curvature-calculator')
def _():
    n, r = 30, 3.2
    pts = [(r * math.sin(a), -2.7 + r * math.cos(a)) for a in [math.radians(-30 + 60 * i / n) for i in range(n + 1)]]
    shape(pts + [(1.6, -.0), (-1.6, 0)], 1.3, liquid('#3E8FC8'), .03, y=.65)
    lighthouse(-1.05, .1, z=.28, s=.62)
    sailboat(1.0, -.1, z=.3, s=.48)


@scene('time-dilation-calculator')
def _():
    clock(-.75, .3, r=.85, h=60, m=0)
    rocket(.75, .2, z=.15, s=1.0)
    clock(1.3, -.6, r=.42, h=30, m=0, c=ORANGE)


@scene('mass-energy-calculator')
def _():
    on_balance(lambda: weight(0, 0, z=.02, s=.62), lambda: sun(0, 0, z=.0, s=.55), 0, 0)


scene_of('schwarzschild-radius-calculator', at(black_hole, 0, .1, s=1.2))


@scene('angle-of-incidence-calculator')
def _():
    box(0, 0, .06, 2.8, 1.2, .12, wood(*TIMBER), .02)
    box(0, 0, .14, 2.6, 1.0, .04, pane('#BFE0EC'), .01)
    lamp_z = 1.5
    tube([(-1.3, 0, lamp_z), (0, 0, .17)], .035, plastic(YELLOW))
    arrow([(0, 0, .17), (1.3, 0, lamp_z)], .035, plastic(ORANGE))
    tube([(0, 0, .17), (0, 0, 1.6)], .015, plastic(GREY))
    protractor(0, .12, z=.17, s=.75)
    with group(-1.42, 0, 1.62, (0, 135, 0)):
        cyl(0, 0, .22, .1, .5, plastic(DARK), .02)
        cyl(0, 0, -.06, .17, .14, plastic(YELLOW), .02)


scene_of('carnot-efficiency-calculator', at(steam_engine, 0, .15, s=1.05), at(flame, -1.3, -.6, s=.5), at(snowflake, 1.35, -.55, s=.55))


@scene('doppler-effect-calculator')
def _():
    van(-.15, .1, s=1.0, c=RED)
    m = plastic(BLUE)
    for i, r in enumerate((.35, .55, .75)):
        tube(arc(1.15, .75, r * .7, r, 55, -55, y=0), .035, m)
    for i, r in enumerate((.45, .85)):
        tube(arc(-1.35, .75, r * .7, r, 125, 235, y=0), .035, plastic(ORANGE))


@scene('redshift-calculator')
def _():
    galaxy(-.55, .25, s=1.0)
    telescope(.95, -.35, s=.85)


# ---------- Electricity ----------
scene_of('kva-calculator', at(generator, -.3, .2, s=1.15), at(gauge, 1.2, -.45, s=.7))
scene_of('power-factor-calculator', at(motor, -.55, .3, s=1.1), at(oscilloscope, .8, -.15, s=.85))
scene_of('voltage-divider-calculator', at(resistor, -.35, .45, z=.35, s=.95), at(resistor, .15, -.35, z=.35, s=.95, bands=(RED, BLUE, ORANGE, GOLD)), at(battery_cell, 1.35, .35, s=.95))
scene_of('three-phase-current-calculator', at(pylon, -.65, .4, s=1.05), at(motor, .7, -.1, s=.95))
scene_of('wire-size-calculator', at(cable_drum, -.6, .35, s=1.0), at(cable_cut, .65, .2, z=.3, s=.85), at(cable_cut, .65, -.6, z=.2, s=.55, c=BLUE))
scene_of('rlc-impedance-calculator', at(resistor, -.55, .55, z=.35, s=.85), at(coil, .55, -.05, z=.35, s=.95), at(capacitor, -.65, -.45, s=.95), at(capacitor, -1.15, -.35, s=.7, c=GREEN))
scene_of('rms-voltage-calculator', at(oscilloscope, -.25, .25, s=1.25), at(multimeter, 1.2, -.35, s=.8))
scene_of('capacitance-calculator', at(capacitor, -.65, .2, s=1.75), at(capacitor, .25, .1, s=1.25, c=GREEN), at(capacitor, .85, -.15, s=.9, c=ORANGE), at(capacitor, 1.3, -.4, s=.65, c=PURPLE))


@scene('joules-to-volts-calculator')
def _():
    battery_cell(-.95, .3, s=1.15)
    multimeter(.85, .15, s=1.1)
    bolt(-.05, -.35, s=.75)


scene_of('lumens-to-watts-calculator', at(bulb, -.65, .2, s=1.35), at(gauge, .8, .1, s=.95))
scene_of('resistance-calculator', at(coil, -.45, .45, z=.4, s=1.1), at(multimeter, .95, .2, s=.95), at(resistor, -.25, -.65, z=.3, s=.8))
scene_of('battery-life-calculator', at(battery, -.55, .2, s=1.2, level=2), cal(.85, .1, (0, 0), (0, 1), (0, 2), (0, 3), (1, 0), (1, 1), s=1.0))


@scene('led-savings-calculator')
def _():
    bulb(-.85, .3, s=1.05)
    lamp(.65, .35, s=1.05)
    piggy(.05, -.75, s=.55)
    stack(1.0, -.75, n=4, r=.32)


# ---------- Chemistry ----------
scene_of('molarity-calculator', at(flask, -.45, .2, s=1.3), at(salt_dish, .85, -.05, s=1.0))
scene_of('specific-heat-calculator', at(pot, -.4, .25, s=1.1), at(flame, .85, .35, s=.85), at(thermometer, 1.35, -.35, s=.75, c=RED))


@scene('flow-rate-calculator')
def _():
    tap(-.55, .2, z=.95, s=1.1)
    beaker(.35, .15, s=.95, level=.55)
    stopwatch(1.35, -.4, s=.7)


scene_of('concentration-calculator', at(beaker, -1.05, .25, s=.85, fill='#CDEBD8'), at(beaker, 0, .25, s=.85, fill='#7CCB98'), at(beaker, 1.05, .25, s=.85, fill='#1F9A55'))
scene_of('percent-yield-calculator', at(funnel, -.5, .2, z=.85, s=.95), at(beaker, -.5, .2, s=.8, fill='#8E6FD6', level=.5), at(digital_scale, .85, -.1, s=.95), at(salt_dish, .85, .05, z=.27, s=.55, c=PURPLE))
scene_of('molality-calculator', at(beaker, -.65, .25, s=1.15), at(digital_scale, .75, .05, s=1.0), at(salt_dish, .75, .2, z=.28, s=.65))
scene_of('boiling-point-calculator', at(pot, -.35, .2, s=1.25, c=BLUE), at(thermometer, 1.1, .0, s=1.05, c=RED))
scene_of('mole-fraction-calculator', at(marble_jar, -.35, .2, s=1.25, colours=(BLUE, BLUE, BLUE, ORANGE)), at(pie, 1.0, -.45, s=.85, share=.25, c=ORANGE, on=BLUE))


@scene('tnt-equivalent-calculator')
def _():
    crate(-.65, .3, s=1.15)
    for i, (x, z) in enumerate(((.5, .17), (.86, .17), (1.22, .17), (.68, .48), (1.04, .48))):
        cyl(x, -.15, z, .165, 1.2, paper('#D9483B'), .02, (90, 0, 0))
    for x in (.34, 1.38):
        tube([(x, -.35, .05), (x + (.12 if x < 1 else -.12), -.35, .62)], .02, rubber('#22262A'))
    tube([(.42, -.35, .66), (1.3, -.35, .66)], .02, rubber('#22262A'))
    gauge(.05, -.95, s=.5)


@scene('bond-order-calculator')
def _():
    for x, c in ((-.85, RED), (.85, BLUE)):
        ball(x, 0, .95, .55, plastic(c))
    for z in (.75, 1.15):
        cyl(0, 0, z, .08, 1.0, steel(), .02, (0, 90, 0))
    for a in range(0, 360, 60):
        x = 1.62 * math.cos(math.radians(a))
        ball(x, -.15, .95 + .85 * math.sin(math.radians(a)), .08, plastic(YELLOW))


@scene('activation-energy-calculator')
def _():
    pts = [(-1.5 + i * .1, .35 + .95 * math.exp(-((i - 13) / 5) ** 2) + (.25 if i < 13 else -.1)) for i in range(31)]
    shape([(-1.5, 0)] + pts + [(1.5, 0)], .7, wood('#D9A464', '#B9793F'), .02, y=.35)
    ball(-.75, 0, 1.12, .17, plastic(ORANGE))
    push(-.5, -.0, -.05, 1.72, .045, GREEN)
    flask(1.2, -.65, s=.7)


@scene('beer-lambert-law-calculator')
def _():
    box(0, 0, .06, 3.0, .8, .12, plastic(DARK), .03)
    box(0, 0, .72, .7, .7, 1.2, liquid('#8E6FD6'), .03)
    for x, y in ((-.38, -.38), (.38, -.38), (-.38, .38), (.38, .38)):
        box(x, y, .8, .05, .05, 1.4, pane('#D9EEF5'), .01)
    cyl(-.95, 0, .8, .1, 1.1, plastic(YELLOW), .01, (0, 90, 0))
    cyl(.92, 0, .8, .05, 1.0, plastic('#F3E3A0'), .01, (0, 90, 0))
    cyl(-1.55, 0, .8, .24, .5, plastic(BLUE), .04, (0, 90, 0))
    box(1.5, 0, .8, .14, .6, .6, plastic(GREEN), .04)


scene_of('annealing-temperature-calculator', at(dna, -.55, .2, s=1.05), at(test_tubes, .7, .25, s=.75), at(thermometer, .55, -.75, s=.65, c=RED))


@scene('absolute-humidity-calculator')
def _():
    m = plastic(GREEN)
    k = .75
    for a in (-k, k):
        for b in (-k, k):
            for q in (((a, b, .05), (a, b, 1.55)), ((a, -k, .8 + b), (a, k, .8 + b)), ((-k, a, .8 + b), (k, a, .8 + b))):
                tube([(p[0] - .4, p[1], p[2]) for p in q], .035, m)
    for x, y, z, r in ((-.8, -.3, .45, .13), (-.2, -.2, .9, .16), (-.55, .2, 1.15, .12), (.05, .1, .4, .13), (-.85, .1, .85, .1), (-.35, -.35, .4, .1), (.0, -.3, 1.25, .11)):
        drop(x, y, z=z, r=r)
    thermometer(1.15, -.1, s=.95)


scene_of('wet-bulb-temperature-calculator', at(thermometer, -.65, .2, s=1.05, c=RED), at(thermometer, .15, .1, z=.15, s=1.05, c=BLUE, level=.4), at(cup, .2, -.1, s=.75, c=BLUE, fill=WATER, saucer=False), at(sun, 1.2, .4, z=.9, s=.6))
scene_of('alcohol-by-volume-calculator', at(pint, -.75, .2, s=1.15), at(cylinder, .35, .2, s=.95, fill='#E9A23B', level=.75), at(bottle, 1.15, -.1, s=.85))


@scene('water-density-calculator')
def _():
    beaker(-.55, .2, s=1.25, level=.7)
    ice_block(-.5, .15, z=1.0, s=.3)
    digital_scale(.95, .1, s=.9)
    drop(.95, .15, z=.3, r=.32)


@scene('water-viscosity-calculator')
def _():
    ramp(-.1, .1, s=1.15, c='#D9A464')
    for y, k, c in ((.38, .35, '#C98A2B'), (0, .8, '#7CB7DD'), (-.38, 1.1, '#58AEE6')):
        with group(-.1, .1, 0, s=1.15):
            for i in range(5):
                q = i / 4 * k * .8
                ball(-1.15 + 2.3 * q, y, 1.05 - 1.05 * q + .03, .1 + .03 * (i == 4), liquid(c), (1, 1, .7))
    thermometer(1.45, -.55, s=.7)


scene_of('water-hardness-calculator', at(tap, -.85, .3, z=.75, s=1.0), at(kettle, .85, .3, s=.95, c='#C3CAD0'), at(pint, -.1, -.35, s=.7, fill=WATER, foam=False))


@scene('water-potential-calculator')
def _():
    box(-.5, .15, .6, 1.7, .9, 1.2, plastic('#8CCB6B'), .12)
    box(-.5, -.315, .6, 1.4, .05, .92, liquid('#CFEBF7'), .04)
    for x, z in ((-1.0, .35), (-.75, .85), (-.2, .3), (.05, .75), (-.45, .6)):
        ball(x, -.36, z, .1, plastic('#2F9A4B'), (1, .5, .8))
    ball(-.25, -.35, .95, .1, plastic(PURPLE), (1, .5, 1))
    beaker(1.15, .15, s=.85)
    push(.95, .35, -.6, .25, .05, BLUE)


scene_of('vapor-pressure-of-water-calculator', at(flask, -.35, .2, s=1.25, fill=WATER), at(dial, 1.05, -.1, s=.95), at(cloud, -.35, .25, z=1.75, s=.42))
scene_of('cell-doubling-time-calculator', at(petri, -.4, .15, s=1.25), at(clock, 1.15, .1, r=.6, h=60, m=0))
scene_of('capacitor-energy-calculator', at(capacitor, -.6, .2, s=1.7), at(capacitor, .15, .15, s=1.3, c=GREEN), at(bolt, 1.0, -.15, s=1.1))


@scene('speed-of-light-calculator')
def _():
    sun(-1.15, .1, z=.3, s=1.05)
    globe(1.25, .1, s=.62, stand=False)
    for i in range(5):
        box(-.35 + i * .24, .05, .78, .15, .07, .07, plastic(YELLOW), .02)
    stopwatch(.15, -.75, s=.62)


@scene('phase-shift-calculator')
def _():
    wave(0, .45, c=BLUE, n=2)
    wave(0, -.35, c=ORANGE, n=2, phase=math.pi / 2)


scene_of('duty-cycle-calculator', at(oscilloscope, -.25, .2, s=1.3, kind='square'), at(led, 1.2, -.4, s=.8))


@scene('air-pressure-at-altitude-calculator')
def _():
    mountains(-.35, .35, s=1.15)
    dial(.95, -.55, s=1.0, needle=50)
    balloon(1.15, .75, z=.5, s=.85)


scene_of('density-altitude-calculator', at(runway, 0, .1, s=1.0), at(light_plane, -.2, .15, z=.3, s=.85), at(thermometer, 1.35, -.65, s=.7, c=RED), at(sun, 1.2, .95, z=1.1, s=.5))
scene_of('crosswind-calculator', at(runway, 0, .05, s=1.0), at(light_plane, -.3, .1, z=.55, s=.75), at(windsock, 1.25, .55, s=.95))
scene_of('wind-correction-angle-calculator', at(light_plane, -.35, .3, z=.65, s=1.0), at(compass_rose, .85, -.45, s=.95))


@prop
def compass_rose(r=.6):
    """A round compass lying on the ground, without letters."""
    cyl(0, 0, .08, r, .16, coin_gold(), .03)
    cyl(0, 0, .17, r * .88, .02, paper('#FBF3E0'), .005)
    for i in range(8):
        a = math.radians(i * 45)
        k = r * (.72 if i % 2 == 0 else .42)
        n = (-math.sin(a) * r * .1, math.cos(a) * r * .1)
        shape([(0, 0), (k * .3 * math.cos(a) + n[0], k * .3 * math.sin(a) + n[1]), (k * math.cos(a), k * math.sin(a)), (k * .3 * math.cos(a) - n[0], k * .3 * math.sin(a) - n[1])], .03, plastic(RED if i == 2 else DARK if i % 2 == 0 else ORANGE), .004, z=.2, rot=(0, 0, 0))
    ball(0, 0, .23, r * .09, coin_gold())


# ---------- Statistics ----------
@scene('p-value-calculator')
def _():
    bell_curve(0, .2, s=1.2, tail=.75, c=BLUE, tail_c=RED)
    magnifier(1.15, -.55, z=.05, s=.8, c=ORANGE)


@scene('percentile-calculator')
def _():
    for i in range(6):
        person(-1.4 + i * .52, .1, s=.55 + i * .13, c=GREEN if i == 4 else GREY)
    pin(.68, .1, z=1.35, s=.42)


scene_of('quartile-calculator', at(box_plot, 0, .1, s=1.2))
scene_of('expected-value-calculator', at(die, -.6, .2, s=1.15), coins(.55, .1, 5, .4), at(die, .15, -.7, s=.6, c=BLUE, faces=(3, 6, 2)))
scene_of('t-test-calculator', at(bell_curve, -.5, .45, s=.95, c=BLUE), at(bell_curve, .55, -.15, s=.95, c=ORANGE))
scene_of('odds-calculator', at(horse, -.35, .3, s=1.05), at(ticket, .95, -.5, s=.75), coins(.1, -.85, 3, .32))


@scene('bayes-theorem-calculator')
def _():
    marble_jar(-.95, .3, s=.95, colours=(BLUE, BLUE, ORANGE))
    marble_jar(.35, .3, s=.95, colours=(ORANGE, ORANGE, ORANGE, BLUE))
    magnifier(1.15, -.45, z=.02, s=.9)
    ball(-.3, -.75, .17, .17, plastic(ORANGE))


@scene('central-limit-theorem-calculator')
def _():
    n = (1, 3, 5, 7, 5, 3, 1)
    box(0, 0, .06, 3.0, .75, .12, wood(), .03)
    for i, k in enumerate(n):
        for j in range(k):
            ball(-1.2 + i * .4, 0, .3 + j * .36, .18, plastic(COLOURS[(1, 0, 3, 2, 3, 0, 1)[i] % len(COLOURS)]))


@scene('coefficient-of-variation-calculator')
def _():
    target(-.75, .25, s=.95, dart=False)
    target(.85, .0, s=.95, dart=True)


@scene('correlation-coefficient-calculator')
def _():
    p = ((-.65, .72), (-.45, .95), (-.25, .85), (-.1, 1.1), (.1, 1.05), (.25, 1.35), (.45, 1.3), (.6, 1.6), (.8, 1.55), (.98, 1.8))
    board(lambda: dots(p, ORANGE, r=.08))


@scene('linear-regression-calculator')
def _():
    p = ((-.6, .95), (-.35, .7), (-.1, 1.25), (.15, 1.0), (.4, 1.5), (.65, 1.3), (.9, 1.85))
    board(lambda: (dots(p, BLUE, r=.075), curve([(-.8, .68), (1.1, 1.75)], RED, r=.04)))


@scene('empirical-rule-calculator')
def _():
    bell_curve(0, .2, s=1.25, bands=((-.5, .5, GREEN), (-1.0, 1.0, BLUE), (-1.5, 1.5, ORANGE)))


scene_of('margin-of-error-calculator', at(target, -.45, .25, s=1.1, off=(.18, .12)), at(caliper, .75, -.45, s=.85))


@scene('sample-size-calculator')
def _():
    for i in range(5):
        for j in range(3):
            pick = (i, j) in ((1, 0), (3, 1), (2, 2))
            person(-1.2 + i * .55, .75 - j * .55, s=.62, c=GREEN if pick else GREY)
    magnifier(1.3, -.75, z=.02, s=.8, c=ORANGE)


@scene('standard-error-calculator')
def _():
    box(0, .1, .06, 3.0, 1.0, .12, wood(), .03)
    for i, (h, c) in enumerate(((.8, BLUE), (1.25, GREEN), (1.0, ORANGE))):
        x = -.95 + i * .95
        box(x, .1, .12 + h / 2, .6, .6, h, plastic(c), .04)
        m = plastic(DARK)
        tube([(x, -.22, h - .1), (x, -.22, h + .35)], .025, m)
        for z in (h - .1, h + .35):
            tube([(x - .13, -.22, z), (x + .13, -.22, z)], .025, m)


@scene('sum-of-squares-calculator')
def _():
    x = -1.35
    for k, c in ((.55, YELLOW), (.8, ORANGE), (1.15, BLUE)):
        box(x + k / 2, .1, k / 2, k, .3, k, plastic(c), .03)
        x += k + .12
    plus(-.7, -.65, s=.38)
    plus(.35, -.65, s=.38)


@scene('outlier-calculator')
def _():
    for i, (x, y) in enumerate(((-1.2, .3), (-.8, .5), (-.75, .05), (-.4, .3), (-1.0, -.2), (-.45, -.2), (-.1, .1))):
        ball(x, y, .22, .22, plastic(BLUE))
    ball(1.15, -.1, .32, .32, plastic(RED))
    tube([(1.15 + .55 * math.cos(a), -.1 + .55 * math.sin(a), .04) for a in [math.tau * i / 40 for i in range(41)]], .035, plastic(GREEN))


@scene('poisson-distribution-calculator')
def _():
    bus(-.45, .5, s=.75)
    for i, h in enumerate((.35, .8, .95, .7, .45, .25, .12)):
        box(-1.2 + i * .4, -.6, h / 2, .32, .32, h, plastic(GREEN if i != 2 else ORANGE), .03)


@scene('effect-size-calculator')
def _():
    bell_curve(-.45, .3, s=1.0, c=BLUE)
    bell_curve(.5, -.25, s=1.0, c=GREEN)
    push(-.4, .45, -.6, 1.85, .05, ORANGE)


@scene('power-analysis-calculator')
def _():
    for i in range(3):
        person(-1.35 + i * .42, -.5, s=.68, c=BLUE)
        person(.45 + i * .42, -.5, s=.68, c=ORANGE)
    bell_curve(-.8, .5, s=.75, c=BLUE)
    bell_curve(.9, .5, s=.75, c=ORANGE)


@scene('winning-percentage-calculator')
def _():
    trophy(-.35, .2, s=1.15)
    pie(.95, -.25, s=.95, share=.7, c=GREEN, on=GREY)


@scene('birthday-paradox-calculator')
def _():
    for i in range(6):
        person(-1.4 + i * .56, .55, s=.85, c=ORANGE if i in (1, 4) else GREY)
    cake(-.8, -.45, s=.55)
    cake(.85, -.45, s=.55)


# ---------- Geometry ----------
@scene('pyramid-calculator')
def _():
    pyramid(-.25, .15, s=1.25, c='#E4C07A', face='#CFA459')
    ruler(.9, -.75, l=1.7, w=.35)


@scene('surface-area-calculator')
def _():
    carton(-.65, .35, s=1.15)
    k = .5
    for x, y, c in ((0, 0, GREEN), (1, 0, BLUE), (2, 0, ORANGE), (1, 1, YELLOW), (1, -1, PURPLE), (3, 0, RED)):
        box(.0 + x * k, -.6 + y * k, .03, k * .96, k * .96, .06, paper(c), .01)


scene_of('angle-converter', at(protractor, -.15, .25, s=1.35), at(compasses, .85, -.35, s=.75))


@scene('circle-sector-calculator')
def _():
    slices(6, r=1.2, lift=(1,), h=.3, c='#F2C063', on=ORANGE)


def stick(p, q, r=.05, c=None):
    tube([(p[0], 0, p[1]), (q[0], 0, q[1])], r, wood() if c is None else plastic(c))


@scene('arithmetic-sequence-calculator')
def _():
    for i in range(5):
        cubes(-1.35 + i * .66, .1, 0, i + 1, k=.38, c=COLOURS[i])


@scene('geometric-sequence-calculator')
def _():
    x = -1.6
    for i, k in enumerate((.22, .36, .58, .92, 1.4)):
        box(x + k / 2, .1, k / 2, k, k, k, plastic(COLOURS[i]), .04)
        x += k + .1


@scene('ellipse-calculator')
def _():
    p = [(1.35 * math.cos(a), .85 * math.sin(a)) for a in [math.tau * i / 60 for i in range(60)]]
    shape(p, .16, plastic(MINT), .03, z=.08, rot=(0, 0, 0))
    tube([(x, y, .17) for x, y in p + p[:1]], .04, plastic(GREEN))
    for x in (-1.05, 1.05):
        cyl(x, 0, .3, .04, .28, steel(), .01)
        ball(x, 0, .46, .1, plastic(RED))
    tube([(-1.05, 0, .3), (.55, -.76, .3), (1.05, 0, .3)], .022, plastic(BLUE))
    ball(.55, -.76, .3, .08, plastic(ORANGE))


@scene('vector-calculator')
def _():
    def paint():
        for a, b, c in (((-.78, .57), (.15, 1.75), BLUE), ((-.78, .57), (.95, .95), ORANGE), ((-.78, .57), (1.05, 1.75), GREEN)):
            arrow([(a[0], -.13, a[1]), (b[0], -.13, b[1])], .035, plastic(c))
    board(paint)


@scene('annulus-calculator')
def _():
    n = 64
    shape([circle(1.2, 0, 0, n), circle(.62, 0, 0, n)[::-1]], .3, plastic(GREEN), .04, z=.15, rot=(0, 0, 0))
    ruler(.2, -1.15, l=2.0, w=.35)


@scene('capsule-calculator')
def _():
    with group(-.1, .1, .62, (0, 72, 20)):
        cyl(0, 0, .4, .5, .8, plastic(RED), .01)
        ball(0, 0, .8, .5, plastic(RED))
        cyl(0, 0, -.4, .5, .8, plastic('#F7F3E8'), .01)
        ball(0, 0, -.8, .5, plastic('#F7F3E8'))
    ruler(.35, -.95, l=2.0, w=.35)


@scene('stadium-shape-calculator')
def _():
    def oval(k, z, c, t=.06):
        r = .8 * k
        p = circle(r, .75, 0, 24, -90, 90) + circle(r, -.75, 0, 24, 90, 270)
        shape(p, t, c, .01, z=z, rot=(0, 0, 0))
    oval(1.25, .05, tex('#C4593B', '#A8472D', .9, 10, .5, 60))
    for k in (1.1, .97):
        r = .8 * k
        p = circle(r, .75, 0, 24, -90, 90) + circle(r, -.75, 0, 24, 90, 270)
        tube([(x, y, .083) for x, y in p + p[:1]], .012, plastic(WHITE))
    oval(.82, .09, tex('#79C254', '#4E9A38', .85, 6, .9, 40))
    flag(1.45, .85, z=.0, h=1.0, s=.9)


@scene('tube-calculator')
def _():
    with group(-.1, .2, .6, (0, 90, 15)):
        n = 48
        shape([circle(.6, 0, 0, n), circle(.42, 0, 0, n)[::-1]], 2.4, tex('#D27A3A', '#B8602A', .35, 4, .1, metal=.8), .02, rot=(0, 0, 0))
    caliper(.6, -.9, s=.8)


@scene('frustum-calculator')
def _():
    lathe([(0, 0), (.95, 0), (.95, .02), (.55, 1.3), (0, 1.3)], plastic(BLUE), -.25, .15)
    lathe([(0, 0), (.36, 0), (0, .8)], plastic(ORANGE), .95, -.4)


@scene('quadrilateral-calculator')
def _():
    p = ((-1.2, .2), (-.75, 1.75), (.75, 1.45), (1.15, .2))
    for i in range(4):
        stick(p[i], p[(i + 1) % 4], .07)
    stick(p[0], p[2], .022, BLUE)
    for x, z in p:
        ball(x, 0, z, .14, plastic(RED))
    protractor(.35, -.65, s=.6)


@scene('cycloid-calculator')
def _():
    r = .5
    tube([(r * (t - math.sin(t)) - 1.6, 0, r * (1 - math.cos(t)) + .12) for t in [math.tau * i / 40 for i in range(41)]], .045, plastic(ORANGE))
    box(0, 0, .05, 3.4, .5, .1, wood(), .02)
    with group(.75, .12, .62):
        cyl(0, 0, 0, .5, .16, plastic(GREEN), .03, (90, 0, 0))
        cyl(0, -.1, 0, .08, .06, steel(), .01, (90, 0, 0))
        ball(.35, -.12, .35, .09, plastic(RED))


@scene('average-rate-of-change-calculator')
def _():
    f = lambda x: .62 + .35 * (x + .8) ** 2
    board(lambda: (curve([(x / 20, f(x / 20)) for x in range(-16, 21)], BLUE, r=.04), curve([(-.4, f(-.4)), (.85, f(.85))], ORANGE, y=-.15, r=.03), dots(((-.4, f(-.4)), (.85, f(.85))), RED, y=-.17, r=.08)))


@scene('coterminal-angle-calculator')
def _():
    p = [((.35 + .28 * a / 360) * math.cos(math.radians(a)), (.35 + .28 * a / 360) * math.sin(math.radians(a)) + 1.1) for a in range(0, 776, 12)]
    arrow([(x * 1.0, 0, z) for x, z in p], .05, plastic(ORANGE))
    stick((0, 1.1), (1.35, 1.1), .045, BLUE)
    stick((0, 1.1), (.83, 2.1), .045, GREEN)
    ball(0, 0, 1.1, .12, plastic(DARK))
    box(0, .2, .06, 2.2, .7, .12, wood(), .03)
    tube([(0, .15, .1), (0, .15, 1.1)], .05, wood())


@scene('parabola-calculator')
def _():
    board(lambda: curve([(x / 20 + .15, .7 + 1.45 * (x / 20) ** 2) for x in range(-18, 19)], GREEN, r=.045))
    basketball(1.45, -.65, s=.62)


@scene('point-slope-form-calculator')
def _():
    board(lambda: (curve([(-.85, .62), (1.15, 1.85)], GREEN, r=.04), dots(((.15, 1.235),), RED, r=.1)))
    pencil(.2, -.85, s=1.1)


@scene('law-of-sines-calculator')
def _():
    p = ((-1.2, .2), (.35, 1.85), (1.2, .2))
    for i, c in enumerate((BLUE, ORANGE, GREEN)):
        stick(p[i], p[(i + 1) % 3], .07, c)
    for (x, z), c in zip(p, (ORANGE, GREEN, BLUE)):
        ball(x, 0, z, .17, plastic(c))
    protractor(-.25, -.7, s=.65)


@scene('law-of-cosines-calculator')
def _():
    p = ((-1.15, .2), (.95, 1.6), (1.15, .2))
    stick(p[0], p[1], .08)
    stick(p[0], p[2], .08)
    tube([(1.22, -.15, .25), (1.15, -.15, 1.65)], .07, plastic(ORANGE))
    cyl(-1.15, -.05, .2, .15, .3, steel(), .02, (90, 0, 0))
    protractor(-.75, -.6, s=.75)


@scene('absolute-value-calculator')
def _():
    board(lambda: (curve([(-.85, 1.75), (.15, .75), (1.15, 1.75)], ORANGE, r=.045), dots(((.15, .75),), RED, r=.09)))


@scene('hyperbolic-functions-calculator')
def _():
    chain_hang(0, .1, s=1.1)


@scene('quaternion-calculator')
def _():
    box(0, 0, 1.05, .8, .8, .8, plastic(BLUE), .06)
    for a, b, c in (((0, 0, 1.05), (1.45, 0, 1.05), RED), ((0, 0, 1.05), (0, 0, 2.3), GREEN), ((0, 0, 1.05), (0, -1.45, 1.05), ORANGE)):
        arrow([a, b], .05, plastic(c))
    tube([(1.05 * math.cos(t), 1.05 * math.sin(t), .35) for t in [math.radians(d) for d in range(0, 361, 10)]], .035, plastic(PURPLE))


@scene('rotation-calculator')
def _():
    slab(-.65, .1, s=1.0, c=BLUE)
    with group(.75, .1, 0, (0, 0, 60)):
        slab(s=1.0, c=ORANGE)
    arrow([(1.2 * math.cos(a) + .05, -.25 + .95 * math.sin(a), .1) for a in [math.radians(d) for d in range(215, 325, 6)]], .055)


@scene('trig-identities-calculator')
def _():
    m = plastic(GREEN)
    box(0, .2, .06, 2.4, .7, .12, wood(), .03)
    tube(arc(0, 1.25, 1.05, 1.05, 0, 360, y=.1, n=60), .045, m)
    stick((0, 1.25), (.74, 1.99), .035, DARK)
    stick((0, 1.25), (.74, 1.25), .05, BLUE)
    stick((.74, 1.25), (.74, 1.99), .05, ORANGE)
    ball(.74, 0, 1.99, .11, plastic(RED))


@scene('torus-calculator')
def _():
    donut(-.1, .1, s=1.6)


@scene('foil-calculator')
def _():
    a, b = 1.25, .6
    for x, y, w, d, c in ((-.35, .3, a, a, GREEN), (.64, .3, b, a, BLUE), (-.35, -.69, a, b, ORANGE), (.64, -.69, b, b, YELLOW)):
        box(x, y, .14, w, d, .28, plastic(c), .04)


@scene('clock-angle-calculator')
def _():
    clock(-.2, .2, r=1.15, h=-30, m=60, sector=(0, 90))
    protractor(.85, -.75, s=.7)


@scene('angle-of-elevation-calculator')
def _():
    lighthouse(1.05, .3, s=1.05)
    person(-1.35, .1, s=.75, c=ORANGE)
    tube([(-1.2, .05, .68), (.9, .2, 2.0)], .025, plastic(RED))
    tube([(-1.2, .05, .68), (.75, .2, .68)], .025, plastic(BLUE))
    tube([(-1.2 + .7 * math.cos(a), .05, .68 + .7 * math.sin(a)) for a in [math.radians(d) for d in range(0, 34, 4)]], .03, plastic(GREEN))


@scene('displacement-calculator')
def _():
    hill(0, .15, w=3.4, h=.25)
    pin(-1.2, .0, z=.2, s=.65, c=BLUE)
    pin(1.2, .0, z=.2, s=.65)
    tube(smooth([(-1.2, -.1, .33), (-.7, .6, .36), (-.1, -.35, .33), (.5, .55, .36), (1.2, -.1, .33)], 8, False), .04, plastic(WHITE))
    arrow([(-1.0, -.2, .75), (.95, -.2, .75)], .05, plastic(ORANGE))


scene_of('impulse-calculator', at(baseball_bat, -.35, .3, s=1.1), at(baseball, .95, -.15, z=.25, s=1.25))


@scene('normal-force-calculator')
def _():
    box(0, 0, .5, 2.4, 1.4, .12, wood(), .03)
    for x in (-1.05, 1.05):
        for y in (-.55, .55):
            box(x, y, .22, .14, .14, .44, wood(), .02)
    books(-.1, .1, z=.56, s=.95)
    arrow([(-.1, -.45, 1.35), (-.1, -.45, 2.05)], .07)
    arrow([(.95, -.45, 1.5), (.95, -.45, .75)], .07, plastic(RED))


scene_of('horsepower-calculator', at(horse, -.45, .2, s=1.15), at(weight, 1.1, .1, s=.9), at(stopwatch, .75, -.7, s=.6))
scene_of('engine-horsepower-calculator', at(engine, -.45, .3, s=1.2), at(gauge, 1.05, -.1, s=.85))
scene_of('earthquake-energy-calculator', at(seismograph, 0, .1, s=1.2))


# ---------- Numbers ----------
@scene('factorial-calculator')
def _():
    z = 0
    for i, k in enumerate((1.5, 1.2, .92, .66, .42)):
        box(0, .1, z + .19, k, k, .36, plastic(COLOURS[i]), .05)
        z += .38


scene_of('day-of-the-week-calculator', at(tear_calendar, -.45, .25, s=1.25), at(calendar, .95, -.2, s=.85, marks=((0, 2), (1, 2), (2, 2)), c=BLUE))


@scene('percent-difference-calculator')
def _():
    box(-.8, .1, .45, .75, .75, .9, plastic(BLUE), .05)
    box(.15, .1, .75, .75, .75, 1.5, plastic(ORANGE), .05)
    percent(1.2, -.35, s=.8)


@scene('exponential-growth-calculator')
def _():
    for i, k in enumerate((.35, .5, .75, 1.15)):
        plant(-1.35 + i * .78 + .1 * i, .15, s=k, h=1.25 + .2 * i)


@scene('number-sorter')
def _():
    for i, k in enumerate((.35, .55, .8, 1.1, 1.45)):
        cubes(-1.35 + i * .62, .3, 0, i + 1, k=.36, c=COLOURS[i])
    arrow([(-1.2, -.6, .15), (1.2, -.6, .15)], .06, plastic(DARK))


@scene('fibonacci-calculator')
def _():
    k = .13
    for x, y, n, c in ((0, 0, 8, GREEN), (8, 0, 5, BLUE), (10, 5, 3, ORANGE), (8, 6, 2, YELLOW), (8, 5, 1, RED), (9, 5, 1, PURPLE)):
        box((x + n / 2 - 6.5) * k * 1.7, (n / 2 + y - 4) * k * 1.7, .06, n * k * 1.7 - .03, n * k * 1.7 - .03, .12, plastic(c), .02)
    fossil(-.75, -.05, z=.12, s=.75)


@scene('reciprocal-calculator')
def _():
    for x, a, b in ((-.75, ORANGE, BLUE), (.75, BLUE, ORANGE)):
        box(x, .1, .4, .95, .7, .72, plastic(b), .06)
        box(x, .1, .84, 1.15, .3, .08, plastic(DARK), .03)
        box(x, .1, 1.28, .95, .7, .72, plastic(a), .06)
    arrow(arc(0, 1.7, .7, .45, 155, 25, y=0), .055)


@scene('pascals-triangle-generator')
def _():
    for r in range(5):
        for i in range(r + 1):
            with group((i - r / 2) * .64, .1, 2.2 - r * .48):
                cyl(0, 0, 0, .3, .3, plastic(COLOURS[r] if 0 < i < r else YELLOW), .05, (90, 0, 0))


@scene('convolution-calculator')
def _():
    wave(-.1, .5, c=BLUE, n=2)
    box(-.35, -.25, .5, .8, .12, 1.0, pane('#F5B78A'), .03)
    arrow([(.25, -.25, .55), (1.05, -.25, .55)], .055, plastic(ORANGE))


@scene('place-value-calculator')
def _():
    box(0, .1, .05, 3.0, .9, .1, wood(), .03)
    for i, (n, c) in enumerate(((3, GREEN), (5, BLUE), (2, ORANGE), (4, RED))):
        x = -1.1 + i * .73
        cyl(x, .1, .85, .035, 1.6, steel(), .01)
        for j in range(n):
            cyl(x, .1, .22 + j * .24, .27, .22, plastic(c), .06)


@scene('subset-calculator')
def _():
    ball_tray(-.45, .4, s=.95, colours=(RED, BLUE, YELLOW, GREEN, ORANGE), rows=1)
    tube([(.35 + .85 * math.cos(a), -.5 + .5 * math.sin(a), .05) for a in [math.tau * i / 48 for i in range(49)]], .05, plastic(GREEN))
    for x, c in ((.0, BLUE), (.65, ORANGE)):
        ball(x, -.5, .22, .22, plastic(c))


@scene('sum-product-calculator')
def _():
    marble_jar(-1.0, .3, s=.8)
    plus(-.15, -.3, s=.6)
    for i in range(3):
        for j in range(4):
            box(.55 + j * .3, .3, .16 + i * .3, .27, .27, .27, plastic(BLUE), .03)


@scene('triangular-number-calculator')
def _():
    for r in range(5):
        for i in range(r + 1):
            ball((i - r / 2) * .56, .85 - r * .48, .27, .27, plastic(COLOURS[r]))


@scene('batting-average-calculator')
def _():
    baseball_bat(-.35, .2, s=1.15)
    baseball(.85, -.35, s=1.2)
    glove(1.15, .55, s=.8)


@scene('long-addition-calculator')
def _():
    chalkboard_blank()


@scene('integer-calculator')
def _():
    number_strip(0, .1, s=1.05)
    arrow(arc(.8, .3, .65, .75, 175, 10, y=-.1), .06, plastic(GREEN))
    arrow(arc(-.8, .3, .65, .75, 5, 170, y=-.1), .06, plastic(RED))


@scene('multiples-calculator')
def _():
    number_strip(0, .1, s=1.05)
    frog(-.75, .0, z=.25, s=.55)
    frog(.95, .0, z=.25, s=.55, c=BLUE)
    tube(arc(.1, .55, .7, .75, 170, 15, y=0), .03, plastic(GREEN))


def tile_square(x, y, n, k, c, d):
    for i in range(n):
        for j in range(n):
            box(x + (i - (n - 1) / 2) * k, y + (j - (n - 1) / 2) * k, .07, k * .93, k * .93, .14, plastic(c if (i + j) % 2 else d), .02)


@scene('square-number-calculator')
def _():
    tile_square(-.4, .15, 7, .28, GREEN, '#8ED3A8')
    tile_square(1.15, -.55, 3, .28, ORANGE, '#F6C28B')


@scene('sum-calculator')
def _():
    abacus(-.45, .3, s=.9)
    calculator(.95, .1, s=.85)
    pencil(.0, -.75, s=1.1)


@scene('number-comparison-calculator')
def _():
    on_balance(lambda: cubes(0, 0, .02, 2, k=.22, c=BLUE), lambda: cubes(0, 0, .02, 3, k=.22, c=ORANGE), .08, -.08)


@scene('zero-to-sixty-calculator')
def _():
    road(0, .3, l=3.8, w=1.3)
    convertible(-.2, .3, z=.07, s=.9)
    stopwatch(-.95, -.7, s=.65)
    gauge(.75, -.7, s=.62, needle=30)


scene_of('adding-machine', at(adding_machine, 0, .1, s=1.35))


@scene('inch-fraction-calculator')
def _():
    for x, l, c in ((-.8, 1.3, '#D9A464'), (.55, 1.35, '#B9793F')):
        box(x, .25, .12, l, .6, .24, wood(c), .02)
    tape(.1, -.45, s=1.05, l=1.9)


@scene('letters-to-numbers-converter')
def _():
    blank_tiles(-.5, .35, s=1.0, n=4)
    abacus(1.1, .1, s=.62)
    magnifier(-.15, -.6, z=.02, s=.85)


@scene('digit-sum-calculator')
def _():
    blank_tiles(-.35, .4, s=1.0, n=5)
    arrow([(-.3, -.15, .35), (-.3, -.75, .2)], .05)
    box(.45, -.6, .3, .6, .6, .6, plastic(YELLOW), .08)


@scene('long-subtraction-calculator')
def _():
    sheet_squares(-.35, .25)
    eraser(.95, -.15, s=.85)
    pencil(.55, -.75, s=1.1)


@prop
def sheet_squares(c='#FBF6EA'):
    """A squared pad with counters instead of digits: two rows, a line, and the result."""
    box(0, 0, .08, 2.0, 1.7, .16, paper(c), .02)
    m = plastic('#A9CBE0')
    for i in range(1, 8):
        box(-1 + i * .25, 0, .162, .01, 1.7, .004, m, 0)
    for i in range(1, 7):
        box(0, -.85 + i * .243, .162, 2.0, .01, .004, m, 0)
    for j, (y, cols, col) in enumerate(((.5, (0, 1, 2, 3), GREEN), (.1, (1, 2, 3), ORANGE), (-.5, (0, 1, 3), BLUE))):
        for i in cols:
            cyl(-.35 + i * .33, y, .19, .12, .07, plastic(col), .02)
    box(.15, -.2, .175, 1.5, .04, .03, plastic(DARK), .01)


@prop
def chalkboard_blank():
    """Column addition with counters: three rows of beads above a line and one row under it."""
    box(0, .15, 1.15, 2.6, .12, 1.9, tex('#2F6B4C', '#285C41', .9, 8, .2, 60), .02)
    m = wood()
    for q in ((0, 1.15 + .97, 2.75, .12), (0, 1.15 - .97, 2.75, .12)):
        box(q[0], .13, q[1], q[2], .2, q[3], m, .02)
    for x in (-1.32, 1.32):
        box(x, .13, 1.15, .12, .2, 2.0, m, .02)
    for j, (z, cols, col) in enumerate(((1.75, (1, 2, 3), YELLOW), (1.35, (0, 2, 3), ORANGE), (.6, (0, 1, 2, 3), GREEN))):
        for i in cols:
            cyl(-.55 + i * .42, .05, z, .13, .08, plastic(col), .02, (90, 0, 0))
    box(.05, .07, .98, 1.9, .04, .045, plastic(WHITE), .01)
    plus(-1.0, .03, z=1.15, s=.36, c=WHITE)
    for x in (-.9, .9):
        box(x, .35, .1, .2, .7, .2, m, .03)


@scene('bit-shift-calculator')
def _():
    box(-.15, .1, .06, 3.0, .75, .12, wood(), .03)
    for i in range(6):
        on = i in (0, 2, 3)
        cyl(-1.35 + i * .48, .1, .26, .2, .26, plastic(GREEN if on else WHITE), .04)
    cyl(-1.75, -.55, .13, .2, .26, plastic(GREEN), .04)
    arrow([(.9, -.5, .3), (-.6, -.5, .3)], .06, plastic(ORANGE))


scene_of('chmod-calculator', at(folder, -.35, .25, s=1.25), at(padlock, .55, -.35, s=.55), at(padlock, 1.0, -.45, s=.55, c=GREEN), at(padlock, 1.45, -.55, s=.55, c=BLUE))


@scene('bc-to-ad-calculator')
def _():
    lathe([(0, 0), (.34, 0), (.36, .1), (.2, .16), (.24, .22), (.55, .75), (.58, 1.05), (.34, 1.4), (.24, 1.5), (.24, 1.62), (.34, 1.72), (.3, 1.74), (.18, 1.6), (0, 1.6)], tex('#C4694A', '#A34E33', .8, 6, .2, 40), -.75, .3)
    for s in (-1, 1):
        tube(smooth([(-.75 + s * .26, .3, 1.55), (-.75 + s * .62, .3, 1.5), (-.75 + s * .56, .3, 1.05)], 7, False), .05, tex('#C4694A', '#A34E33', .8, 6, .2, 40))
    tube([(-.75 + .57 * math.cos(a), .3 + .57 * math.sin(a), .95) for a in [math.tau * i / 40 for i in range(41)]], .03, plastic(DARK))
    hourglass(1.15, .2, s=1.05)
    number_strip(.15, -.65, s=.8)


scene_of('easter-date-calculator', cal(-.45, .35, (2, 1), s=1.2, ring=(2, 1)), at(egg, .75, .0, s=1.0, c=ORANGE), at(egg, 1.2, -.3, s=.85, c=BLUE), at(egg, .55, -.5, s=.8, c=GREEN), at(moon, 1.35, .8, z=1.1, s=.6))


@scene('mayan-calendar-converter')
def _():
    stone_calendar(-.1, .1, s=1.25)


@scene('floating-point-calculator')
def _():
    box(0, .1, .06, 3.4, .7, .12, wood(), .03)
    for i in range(9):
        c = RED if i == 0 else GREEN if i < 4 else BLUE
        box(-1.45 + i * .36 + (.05 if i > 0 else 0) + (.05 if i > 3 else 0), .1, .3, .31, .5, .36, plastic(c if i in (0, 1, 3, 4, 6, 7) else '#EAF0EC'), .05)
    ball(.3, -.5, .1, .1, plastic(ORANGE))


@scene('number-to-million-converter')
def _():
    for i, (k, c) in enumerate(((1, ORANGE), (3, BLUE), (6, GREEN))):
        for a in range(k):
            for b in range(k):
                for d in range(k):
                    if a == k - 1 or b == 0 or d == k - 1 or a == 0:
                        box((-1.45, -.75, .75)[i] + (a - (k - 1) / 2) * .2, .1 + (b - (k - 1) / 2) * .2, .1 + d * .2, .19, .19, .19, plastic(c), .015)


@scene('distributive-property-calculator')
def _():
    ball(-1.45, .1, .32, .32, plastic(ORANGE))
    for x, c in ((-.1, GREEN), (1.1, BLUE)):
        box(x, .1, .35, .7, .7, .7, plastic(c), .06)
    plus(.5, .05, z=.05, s=.42)
    for x, h in ((-.1, .45), (1.1, .85)):
        arrow([(-1.45 + (x + 1.45) * t, 0, .75 + 4 * h * t * (1 - t) + .1 * t) for t in [i / 16 for i in range(17)]], .05, plastic(ORANGE))


# ---------- Measuring, light, sound and images ----------
scene_of('musical-note-frequency-calculator', at(piano_keys, -.15, .35, s=1.05), at(tuning_fork, 1.05, -.45, s=.9))
scene_of('image-file-size-calculator', at(photo_print, -.45, .3, s=1.15), at(sd_card, .85, -.2, s=1.0))


@prop
def sd_card(c=BLUE):
    """A memory card standing on a small foot."""
    with group(0, 0, .1, (-12, 0, 0)):
        shape([(-.4, 0), (.4, 0), (.4, 1.0), (.2, 1.2), (-.4, 1.2)], .1, plastic(c), .02)
        shape([(-.3, .12), (.3, .12), (.3, .62), (-.3, .62)], .02, paper(CREAM), .004, y=-.06)
        for i in range(5):
            box(-.3 + i * .12, .055, 1.02, .07, .02, .2, coin_gold(), .004)
    box(0, .02, .06, .95, .4, .12, wood(), .03)


scene_of('focal-length-calculator', at(lens, -.35, .2, s=1.15), at(ruler, .55, -.75, l=2.0, w=.35))
scene_of('exposure-calculator', at(camera_tripod, -.45, .3, s=1.05), at(sun, .95, .35, z=.9, s=.65), at(gauge, .85, -.45, s=.65))
scene_of('film-exposure-calculator', at(film_roll, -.35, .2, s=1.25), at(sun, 1.05, .4, z=.9, s=.7))


@scene('ppi-calculator')
def _():
    screen(-.4, .35, s=1.2, c='#EAF0F6')
    with group(-.4, .35, 0, s=1.2):
        for i in range(8):
            for j in range(5):
                box(-.62 + i * .177, -.09, .62 + j * .17, .15, .02, .145, plastic(COLOURS[(i * 3 + j * 2) % len(COLOURS)]), .01)
    magnifier(.95, -.45, z=.05, s=1.05, c=ORANGE)


scene_of('projector-throw-calculator', at(projector, .45, -.45, s=.95), at(screen, -.55, .75, s=1.1, c='#F4F7F9'))
scene_of('pixels-to-inches', at(photo_print, -.45, .3, s=1.2), at(ruler, .35, -.7, l=2.4, w=.42))
scene_of('resolution-scale-calculator', at(tv, -.25, .3, s=1.0), at(photo_print, 1.15, -.5, s=.55))
scene_of('camera-field-of-view-calculator', at(camera_tripod, -.95, -.2, s=.85), at(mountains, .75, .65, s=.75))
scene_of('depth-of-field-calculator', at(camera_tripod, -1.15, -.3, s=.9), at(person, -.05, .1, s=.8, c=GREY), at(person, .65, .25, s=.8, c=GREEN), at(person, 1.35, .4, s=.8, c=GREY))
scene_of('audio-file-size-calculator', at(microphone, -.45, .25, s=1.15), at(sd_card, .75, -.05, s=1.0, c=GREEN))
scene_of('video-file-size-calculator', at(video_camera, -.4, .3, s=1.1), at(sd_card, 1.0, -.25, s=.95, c=ORANGE))
scene_of('ram-latency-calculator', at(ram, -.15, .2, s=1.1), at(stopwatch, 1.05, -.6, s=.75))


@scene('ip-address-converter')
def _():
    router(-.25, .4, s=1.2)
    for i in range(4):
        box(-1.05 + i * .62, -.65, .2, .42, .42, .4, plastic(COLOURS[i]), .06)
        if i < 3:
            ball(-.74 + i * .62, -.65, .07, .07, plastic(DARK))


scene_of('morse-code-translator', at(telegraph, 0, .15, s=1.35))
scene_of('raid-calculator', at(drive_bays, -.15, .2, s=1.25))
scene_of('uptime-calculator', at(server_rack, -.45, .25, s=1.05), at(clock, .85, -.1, r=.65, h=60, m=0))
scene_of('streaming-bitrate-calculator', at(microphone, -1.0, .1, s=.95), at(video_camera, .2, .3, s=.8), at(router, 1.05, -.45, s=.65))
scene_of('time-lapse-calculator', at(camera_tripod, -.85, .2, s=1.05), at(sun, .65, .65, z=.75, s=.65), at(photo_print, .15, -.55, s=.45), at(photo_print, .75, -.5, s=.45), at(photo_print, 1.35, -.45, s=.45))
scene_of('reverse-text-generator', at(mirror, -.35, .4, s=1.2), at(blank_tiles, .55, -.45, s=.9, n=3))
scene_of('sentence-case-converter', at(keyboard, -.05, -.25, s=1.0), at(blank_tiles, 0, .65, s=1.0, n=3))
scene_of('words-per-minute-calculator', at(keyboard, -.2, .15, s=1.15), at(stopwatch, 1.1, -.65, s=.75))
scene_of('audiobook-speed-calculator', at(books, -.35, .2, s=1.1), at(headphones, .75, -.15, s=1.05))
scene_of('lighting-calculator', at(room, -.1, .2, s=1.0), at(lamp, -.45, .35, s=.9), at(table, .6, .1, s=.55))


@scene('antipode-calculator')
def _():
    ball(0, 0, 1.1, .85, tex('#4C93D1', '#58B368', .7, 2.2, .1, 40))
    tube([(-1.15, 0, 1.55), (1.15, 0, .65)], .03, plastic(ORANGE))
    with group(-1.12, 0, 1.52, (0, -68, 0)):
        pin(0, 0, s=.45)
    with group(1.12, 0, .68, (0, 112, 0)):
        pin(0, 0, s=.45, c=GREEN)


@scene('age-difference-calculator')
def _():
    person(-.85, .2, s=1.25, c=BLUE)
    person(.05, .1, s=.8, c=ORANGE)
    cake(1.05, -.25, s=.75)


scene_of('grade-percentage-calculator', at(report, -.55, .3, s=1.2), at(pie, .8, .1, s=1.0, share=.85, c=GREEN, on=GREY), at(pencil, .5, -.75, s=1.0))
scene_of('money-weight-calculator', at(digital_scale, -.1, .15, s=1.35), at(banknote, -.35, .3, z=.4, s=.95), coins(.45, .05, 5, .3, .4))
scene_of('paper-weight-calculator', at(digital_scale, -.1, .15, s=1.4), at(ream, -.1, .25, z=.4, s=1.0))


@prop
def ream():
    """A stack of paper sheets."""
    for i in range(12):
        box(.01 * ((i * 7) % 5 - 2), .01 * ((i * 3) % 5 - 2), .02 + i * .045, 1.35, .98, .04, paper('#F6EBD3' if i % 2 else '#FBF3E0'), .004)
