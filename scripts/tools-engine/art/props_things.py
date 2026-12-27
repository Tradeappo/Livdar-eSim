"""Objects for sport, food, music, devices, animals and shops. See kit.py for the conventions."""
from props_science import *
from kit import _mesh, _shade


# ---------- Codes, games ----------
@prop
def qr_card(n=13, k=.105):
    """An invented square pattern that no scanner can read."""
    w = n * k
    box(0, 0, w / 2 + .15, w + .24, .06, w + .24, plastic('#FFFFFF'), .04)
    m, rnd = plastic(DARK), random.Random(11)
    for x, z in ((0, 0), (n - 5, n - 5), (0, n - 5)):
        shape([rounded(5 * k, 5 * k, .02, -w / 2 + (x + 2.5) * k, .15 + (z + 2.5) * k), rounded(3.2 * k, 3.2 * k, .02, -w / 2 + (x + 2.5) * k, .15 + (z + 2.5) * k)[::-1]], .02, m, .002, y=-.035)
        box(-w / 2 + (x + 2.5) * k, -.035, .15 + (z + 2.5) * k, 1.7 * k, .02, 1.7 * k, m, .002)
    for i in range(n):
        for j in range(n):
            if not ((i < 6 and (j < 6 or j > n - 7)) or (i > n - 7 and j > n - 7)) and rnd.random() < .48:
                box(-w / 2 + (i + .5) * k, -.035, .15 + (j + .5) * k, k * .96, .02, k * .96, m, .002)


@prop
def striped_label(w=1.0, h=.6):
    """A label with uneven stripes, facing the camera."""
    box(0, 0, h / 2, w, .03, h, plastic('#FFFFFF'), .01)
    rnd, x = random.Random(5), -w / 2 + .1
    while x < w / 2 - .12:
        b = rnd.choice((.018, .03, .05))
        box(x + b / 2, -.02, h / 2, b, .01, h * .76, plastic(DARK), 0)
        x += b + rnd.choice((.02, .035, .05))


@prop
def scanner(c=GREEN):
    """A hand scanner pointing left."""
    with group(0, 0, 0, (0, -8, 0)):
        box(0, 0, 1.12, .95, .42, .36, plastic(DARK), .12)
        box(.02, 0, 1.25, .72, .34, .2, plastic(c), .08)
        box(-.48, 0, 1.1, .03, .3, .2, tex('#8E1E1C', rough=.1), .02)
        with group(.22, 0, .58, (0, -14, 0)):
            box(0, 0, 0, .32, .3, 1.0, plastic(DARK), .11)
            box(-.17, 0, .28, .08, .14, .24, plastic(c), .03)


@prop
def bingo_cage(c=GREEN):
    m, r, z = steel(), .85, 1.15
    for i in range(12):
        with group(0, 0, z, (0, 0, i * 15)):
            tube([(r * math.cos(math.tau * t / 40), 0, r * math.sin(math.tau * t / 40)) for t in range(40)], .016, m, True)
    for a in (-60, -30, 0, 30, 60):
        t = math.radians(a)
        torus(0, 0, z + r * math.sin(t), r * math.cos(t), .016, m)
    rnd = random.Random(3)
    for i in range(20):
        a, d = rnd.uniform(0, math.tau), .5 * math.sqrt(rnd.random())
        ball(d * math.cos(a), d * math.sin(a), z - .52 + .2 * (i // 8), .15, plastic(COLOURS[i % 6], .12))
    box(0, 0, .06, 1.9, .9, .12, wood(), .04)
    for x in (-.98, .98):
        tube([(x * .95, 0, .1), (x, 0, z)], .05, plastic(c))
    tube([(.85, 0, z), (1.15, 0, z), (1.15, 0, z - .35), (1.32, 0, z - .35)], .04, m)
    ball(1.36, 0, z - .35, .09, plastic(RED))


@prop
def grid_card(n=5, c=GREEN, marks=((0, 1), (1, 3), (2, 2), (3, 0), (4, 4)), stand=-20):
    with group(rot=(stand, 0, 0)):
        box(0, 0, .72, 1.3, .05, 1.44, plastic('#FFFDF6'), .03)
        box(0, -.03, 1.3, 1.2, .02, .2, plastic(c), .02)
        for i in range(n):
            for j in range(n):
                box((i - (n - 1) / 2) * .235, -.03, .14 + j * .235, .21, .015, .21, plastic('#E4EFE7'), .01)
                if (i, j) in marks:
                    disc((i - (n - 1) / 2) * .235, -.055, .14 + j * .235, .09, .04, plastic(RED), .01)


@prop
def bowling_pin(h=1.3):
    lathe(smooth([(.005, 0), (.13, .01), (.24, .42), (.17, .8), (.095, 1.02), (.14, 1.22), (.09, 1.36), (.005, 1.4)], 6, False), plastic('#FDFBF4', .15), n=40)
    for z in (.93, 1.0):
        torus(0, 0, z, .105 if z > .95 else .12, .018, plastic(RED))


@prop
def bowling_ball(c=PURPLE, r=.45):
    ball(0, 0, r, r, plastic(c, .1))
    for a, b in ((-.1, .3), (.12, .32), (.03, .08)):
        y = -math.sqrt(1 - a * a - b * b)
        ball(a * r, y * r * .985, r + b * r, 1, tex('#15181B', None, .8), (.055, .02, .055), (-18, 0, 0))


@prop
def trophy(c=None):
    m = c or coin_gold()
    box(0, 0, .13, .8, .8, .26, wood(), .04)
    lathe(smooth([(.005, .26), (.3, .28), (.12, .42), (.08, .7), (.2, .85), (.46, 1.2), (.52, 1.75), (.5, 1.77), (.42, 1.25), (.005, .95)], 5, False), m)
    for s in (-1, 1):
        tube(smooth([(s * .48, 0, 1.6), (s * .8, 0, 1.62), (s * .78, 0, 1.2), (s * .36, 0, 1.05)], 8, False), .045, m)
    star(0, -.5, z=1.15, r=.17, c=RED)


@prop
def scoreboard(c='#24503C', rows=2, posts=True):
    """A board with tally marks, no digits."""
    z = .55 if posts else 0
    if posts:
        for x in (-.8, .8):
            box(x, .04, .6, .1, .1, 1.2, wood(), .02)
    box(0, 0, z + .6, 2.2, .1, 1.2, wood(), .03)
    box(0, -.05, z + .6, 2.05, .03, 1.05, tex(c, None, .85, 4, .2), .01)
    w = plastic(WHITE)
    for j in range(rows):
        y = z + .85 - j * .48
        disc(-.8, -.07, y, .12, .03, plastic((GREEN, ORANGE)[j % 2]), .01)
        for g in range(2 if j == 0 else 1):
            for i in range(4):
                box(-.45 + g * .62 + i * .09, -.07, y, .028, .015, .3, w, .004)
            with group(-.31 + g * .62, -.085, y, (0, 58, 0)):
                box(0, 0, 0, .028, .015, .46, w, .004)
        if j:
            for i in range(2):
                box(.17 + i * .09, -.07, y, .028, .015, .3, w, .004)


@prop
def baseball_bat():
    """Standing on its knob."""
    lathe(smooth([(.005, 0), (.1, .01), (.1, .06), (.05, .12), (.055, .7), (.13, 1.5), (.14, 1.95), (.09, 2.05), (.005, 2.07)], 5, False), wood(*TIMBER), n=40)
    lathe([(.056, .13), (.062, .15), (.066, .68), (.058, .7)], rubber(), n=40)


@prop
def cricket_bat():
    box(0, 0, .72, .46, .14, 1.4, planks('#EBCB94', '#D3AC6C'), .05)
    box(0, .06, .6, .16, .12, 1.0, planks('#EBCB94', '#D3AC6C'), .05)
    box(0, -.075, 1.2, .34, .01, .3, plastic(GREEN), .01)
    cyl(0, 0, 1.72, .065, .7, rubber(), .03)


@prop
def cricket_ball(r=.24):
    ball(0, 0, r, r, tex('#B3261E', '#8C1A15', .25, 4, .1, coat=.6))
    for k in (-.03, 0, .03):
        with group(0, 0, r, (0, 32, 20)):
            torus(0, 0, k, r * .995, .007, tex(WHITE))


@prop
def football():
    """An American football on a tee."""
    with group(0, 0, .85, (0, -58, 0)):
        lathe(smooth([(.005, -.8), (.2, -.62), (.42, -.2), (.42, .2), (.2, .62), (.005, .8)], 6, False), leather('#8A4B28'))
        for z in (-.5, .5):
            torus(0, 0, z, .275, .03, plastic(WHITE))
        for i in range(6):
            box(-.05, -.42, -.22 + i * .09, .2, .03, .03, plastic(WHITE), .01, (0, 0, 0))
        box(-.05, -.43, 0, .03, .03, .6, plastic(WHITE), .01)
    lathe([(0, 0), (.38, 0), (.36, .06), (.14, .16), (.18, .26), (.1, .24), (0, .16)], plastic(ORANGE))


@prop
def basketball(r=.4):
    ball(0, 0, r, r, tex('#E5762B', '#C95E1B', .7, 12, .5, 90))
    for a in ((90, 0, 20), (90, 0, 110), (0, 0, 0)):
        with group(0, 0, r, a):
            torus(0, 0, 0, r * .995, .012, tex(DARK))


@prop
def hoop():
    """A basket on its post."""
    box(0, .6, .05, .9, .7, .1, plastic(DARK), .04)
    tube(smooth([(0, .6, .1), (0, .55, 1.7), (0, .2, 2.1)], 6, False), .06, plastic(DARK))
    box(0, .12, 2.2, 1.5, .06, 1.0, plastic('#F7F9FA'), .03)
    shape([rounded(.55, .42, .02, 0, 2.12), rounded(.45, .32, .02, 0, 2.12)[::-1]], .02, plastic(RED), .004, y=.08)
    torus(0, -.25, 1.88, .3, .028, plastic(ORANGE))
    n = tex('#F3F1EA')
    for i in range(12):
        a, b, c = (math.tau * (i + k) / 12 for k in (0, .5, 1))
        for s in (a, c):
            tube([(.3 * math.cos(s), -.25 + .3 * math.sin(s), 1.87), (.24 * math.cos(b), -.25 + .24 * math.sin(b), 1.65), (.19 * math.cos(s), -.25 + .19 * math.sin(s), 1.45)], .009, n)


@prop
def golf():
    """A green with a ball on a tee and a flag."""
    ball(0, 0, 0, 1, tex('#6DBB4B', '#4E9A38', .9, 10, .8, 60), (1.5, 1.0, .16))
    cyl(.75, .1, 1.0, .028, 1.9, steel(), 0)
    shape([(0, 1.95), (0, 1.4), (.75, 1.68)], .03, plastic(RED), .008, x=.77, y=.1)
    cyl(.75, .1, .13, .11, .03, tex('#22301C'), 0)
    lathe([(0, 0), (.02, 0), (.03, .22), (.1, .3), (0, .3)], plastic(ORANGE), -.65, -.3, .12)
    ball(-.65, -.3, .62, .22, tex('#FDFCF6', None, .4, 14, .9, 26))


@prop
def hockey_goal():
    m = plastic(RED)
    tube([(-1.0, 0, 0), (-1.0, 0, 1.3), (1.0, 0, 1.3), (1.0, 0, 0)], .055, m)
    for s in (-1, 1):
        tube(smooth([(s * 1.0, 0, 1.3), (s * .9, .5, 1.1), (s * .8, .8, .05)], 5, False), .035, m)
    tube([(-.8, .8, .04), (.8, .8, .04)], .035, m)
    n = tex('#F3F1EA')
    for i in range(15):
        x = -.98 + i * .14
        tube([(x, .02, 1.28), (x * .88, .5, 1.08), (x * .8, .8, .05)], .008, n)
    for j in range(9):
        z = 1.2 - j * .14
        tube([(-.93 + j * .015, .28 + j * .06, z), (.93 - j * .015, .28 + j * .06, z)], .008, n)


@prop
def puck():
    cyl(0, 0, .09, .27, .18, rubber('#1E2226'), .02)


@prop
def hockey_stick(c=GREEN):
    """Standing, blade down."""
    box(0, 0, 1.15, .1, .05, 2.0, wood(), .02, (0, -10, 0))
    box(.08, 0, .13, .72, .06, .2, plastic(DARK), .03, (0, 4, 0))


@prop
def hurdle(c=RED):
    for x in (-.8, .8):
        box(x, 0, .6, .06, .06, 1.2, steel(), .01)
        box(x, -.25, .04, .08, .75, .08, steel(), .02)
    for i in range(7):
        box(-.78 + i * .26, 0, 1.2, .26, .06, .24, plastic(c if i % 2 == 0 else WHITE), .008)


@prop
def goggles(c=BLUE):
    for s in (-1, 1):
        with group(s * .36, 0, .28, (0, 0, 0)):
            shape([smooth([(-.3, 0), (-.15, .21), (.2, .2), (.3, .02), (.15, -.2), (-.2, -.17)], 6), smooth([(-.22, 0), (-.1, .14), (.14, .13), (.21, .02), (.1, -.13), (-.14, -.11)], 6)[::-1]], .16, rubber(c), .03)
            shape([smooth([(-.22, 0), (-.1, .14), (.14, .13), (.21, .02), (.1, -.13), (-.14, -.11)], 6)], .05, pane('#6FB6DD'), .01, y=-.03)
    tube([(-.1, 0, .3), (.1, 0, .3)], .035, rubber(c))
    tube(smooth([(.62, .02, .3), (.95, .45, .25), (0, .85, .2), (-.95, .45, .25), (-.62, .02, .3)], 8, False), .035, rubber(DARK))


@prop
def rower():
    """A rowing machine, flywheel at the left."""
    m, d = steel(), plastic(DARK)
    cyl(-1.35, 0, .55, .5, .32, d, .06, (90, 0, 0))
    cyl(-1.35, -.17, .55, .34, .03, plastic(GREEN), .01, (90, 0, 0))
    box(.25, 0, .42, 2.9, .16, .13, m, .03)
    tube([(1.6, -.4, .03), (1.6, .4, .03)], .05, d)
    tube([(1.6, 0, .05), (1.6, 0, .42)], .05, d)
    tube([(-1.35, -.45, .03), (-1.35, .45, .03)], .05, d)
    box(.75, 0, .6, .5, .42, .14, rubber(), .06)
    for s in (-1, 1):
        box(-.55, s * .25, .55, .14, .2, .45, d, .03, (0, 30, 0))
    tube([(-1.3, 0, .9), (-1.05, 0, 1.55)], .04, d)
    with group(-1.0, -.05, 1.65, (0, 0, -50)):
        box(0, 0, 0, .5, .08, .42, d, .04)
        box(0, -.045, .02, .4, .01, .3, tex('#B9D98A', rough=.3), .01)
    tube([(-.9, 0, .72), (.0, 0, .85)], .012, tex(MID))
    tube([(.0, -.32, .85), (.0, .32, .85)], .045, rubber())


@prop
def bow():
    m = wood()
    tube(smooth([(.35, 0, .05), (.12, 0, .35), (-.18, 0, .8), (-.2, 0, 1.2), (-.18, 0, 1.6), (.12, 0, 2.05), (.35, 0, 2.35)], 8, False), .05, m)
    cyl(-.21, 0, 1.2, .075, .4, leather(), .02)
    tube([(.35, 0, .05), (.35, 0, 2.35)], .01, tex(DARK))
    tube([(-.75, -.02, 1.2), (.75, -.02, 1.2)], .022, wood(*TIMBER))
    cyl(-.84, -.02, 1.2, .055, .2, steel(), 0, (0, -90, 0), r2=.005)
    for a in (0, 90):
        box(.65, -.02, 1.2, .24, .2 if a else .015, .015 if a else .2, plastic(RED), .004)


# ---------- Food ----------
@prop
def bowl_of(kind='rice', c=BLUE, r=.75):
    lathe([(0, 0), (r * .45, 0), (r * .47, .06), (r * .85, .32), (r, .62), (r * 1.04, .62), (r * .9, .28), (0, .04)], plastic(c, .2))
    rnd = random.Random(2)
    if kind == 'rice':
        ball(0, 0, .52, 1, tex('#FBF8EF', '#E8E2D2', .8, 20, .9, 60), (r * .92, r * .92, .38))
        m = plastic('#FFFEF8', .4)
        for _ in range(110):
            a, b = rnd.uniform(0, math.tau), math.sqrt(rnd.random())
            ball(r * .9 * b * math.cos(a), r * .9 * b * math.sin(a), .53 + .37 * math.sqrt(1 - b * b), 1, m, (.075, .03, .03), (rnd.uniform(-30, 30), rnd.uniform(-40, 40), rnd.uniform(0, 180)))
    elif kind == 'kibble':
        cyl(0, 0, .5, r * .9, .06, tex('#7A4526'), .02)
        for _ in range(70):
            a, b = rnd.uniform(0, math.tau), math.sqrt(rnd.random())
            ball(r * .82 * b * math.cos(a), r * .82 * b * math.sin(a), .56 + .15 * (1 - b), .075, tex(rnd.choice(('#A9683B', '#8A4B28', '#C08552')), None, .9, 8, .5), (1, 1, .7))
    elif kind == 'water':
        cyl(0, 0, .5, r * .93, .05, tex('#6DBCE8', '#4FA5DA', .06, 5, .2, coat=.8), .01)
    elif kind == 'popcorn':
        m = [tex(x, _shade(x, .85), .9, 8, .6) for x in ('#FFF6DA', '#FDEBB8', '#F9DC94')]
        for _ in range(95):
            a, b = rnd.uniform(0, math.tau), math.sqrt(rnd.random())
            x, y, z = r * 1.0 * b * math.cos(a), r * 1.0 * b * math.sin(a), .55 + .5 * math.sqrt(1 - b * b)
            for q in range(3):
                ball(x + rnd.uniform(-.06, .06), y + rnd.uniform(-.06, .06), z + rnd.uniform(-.05, .05), .085, m[q])
    elif kind == 'dough':
        ball(0, 0, .55, 1, tex('#F3E0BC', '#E6CC9C', .85, 4, .3, 40), (r * .9, r * .9, .4))
    else:
        cyl(0, 0, .5, r * .93, .06, tex(kind, _shade(kind, .85), .6, 12, .6), .02)
        for _ in range(40):
            a, b = rnd.uniform(0, math.tau), math.sqrt(rnd.random())
            ball(r * .84 * b * math.cos(a), r * .84 * b * math.sin(a), .54, rnd.uniform(.05, .1), tex(_shade(kind, rnd.uniform(.8, 1.15)), None, .7, 8, .4))


@prop
def corn():
    """An ear of corn standing in its husk."""
    core = tex('#F6C93F', '#E0A81F', .35, 6, .1, coat=.4)
    for j in range(17):
        z = .22 + j * .105
        r = .3 * math.sqrt(max(.05, 1 - ((z - .75) / 1.32) ** 2)) if z > .75 else .3
        for i in range(14):
            a = math.tau * i / 14
            ball(r * math.cos(a), r * math.sin(a), z, .07, core, (.8, .95, .8))
    cyl(0, 0, .95, .22, 1.7, core, .1)
    for a in (150, 250, 20):
        t = math.radians(a)
        with group(.1 * math.cos(t), .1 * math.sin(t), 0, (0, 0, a - 90)):
            shape([smooth([(-.05, 0), (-.34, .5), (-.2, 1.1), (0, 1.5), (.2, 1.1), (.34, .5), (.05, 0)], 5)], .05, tex('#7DB843', '#5C9A2B', .7, 4, .4, stretch=(6, 6, .7)), .015, y=.24, rot=(-9, 0, 0))


@prop
def pizza(r=.95, cut=0):
    m = tex('#DFA04E', '#BF7A2E', .8, 5, .5, 40)
    n = 8
    rnd = random.Random(12)
    for i in range(cut, n):
        a0 = i * 360 / n
        shape([(0, 0)] + circle(r * .9, 0, 0, 8, a0 + 1, a0 + 360 / n - 1), .08, tex('#F6CF66', '#E8A93A', .6, 8, .3), .015, z=.08, rot=(-90, 0, 0))
        for k in range(4):
            t = math.radians(a0 + 360 / n * (k + .5) / 4)
            ball(r * .93 * math.cos(t), r * .93 * math.sin(t), .1, 1, m, (.12, .12, .085))
        t = math.radians(a0 + 180 / n)
        for d in (.35, .68):
            cyl(d * r * math.cos(t + rnd.uniform(-.15, .15)), d * r * math.sin(t + rnd.uniform(-.1, .1)), .135, .115, .025, tex('#C5352B', '#9E241D', .5, 9, .3), .01)
        t += .2
        ball(.52 * r * math.cos(t), .52 * r * math.sin(t), .13, 1, plastic(GREEN), (.09, .045, .015), (0, 0, a0))
    cyl(0, 0, .02, r * 1.08, .04, wood(*TIMBER), .015)


@prop
def burger():
    b = tex('#D9913F', '#B4682A', .6, 4, .2, 40)
    cyl(0, 0, .13, .62, .24, b, .09)
    cyl(0, 0, .34, .66, .2, tex('#5A3320', '#3E2114', .9, 9, .8), .08)
    box(0, 0, .46, 1.05, 1.05, .04, plastic('#FFC93C'), .015, (0, 0, 20))
    cyl(0, 0, .53, .6, .09, plastic(RED), .03)
    for i in range(16):
        a = math.tau * i / 16
        ball(.6 * math.cos(a), .6 * math.sin(a), .6 + .03 * (i % 2), 1, plastic('#7DB843', .5), (.16, .16, .035))
    lathe(smooth([(.005, .62), (.6, .63), (.66, .75), (.5, 1.0), (.005, 1.14)], 6, False), b)
    rnd = random.Random(1)
    for _ in range(26):
        a, d = rnd.uniform(0, math.tau), .5 * math.sqrt(rnd.random())
        ball(d * math.cos(a), d * math.sin(a), 1.13 - .5 * d * d - .04 * d, 1, tex('#FBEFD2'), (.045, .025, .018), (0, 0, rnd.uniform(0, 180)))


@prop
def grill(c=RED):
    for a in (90, 210, 330):
        t = math.radians(a)
        tube([(.35 * math.cos(t), .35 * math.sin(t), .75), (.65 * math.cos(t), .65 * math.sin(t), 0)], .04, steel())
    lathe(smooth([(.005, .55), (.5, .62), (.85, 1.0), (.92, 1.2)], 6, False) + [(.88, 1.2), (.45, .68), (0, .6)], plastic(c, .2))
    cyl(0, 0, 1.05, .8, .08, tex('#F07A22', '#7A2B10', .9, 8, 1, glow=.7), .02)
    for i in range(11):
        y = -.8 + i * .16
        l = 2 * math.sqrt(max(0, .88 ** 2 - y * y))
        cyl(0, y, 1.2, .018, l, steel(), 0, (0, 90, 0))
    m = tex('#5A3320', '#3E2114', .8, 9, .8)
    for x, y in ((-.35, -.3), (.3, -.35), (0, .15)):
        cyl(x, y, 1.27, .22, .11, m, .04)
    for x in (-.45, .5):
        for k in range(2):
            tube(smooth([(x - .18, .35 + k * .17, 1.27), (x, .4 + k * .17, 1.29), (x + .18, .35 + k * .17, 1.27)], 5, False), .065, tex('#B4552C', '#8E3A1A', .4, 4, .2, coat=.4))


@prop
def dripper():
    """Pour-over coffee: a filter cone on a glass jug."""
    lathe([(0, .02), (.5, .02), (.62, .3), (.5, .7), (.25, .85), (.28, .95)], film('#D3ECF2', .22))
    lathe([(0, .03), (.48, .03), (.58, .3), (0, .31)], liquid('#5B2E14'))
    lathe([(.1, .92), (.16, 1.0), (.55, 1.45), (.6, 1.45), (.6, 1.5), (.52, 1.5), (.1, 1.0)], plastic('#FDFBF4', .2), closed=True)
    cyl(0, 0, .97, .42, .05, plastic('#FDFBF4', .2), .02)
    lathe([(.12, 1.02), (.54, 1.62), (.52, 1.62), (.1, 1.04)], paper('#EAD9B8'), closed=True)
    cyl(0, 0, 1.4, .4, .04, tex('#4A2614', '#2F160A', .95, 14, 1, 60), .01)
    tube(smooth([(.55, 0, .55), (.95, 0, .55), (.9, 0, .2), (.55, 0, .15)], 6, False), .04, plastic(DARK))


@prop
def kettle(c=GREEN):
    lathe(smooth([(.005, 0), (.6, .02), (.62, .2), (.45, .75), (.32, .85), (.005, .86)], 6, False), plastic(c, .15))
    cyl(0, 0, .9, .3, .08, steel(), .03)
    ball(0, 0, 1.0, .08, rubber())
    tube(smooth([(-.5, 0, .25), (-.85, 0, .35), (-.8, 0, .75), (-1.1, 0, 1.0), (-1.25, 0, .98)], 8, False), .05, steel())
    tube(smooth([(.45, 0, .7), (.9, 0, .85), (.95, 0, .45), (.62, 0, .2)], 8, False), .06, rubber())


@prop
def cup(c=ORANGE, fill='#5B2E14', saucer=True):
    if saucer:
        lathe([(0, 0), (.35, 0), (.68, .09), (.67, .12), (.35, .04), (0, .04)], plastic(c, .2))
    lathe([(0, .04), (.24, .05), (.4, .3), (.43, .66), (.39, .66), (.36, .32), (0, .12)], plastic(c, .2))
    cyl(0, 0, .55, .395, .03, liquid(fill), .005)
    tube(smooth([(.41, 0, .55), (.68, 0, .52), (.62, 0, .25), (.36, 0, .22)], 6, False), .045, plastic(c, .2))


@prop
def pickle_jar():
    m = tex('#6E9B3A', '#4F7A24', .5, 8, .5, 14, coat=.4)
    for i, (x, y) in enumerate(((-.25, -.2), (.22, -.24), (0, .1), (-.3, .2), (.3, .2))):
        cyl(x, y, .72, .17, 1.15, m, .15, (3 * (i - 2), 2 * i, 0))
    lathe([(0, .03), (.55, .03), (.6, .1), (.6, 1.45), (.5, 1.6), (.5, 1.7)], film('#D9EFC8', .22))
    cyl(0, 0, 1.75, .54, .16, plastic(GREEN), .03)


@prop
def bacon():
    box(0, 0, .06, 2.0, 1.15, .12, wood(), .05)
    for i, (c, h) in enumerate((('#E98A85', .16), ('#FBE3D6', .1), ('#D9605C', .16), ('#FBE3D6', .12))):
        z = .12 + sum((.16, .1, .16, .12)[:i]) + h / 2
        box(0, 0, z, 1.55, .8, h, tex(c, _shade(c, .88), .45, 5, .2, coat=.4), .035)


@prop
def wine_glass(fill='#8E1E3A', h=1.5):
    lathe([(0, 0), (.38, .01), (.36, .04), (.05, .08), (.035, .6), (.2, .72), (.36, .95), (.36, 1.2), (.29, 1.5)], film('#DDF1F7', .28))
    if fill:
        lathe(smooth([(.005, .7), (.2, .76), (.33, .95), (.34, 1.08)], 4, False) + [(0, 1.08)], liquid(fill))


@prop
def microwave():
    box(0, 0, .6, 2.1, 1.1, 1.15, plastic('#EDEFF0'), .06)
    box(-.28, -.56, .6, 1.4, .05, .95, plastic(DARK), .04)
    box(-.28, -.59, .6, 1.15, .02, .7, tex('#FFD98A', '#F2B552', .3, 2, glow=.5), .03)
    cyl(-.28, -.62, .42, .4, .03, plastic(WHITE), .01, (0, 0, 0)).scale = (1, .05, 1)
    ball(-.28, -.62, .5, 1, tex('#C9752E', '#9A4A18', .5, 5, .3), (.28, .02, .13))
    tube([(.5, -.68, .25), (.5, -.68, .95)], .035, steel())
    box(.8, -.565, .92, .36, .02, .2, tex('#123A2C', glow=0), .01)
    box(.8, -.58, .92, .26, .01, .06, tex('#7CF2B0', glow=1.6), .003)
    cyl(.8, -.6, .58, .13, .1, plastic(GREEN), .02, (90, 0, 0))
    for i in range(3):
        box(.69 + i * .11, -.57, .28, .08, .03, .08, plastic(MID), .01)


@prop
def toilet_roll(h=.75, r=.45):
    m = tex('#FBF9F4', '#EDE9E0', .95, 9, .3, 60)
    lathe([(.17, 0), (r, 0), (r, h), (.17, h)], m, closed=True)
    lathe([(.14, .0), (.17, .0), (.17, h), (.14, h)], cardboard(), closed=True)
    for q in (.24, .31, .38):
        torus(0, 0, h, q, .006, tex('#DDD8CC'))
    box(r * .72, -r * .72, h * .5 - .06, .35, .02, h * .86, m, .005, (0, 0, 45))


# ---------- Animals ----------
@prop
def horse(c='#9A5B32', tape_=False):
    m, dark = tex(c, _shade(c, .72), .7, 3, .3, 40, coat=.15), tex('#33211A', None, .9, 10, .8, 60)
    loft([(-0.95, 0.26, 1, 1.6), (-0.7, 0.33, 0.97, 1.73), (-0.1, 0.33, 0.92, 1.64), (0.5, 0.32, 0.92, 1.72), (0.8, 0.24, 1.11, 1.79)], m, power=2.2)
    loft([(0.6, 0.2, 1.16, 1.84), (0.95, 0.15, 1.59, 2.11), (1.15, 0.13, 1.95, 2.35)], m, power=2.2)
    with group(1.18, 0, 2.2, (0, 42, 0)):
        ball(0, 0, 0, 1, m, (.26, .16, .2))
        ball(.36, 0, -.02, 1, m, (.28, .11, .13))
        ball(.56, 0, -.03, 1, tex(_shade(c, .6)), (.11, .1, .11))
        for s in (-1, 1):
            ball(.08, s * .145, .07, .035, tex('#15181B', rough=.1))
    for s in (-1, 1):
        cyl(1.08, s * .09, 2.45, .055, .22, m, .01, (0, -10, 0), r2=.01)
        for x, k in ((-.72, s), (.6, s)):
            tube(smooth([(x, k * .2, 1.15), (x + (.05 if x > 0 else -.1), k * .2, .7), (x, k * .2, .2)], 6, False), .09, m)
            cyl(x, k * .2, .1, .11, .2, dark, .02, r2=.085)
    tube(smooth([(-1.0, 0, 1.45), (-1.3, 0, 1.3), (-1.35, 0, .8), (-1.28, 0, .5)], 8, False), .09, dark)
    for i in range(12):
        t = i / 11
        ball(.62 + .42 * t, -.02, 1.86 + .56 * t, .11, dark, (1, .6, 1))
    if tape_:
        with group(.22, 0, 1.3, (0, 90, 0)):
            torus(0, 0, 0, 1, .02, plastic(YELLOW)).scale = (.41, .37, 3)


@prop
def fish(c='#6FA9CF'):
    """Lying on its side toward the camera."""
    m = tex(c, _shade(c, .7), .3, 8, .5, 12, coat=.6)
    loft([(-1, 0.06, 0.43, 0.67), (-0.7, 0.13, 0.33, 0.77), (-0.1, 0.22, 0.13, 0.97), (0.5, 0.22, 0.15, 0.95), (0.85, 0.14, 0.31, 0.79), (1.05, 0.05, 0.47, 0.63)], m, power=2)
    shape([(-.95, .55), (-1.45, .95), (-1.32, .55), (-1.45, .15)][::-1], .06, tex(_shade(c, .75)), .02)
    shape(smooth([(-.35, .9), (-.1, 1.2), (.3, 1.1), (.4, .9)], 4), .05, tex(_shade(c, .75)), .015)
    shape(smooth([(-.2, .2), (-.1, 0), (.1, .02), (.15, .2)], 4), .05, tex(_shade(c, .75)), .015)
    ball(.72, -.14, .64, .075, plastic(WHITE))
    ball(.73, -.2, .64, .04, tex('#15181B', rough=.1))
    tube(arc(.45, .55, .12, .28, -70, 70, y=-.215), .012, tex(_shade(c, .55)))


# ---------- Music, sound, pictures ----------
@prop
def piano_keys(n=8, pressed=()):
    w = n * .34
    box(0, .2, .2, w + .24, 1.7, .4, plastic('#24282D', .15), .04)
    box(0, .85, .55, w + .24, .4, .5, plastic('#24282D', .15), .05)
    for i in range(n):
        d = .07 if i in pressed else 0
        box(-w / 2 + (i + .5) * .34, 0, .45 - d, .325, 1.3, .16, plastic('#FFFDF6' if not d else MINT, .15), .02)
    for i in range(n - 1):
        if i % 7 not in (2, 6):
            box(-w / 2 + (i + 1) * .34, .25, .6, .19, .8, .16, plastic('#15181B', .15), .03)


@prop
def metronome(c=WOOD):
    m = wood(c)
    v = [(-.62, -.45, 0), (.62, -.45, 0), (.62, .45, 0), (-.62, .45, 0), (-.27, -.2, 1.9), (.27, -.2, 1.9), (.27, .2, 1.9), (-.27, .2, 1.9)]
    _mesh(v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, .04, 0, 0, 0, (0, 0, 0), smooth=False)
    with group(0, -.36, .35, (7.5, 0, 0)):
        shape([(-.24, 0), (.24, 0), (.13, 1.3), (-.13, 1.3)], .03, plastic('#F4E7CF'), .01)
        with group(0, -.05, .1, (0, 22, 0)):
            box(0, 0, .8, .035, .02, 1.6, steel(), .005)
            shape([(-.13, 1.0), (.13, 1.0), (.09, 1.22), (-.09, 1.22)], .08, coin_gold(), .015)
    for x in (-.5, .5):
        ball(x, -.35, .02, .07, rubber())


@prop
def headphones(c=GREEN):
    band = plastic(DARK)
    tube(arc(0, .85, .78, .9, 0, 180), .06, band)
    tube(arc(0, .87, .74, .84, 35, 145), .09, tex(_shade(c, .9), None, .9, 6, .4))
    for s in (-1, 1):
        with group(s * .78, 0, .62, (0, 90, 0)):
            cyl(0, 0, s * .06, .36, .22, plastic(c, .2), .07)
            cyl(0, 0, -s * .1, .33, .18, leather(DARK), .08)
            cyl(0, 0, s * .175, .2, .02, steel(), .008)


@prop
def microphone(c=DARK):
    cyl(0, 0, .05, .45, .1, plastic(DARK), .03)
    cyl(0, 0, .5, .04, .85, steel(), .01)
    cyl(0, 0, 1.2, .3, .62, plastic(c, .25), .08)
    ball(0, 0, 1.55, .32, tex('#B9BFC4', '#6F767C', .4, 20, .9, 60, metal=.6))
    torus(0, 0, 1.5, .325, .035, coin_gold())
    ball(0, -.31, 1.2, .04, tex('#FF5A4A', glow=1.5))


@prop
def speaker_box(open_=False, port=True):
    m = wood('#6E4528', '#4A2C18')
    box(0, 0, .95, 1.3, 1.0, 1.9, m, .04)
    for z, r in ((.65, .46), (1.45, .24)):
        disc(0, -.51, z, r, .06, plastic(DARK), .02)
        torus(0, -.55, z, r * .82, r * .1, rubber(), (90, 0, 0))
        with group(0, -.53, z, (90, 0, 0)):
            lathe([(0, -.04), (r * .25, -.02), (r * .75, .03), (r * .72, .05), (0, .0)], tex('#59626B', None, .8))
        ball(0, -.53, z, r * .24, plastic(GREEN if z < 1 else GOLD), (1, .5, 1))
    if port:
        cyl(.48, -.515, 1.55, .09, .04, tex('#0E1012'), .005, (90, 0, 0))
        torus(.48, -.53, 1.55, .1, .02, steel(), (90, 0, 0))


@prop
def guitar_neck(l=2.6):
    """A fretboard lying along x; the frets get closer to the right."""
    box(0, 0, .12, l, .62, .16, wood('#5A3520', '#3A2012'), .03)
    x, d = -l / 2 + .1, .34
    i = 0
    while x < l / 2 - .06:
        box(x, 0, .21, .022, .6, .03, steel(), .006)
        if i in (3, 5, 7, 9):
            cyl(x - d * .5, 0, .202, .04, .006, plastic('#F4EFE4'), 0)
        d *= .944
        x += d
        i += 1
    for k in range(6):
        cyl(0, -.24 + k * .096, .245, .007 + .0018 * k, l, steel(), 0, (0, 90, 0), v=10)


@prop
def headstock():
    m = wood('#C98F55', '#9A6433')
    with group(rot=(-8, 0, 0)):
        shape(smooth([(-.25, 0), (-.27, .5), (-.46, .75), (-.42, 1.75), (-.2, 1.95), (0, 1.85), (.2, 1.95), (.42, 1.75), (.46, .75), (.27, .5), (.25, 0)], 4), .16, m, .03)
        box(0, -.1, .5, .54, .08, .07, plastic('#FDFBF4'), .01)
        box(0, -.1, .22, .5, .05, .5, wood('#5A3520', '#3A2012'), .01)
        for i in range(6):
            s = -1 if i < 3 else 1
            z = .9 + (i % 3) * .34
            cyl(s * .26, -.12, z, .05, .14, steel(), .01, (90, 0, 0))
            tube([(s * .45, 0, z), (s * .6, 0, z)], .025, steel())
            ball(s * .66, 0, z, 1, plastic('#F4E7CF'), (.08, .05, .1))
            tube([((i - 2.5) * .08, -.14, 0), ((i - 2.5) * .08, -.15, .5), (s * .22, -.17, z)], .008, coin_gold())


@prop
def note(c=DARK):
    """Two joined quavers."""
    m = plastic(c)
    for x in (-.35, .35):
        ball(x - .12, 0, .16 + (.1 if x > 0 else 0), 1, m, (.2, .1, .15), (0, -20, 0))
        tube([(x + .06, 0, .18 + (.1 if x > 0 else 0)), (x + .06, 0, 1.15 + (.12 if x > 0 else 0))], .035, m)
    shape([(-.32, 1.0), (.44, 1.12), (.44, 1.32), (-.32, 1.2)], .09, m, .01)


@prop
def lens(c=DARK):
    """A camera lens lying down, its glass toward the left front."""
    with group(0, 0, .62, (0, -90, 78)):
        cyl(0, 0, 0, .56, 1.2, plastic(c, .3), .04)
        for z, r in ((-.28, .585), (.16, .585)):
            cyl(0, 0, z, r, .28, rubber('#383E44'), .02)
            for i in range(36):
                a = math.tau * i / 36
                box(r * math.cos(a), r * math.sin(a), z, .03, .025, .25, rubber(), .005, (0, 0, math.degrees(a)))
        torus(0, 0, .4, .562, .02, plastic(GREEN))
        cyl(0, 0, .66, .62, .16, plastic(c, .3), .03)
        lathe([(0, .7), (.3, .69), (.5, .62), (.53, .745), (.5, .75)], tex('#2A4C78', '#5B3A8C', .05, 1.2, coat=1))
        torus(0, 0, .74, .55, .03, steel())


@prop
def film_roll(c=ORANGE):
    cyl(0, 0, .5, .34, .95, plastic(c), .03)
    for z in (.03, .97):
        cyl(0, 0, z, .37, .07, plastic(DARK), .02)
    cyl(0, 0, 1.07, .12, .16, plastic(DARK), .02)
    pts = smooth([(.33, -.05), (.7, -.25), (1.1, -.1), (1.5, -.3)], 8, False)
    vs, fs = [], []
    for i, (x, y) in enumerate(pts):
        vs += [(x, y, .1), (x, y, .9)]
        if i:
            fs.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
    o = _mesh(vs, fs, plastic('#5A4336', .2), 0, 0, 0, 0, (0, 0, 0))
    o.modifiers.new('t', 'SOLIDIFY').thickness = .015
    for i in range(1, len(pts) - 1, 2):
        for z in (.17, .83):
            box(pts[i][0], pts[i][1] - .015, z, .05, .02, .06, plastic(WHITE), .003)


@prop
def photo_print(landscape=True, k=1.0, frame=0):
    """A printed picture of hills under a sun, leaning back."""
    with group(rot=(-13, 0, 0)):
        w, h = 1.7, 1.25
        if frame:
            m = wood()
            box(0, 0, h / 2 + .2, w + .5, .06, h + .5, plastic('#FDFBF4'), .01)
            for x in (-1, 1):
                box(x * (w / 2 + .28), -.03, h / 2 + .2, .15, .16, h + .7, m, .03)
            for z in (-1, 1):
                box(0, -.03, h / 2 + .2 + z * (h / 2 + .28), w + .7, .16, .15, m, .03)
        else:
            box(0, 0, h / 2 + .2, w + .16, .035, h + .16, plastic('#FFFFFF'), .01)
        with group(z=.2):
            box(0, -.03, h / 2, w, .02, h, tex('#A9DCF2', '#7FC1E6', .4, 1), .002)
            ball(.45, -.045, h * .74, 1, tex(YELLOW), (.15, .01, .15))
            shape([(-w / 2, 0), (w / 2, 0), (w / 2, h * .32), (w * .22, h * .56), (-.02, h * .3), (-w * .25, h * .68), (-w / 2, h * .34)], .012, plastic('#5D8FB3'), 0, y=-.045)
            shape(smooth([(-w / 2, h * .24), (-w * .1, h * .32), (w * .2, h * .18), (w / 2, h * .26)], 6, False) + [(w / 2, 0), (-w / 2, 0)], .012, plastic('#58B368'), 0, y=-.06)


@prop
def video_camera(c=DARK):
    box(0, 0, .75, 1.35, .62, .72, plastic(c, .3), .1)
    cyl(-.9, 0, .78, .28, .5, plastic('#4B5560'), .04, (0, 90, 0))
    cyl(-1.17, 0, .78, .3, .08, steel(), .02, (0, 90, 0))
    cyl(-1.215, 0, .78, .24, .01, pane('#3F6E9C'), 0, (0, 90, 0))
    tube(smooth([(-.5, 0, 1.1), (-.45, 0, 1.4), (.4, 0, 1.4), (.5, 0, 1.1)], 6, False), .06, rubber())
    box(.2, -.52, .8, .75, .05, .5, plastic(c), .03)
    box(.2, -.55, .8, .65, .02, .4, tex('#8FD0F2', '#5BA8D8', .1, 1.5), .01)
    ball(-.4, -.32, .98, .04, tex('#FF5A4A', glow=1.6))
    box(0, 0, .36, .4, .4, .08, steel(), .02)


@prop
def projector():
    box(0, 0, .42, 1.6, 1.05, .55, plastic('#F1F3F4'), .1)
    cyl(-.45, -.56, .45, .24, .2, plastic(DARK), .03, (90, 0, 0))
    cyl(-.45, -.665, .45, .18, .01, tex('#FFF3B8', glow=2.2), 0, (90, 0, 0))
    for i in range(6):
        box(.18 + i * .09, -.53, .42, .035, .02, .3, plastic(MID), .005)
    for i in range(3):
        cyl(.3 + i * .18, 0, .71, .055, .04, plastic(GREEN if i == 0 else GREY), .01)
    for x in (-.6, .6):
        cyl(x, -.35, .08, .07, .16, rubber(), .01)


@prop
def tv(w=2.2, h=1.25, stand=True, wall=False):
    z = .28 if stand else 0
    box(0, 0, z + h / 2, w, .09, h, plastic('#1D2125', .2), .03)
    box(0, -.047, z + h / 2, w - .08, .01, h - .08, tex('#2F6FA8', '#17426B', .1, .8, coat=.8), .005)
    shape(smooth([(-w / 2 + .05, h * .3), (-w * .15, h * .5), (w * .15, h * .28), (w / 2 - .05, h * .45)], 6, False) + [(w / 2 - .05, .05), (-w / 2 + .05, .05)], .01, plastic('#4DB37E'), 0, y=-.058, z=z)
    ball(w * .28, -.058, z + h * .74, 1, tex(YELLOW), (.12, .008, .12))
    if stand:
        for s in (-1, 1):
            tube([(s * w * .32, 0, z + .05), (s * w * .36, -.2, .02)], .03, steel())
            tube([(s * w * .32, 0, z + .05), (s * w * .36, .2, .02)], .03, steel())


@prop
def server_rack(units=5):
    box(0, 0, .15 + units * .17, 1.35, 1.1, units * .34 + .3, plastic('#2B3036'), .04)
    for i in range(units):
        z = .3 + i * .34
        box(0, -.555, z, 1.15, .04, .28, plastic('#4B5560'), .02)
        for k in range(5):
            box(-.38 + k * .12, -.58, z, .07, .01, .15, tex('#15181B'), .004)
        for k in range(3):
            ball(.28 + k * .11, -.585, z, .035, tex(('#4FE08A', '#4FE08A', '#FFC93C')[k] if (i + k) % 4 else '#4FE08A', glow=1.8))


@prop
def drive_bays(out=2):
    box(0, 0, .8, 1.75, 1.2, 1.6, plastic('#2B3036'), .06)
    for i in range(4):
        x, d = -.57 + i * .38, .38 if i == out else 0
        box(x, -.62 - d / 2, .8, .33, .06 + d, 1.3, plastic('#5A646E'), .02)
        box(x, -.66 - d, .8, .33, .03, 1.3, plastic(ORANGE if i == out else '#6E7983'), .015)
        for k in range(5):
            box(x, -.68 - d, .45 + k * .14, .2, .01, .05, tex('#1D2125'), .003)
        ball(x, -.685 - d, 1.32, .035, tex('#4FE08A', glow=1.8))


@prop
def keyboard(n=(12, 11, 10), c='#E8EBED', key_c='#FFFFFF', accent=GREEN):
    box(0, 0, .09, 2.7, 1.05, .16, plastic(c), .05)
    for j, k in enumerate(n):
        for i in range(k):
            box(-1.17 + j * .06 + i * .213, .32 - j * .215, .2, .185, .185, .1, plastic(accent if (i, j) in ((0, 1), (10, 0)) else key_c), .03)
    box(0, -.34, .2, 1.2, .185, .1, plastic(key_c), .03)


# ---------- Shops, office, money ----------
@prop
def cash_register(c=GREEN):
    box(0, 0, .22, 1.7, 1.25, .42, plastic(DARK), .05)
    box(0, -.63, .22, 1.5, .04, .28, plastic('#59626B'), .02)
    cyl(0, -.67, .22, .05, .06, steel(), .01, (90, 0, 0))
    with group(0, -.05, .43):
        v = [(-.78, -.5, 0), (.78, -.5, 0), (.78, .5, 0), (-.78, .5, 0), (-.78, -.5, .16), (.78, -.5, .16), (.78, .5, .75), (-.78, .5, .75)]
        _mesh(v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], plastic(c, .25), .05, 0, 0, 0, (0, 0, 0), smooth=False)
        with group(0, 0, .47, (30.5, 0, 0)):
            for i in range(5):
                for j in range(4):
                    box(-.5 + i * .2, -.36 + j * .2, .02, .15, .15, .08, plastic((WHITE, WHITE, WHITE, YELLOW, ORANGE)[i]), .025)
    cyl(0, .4, 1.3, .05, .35, steel(), .01)
    box(0, .4, 1.6, .95, .16, .36, plastic(DARK), .05)
    box(0, .31, 1.6, .8, .02, .24, tex('#123A2C'), .01)
    for i in range(3):
        box(-.22 + i * .22, .295, 1.6, .14, .01, .05, tex('#7CF2B0', glow=1.6), .003)


@prop
def till_tray():
    box(0, 0, .1, 2.6, 1.7, .2, plastic(DARK), .05)
    for i in range(4):
        box(-.95 + i * .635, .3, .205, .56, .9, .02, tex('#4B5560'), .01)
        for k in range(4):
            box(-.95 + i * .635, .3, .23 + k * .025, .48, .82, .02, paper((MINT, '#A9CBE8', '#F6C9A0', '#D9C3EE')[i]), .005)
        cyl(-.95 + i * .635, .3, .33, .13, .015, paper('#FBF6EA'), 0)
        stack(-.95 + i * .635, -.5, z=.2, n=4 - i, r=.24 - i * .025)


@prop
def factory(c='#C8705A'):
    wall = tex(c, _shade(c, .8), .85, 6, .5, 30)
    box(0, 0, .06, 2.9, 1.7, .12, stone('#B9B4AA'), .03)
    box(-.15, 0, .6, 2.3, 1.2, .96, wall, .02)
    for i in range(3):
        x = -.92 + i * .77
        shape([(x - .38, 1.08), (x + .38, 1.08), (x - .38, 1.55)], 1.2, plastic('#5D6B75'), .02)
        box(x - .02, -.61, .75, .5, .03, .3, pane('#8FC6E6'), .02)
    box(.62, -.61, .4, .4, .04, .56, plastic(GREEN), .02)
    for x, h in ((1.18, 2.1), (1.42, 1.75)):
        cyl(x, .25, h / 2 + .1, .13, h, wall, .01, r2=.1)
        torus(x, .25, h * .94, .11, .03, plastic(WHITE))
    for x, z, r in ((1.2, 2.35, .16), (1.35, 2.52, .2), (1.12, 2.6, .15)):
        ball(x, .25, z, r, tex('#EEF2F4', None, .95, 3, .3))


@prop
def conveyor(items=3, l=3.2, bad=None, item=None):
    """item: draws one load at (x, z)."""
    for x in (-l * .38, l * .38):
        for y in (-.32, .32):
            box(x, y, .28, .09, .09, .56, steel(), .02)
    out = [(l / 2 + .16 * math.cos(math.radians(a)), .62 + .16 * math.sin(math.radians(a))) for a in range(-90, 91, 15)]
    shape(out + [(-x, 1.24 - z) for x, z in out], .8, rubber('#33383D'), .01)
    for i in range(13):
        cyl(-l / 2 + i * l / 12, 0, .62, .09, .9, steel(), .01, (90, 0, 0))
    for i in range(items):
        x = (i - (items - 1) / 2) * l / items
        if item:
            item(x, .78)
        else:
            box(x, 0, 1.0, .46, .46, .44, cardboard() if i != bad else plastic(RED), .03)
            box(x, 0, 1.221, .1, .47, .006, tex('#E8D3A6'), 0)


@prop
def shelves(fill=(1, 1, 0, 1, 1, 1, 0, 0, 1), c=BLUE):
    for x in (-1.15, 1.15):
        for y in (-.35, .35):
            box(x, y, 1.1, .08, .08, 2.2, plastic(c), .015)
    for j in range(3):
        z = .15 + j * .72
        box(0, 0, z, 2.4, .8, .07, plastic(ORANGE), .015)
        for i in range(3):
            if fill[j * 3 + i]:
                k = .5 + .06 * ((i + j) % 2)
                box(-.72 + i * .72, 0, z + .035 + k / 2, .58, .58, k, cardboard(), .025)
                box(-.72 + i * .72, -.292, z + .035 + k / 2, .11, .008, k, tex('#E8D3A6'), 0)


@prop
def door(c=GREEN, open_=0):
    """A door in its frame."""
    m = plastic('#F4EFE4', .5)
    for x in (-.62, .62):
        box(x, 0, 1.12, .14, .26, 2.24, m, .02)
    box(0, 0, 2.24, 1.38, .26, .14, m, .02)
    box(0, .05, .03, 1.38, .4, .06, stone(), .01)
    with group(-.54, 0, 0, (0, 0, -open_)):
        box(.54, 0, 1.12, 1.06, .09, 2.1, plastic(c), .02)
        for z, h in ((.6, .75), (1.6, .75)):
            for x in (.3, .78):
                box(x, -.05, z, .34, .02, h, plastic(_shade(c, .82)), .02)
        ball(.96, -.1, 1.08, .06, coin_gold())


@prop
def revolving_door():
    cyl(0, 0, .06, 1.15, .12, stone(), .03)
    cyl(0, 0, 2.25, 1.15, .22, plastic(DARK), .04)
    for a in (15, 105, 195, 285):
        with group(0, 0, 0, (0, 0, a)):
            box(.52, 0, 1.13, 1.0, .03, 2.0, film('#BFE1EC', .32), .005)
            box(1.02, 0, 1.13, .06, .07, 2.0, plastic(GREEN), .01)
            box(.52, 0, 1.05, .8, .06, .05, coin_gold(), .015)
            box(.52, 0, .17, 1.0, .06, .1, plastic(GREEN), .01)
            box(.52, 0, 2.1, 1.0, .06, .06, plastic(GREEN), .01)
    cyl(0, 0, 1.13, .06, 2.0, steel(), .01)


@prop
def magnet(c=RED):
    """A horseshoe magnet, its ends to the right."""
    m, s = plastic(c, .2), steel()
    for z in (.13, .81):
        box(.25, 0, z, .7, .3, .26, m, .03)
        box(.72, 0, z, .26, .31, .27, s, .03)
    tube(arc(-.08, .47, .34, .34, 90, 270), .15, m)


@prop
def megaphone(c=ORANGE):
    """Pointing right."""
    with group(0, 0, .9, (0, 78, 0)):
        lathe([(.1, -.75), (.16, -.75), (.22, -.1), (.62, .75), (.66, .75), (.66, .82), (.58, .82), (.14, -.1)], plastic(c, .25), closed=True)
        cyl(0, 0, -.8, .13, .2, plastic(DARK), .03)
        torus(0, 0, .8, .63, .035, plastic(WHITE))
    tube(smooth([(-.35, 0, .72), (-.32, 0, .3), (-.1, 0, .3), (-.02, 0, .8)], 6, False), .06, plastic(DARK))


@prop
def candle(h=1.2, r=.3, c='#FBF3E0'):
    lathe([(0, 0), (r * 1.9, 0), (r * 2.1, .1), (r * 2.0, .1), (r * 1.8, .04), (0, .04)], coin_gold())
    m = tex(c, _shade(c, .92), .5, 3, .1, coat=.3)
    cyl(0, 0, .04 + h / 2, r, h, m, .04)
    for a, l in ((230, .5), (280, .8), (330, .35)):
        t = math.radians(a)
        tube([(r * math.cos(t), r * math.sin(t), h + .02), (r * 1.03 * math.cos(t), r * 1.03 * math.sin(t), h + .04 - l)], .055, m)
        ball(r * 1.03 * math.cos(t), r * 1.03 * math.sin(t), h + .04 - l, .07, m)
    cyl(0, 0, h + .1, .015, .14, tex(DARK), 0)
    flame(0, 0, z=h + .1, s=.42)


@prop
def balloon(c=RED, string=1.0, r=.42):
    """The knot is at z=string."""
    m = plastic(c, .1)
    lathe(smooth([(.005, 0), (r * .3, .1), (r * .95, r * 1.2), (r * .75, r * 2.05), (.005, r * 2.4)], 7, False), m, 0, 0, string + .04)
    cyl(0, 0, string + .02, .06, .08, m, .01, r2=.02)
    if string > .05:
        tube(smooth([(0, 0, string), (.05, 0, string * .6), (-.03, 0, string * .3), (0, 0, 0)], 6, False), .01, tex(MID))


@prop
def ledger(c='#7A2E2E'):
    """A closed book standing up."""
    with group(rot=(0, 0, 0)):
        box(0, 0, .85, 1.25, .34, 1.7, plastic(c, .4), .04)
        box(.05, 0, .85, 1.2, .26, 1.62, paper(), .01)
        box(-.6, 0, .85, .08, .35, 1.7, plastic(_shade(c, .7)), .03)
        box(.05, -.175, 1.25, .7, .02, .3, plastic(GOLD), .02)
        for s in (.12, 1.58):
            box(.52, -.0, s, .24, .36, .24, coin_gold(), .02)


@prop
def billboard(c=ORANGE):
    for x in (-.7, .7):
        box(x, .05, .5, .1, .1, 1.0, steel(), .02)
    box(0, 0, 1.45, 2.1, .12, 1.1, plastic(DARK), .03)
    box(0, -.065, 1.45, 1.95, .02, .96, plastic(c), .01)
    star(-.5, -.1, z=1.2, r=.27, c=YELLOW)
    for i, w in enumerate((.8, .8, .5)):
        box(.4 - (.8 - w) / 2, -.08, 1.68 - i * .22, w, .015, .09, plastic(WHITE), .01)


@prop
def eraser():
    box(0, 0, .13, .72, .34, .26, plastic(BLUE), .03)
    box(.3, 0, .13, .32, .3, .235, rubber('#F2A7B4'), .05)


@prop
def adding_machine():
    v = [(-.8, -.65, 0), (.8, -.65, 0), (.8, .6, 0), (-.8, .6, 0), (-.8, -.65, .25), (.8, -.65, .25), (.8, .3, .8), (-.8, .3, .8), (.8, .6, .8), (-.8, .6, .8)]
    _mesh(v, [(3, 2, 1, 0), (0, 1, 5, 4), (4, 5, 6, 7), (7, 6, 8, 9), (2, 3, 9, 8), (1, 2, 8, 6, 5), (3, 0, 4, 7, 9)], plastic('#5E9C86', .3), .06, 0, 0, 0, (0, 0, 0), smooth=False)
    with group(0, -.18, .53, (30, 0, 0)):
        for i in range(5):
            for j in range(4):
                cyl(-.5 + i * .25, -.38 + j * .25, .05, .085, .1, plastic((WHITE, WHITE, WHITE, ORANGE, RED)[i]), .03)
    cyl(0, .45, .95, .2, 1.0, paper('#FFFDF6'), .01, (0, 90, 0))
    pts = smooth([(.28, .95), (.22, 1.2), (.35, 1.55), (.6, 1.75), (.5, 2.0)], 8, False)
    vs, fs = [], []
    for i, (y, z) in enumerate(pts):
        vs += [(-.4, y, z), (.4, y, z)]
        if i:
            fs.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    o = _mesh(vs, fs, paper('#FBF0D9'), 0, 0, 0, 0, (0, 0, 0))
    o.modifiers.new('t', 'SOLIDIFY').thickness = .015
    tube([(.8, .1, .5), (1.05, .1, .5), (1.05, -.1, 1.05)], .035, steel())
    ball(1.05, -.1, 1.08, .09, plastic(RED))


@prop
def teddy(c='#B9793F'):
    m, light = tex(c, _shade(c, .75), .95, 9, .8, 60), tex('#F0D9B4', None, .95, 9, .7, 60)
    ball(0, 0, .5, 1, m, (.42, .36, .45))
    ball(0, -.2, .48, 1, light, (.26, .2, .3))
    ball(0, 0, 1.15, .36, m)
    ball(0, -.28, 1.08, 1, light, (.17, .13, .13))
    ball(0, -.4, 1.13, .05, tex('#22262A'))
    for s in (-1, 1):
        ball(s * .28, 0, 1.44, .13, m)
        ball(s * .13, -.32, 1.25, .035, tex('#15181B', rough=.1))
        ball(s * .45, -.12, .68, 1, m, (.14, .14, .27), (0, -s * 35, 0))
        ball(s * .28, -.32, .16, 1, m, (.17, .3, .17))
        ball(s * .28, -.6, .18, .1, light, (1, .3, 1))
    ribbon(0, -.36, .84, s=.42, c=GREEN)


@prop
def dna(h=2.0):
    for i in range(26):
        t = i / 25
        a = t * math.tau * 1.4
        z = .1 + h * t
        p, q = (.4 * math.cos(a), .4 * math.sin(a), z), (-.4 * math.cos(a), -.4 * math.sin(a), z)
        ball(*p, .1, plastic(GREEN, .2))
        ball(*q, .1, plastic(BLUE, .2))
        if i % 2 == 0:
            tube([p, (0, 0, z)], .035, plastic(ORANGE))
            tube([(0, 0, z), q], .035, plastic(YELLOW))


@prop
def sunflower(r=.75):
    tube(smooth([(0, .1, 0), (.05, .1, .6), (0, .05, 1.1)], 5, False), .06, tex('#5BA83A'))
    with group(0, 0, 1.35, (90, 0, 0)):
        for i in range(20):
            with group(rot=(0, 0, i * 18)):
                ball(r * .92, 0, -.02 * (i % 2), 1, plastic('#FFC21F', .5), (r * .36, .11, .03))
        cyl(0, 0, 0, r * .66, .12, tex('#5A3320', None, .9, 8, .5), .04)
        for i in range(1, 150):
            a, d = i * 2.39996, r * .62 * math.sqrt(i / 150)
            ball(d * math.cos(a), d * math.sin(a), .07, .035, tex('#8A5A2C' if i > 60 else '#3A2114'))


@prop
def chain_hang(w=2.4, sag=.9, h=1.8):
    for x in (-w / 2, w / 2):
        box(x, 0, h / 2 + .05, .12, .12, h + .1, wood(), .02)
        ball(x, 0, h + .14, .1, coin_gold())
    n, k = 26, 1.55
    pts = [(-w / 2 + w * i / n, h - sag + sag * (math.cosh(k * (2 * i / n - 1)) - 1) / (math.cosh(k) - 1)) for i in range(n + 1)]
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        with group((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, (0, -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), 0)):
            with group(rot=(90 if i % 2 else 0, 0, 0)):
                torus(0, 0, 0, .062, .019, coin_gold()).scale = (1.25, .8, 1)


@prop
def box_plot():
    """Whiskers, box and middle line on a stand."""
    box(0, .1, .05, 2.9, .6, .1, wood(), .03)
    m = plastic(DARK)
    tube([(-1.2, 0, .95), (1.0, 0, .95)], .035, m)
    for x in (-1.2, 1.0):
        box(x, 0, .95, .06, .1, .55, m, .02)
    box(-.15, 0, .95, 1.0, .3, .8, plastic(GREEN), .04)
    box(.05, -.02, .95, .07, .32, .84, plastic(YELLOW), .02)
    for x in (1.25, 1.42):
        ball(x, 0, .95, .075, plastic(RED))
    for x in (-.8, .55):
        tube([(x, .1, .1), (x, .05, .9)], .03, steel())


@prop
def swimmer():
    """A swimmer in the water."""
    sea(0, .1, w=2.6, d=1.6)
    skin = tex('#E8B48E', '#D99C74', .6, 3, .1)
    ball(.25, -.1, .55, .26, skin)
    ball(.25, -.08, .66, 1, plastic(RED, .2), (.28, .28, .2))
    tube(smooth([(0, -.1, .4), (-.15, -.35, .85), (.35, -.6, .95), (.75, -.65, .5)], 7, False), .1, skin)
    ball(-.35, .05, .4, 1, skin, (.5, .28, .14))
