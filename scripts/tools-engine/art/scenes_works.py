"""Building, garden, machines, food, sport, music, crafts and animals: one composition per tool."""
from kit import _shade
from props_works import *
from scenes import scene
from scenes_measure import at, scene_of


def cal(x, y, *cells, **o):
    return at(calendar, x, y, marks=cells, **o)


def coins(x, y, n, r=.34):
    return at(stack, x, y, n=n, r=r)


# ---------- Building ----------
scene_of('pipe-volume-calculator', at(pipes, -.1, .3, s=1.0), at(measuring_cup, 1.15, -.65, s=.65, fill=WATER))
scene_of('concrete-block-calculator', at(cmu, -.35, .3, s=1.05), at(trowel, .85, -.55, s=.85))
scene_of('flooring-calculator', at(planks_stack, -.1, .35, s=1.0), at(tape, .25, -.75, s=.9), at(mallet, 1.35, .1, s=.7))
scene_of('lumber-weight-calculator', at(planks_stack, -.1, .4, s=.95), at(spring_scale, 1.2, -.5, s=.75), at(weight, -.5, -.75, s=.7))
scene_of('retaining-wall-calculator', at(brick_wall, -.1, .1, cols=5, rows=4, c='#A9A294', step=2, bw=.58, bh=.32), at(bush, -1.0, .6, z=1.2), at(shovel, 1.35, -.35, s=.75))
scene_of('wall-framing-calculator', at(wall_frame, -.15, .25, s=1.1), at(level, .35, -.7, s=.85))
scene_of('concrete-weight-calculator', at(slab_mesh, -.25, .35, s=1.05), at(weight, 1.05, -.45, s=.95), at(bag, -.85, -.6, s=.6, c='#C9CDD0', band=BLUE))
scene_of('spiral-staircase-calculator', at(spiral_stairs, 0, .1, s=1.1))
scene_of('arch-calculator', at(brick_arch, 0, .1, s=1.15))
scene_of('baluster-calculator', at(railing, 0, .15, s=1.15))


@scene('cfm-calculator')
def _():
    m = tex('#C3CAD0', '#AEB6BC', .35, 5, .08, metal=.7)
    box(-.45, .25, 1.0, 2.2, .8, .8, m, .03)
    for x in (-1.2, -.45, .3):
        box(x, .25, 1.0, .06, .86, .86, m, .01)
    box(.72, .25, 1.0, .12, .95, .95, plastic(WHITE), .03)
    for i in range(5):
        box(.8, .25, .7 + i * .15, .05, .78, .035, plastic(GREY), .01)
    for x in (-1.2, .3):
        tube([(x, .25, 0), (x, .25, .6)], .05, plastic(DARK))
    for z in (.75, 1.0, 1.25):
        arrow([(.95, -.05, z), (1.6, -.05, z)], .045, plastic(BLUE))


@scene('carpet-calculator')
def _():
    m = tex('#4F7FC4', '#3E69A8', 1, 40, .5, 80)
    box(.1, -.2, .05, 2.6, 1.3, .1, m, .03)
    cyl(.1, .75, .4, .4, 2.6, m, .03, (0, 90, 0))
    for r in (.12, .22, .32):
        tube([(-1.21, .75 + r * math.cos(a), .4 + r * math.sin(a)) for a in [math.tau * i / 30 for i in range(31)]], .012, rubber('#E9DCC3'))
    tape(.2, -.55, z=.1, s=.75)


scene_of('deck-stain-calculator', at(deck_frame, -.2, .4, s=1.0), at(paint_tin, 1.1, -.35, s=.75, c='#A5683B'), at(brush, .25, -.8, s=.9))
scene_of('metal-weight-calculator', at(pipes, -.35, .4, s=.85), at(digital_scale, .85, -.45, s=.9), at(bolt_screw, .85, -.35, z=.27, s=.55))
scene_of('soil-calculator', at(garden_bed, -.25, .3, s=1.05), at(bag, 1.2, .1, s=.8, c='#6E8B4E', band=ORANGE), at(shovel, .65, -.65, s=.8))


@scene('grass-seed-calculator')
def _():
    lawn(-.15, .4, s=1.05)
    bag(1.05, -.2, s=.85)
    heap(.1, -.75, 0, .5, .24, '#D9B56A', grain=.05)


@scene('solar-panel-calculator')
def _():
    m = tex('#1F3F78', '#18315F', .2, 4, .03, 40)
    for x in (-.95, .35):
        with group(x, .1, .85, (55, 0, 0)):
            box(0, 0, 0, 1.2, 1.75, .07, plastic('#DDE3E8'), .02)
            for i in range(3):
                for j in range(5):
                    box(-.37 + i * .37, -.68 + j * .34, .04, .34, .31, .02, m, .01)
    for x in (-1.4, -.5, -.1, .8):
        tube([(x, .7, 0), (x, .45, 1.35)], .035, steel())
    box(-.3, .1, .05, 2.7, 1.3, .1, tex('#79C254', '#4E9A38', .85, 6, .9, 40), .04)
    sun(1.45, .6, z=1.0, s=.8)


scene_of('insulation-calculator', at(insulation, -.35, .4, s=1.0), at(joists, .35, -.55, s=.7))
scene_of('grout-calculator', at(tiles, -.2, .25, s=1.05), at(grout_float, .75, -.55, s=.7))
scene_of('lumber-calculator', at(planks_stack, -.1, .4, s=1.0), at(saw, .1, -.6, s=.95), at(pencil, 1.2, -.75, s=.7))
scene_of('shiplap-calculator', at(buildable_wall, -.2, .35, s=1.05, c='#F1EDE2'), at(level, .45, -.65, s=.85))
scene_of('roof-truss-calculator', at(roof_truss, 0, .1, s=1.15))
scene_of('gambrel-roof-calculator', at(barn, 0, .1, s=1.15))


@scene('birdsmouth-cut-calculator')
def _():
    t = math.tan(math.radians(30))
    box(-.35, .1, .5, .55, 1.5, 1.0, wood(*TIMBER), .02)
    low = lambda x: 1.0 + (x + .08) * t
    shape([(-1.45, low(-1.45)), (-.62, low(-.62)), (-.62, 1.01), (-.08, 1.01), (1.5, low(1.5)), (1.5, low(1.5) + .55), (-1.45, low(-1.45) + .55)], .34, wood('#E3B878', '#C98F4E'), .01, y=.0)
    set_square(1.0, -.5, s=.6)


scene_of('water-heating-calculator', at(water_heater, -.45, .2, s=1.15), at(tap, .55, .1, z=.65, s=.8), at(thermometer, 1.15, -.35, s=.75, c=RED))
scene_of('beam-deflection-calculator', at(bridge_beam, 0, .1, s=1.15))


@scene('bending-stress-calculator')
def _():
    f = lambda x: 1.05 - .3 * (1 - (x / 1.4) ** 2)
    xs = [-1.4 + i * .14 for i in range(21)]
    for a, b, c in ((.13, .3, RED), (-.04, .13, ORANGE), (-.21, -.04, YELLOW), (-.38, -.21, BLUE)):
        shape([(x, f(x) + a) for x in xs] + [(x, f(x) + b) for x in xs[::-1]], .55, plastic(c), .01)
    for x in (-1.2, 1.2):
        shape([(x - .28, 0), (x + .28, 0), (x, .58)], .6, stone('#B9AE9C'), .02)
    arrow([(0, 0, 2.05), (0, 0, 1.2)], .09, plastic(GREEN))


scene_of('bolt-torque-calculator', at(torque_wrench, -.1, .3, s=1.15), at(bolt_screw, .75, -.5, s=.95))
scene_of('bolt-circle-calculator', at(flange, -.3, .2, s=1.1), at(compasses, 1.05, -.35, s=.75))
scene_of('cord-wood-calculator', at(log_stack, -.2, .25, s=1.1), at(tape, .85, -.7, s=.75))
scene_of('fire-glass-calculator', at(fire_pit, 0, .1, s=1.25))
scene_of('french-drain-calculator', at(drain_trench, 0, .1, s=1.2))
scene_of('glass-weight-calculator', at(glass_pane, -.35, .35, s=1.1), at(digital_scale, .85, -.4, s=.85), at(ruler, -.35, -.65, l=1.5, w=.3))


@scene('ice-and-water-shield-calculator')
def _():
    with group(-.1, .3, .15, (28, 0, 0)):
        box(0, .1, .3, 2.7, 1.9, .1, planks(*TIMBER), .02)
        box(-.55, .1, .365, 1.6, 1.9, .03, rubber('#2B3238'), .01)
        cyl(.4, .1, .53, .17, 1.9, rubber('#2B3238'), .02, (90, 0, 0))
        cyl(.4, .1, .53, .08, 1.96, paper(CARD), .01, (90, 0, 0))
    box(-.1, 1.15, .55, 2.5, .25, 1.1, stone('#E9DCC3'), .02)
    tube([(-1.5, -.72, .1), (1.3, -.72, .1)], .1, plastic(WHITE))
    ice_block(1.25, -1.0, s=.45)
    drop(-1.2, -1.0, r=.14)


scene_of('mortar-calculator', at(brick_wall, -.2, .3, cols=5, rows=5, step=2), at(trowel, .85, -.6, s=.9))
scene_of('miter-angle-calculator', at(miter_saw, -.3, .25, s=1.2), at(protractor, .95, -.6, s=.7))
scene_of('picture-frame-calculator', at(photo_print, -.25, .25, s=1.35, frame=.18), at(ruler, .35, -.7, l=2.0, w=.35))
scene_of('log-weight-calculator', at(log, -.1, .25, s=1.15), at(tape, .35, -.75, s=.85))
scene_of('pallet-calculator', at(pallet_boxes, 0, .1, s=1.2))


@scene('heat-loss-calculator')
def _():
    house(-.05, .2, s=.95)
    for x0, x1, z in ((-1.05, -1.7, .75), (1.05, 1.7, .75)):
        arrow([(x0, -.4, z), (x1, -.4, z)], .06, plastic(ORANGE))
    arrow([(-.75, .1, 1.75), (-1.15, .1, 2.3)], .06, plastic(RED))
    thermometer(1.45, -.85, s=.65, c=RED)


@scene('mixed-air-temperature-calculator')
def _():
    for s, c in ((-1, RED), (1, BLUE)):
        m = tex(c, _shade(c, .85), .35, 5, .05, metal=.3)
        tube(smooth([(s * 1.35, .1, 2.0), (s * .95, .1, 1.5), (s * .4, .1, 1.05), (0, .1, .75)], 7, False), .3, m)
        cyl(s * 1.36, .1, 2.02, .36, .12, plastic(WHITE), .02, (0, s * 42, 0))
    cyl(0, .1, .42, .4, .85, tex(PURPLE, _shade(PURPLE, .85), .35, 5, .05, metal=.3), .03)
    thermometer(1.2, -.55, s=.8, c=PURPLE)


# ---------- Machines ----------
scene_of('wheel-offset-calculator', at(tyre, -.35, .2, s=1.25), at(caliper, .85, -.6, s=.8))


@scene('carburetor-size-calculator')
def _():
    m = tex('#C8CCD0', '#AAB0B5', .35, 6, .08, metal=.75)
    box(0, .1, .22, 2.2, 1.4, .44, tex('#8A3B33', '#74302A', .5, 6, .15, 50), .05)
    box(0, .1, .6, 1.5, 1.15, .32, m, .06)
    for x in (-.36, .36):
        for y in (-.18, .38):
            cyl(x, y, .9, .3, .35, m, .03)
            cyl(x, y, 1.08, .22, .01, plastic('#1E2226'), 0)
            box(x, y, 1.09, .38, .03, .02, coin_gold(), .005, (0, 0, 15))
    cyl(.95, .1, .62, .1, .4, coin_gold(), .02, (0, 90, 0))
    arrow([(-1.35, -.2, 1.95), (-.6, -.05, 1.35)], .06, plastic(BLUE))
    arrow([(1.35, -.2, 1.95), (.6, -.05, 1.35)], .06, plastic(BLUE))


scene_of('chain-length-calculator', at(chain_drive, 0, .1, s=1.2))
scene_of('battery-charge-time-calculator', at(battery, -.6, .2, s=1.2, level=3), at(plug, .45, -.45, s=.7), at(clock, 1.0, .25, r=.7, h=60, m=0))
scene_of('3d-printing-cost-calculator', at(printer3d, -.25, .2, s=1.15), coins(1.1, -.35, 4))
scene_of('generator-wattage-calculator', at(generator, -.65, -.05, s=1.05), at(fridge, .75, .5, s=.75), at(lamp, 1.35, -.25, s=.7))
scene_of('led-resistor-calculator', at(breadboard, -.15, .2, s=1.05), at(led, -.35, .25, z=.25, s=.85), at(resistor, .6, -.65, z=.15, s=.6))
scene_of('pcb-trace-width-calculator', at(pcb, -.1, .2, s=1.2), at(magnifier, .75, -.4, z=.15, s=.8, c=ORANGE))


@scene('pi-attenuator-calculator')
def _():
    box(0, 0, .06, 3.0, 2.0, .12, tex('#2E8B57', '#267549', .4, 5, .03, 50), .03)
    m = coin_gold()
    for q in (((-1.4, .5), (1.4, .5)), ((-.75, .5), (-.75, -.8)), ((.75, .5), (.75, -.8)), ((-1.4, -.8), (1.4, -.8))):
        tube([(q[0][0], q[0][1], .14), (q[1][0], q[1][1], .14)], .035, m)
    resistor(0, .5, z=.3, s=.62)
    for x in (-.75, .75):
        with group(x, -.15, .3, (0, 0, 90)):
            resistor(s=.55, bands=(BLUE, GREY, RED, GOLD))
    for x in (-1.4, 1.4):
        for y in (.5, -.8):
            cyl(x, y, .2, .09, .16, steel(), .02)


@scene('headphone-power-calculator')
def _():
    headphones(-.6, .15, s=1.15)
    box(.95, .1, .4, 1.2, .8, .75, plastic(DARK), .07)
    cyl(1.2, -.34, .42, .2, .14, steel(), .03, (90, 0, 0))
    box(1.2, -.42, .53, .03, .02, .12, plastic(ORANGE), .005)
    cyl(.6, -.33, .35, .07, .08, coin_gold(), .01, (90, 0, 0))
    ball(.6, -.32, .6, .05, plastic(GREEN))
    tube(smooth([(.6, -.38, .35), (.55, -.75, .1), (.1, -.85, .04), (-.35, -.55, .05), (-.75, -.35, .12)], 7, False), .03, rubber('#22262A'))


scene_of('fuel-injector-calculator', at(fuel_rail, 0, .1, s=1.2))
scene_of('fuel-pump-calculator', at(jerry_can, -.75, .3, s=1.0, c=RED), at(motor, .6, .2, s=.8), at(gauge, 1.2, -.6, s=.5))
scene_of('engine-hours-to-miles-converter', at(engine, -.65, .35, s=.95), at(clock, .7, .2, r=.65, h=60, m=0), at(road, .15, -.8, l=3.0, w=.7))
scene_of('hull-speed-calculator', at(sea, 0, .1, s=.85), at(sailboat, 0, .1, z=.15, s=1.1))
scene_of('metric-to-sae-converter', at(wrench, -.1, .45, s=1.1), at(wrench, .1, -.35, s=.95, c=BLUE))
scene_of('k-factor-calculator', at(bent_sheet, -.2, .2, s=1.2), at(protractor, .75, -.7, s=.6))
scene_of('spindle-speed-calculator', at(spindle, 0, .1, s=1.2))
scene_of('thread-pitch-calculator', at(bolt_screw, -.35, .25, s=1.35), at(caliper, .55, -.65, s=.85))
scene_of('taper-calculator', at(lathe_machine, 0, .1, s=1.15))
scene_of('true-position-calculator', at(plate_holes, -.15, .25, s=1.15), at(caliper, .45, -.75, s=.85))
scene_of('rolling-offset-calculator', at(pipe_offset, 0, .1, s=1.2))


@scene('roll-length-calculator')
def _():
    m, n = paper('#F3E6C8'), 48
    shape([circle(.75, 0, .76, n), circle(.24, 0, .76, n)[::-1]], 1.2, m, .01, x=-.55, y=.2)
    shape([circle(.25, 0, .76, n), circle(.19, 0, .76, n)[::-1]], 1.26, paper(CARD), .005, x=-.55, y=.2)
    for r in (.36, .48, .6):
        tube([(-.55 + r * math.cos(a), -.405, .76 + r * math.sin(a)) for a in [math.tau * i / 40 for i in range(41)]], .006, paper('#CDB98C'))
    box(.45, .2, .02, 2.0, 1.2, .025, m, .003)
    ruler(.65, -.8, l=2.0, w=.32)


@scene('vertical-curve-calculator')
def _():
    f = lambda x: .25 + .75 * math.exp(-(x / .95) ** 2)
    xs = [-1.7 + i * .1 for i in range(35)]
    shape([(-1.7, 0)] + [(x, f(x)) for x in xs] + [(1.7, 0)], 1.7, tex('#79C254', '#4E9A38', .85, 6, .9, 40), .02, y=.1)
    shape([(x, f(x) + .005) for x in xs] + [(x, f(x) + .05) for x in xs[::-1]], .85, tex('#4B5157', '#383D42', .95, 12, .5, 80), .005, y=.1)
    for i in range(1, 34, 4):
        a = math.atan2(f(xs[i] + .05) - f(xs[i] - .05), .1)
        box(xs[i], .1, f(xs[i]) + .055, .2, .05, .01, plastic(WHITE), 0, (0, -math.degrees(a), 0))
    for x in (-1.2, 0, 1.2):
        flag(x, -.55, z=f(x), h=.65, s=.7, c=ORANGE)


scene_of('turbo-size-calculator', at(turbo, -.3, .2, s=1.2), at(gauge, 1.05, -.5, s=.6))
scene_of('power-to-weight-ratio-calculator', at(convertible, -.35, .35, s=1.0), at(engine, 1.05, -.35, s=.6), at(weight, .1, -.75, s=.6))
scene_of('countersink-depth-calculator', at(drill, -.2, .25, s=1.1), at(bolt_screw, .95, -.45, s=.7))
scene_of('natural-gas-converter', at(gas_meter, -.45, .25, s=1.1), at(flame, .95, -.05, s=.85, c=('#2F6FD0', '#58AEE6', '#CFEBF7')))
scene_of('psi-to-gpm-calculator', at(hydrant, -.15, .2, s=1.15), at(dial, -1.35, -.55, s=.6, needle=60))
scene_of('carbon-equivalent-calculator', at(torch, 0, .1, s=1.2))
scene_of('clearance-hole-calculator', at(plate_holes, -.2, .15, s=1.15), at(bolt_screw, .75, -.45, s=.85))
scene_of('container-loading-calculator', at(container, -.2, .4, s=1.05, c=BLUE), at(carton, .85, -.55, s=.6), at(carton, .15, -.75, s=.6), at(carton, .82, -.55, z=.5, s=.45))
scene_of('mesh-to-micron-converter', at(sieves, -.35, .2, s=1.15), at(magnifier, .85, -.35, z=.05, s=.8, c=ORANGE))
scene_of('diamond-carat-calculator', at(diamond, -.3, .2, s=1.05), at(tweezers, .85, -.45, s=.85))
scene_of('sealant-calculator', at(caulk_gun, -.05, .1, s=1.2))
scene_of('acres-per-hour-calculator', at(field, 0, .35, s=.95, fence=False, grid=True), at(tractor, -.1, .2, z=.12, s=.85), at(stopwatch, 1.2, -.75, s=.55))
scene_of('lawn-mowing-calculator', at(lawn, 0, .25, s=1.1), at(mower, -.2, .2, z=.1, s=.85), at(stopwatch, 1.1, -.7, s=.6))


@scene('roof-snow-load-calculator')
def _():
    house(0, .15, s=1.0)
    m = tex('#F4F8FB', '#E3ECF3', .8, 8, .5, 30)
    for i, (x, z, r) in enumerate(((-.62, 1.5, .3), (-.3, 1.68, .3), (.02, 1.86, .28), (.35, 1.68, .3), (.66, 1.5, .3))):
        ball(x, -.2, z, r, m, (1.1, 2.0, .6))
    snowflake(1.35, -.55, s=.6)
    snowflake(-1.35, -.35, z=1.2, s=.45)


@scene('shower-cost-calculator')
def _():
    shower(-.2, .2, z=.25, s=1.1)
    stack(-.55, -.15, n=3, r=.34)
    stack(.15, -.35, n=2, r=.34)
    stack(.95, -.55, n=5, r=.32)


# ---------- Home and crafts ----------
@scene('balloon-arch-calculator')
def _():
    rnd = random.Random(4)
    for i in range(27):
        a = math.radians(-8 + 196 * i / 26)
        x, z = 1.15 * math.cos(a), .35 + 1.55 * max(0, math.sin(a))
        for k in range(2):
            ball(x + rnd.uniform(-.1, .1), .05 + (.2 if k else -.12), z + rnd.uniform(-.08, .08), rnd.uniform(.17, .25), plastic(COLOURS[(i * 2 + k) % len(COLOURS)], .15), (1, 1, 1.12))
    gift(0, .05, s=.75)


scene_of('bowl-segment-calculator', at(segment_bowl, -.1, .1, s=1.25))
scene_of('circle-skirt-calculator', at(fabric_circle, -.2, .2, s=1.15), at(scissors, .75, -.6, s=.85))
scene_of('cross-stitch-calculator', at(hoop_stitch, 0, .1, s=1.25))


@scene('clay-shrinkage-calculator')
def _():
    for x, k, c in ((-.7, 1.15, '#A8674A'), (.75, .9, '#D98A5E')):
        box(x, .25, .1, k, k, .2, stone(c), .03)
        for i in range(4):
            box(x - k * .35 + i * k * .233, .25, .205, .025, k * .3, .01, plastic(DARK), 0)
    ruler(0, -.65, l=2.7, w=.38)


scene_of('curtain-size-calculator', at(curtains, -.1, .3, s=1.15), at(tape, .65, -.65, s=.8))


@scene('epoxy-calculator')
def _():
    for s in (-1, 1):
        edge = [(-1.35 + i * .27, s * (.13 + .07 * math.sin(i * 1.7 + s))) for i in range(11)]
        shape(edge + [(1.35, s * .7), (-1.35, s * .7)], .16, wood('#A5683B', '#6E4022'), .015, x=-.1, y=.35, z=.75, rot=(-90, 0, 0))
    box(-.1, .35, .745, 2.68, .5, .14, liquid('#1F8FC4'), .01)
    for x in (-1.25, 1.05):
        for y in (-.15, .85):
            tube([(x, y, 0), (x, y, .68)], .06, steel())
    measuring_cup(.35, -.75, s=.6, fill='#1F8FC4')
    measuring_cup(1.15, -.75, s=.6, fill='#F3E3A0')


@scene('fabric-calculator')
def _():
    m = tex('#D9527A', '#C24469', 1, 30, .3, 80)
    cyl(-.1, .65, .36, .36, 2.3, m, .02, (0, 90, 0))
    cyl(-.1, .65, .36, .09, 2.6, paper(CARD), .01, (0, 90, 0))
    box(-.1, -.15, .025, 2.3, 1.55, .05, m, .01)
    for x in (-.8, -.1, .6):
        for y in (-.5, .1):
            tube([(x - .3, y - .24, .055), (x + .3, y - .24, .055), (x + .3, y + .24, .055), (x - .3, y + .24, .055)], .012, plastic(WHITE), True)
    scissors(1.35, -.6, s=.7)


scene_of('hexagon-quilt-calculator', at(quilt, 0, .1, s=1.2, kind='hex'))
scene_of('quilt-calculator', at(quilt, -.1, .1, s=1.15))
scene_of('half-square-triangle-calculator', at(quilt, -.2, .15, s=1.1, kind='triangle'), at(scissors, 1.05, -.65, s=.65))


@scene('quilt-binding-calculator')
def _():
    quilt(-.35, .3, s=.85)
    m = tex('#4F7FC4', '#3E69A8', 1, 30, .3, 80)
    cyl(1.05, -.35, .16, .42, .3, m, .02)
    for r in (.14, .24, .34):
        tube([(1.05 + r * math.cos(a), -.35 + r * math.sin(a), .315) for a in [math.tau * i / 30 for i in range(31)]], .01, plastic(WHITE))
    box(.35, -.86, .02, 1.7, .26, .035, m, .005)


scene_of('tablecloth-size-calculator', at(cloth_table, -.05, .15, s=1.15), at(tape, .55, -.85, s=.7))
scene_of('rug-size-calculator', at(room, 0, .15, s=1.05), at(rug, 0, .1, z=.08, s=.85))
scene_of('wainscoting-calculator', at(panel_wall, 0, .2, s=1.2), at(level, .5, -.55, s=.75))


@scene('recessed-lighting-calculator')
def _():
    room(0, .15, s=1.05)
    for x in (-.75, .05, .85):
        for y in (.05, .75):
            cyl(x, y, 2.35, .17, .12, plastic(WHITE), .02)
            cyl(x, y, 2.28, .12, .03, plastic('#FFE58A'), .01)
    table(.1, .2, z=.08, s=.7)


@scene('tv-mounting-height-calculator')
def _():
    box(-.1, .8, 1.15, 2.7, .1, 2.3, stone('#CFE3D8'), .02)
    tv(-.1, .65, z=1.0, s=.75, stand=False, wall=True)
    box(-.1, .5, .28, 1.7, .4, .5, wood(), .04)
    height_chart(1.55, .35, s=.95)


@scene('tv-viewing-distance-calculator')
def _():
    tv(-.85, .85, s=.8)
    with group(.85, -.75, 0, (0, 0, 180)):
        sofa(s=.8)
    arrow([(-.35, .35, .06), (.45, -.35, .06)], .045, plastic(ORANGE))


scene_of('shoelace-length-calculator', at(sneaker, -.2, .3, s=1.15, c=BLUE), at(ruler, .2, -.7, l=2.4, w=.35))
scene_of('speaker-box-calculator', at(speaker_box, -.35, .2, s=1.15), at(tape, .8, -.6, s=.8))


@scene('port-length-calculator')
def _():
    speaker_box(-.5, .25, s=1.1)
    with group(.95, -.25, .3, (0, 90, 25)):
        n = 40
        shape([circle(.28, 0, 0, n), circle(.22, 0, 0, n)[::-1]], 1.1, plastic(DARK), .01, rot=(-90, 0, 0))
    ruler(.6, -.9, l=1.8, w=.3)


@scene('reverberation-time-calculator')
def _():
    room(0, .15, s=1.1)
    for i, c in enumerate((GREEN, BLUE, ORANGE)):
        box(-.85 + i * .75, 1.14, 1.35, .6, .08, .75, tex(c, _shade(c, .85), 1, 10, .8, 60), .05)
    speaker_box(-.6, .5, z=.08, s=.55)
    for r in (.35, .6, .85):
        tube([(-.25 + r * math.cos(a), .3 + r * math.sin(a), .5) for a in [math.radians(d) for d in range(-80, 25, 7)]], .025, plastic(YELLOW))


scene_of('toilet-paper-calculator', at(toilet_roll, -.95, .2), at(toilet_roll, -.0, .2), at(toilet_roll, -.48, .2, z=.75), cal(1.05, -.1, (0, 0), (0, 1), (0, 2), s=.85))
scene_of('gallons-per-square-foot-calculator', at(tiles, -.2, .25, s=1.0), at(paint_tin, .75, .15, z=.12, s=.75), at(roller, .55, -.6, s=.75))


@scene('bean-bag-filling-calculator')
def _():
    bean_bag(-.4, .25, s=1.15)
    sack(1.05, .05, s=.8, c='#BFD9E8')
    heap(.75, -.75, 0, .45, .25, '#F7F1E1', grain=.07)


# ---------- Garden and animals ----------
scene_of('hammock-hang-calculator', at(hammock, 0, .1, s=1.15))
scene_of('plant-spacing-calculator', at(garden_bed, 0, .2, s=1.15, plants=4), at(ruler, .1, -.75, l=2.6, w=.35))
scene_of('pond-calculator', at(pond, 0, .1, s=1.25), at(measuring_cup, 1.2, -.75, s=.6, fill=WATER))
scene_of('round-pen-calculator', at(round_pen, 0, .1, s=1.15), at(horse, 0, .1, z=.1, s=.55))
scene_of('horse-weight-calculator', at(horse, 0, .15, s=1.3, tape_=True))
scene_of('fish-weight-calculator', at(fish, -.1, .25, s=1.2), at(ruler, .1, -.55, l=2.7, w=.4))
scene_of('dog-pregnancy-calculator', at(dog, -.55, .2, s=1.05), at(dog, .3, -.25, s=.5, c='#B9793F'), cal(1.15, .1, (1, 1), (1, 2), s=.8, ring=(2, 2)))


@scene('dog-calorie-calculator')
def _():
    dog(-.5, .25, s=1.15)
    mixing_bowl(.85, -.35, s=.75, c=RED, fill='#A5683B')
    heap(.85, -.35, .5, .42, .16, '#A5683B', grain=.08)


scene_of('dog-water-intake-calculator', at(dog, -.5, .25, s=1.15), at(mixing_bowl, .8, -.4, s=.75, c=BLUE, fill=WATER), at(drop, 1.35, .25, z=.6, r=.24))
scene_of('fishing-reel-line-capacity-calculator', at(fishing_reel, -.35, .25, s=1.15), at(fish, .75, -.6, s=.7))
scene_of('frost-date-calculator', at(garden_bed, -.4, .3, s=.95), at(snowflake, 1.0, .55, z=.9, s=.7), cal(1.05, -.45, (0, 1), (2, 2), s=.7))
scene_of('corn-yield-calculator', at(corn, -.45, .2, s=1.25), at(corn, .3, .35, s=1.05), at(soft_tape, .75, -.65, s=.8))


# ---------- Food ----------
scene_of('cooked-rice-calculator', at(bowl_of, -.35, .2, s=1.2), at(measuring_cup, .95, -.4, s=.7, fill='#F7F1E1'))
scene_of('turkey-size-calculator', at(roast, -.15, .2, s=1.2), at(person, 1.2, .55, s=.65, c=BLUE), at(person, 1.45, .1, s=.65, c=ORANGE))
scene_of('brine-calculator', at(pickle_jar, -.45, .2, s=1.15), at(salt_dish, .8, -.1, s=.9), at(spoons, .55, -.75, s=.7, n=1))
scene_of('bacon-curing-calculator', at(bacon, -.3, .2, s=1.15), at(salt_dish, .95, -.35, s=.75, c='#F2B6BE'))


@scene('bakers-percentage-calculator')
def _():
    flour_bag(-.95, .35, s=.95)
    bread(.25, .15, s=.9)
    percent(1.3, -.3, s=.65)
    jug(-.35, -.65, s=.5, fill=WATER)


@scene('coffee-ratio-calculator')
def _():
    digital_scale(-.45, .15, s=1.05)
    dripper(-.45, .25, z=.3, s=.85)
    kettle(.95, .1, s=.85)


scene_of('sourdough-calculator', at(mixing_bowl, -.55, .25, s=.95, fill='#F1DDB4'), at(mason_jar, .5, .3, s=.85, fill='#F3E6C8', level=.65), at(bread, .85, -.6, s=.6))
scene_of('priming-sugar-calculator', at(bottle, -1.0, .3, s=.95, c='#7A431F'), at(bottle, -.45, .3, s=.95, c='#7A431F'), at(bottle, .1, .3, s=.95, c='#7A431F'), at(salt_dish, .95, -.1, s=.95), at(spoons, .25, -.75, s=.7, n=1))
scene_of('pizza-party-calculator', at(pizza, -.4, .3, s=1.15, cut=1), at(person, .95, .5, s=.7, c=BLUE), at(person, 1.4, .2, s=.7, c=GREEN), at(person, 1.15, -.35, s=.7, c=ORANGE))


@scene('taco-bar-calculator')
def _():
    for x, c, d in ((-1.05, '#B4442F', GREEN), (-.1, '#F0B93A', BLUE), (.85, '#6DB33F', ORANGE)):
        mixing_bowl(x, .5, s=.55, c=d, fill=c)
    for x in (-.75, .1, .95):
        with group(x, -.45, .02, (0, 0, -12)):
            n = 18
            for y, a in ((-.1, 14), (.1, -14)):
                shape(circle(.42, 0, .05, n, 0, 180), .045, tex('#F0C060', '#D99A3A', .9, 14, .3, 60), .01, y=y, rot=(a, 0, 0))
            for i in range(9):
                ball(-.3 + i * .075, .02 * (i % 3 - 1), .16 + .27 * math.sin(i / 8 * math.pi), .08, plastic(('#6DB33F', '#D9483B', '#8A4B2A')[i % 3], .6))


scene_of('party-drink-calculator', at(bottle, -.95, .35, s=1.0), at(wine_glass, -.35, .1, s=.8), at(drink_can, .25, .3, s=.75), at(cocktail, .95, .1, s=.8))
scene_of('microwave-wattage-calculator', at(microwave, -.1, .2, s=1.2), at(bolt, 1.25, -.45, s=.65))


@scene('fresh-to-dried-herbs-converter')
def _():
    plant(-.75, .2, s=1.0, h=1.5, leaves=9)
    spice_jar(.45, .2, s=1.0, fill='#6E8B4E')
    spoons(.45, -.65, s=.8, fill='#6E8B4E')


scene_of('cake-pricing-calculator', at(cake, -.35, .2, s=1.1, tiers=2), at(price_tag, .85, -.2, s=.8), coins(.35, -.75, 3))
scene_of('popcorn-calculator', at(bowl_of, -.3, .2, s=1.2, kind='popcorn', c=RED), at(measuring_cup, 1.0, -.4, s=.7, fill=YELLOW))
scene_of('bbq-party-calculator', at(grill, -.4, .25, s=1.1), at(burger, .85, -.1, s=.8), at(corn, .55, -.75, s=.55))
scene_of('egg-boiling-time-calculator', at(pot, -.4, .25, s=1.1, c=BLUE), at(egg, -.35, -.85, s=.75), at(egg, .1, -.95, s=.75, c='#F4E7CF'), at(stopwatch, 1.0, -.7, s=.65))


@scene('diaper-calculator')
def _():
    for i in range(6):
        box(-.55 + .02 * (i % 2), .25, .12 + i * .21, 1.15, .75, .2, tex('#EAF4FA', '#D7E8F3', .95, 10, .5, 60), .09)
        box(-.55, -.13, .12 + i * .21, .35, .03, .11, plastic((GREEN, BLUE, ORANGE)[i % 3]), .02)
    baby_bottle(.45, -.35, s=.8)
    calendar(1.15, .3, s=.85, marks=((0, 0), (0, 1), (0, 2), (0, 3)))


# ---------- Sport and music ----------
scene_of('cycling-power-calculator', at(bike, -.1, .3, s=1.1), at(bolt, -1.05, -.6, s=.6), at(gauge, 1.05, -.6, s=.55))
scene_of('vo2-max-calculator', at(track, 0, .3, s=.95), at(sneaker, -.4, .1, z=.08, s=.95, c=ORANGE), at(heart, .85, .35, z=.35, s=.75), at(stopwatch, .75, -.7, s=.6))
scene_of('ski-size-calculator', at(skis, -.45, .25, s=1.15), at(height_chart, .75, .2, s=1.0), at(snowflake, 1.25, -.6, s=.5))
scene_of('bike-size-calculator', at(bike, -.15, .3, s=1.1, c=BLUE), at(tape, .55, -.75, s=.8))


@scene('angle-of-impact-calculator')
def _():
    box(0, .1, .05, 2.8, 1.5, .1, paper(CREAM), .02)
    shape([(.75 * math.cos(a) - .1, .32 * math.sin(a)) for a in [math.tau * i / 40 for i in range(40)]], .03, liquid(BLUE), .008, x=.2, y=-.15, z=.11, rot=(-90, 0, 0))
    with group(-.75, .1, 1.3, (0, 125, 0)):
        drop(0, 0, r=.24)
    tube([(-.6, .1, 1.1), (.05, .0, .2)], .02, plastic(ORANGE))
    protractor(.6, .75, z=.1, s=.75)


@scene('bowling-average-calculator')
def _():
    for r in range(4):
        for i in range(r + 1):
            bowling_pin((i - r / 2) * .42 + .25, .1 + r * .3, s=.7)
    bowling_ball(-.75, -.55, s=1.0)


scene_of('earned-run-average-calculator', at(glove, -.45, .25, s=1.2), at(baseball, .35, -.4, s=1.1), at(scoreboard, 1.05, .6, s=.7))
scene_of('fip-calculator', at(baseball, -.55, .1, s=1.6), at(scoreboard, .75, .4, s=.85), at(baseball_bat, .35, -.7, s=.8))
scene_of('whip-calculator', at(glove, -.4, .25, s=1.25), at(baseball, .55, -.35, s=1.2), at(baseball, 1.15, -.05, s=1.2))
scene_of('dunk-calculator', at(hoop, -.15, .3, s=1.1), at(basketball, .55, -.55, s=.75), at(person, -1.0, -.4, s=.75, c=ORANGE))
scene_of('bpm-calculator', at(metronome, -.45, .2, s=1.2), at(note, .65, .1, s=1.0), at(stopwatch, 1.0, -.6, s=.65))


@scene('pool-shock-calculator')
def _():
    pool(-.2, .4, s=1.0)
    lathe([(0, .02), (.3, .02), (.38, .55), (.41, .55), (.41, .59), (.35, .57), (.27, .07), (0, .07)], plastic(ORANGE), 1.0, -.55)
    heap(1.0, -.55, .4, .32, .22, '#F7FAFC', grain=.05)
    test_tubes(.05, -.85, s=.5, colours=(YELLOW, PINK), levels=(.6, .6))


@scene('pool-table-room-size-calculator')
def _():
    room(0, .15, s=1.15)
    with group(0, .15, .08):
        for x in (-.8, .8):
            for y in (-.36, .36):
                box(x, y, .22, .16, .16, .44, wood(), .02)
        box(0, 0, .55, 2.0, 1.1, .22, wood('#7A4A2A', '#5B351C'), .04)
        box(0, 0, .655, 1.76, .86, .03, tex('#1F9A55', '#198A4B', 1, 20, .3, 80), .005)
        for x in (-.88, 0, .88):
            for y in (-.44, .44):
                cyl(x, y, .665, .07, .02, plastic('#15181A'), 0)
        for i, (x, y) in enumerate(((.4, 0), (.52, .07), (.52, -.07), (.64, 0), (.64, .14), (.64, -.14))):
            ball(x, y, .72, .062, plastic(COLOURS[i], .1))
        ball(-.45, 0, .72, .062, plastic(WHITE, .1))
        tube([(-1.25, -.1, .98), (-.53, -.01, .74)], .022, wood())


scene_of('erg-calculator', at(rower, 0, .1, s=1.2))
scene_of('goals-against-average-calculator', at(hockey_goal, -.1, .4, s=1.1), at(hockey_stick, .55, -.45, s=.85), at(puck, -.45, -.55), at(puck, .0, -.75))
scene_of('golf-handicap-calculator', at(golf, -.25, .2, s=1.15), at(report, 1.0, -.25, s=.8))


@scene('heptathlon-calculator')
def _():
    track(0, .3, s=.95)
    hurdle(-.35, .3, z=.08, s=1.0)
    ball(.55, -.75, .2, .2, steel())
    tube([(-1.35, -.75, .05), (.1, -.95, .05)], .03, plastic(ORANGE))
    podium(1.15, .55, z=.08, s=.5)


scene_of('magic-number-calculator', at(scoreboard, -.35, .35, s=1.1), at(trophy, .95, -.2, s=.8))
scene_of('net-run-rate-calculator', at(cricket_bat, -.6, .1, s=1.15), at(cricket_ball, .1, -.55, s=1.1), at(scoreboard, .75, .5, s=.9))
scene_of('passer-rating-calculator', at(lawn, 0, .2, s=1.0), at(football, 0, .15, z=.55, s=1.35))
scene_of('wilks-calculator', at(barbell, -.1, .15, s=1.1), at(bathroom_scale, .75, -.8, s=.6))
scene_of('triathlon-calculator', at(bike, .05, .5, s=.9), at(goggles, -.95, -.45, s=.8), at(sneaker, .85, -.55, s=.7, c=ORANGE))
scene_of('draw-length-calculator', at(bow, -.25, .2, s=1.15), at(target, 1.05, .1, s=.65), at(tape, .35, -.8, s=.7))


@scene('helium-balloon-calculator')
def _():
    gift(0, .1, z=.05, s=.75)
    for i, (x, y, z) in enumerate(((-.65, .1, 1.75), (.65, .1, 1.75), (0, .35, 2.05), (-.3, -.25, 1.6), (.35, -.3, 1.55))):
        ball(x, y, z, .34, plastic(COLOURS[i], .12), (1, 1, 1.2))
        tube([(x, y, z - .4), (x * .3, .1, .8)], .01, plastic(DARK))


scene_of('guitar-string-tension-calculator', at(headstock, -.1, .15, s=1.2), at(gauge, 1.15, -.45, s=.55, needle=30))
scene_of('fret-calculator', at(guitar_neck, -.05, .25, s=1.15), at(ruler, .05, -.55, l=2.7, w=.35))


@scene('music-interval-calculator')
def _():
    piano_keys(0, .2, s=1.2, pressed=(1, 5))
    note(-.75, .75, z=.35, s=.75, c=GREEN)
    note(.65, .75, z=.5, s=.75, c=ORANGE)


# ---------- Seasons and travel ----------
@scene('sea-temperature-by-month')
def _():
    sea(-.1, .3, s=.85)
    thermometer(-.35, .0, z=.1, s=1.1, c=BLUE)
    sun(1.15, .85, z=.9, s=.65)
    calendar(1.0, -.6, s=.7, marks=((0, 0), (1, 1), (2, 2)))


scene_of('school-holidays-by-country', at(backpack, -.75, .3, s=1.1), at(calendar, .5, .35, s=1.05, marks=((1, 0), (1, 1), (1, 2), (1, 3))), at(globe, 1.1, -.55, s=.55))


@scene('aurora-viewing-planner')
def _():
    cabin(-.35, -.1, s=.85)
    pine(.85, .1, s=.8)
    pine(1.3, -.15, s=.65, seed=3)
    for y, c, k in ((.9, '#38D68A', 1.0), (1.15, '#7D6BE0', 1.15)):
        n = 40
        p = [(-1.6 + 3.2 * i / n, y + .16 * math.sin(i * .45 + k)) for i in range(n + 1)]
        for i in range(n):
            x0, y0 = p[i]
            x1, y1 = p[i + 1]
            h = (.9 + .25 * math.sin(i * .5)) * k
            box((x0 + x1) / 2, (y0 + y1) / 2, 1.15 + h / 2, math.dist(p[i], p[i + 1]) + .01, .03, h, liquid(c), 0, (0, 0, math.degrees(math.atan2(y1 - y0, x1 - x0))))
    compass_rose(.75, -.85, s=.55)
