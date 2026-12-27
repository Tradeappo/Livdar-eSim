"""Unit converters, time and dates, and everyday money: one composition per tool."""
from props_measure import *
from kit import _shade
from scenes import scene
from scenes_travel import on_balance


def scene_of(slug, *things):
    """A scene made only of props: (prop, x, y, options)."""
    @scene(slug)
    def _():
        for f, x, y, o in things:
            f(x, y, **o)


def at(f, x, y, **o):
    return f, x, y, o


# ---------- Length ----------
scene_of('cm-to-inches', at(folding_ruler, -.35, .45, s=1.05), at(soft_tape, .35, -.55, s=1.0))
scene_of('feet-to-meters', at(mountains, 0, .4, s=1.0, path=True), at(height_chart, 1.25, -.6, s=.85))
scene_of('cm-to-feet', at(height_chart, -.45, .2, s=1.15), at(person, .65, -.2, h=1.0, s=1.75))
scene_of('feet-to-cm', at(height_chart, .35, .2, s=1.15), at(person, -.65, -.1, h=1.0, s=1.25, c=ORANGE), at(tape, 1.05, -.75, s=.7))
scene_of('inches-to-mm', at(ruler, 0, .05, l=3.0, w=1.0), at(bolt_screw, .05, .02, z=.06, s=1.25))
scene_of('feet-to-inches', at(folding_ruler, 0, 0, s=1.3), at(pencil, .15, -.75, rz=-8, l=1.8))
scene_of('meters-to-yards', at(track, 0, 0, l=3.4), at(flag, .9, .1, h=1.7, z=.05), at(tape, -.75, -.55, s=.8))
scene_of('feet-to-miles', at(ground, 0, .2, w=3.8, h=.7), at(road_sign, .35, -.2, z=.45, s=.95), at(sneaker, -.75, -.95, s=.6, c=BLUE))
scene_of('feet-to-yards', at(reel, -.1, .2, s=1.0), at(ruler, .05, -1.15, l=2.9, w=.3))
scene_of('inches-to-meters', at(sofa, 0, .25, s=1.15), at(tape, 1.0, -.75, s=.95, l=2.2))
scene_of('meters-to-miles', at(track, -.1, .15, l=3.6, lanes=4), at(sneaker, -.35, -.25, z=.08, s=.85, c=ORANGE), at(stopwatch, 1.1, -.75, s=.6))
scene_of('miles-to-yards', at(road, 0, .2, l=3.8, w=1.5), at(road_sign, -.6, -.95, s=1.05, arrow_mark=False), at(car, .55, .2, z=.07, s=.7, c=BLUE))
scene_of('inches-to-yards', at(reel, -.15, .3, c='#E58BA0', s=.95), at(soft_tape, .75, -.9, s=.7), at(scissors, -1.0, -1.1, s=.7, rz=20))
scene_of('feet-to-km', at(mountains, 0, .3, s=1.05), at(airliner, .1, -.55, z=2.05, s=.85, lean=-10, tilt=12))
scene_of('mils-to-mm', at(caliper, -.05, -.65, s=1.05), at(reel, .1, .45, c='#A9D8EA', s=.85))
scene_of('cm-to-mm', at(ruler, 0, .1, l=3.2, w=.75), at(bolt_screw, .45, -.85, s=.85), at(caliper, -.05, .75, s=.9))
scene_of('nautical-miles-to-km', at(sea, 0, 0, w=4.2, d=2.4), at(cruise_ship, .1, .3, z=.2, s=.85), at(sailboat, -1.15, -.75, z=.25, s=.6))
scene_of('nanometers-to-meters', at(prism, -.1, .35, s=1.2), at(ruler, .1, -.85, l=3.0, w=.4))
scene_of('length-converter', at(folding_ruler, -.5, .5, s=1.0), at(tape, .55, -.35, s=1.15, l=1.9), at(pencil, -.55, -.85, rz=12))
scene_of('steps-to-miles-converter', at(sneaker, -.35, .35, s=1.05), at(sneaker, .25, -.55, s=1.05))
scene_of('hat-size-calculator', at(hat, -.1, .25, s=1.25), at(soft_tape, .55, -.95, s=.85))
scene_of('glove-size-chart', at(glove, -.55, .25, s=1.25), at(glove, .55, .35, s=1.25, c=ORANGE), at(soft_tape, .1, -.8, s=.9))


@scene('feet-to-mm')
def _():
    for i in range(3):
        box(0, .55, .12 + i * .2, 3.2, .42, .18, planks('#D8A564', '#B9824A'), .02)
    tape(.85, -.35, s=1.15, l=2.0)
    pencil(-.85, -.6, rz=14)


@scene('dm-to-meters')
def _():
    for i in range(10):
        up = i == 6
        box(-1.55 + i * .345, 0, .2 + (.55 if up else 0), .33, .42, .36, plastic(GREEN if up else ('#F3D9A4', '#E3BE7C')[i % 2]), .035)
    folding_ruler(.1, .85, s=.95)
    ruler(0, -.65, l=3.3, w=.4)


# ---------- Area ----------
scene_of('hectares-to-square-meters', at(field, 0, 0, s=1.0, grid=True), at(flag, .0, .0, z=.15, h=1.3))
scene_of('acres-to-hectares', at(field, 0, 0, s=1.0), at(tree, -.95, .45, z=.12, s=.85), at(tree, -.55, -.35, z=.12, s=.65, seed=3))
scene_of('square-feet-to-acres', at(field, 0, 0, s=1.05), at(house, -.72, .05, z=.12, s=.5, garden=False))


@scene('square-feet-to-square-meters')
def _():
    with group(z=.35, rot=(26, 0, 0)):
        notebook_plan(rz=-6, s=1.1)
    tape(1.0, -1.0, s=.85, l=1.9)


@scene('square-feet-to-square-yards')
def _():
    with group(z=.3, rot=(20, 0, 0)):
        tiles(0, 0, n=4, m=3)
    reel(.1, .1, z=.75, c='#D8735C', s=.75)
    tape(1.15, -1.1, s=.7)


@scene('square-miles-to-square-km')
def _():
    city_map(-.05, .3, s=1.35, route=False)
    skyline(-.55, -.55, s=.55)
    pin(.75, -.25, z=.75, s=.62)


# ---------- Weight ----------
scene_of('grams-to-ounces', at(kitchen_scale, 0, 0, s=1.15), at(butter, 0, 0, z=1.55, s=1.0))
scene_of('grams-to-pounds', at(kitchen_scale, 0, 0, s=1.1, c=ORANGE), at(flour_bag, 0, 0, z=1.48, s=1.0))
scene_of('grams-to-kg', at(digital_scale, 0, 0, s=1.35), at(flour_bag, -.1, .2, z=.4, s=1.25))
scene_of('pounds-to-grams', at(digital_scale, 0, 0, s=1.35), at(butter, 0, .2, z=.4, s=1.15))
scene_of('kg-to-ounces', at(kitchen_scale, 0, 0, s=1.1, c=BLUE), at(carton, 0, 0, z=1.47, s=1.0))
scene_of('kg-to-stone', at(bathroom_scale, 0, 0, s=1.35), at(sneaker, -.75, -1.35, s=.6))
scene_of('pounds-to-stone', at(bathroom_scale, -.1, .1, s=1.25, c='#BFE3CC'), at(folded, 1.0, 1.1, s=.6))
scene_of('kg-to-newtons', at(spring_scale, 0, 0, z=1.35, s=1.05), at(sack, 0, 0, s=1.15))
scene_of('pounds-to-tons', at(barrel_scale, -.1, 0, s=1.25), at(pickup, -.15, -.05, z=.29, s=.82))
scene_of('kg-to-tonnes', at(barrel_scale, 0, 0, s=1.1), at(drum, -.7, .05, z=.25, s=.72), at(drum, .25, .15, z=.25, s=.72, c=BLUE), at(carton, -.15, -.45, z=.25, s=.6))
scene_of('tons-to-metric-tons', at(container, 0, 0, s=1.05), at(crane_hook, 0, 0, z=1.35, s=.95))
scene_of('decagrams-to-grams', at(kitchen_scale, 0, 0, s=1.1, bowl=True), at(apple, -.28, 0, z=1.55, s=.5), at(apple, .3, .1, z=1.55, s=.5, c='#7DB843'), at(price_tag, 1.15, -.55, s=.55))
scene_of('grams-to-cups-converter', at(kitchen_scale, -.75, .25, s=1.0), at(measuring_cup, .75, -.35, s=1.25, level=.8, fill='#FFF9EA'))
scene_of('gallons-to-pounds', at(digital_scale, 0, 0, s=1.45), at(gallon_jug, -.1, .2, z=.42, s=1.2))
scene_of('mg-to-ounces', at(spice_jar, -.85, .1, s=1.35), at(digital_scale, .45, -.1, s=1.0), at(spice_jar, .45, .06, z=.3, s=.75, fill='#8FA64B'))
scene_of('pounds-to-ounces', at(luggage_scale, 0, 0, z=1.6, s=1.1), at(carton, 0, 0, s=1.45))


@scene('pounds-to-newtons')
def _():
    spring_scale(-.1, 0, z=1.2, s=1.15)
    briefcase(-.1, 0, s=.85)
    arrow([(1.05, 0, 1.9), (1.05, 0, .5)], .1, plastic(GREEN), 2.4)


@scene('mg-to-lbs')
def _():
    bathroom_scale(-.1, .3, s=1.2, c='#F7D9B8')
    pills(.75, -.95, s=1.1)


@scene('grams-to-mg')
def _():
    digital_scale(0, 0, s=1.4)
    pills(0, .2, z=.42, s=1.35)


@scene('mg-to-mcg')
def _():
    digital_scale(-.35, .1, s=1.15)
    lathe([(0, .3), (.25, .31), (.42, .44), (.4, .44), (.24, .34), (0, .33)], steel(), -.35, .28, .05)
    heap(-.35, .28, .4, .24, .14, '#FBFAF5', grain=.03, n=60)
    for i, k in enumerate((1.0, .74, .52)):
        weight(.95 + i * .42 - .1, -.5 + i * .16, s=k * .8)


# ---------- Volume: kitchen ----------
scene_of('liters-to-gallons', at(jerry_can, -.65, .25, s=1.2), at(jug, .75, -.3, s=1.0))
scene_of('liters-to-ounces', at(water_bottle, -.65, .15, s=1.25), at(jug, .55, -.2, s=1.05, level=.45))
scene_of('ml-to-oz', at(travel_bottle, -.7, -.1, s=1.25), at(jug, .55, .1, s=1.15, fill='#8FD3AE', level=.4))
scene_of('oz-to-cups', at(measuring_cup, -.1, 0, s=1.9, level=.62, fill=WATER))
scene_of('liters-to-quarts', at(milk_carton, -.6, .2, s=1.25), at(water_bottle, .6, -.2, s=1.2))
scene_of('cups-to-quarts', at(measuring_cup, .65, -.45, s=1.2, fill=SOUP), at(mason_jar, -.5, .3, s=1.45))
scene_of('gallons-to-quarts', at(gallon_jug, -.85, .4, s=1.25), at(milk_carton, .15, -.1, s=.8), at(milk_carton, .8, -.3, s=.8, c=BLUE))
scene_of('cups-to-tablespoons', at(measuring_cup, -.35, .35, s=1.4, fill='#FFF9EA'), at(spoons, .45, -.75, n=3, s=1.1))
scene_of('gallons-to-ounces', at(gallon_jug, -.75, .4, s=1.3), at(drink_can, .25, -.05, s=.95), at(drink_can, .85, -.25, s=.95, c=BLUE), at(drink_can, .35, -.75, s=.95, c=ORANGE))
scene_of('ounces-to-tablespoons', at(jigger, -.45, .3, s=1.5), at(spoons, .45, -.6, n=1, s=1.35), at(shot_glass, .75, .3, s=1.0))
scene_of('cups-to-ml', at(measuring_cup, .5, -.35, s=1.35, level=.8), at(milk_carton, -.65, .3, s=1.25, c=BLUE))
scene_of('cups-to-liters', at(jug, -.45, .25, s=1.25, fill=JUICE, level=.7), at(measuring_cup, .85, -.45, s=1.05, fill=JUICE))
scene_of('gallons-to-pints', at(keg, -.75, .4, s=1.1), at(pint, .3, -.2, s=1.1), at(pint, .95, -.4, s=1.1))
scene_of('gallons-to-ml', at(gallon_jug, -.55, .3, s=1.3, c=ORANGE), at(beaker, .7, -.35, s=1.05, fill='#F6C98A', level=.45))
scene_of('ounces-to-quarts', at(jigger, .7, -.4, s=1.05), at(jug, -.4, .25, s=1.25, fill=OIL, level=.8))
scene_of('ounces-to-pints', at(pint, -.45, .15, s=1.55), at(shot_glass, .55, -.35, s=1.1), at(shot_glass, 1.05, .1, s=1.1))
scene_of('cups-to-gallons', at(punch_bowl, -.15, .35, s=1.15), at(measuring_cup, .55, -.95, s=.85, fill='#E5533D'))
scene_of('ounces-to-teaspoons', at(travel_bottle, -.55, .3, s=1.25, c='#5B3A25', cap=GREEN), at(spoons, .45, -.55, n=3, s=1.15, fill='#5B3A25'))
scene_of('cups-to-teaspoons', at(measuring_cup, -.45, .35, s=1.3, fill='#FBE3C4'), at(spice_jar, .75, .2, s=1.15), at(spoons, .35, -.85, n=1, s=1.1, fill='#C8472B'))
scene_of('cups-to-pints', at(ice_cream_tub, -.5, .3, s=1.45), at(measuring_cup, .8, -.4, s=1.05, metal=True, fill='#F8C9D2'))
scene_of('cl-to-liters', at(bottle, -.45, .3, s=1.6), at(shot_glass, .35, -.45, s=1.15), at(shot_glass, .95, -.2, s=1.15))
scene_of('liters-to-ml', at(water_bottle, -.45, .3, s=1.5), at(travel_bottle, .55, -.35, s=.95, c='#9AD0F0'))
scene_of('ml-to-quarts', at(mason_jar, -.55, .25, s=1.45, fill='#D9483A'), at(milk_carton, .6, -.1, s=1.15))
scene_of('tbsp-to-ml', at(spoons, -.1, -.35, n=4, s=1.4, fill=OIL), at(bottle, .45, .85, s=1.2, c='#C9A02C'))
scene_of('ml-to-teaspoons', at(cylinder, .55, .35, s=1.35), at(spoons, -.05, -.6, n=1, s=1.45, fill=GREEN))
scene_of('ml-to-pints', at(bottle, -.55, .3, s=1.45, c='#8A5423'), at(pint, .45, -.25, s=1.4))
scene_of('hectoliters-to-liters', at(keg, -.45, .3, s=1.4), at(pint, .7, -.35, s=1.15))
scene_of('fresh-to-dried-herbs-converter', at(plant, -.55, .25, h=1.2, leaves=8, s=1.4), at(spice_jar, .65, -.15, s=1.3, fill='#8FA64B'), at(spoons, .15, -.95, n=1, s=.95, fill='#8FA64B'))
scene_of('cc-to-ml', at(syringe, .1, -.65, s=1.25), at(measuring_cup, .3, .45, s=1.3, fill='#8FD3AE', level=.5))
scene_of('volume-converter', at(jug, -.95, .45, s=1.15), at(measuring_cup, .75, .0, s=1.1, fill=JUICE), at(spoons, .25, -1.0, n=3, s=.9))

# ---------- Volume: large ----------
scene_of('us-to-uk-gallons', at(jerry_can, -.6, .2, s=1.05), at(jerry_can, .7, -.1, s=1.3, c=RED))
scene_of('liters-to-cubic-meters', at(water_tote, 0, 0, s=1.3), at(water_bottle, 1.35, -.65, s=.6))
scene_of('gallons-to-cubic-meters', at(water_tote, -.25, .2, s=1.2, level=.85), at(gallon_jug, 1.05, -.55, s=.72))
scene_of('cubic-feet-to-gallons', at(hot_tub, 0, 0, s=1.2), at(gallon_jug, 1.25, -1.0, s=.65))
scene_of('barrels-to-liters', at(drum, -.6, .3, s=1.25), at(water_bottle, .4, -.1, s=.9, c='#4A4038'), at(water_bottle, .95, -.35, s=.9, c='#4A4038'))
scene_of('cubic-feet-to-cubic-yards', at(wheelbarrow, 0, .1, s=1.2))
scene_of('cubic-centimeters-to-liters', at(engine, -.15, .15, s=1.3), at(jug, 1.25, -.65, s=.65, fill=OIL))


@scene('cubic-inches-to-gallons')
def _():
    gallon_jug(-.55, .3, s=1.4)
    for i, (x, y, z) in enumerate(((.45, -.3, 0), (.95, -.35, 0), (.7, -.32, .46), (.55, -.85, 0))):
        box(x, y, .23 + z, .44, .44, .44, plastic((GREEN, BLUE, ORANGE, YELLOW)[i]), .04, (0, 0, i * 7))


# ---------- Speed ----------
scene_of('kph-to-mph', at(gauge, -.05, .3, s=1.35, needle=48), at(car, .45, -.75, s=.6))
scene_of('kmh-to-knots', at(sea, 0, .1, w=3.8, d=2.0), at(sailboat, -.35, .05, z=.25, s=.95), at(windsock, 1.35, -.65, s=.85))
scene_of('knots-to-mph', at(sea, 0, .2, w=4.0, d=2.0), at(motorboat, -.05, .2, z=.28, s=1.05), at(gauge, 1.15, -.95, s=.55))
scene_of('kmh-to-ms', at(windsock, .75, .2, s=1.05), at(road_sign, -.65, -.1, s=1.05))
scene_of('mph-to-ms', at(bike, -.1, .3, s=1.05), at(gauge, .95, -.8, s=.62, needle=30))
scene_of('mph-to-km-per-second', at(rocket, -.35, .2, z=.3, s=1.2), at(gauge, .8, -.4, s=.8, needle=75))
scene_of('speed-distance-time-calculator', at(gauge, -.75, .55, s=.95), at(clock, .8, .35, r=.8, h=60, m=0), at(car, .1, -.65, s=.8))
scene_of('pace-calculator', at(track, 0, 0, l=3.4), at(sneaker, -.35, -.1, z=.08, s=1.0), at(stopwatch, .95, -.7, s=.8))

# ---------- Pressure, force, power, heat ----------
scene_of('psi-to-bar', at(tyre, -.35, .3, s=1.25), at(dial, .8, -.45, s=.95))
scene_of('kpa-to-psi', at(dial, -.65, -.05, s=1.25, needle=70), at(tyre, .7, .35, s=1.05, c=RED))
scene_of('mmhg-to-atm', at(dial, .5, -.2, s=1.15, needle=10), at(cylinder, -.55, .25, s=1.35, fill='#C9CFD4', level=.75))
scene_of('torr-to-atm', at(flask, -.45, .25, s=1.35), at(dial, .65, -.35, s=.95, needle=-70))
scene_of('foot-pounds-to-newton-meters', at(tyre, -.55, .45, s=1.2), at(torque_wrench, -.35, -.55, s=.95))
scene_of('inch-pounds-to-newton-meters', at(torque_wrench, -.85, -.1, s=1.15), at(bolt_screw, .35, -.9, s=.85))
scene_of('hp-to-kw', at(engine, -.2, .25, s=1.3), at(dial, 1.05, -.65, s=.75))
scene_of('fahrenheit-to-kelvin', at(thermometer, -.4, .1, s=1.25, c=RED, level=.8), at(thermometer, .55, -.15, s=1.25, c=BLUE, level=.3))
scene_of('celsius-to-kelvin', at(flask, .55, -.2, s=1.2), at(thermometer, -.5, .2, s=1.2, level=.45, c=BLUE))
scene_of('rpm-converter', at(motor, 0, .1, s=1.4))
scene_of('frequency-converter', at(radio, -.45, .4, s=1.2), at(tuning_fork, .95, -.35, s=.95))
scene_of('electric-current-converter', at(multimeter, -.35, .1, s=1.25), at(bulb, .95, .2, s=.75))
scene_of('electric-charge-converter', at(battery_cell, -.55, .15, s=1.35), at(phone, .55, .05, s=1.05, screen='#D9F5E4'), at(bolt, .55, -.12, z=.45, s=.65))
scene_of('voltage-unit-converter', at(pylon, .45, .4, s=1.15), at(battery_cell, -.55, -.35, s=.95), at(bolt, 1.25, -.45, z=.05, s=.75))
scene_of('light-units-converter', at(lamp, -.2, .3, s=1.2), at(sheet, .35, -.2, s=.62, stand=-62))
scene_of('unit-converter', at(ruler, -.05, -.85, l=2.6, w=.4), at(digital_scale, -.55, .35, s=.95), at(thermometer, .85, .3, s=.95, c=RED), at(measuring_cup, -.55, .45, z=.29, s=.8, fill=WATER))


@scene('mpa-to-psi')
def _():
    cyl(-.45, .15, .85, .52, 1.7, stone('#BDB9B0'), .03)
    dial(.7, -.35, s=1.1, needle=95)


@scene('bar-to-atm')
def _():
    scuba_tank(-.1, 0, s=1.3)
    for x, z, r in ((.75, .6, .13), (.95, 1.05, .1), (.8, 1.5, .16), (1.1, 1.95, .12), (.85, 2.3, .08)):
        ball(x, -.2, z, r, film('#8FD6F2', .55))


@scene('data-transfer-rate-converter')
def _():
    router(-.45, .3, s=1.2)
    phone(1.0, -.35, s=.95)
    signal(-.45, .1, 1.45, s=1.3)
    for i in range(3):
        arrow([(.75 + i * .24, -.5, 1.2 - .1 * i), (.75 + i * .24, -.5, .55 + .1 * i)], .045, plastic((GREEN, BLUE, GREEN)[i]))


# ---------- Time and dates ----------
scene_of('week-number', at(calendar, 0, 0, s=1.5, marks=((1, 0), (1, 1), (1, 2), (1, 3))))
scene_of('prorated-rent-calculator', at(house, -.45, .05, s=.9), at(calendar, 1.1, -.65, s=.78, marks=((0, 0), (0, 1), (0, 2), (0, 3), (1, 0), (1, 1))))
scene_of('time-calculator', at(hourglass, -.75, .3, s=1.45), at(hourglass, .85, .1, s=1.45), at(plus, .1, -.65, s=.85))
scene_of('weeks-in-a-year', at(calendar, -.55, .7, s=1.15, c=BLUE), at(calendar, 0, .25, s=1.15, c=ORANGE), at(calendar, .55, -.2, s=1.15, marks=((1, 0), (1, 1), (1, 2), (1, 3))))
scene_of('time-unit-converter', at(clock, -.4, .35, r=1.05, h=-60, m=0), at(hourglass, .8, -.4, s=1.15))
scene_of('hijri-date-converter', at(calendar, -.15, .2, s=1.35, marks=((0, 1), (2, 2))), at(moon, .95, -.35, z=1.35, r=.5))
scene_of('holiday-entitlement-calculator', at(calendar, -.35, .4, s=1.3, ring=(1, 1), marks=((1, 1), (1, 2), (1, 3))), at(suitcase, .85, -.35, s=.85, c=ORANGE))
scene_of('retirement-age-calculator', at(calendar, -.15, .4, s=1.35, ring=(1, 2), marks=((1, 2),)), at(glasses, .35, -.7, s=.95))
scene_of('dog-age-calculator', at(dog, -.45, .1, s=1.15), at(cake, .95, -.3, s=.75))
scene_of('golden-hour-calculator', at(sun, .65, .75, r=.62, z0=1.0), at(camera_tripod, -.3, -.15, s=1.15))
scene_of('daylight-saving-time-dates', at(clock, -.25, .35, r=1.05, h=60, m=0), at(calendar, .95, -.45, s=.75, marks=((0, 3),)))
scene_of('school-year-by-birthday-calculator', at(backpack, -.45, .2, s=1.05, c=BLUE), at(calendar, .85, -.3, s=.95, ring=(1, 1), marks=((1, 1),)))
scene_of('decimal-hours-converter', at(clock, -.35, .35, r=1.05, h=0, m=90, sector=(0, 90)), at(punch_card, .9, -.4, s=.95))
scene_of('commute-time-value-calculator', at(train, -.15, .45, s=1.05), at(stopwatch, .85, -.7, s=.8), at(stack, -.55, -.75, n=4, r=.34))


@scene('japanese-era-converter')
def _():
    calendar(-.45, .4, s=1.25, c=RED, marks=((1, 1),))
    box(.75, -.45, .09, .95, .62, .18, stone('#4A4E53'), .05)
    box(.68, -.45, .185, .6, .42, .02, liquid('#15181B'), .01)
    with group(1.15, -.55, .22, (0, 62, 20)):
        cyl(0, 0, .75, .05, 1.1, wood('#C98F55', '#9A6433'), .01)
        lathe(smooth([(.005, -.12), (.07, .05), (.055, .22), (0, .24)], 5, False), rubber('#1E2225'))


@scene('moon-phase')
def _():
    night, light = tex('#5B6573', '#3D4653', .9, 5, .5, 14), tex('#F9E8B4', '#E2C67E', .85, 4, .7, 9)
    for i, k in enumerate((-1.7, -.6, .62, 1.75)):
        r = .52 if i != 2 else .62
        ball(k, i * -.12, 1.0 + .22 * math.sin(i), r, light if i == 2 else night)
        if i != 2:
            s = 1 if i < 2 else -1
            w = (.42, 1.0, 1.0)[i if i < 2 else 2]
            half(k, i * -.12, 1.0 + .22 * math.sin(i), r * 1.012, light, s, w)
    for x, z in ((-1.2, 1.75), (.0, 1.85), (1.2, 1.85), (-1.15, .4), (1.25, .35)):
        star(x, .1, z=z, r=.12)


@scene('military-time-converter')
def _():
    clock(0, .1, r=1.25, h=60, m=0, inner=True)
    sun(-1.15, -.35, r=.27, z0=.55)
    moon(1.05, -.4, z=.25, r=.33)


@scene('lunar-calendar-converter')
def _():
    calendar(0, .25, s=1.25, c=RED, marks=((1, 1),))
    sun(-1.05, -.25, r=.36, z0=1.95)
    ball(1.05, -.25, 1.95, .42, tex('#F9E8B4', '#DDBF76', .85, 4, .8, 9))


@scene('chinese-zodiac-calculator')
def _():
    lantern(-.85, -.1, s=1.35)
    with group(.65, .4, 1.15):
        for i in range(12):
            shape([(0, 0)] + circle(1.05, 0, 0, 8, i * 30 + 1.5, i * 30 + 28.5), .16, plastic((RED, '#F6C453')[i % 2]), .025)
        disc(0, -.1, 0, .36, .12, coin_gold(), .03)
        star(0, -.17, z=-.2, r=.2)


@scene('sleep-cycle-calculator')
def _():
    m = tex('#DCEBF7', '#B9D2E6', .9, 4, .3)
    ball(0, .1, .3, 1, m, (1.35, .8, .32))
    for s in (-1, 1):
        for t in (-1, 1):
            ball(s * 1.05, .1 + t * .5, .28, .18, m)
    moon(.55, .1, z=.55, r=.62)
    clock(-.6, -.1, z=.5, r=.52, h=-60, m=0, bells=True)


@scene('prayer-times-calculator')
def _():
    wall, dome, gold = tex('#F4E7CF', '#DCC8A4', .75, 3, .3, 40), plastic(GREEN, .25), coin_gold()
    box(0, 0, .06, 3.2, 1.7, .12, stone(), .03)
    box(0, .1, .62, 1.7, 1.1, 1.0, wall, .02)
    cyl(0, .1, 1.2, .56, .22, wall, .02)
    lathe(smooth([(.58, 1.3), (.66, 1.5), (.56, 1.85), (.25, 2.12), (.01, 2.26)], 6, False), dome, 0, .1)
    tube([(0, .1, 2.22), (0, .1, 2.42)], .025, gold)
    moon(0, .1, z=2.4, r=.13)
    for i in range(3):
        x = (i - 1) * .52
        shape([(-.17, 0), (.17, 0), (.17, .42), (.1, .56), (0, .64), (-.1, .56), (-.17, .42)], .06, pane('#3F6E8C') if i != 1 else wood(), .01, x=x, y=-.46, z=.14)
    for s in (-1, 1):
        cyl(s * 1.25, .1, 1.05, .15, 1.9, wall, .02)
        cyl(s * 1.25, .1, 1.72, .25, .08, wall, .02)
        cyl(s * 1.25, .1, 2.1, .11, .3, wall, .01)
        cyl(s * 1.25, .1, 2.4, .15, .34, dome, .01, r2=.01)
        ball(s * 1.25, .1, 2.6, .035, gold)


# ---------- Money ----------
scene_of('roi-calculator', at(line_chart, .4, .65, s=1.1), at(stack, -.8, -.3, n=5, r=.45), at(plant, -.8, -.3, z=.6, h=.85, leaves=4, s=1.2))
scene_of('rmd-calculator', at(calendar, .85, .65, s=1.05, marks=((2, 3),)), at(piggy, -.45, 0, s=1.1), at(stack, .55, -.75, n=3, r=.34), at(coin, 1.2, -.75, r=.34))
scene_of('part-time-salary-calculator', at(calendar, -.35, .4, s=1.35, marks=((0, 0), (0, 1), (0, 2), (1, 0), (1, 1), (1, 2))), at(stack, .55, -.6, n=5, r=.4), at(stack, 1.25, -.5, n=2, r=.4))
scene_of('ev-trip-charging-cost-calculator', at(road, 0, .1, l=4.0, w=1.5), at(car, -.25, .1, z=.07, s=.85, c=GREEN), at(charging_post, 1.45, 1.1, s=.95), at(stack, .75, -1.05, n=4, r=.34), at(coin, -.1, -1.15, r=.34))
scene_of('international-grade-converter', at(report, -.65, .5, s=.95), at(report, .75, .2, s=.95, circles=True, ring=GREEN), at(grad_cap, -.35, -.65, s=.85))
scene_of('tesouro-direto-calculator', at(sheet, -.45, .6, s=1.05, seal=True), at(hourglass, 1.0, .35, s=1.0), at(stack, -.75, -.55, n=2, r=.38), at(stack, .05, -.65, n=4, r=.38), at(stack, .85, -.75, n=6, r=.38))
scene_of('poupanca-calculator', at(calendar, .95, .7, s=1.05, ring=(1, 2), marks=((1, 2),)), at(piggy, -.45, .05, s=1.1), at(stack, .5, -.65, n=2, r=.34), at(stack, 1.2, -.6, n=4, r=.34))
scene_of('late-payment-interest-calculator', at(sheet, -.55, .5, s=1.15, head=RED), at(calendar, .75, .35, s=.95, marks=((0, 0), (0, 1), (0, 2), (0, 3), (1, 0)), c=RED), at(stack, -.35, -.65, n=2, r=.36), at(stack, .4, -.75, n=4, r=.36))
scene_of('stamp-duty-calculator', at(house, -.35, .25, s=.92), at(stamp, 1.0, -.55, s=1.15), at(sheet, .35, -1.0, s=.5, stand=-60))
scene_of('take-home-pay-calculator', at(receipt, -.55, .45, s=1.25), at(wallet, .45, -.1, s=1.05), at(stack, -.35, -.7, n=3, r=.36))
scene_of('kids-clothing-size-chart', at(height_chart, -.85, .3, s=1.1), at(shirt, .45, .15, s=1.05, c='#8CC7E8'), at(folded, .65, -.75, s=.6))
scene_of('unit-price-calculator', at(flour_bag, -.65, .15, s=.95), at(flour_bag, .45, .25, s=1.5), at(check, 1.15, -.5, s=.72))


@scene('apr-apy-calculator')
def _():
    for x, h, y, c in ((-.65, 1.25, .1, BLUE), (.55, 1.65, -.1, GREEN)):
        shape(rounded(1.02, h, .1, 0, h / 2), .1, plastic(c, .3), .03, x=x, y=y)
        percent(x, y - .1, z=h / 2 - .36, s=.44, c=WHITE)
    up_arrow(1.45, -.25, h=1.9, w=.75)


@scene('net-worth-calculator')
def _():
    on_balance(lambda: (house(-.1, .05, s=.4, garden=False), stack(.42, -.12, n=4, r=.15)), lambda: card(0, 0, z=.03, s=.66, lean=-6, c=RED), .1, -.1)


@scene('emergency-fund-calculator')
def _():
    calendar(.75, .65, s=1.1, marks=((0, 0), (0, 1), (0, 2), (0, 3), (1, 0), (1, 1)))
    jar(-.5, 0, layers=7, s=1.0)
    stack(.75, -.75, n=3, r=.36)


@scene('meeting-cost-calculator')
def _():
    cyl(0, 0, .72, 1.05, .1, wood('#B9793F', '#83502A'), .03)
    cyl(0, 0, .36, .12, .66, steel(), .01)
    cyl(0, 0, .04, .5, .07, steel(), .02)
    for i in range(6):
        a = math.radians(i * 60 + 10)
        with group(1.42 * math.cos(a), 1.2 * math.sin(a), 0, (0, 0, math.degrees(a) - 90)):
            box(0, 0, .45, .5, .5, .1, tex(GREEN if i % 2 else BLUE, None, .8, 6, .3, 60), .04)
            box(0, .24, .82, .5, .09, .6, tex(GREEN if i % 2 else BLUE, None, .8, 6, .3, 60), .04)
            cyl(0, 0, .22, .04, .42, steel(), .005)
            cyl(0, 0, .03, .24, .05, steel(), .015)
    stack(-.2, 0, z=.77, n=5, r=.26)
    stack(.32, -.25, z=.77, n=3, r=.26)


@scene('language-learning-hours-calculator')
def _():
    cover = plastic(GREEN)
    for s in (-1, 1):
        with group(0, 0, .1, (0, s * -8, 0)):
            box(s * .82, 0, 0, 1.62, 1.35, .06, cover, .02)
            box(s * .78, 0, .1, 1.5, 1.25, .15, paper(), .03)
            for i in range(5):
                box(s * .78, -.42 + i * .2, .18, 1.1 - .2 * (i % 2), .045, .01, tex('#A9B0B6'), .002)
    for x, z, c, s in ((-.45, 1.35, GREEN, -1), (.65, 1.75, '#9AA3AA', 1)):
        shape(rounded(1.15, .72, .22, x, z), .18, plastic(c), .05, y=.2)
        shape([(x + s * .1, z - .3), (x + s * .4, z - .3), (x + s * .42, z - .62)][::-s], .14, plastic(c), .03, y=.2)
        for i in range(3):
            ball(x - .27 + i * .27, .08, z, .07, plastic(WHITE))
    hourglass(1.35, -.95, s=.75)


@scene('wallpaper-calculator')
def _():
    for i, (c, k) in enumerate((('#F4E3C3', GREEN), ('#CFE6D8', DEEP), ('#F3C9B8', RED))):
        x = -.95 + i * .68
        h = 1.9 - i * .22
        cyl(x, .25 - i * .12, h / 2, .3, h, paper(c), .01)
        for r in (.1, .17, .24):
            torus(x, .25 - i * .12, h, r, .01, paper(_shade(c, .8)))
        for q in range(5):
            for a in (-130, -90, -50, -10):
                t = math.radians(a + (q % 2) * 20)
                ball(x + .3 * math.cos(t), .25 - i * .12 + .3 * math.sin(t), .2 + q * (h - .35) / 4, .05, plastic(k, .6), (1, 1, 1.3))
    tape(1.05, -.6, s=.95, l=1.4)
