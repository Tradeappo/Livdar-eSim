"""Renders the illustration masters of the Toolkit. Free: Blender on the CPU, nothing leaves the machine.

    pip install bpy pillow
    python scripts/tools-engine/art/render.py <folder> [slug ...] [--part 1/2] [--width 800] [--samples 8]
    node scripts/tools-engine/import-art.mjs <folder>

Without slugs it renders every scene of the scenes files; a master that is already in the folder is
skipped, so an interrupted run continues where it stopped. --part shares the work between processes.
A scene with clear glass gets four times the samples, because glass stays grainy without them.
"""
import argparse, os, sys, traceback
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import kit
from scenes import SCENES
import scenes_travel, scenes_measure, scenes_home, scenes_science, scenes_money, scenes_physics, scenes_works  # noqa: F401  (they add their scenes to SCENES)
from PIL import Image, ImageChops


def clean(path):
    """Drops the faint outer part of the shadow, so that the corners are fully clear and the shadow never ends in a line.
    It also keeps the web file under 20 KB: a wide soft shadow costs more bytes than the objects."""
    im = Image.open(path)
    r, g, b, a = im.split()
    w, h = im.size
    a = a.point([max(0, round((v - 66) * 255 / 189)) for v in range(256)])
    m = w // 40
    ramp = [min(1, i / m) for i in range(max(w, h))]
    row = Image.new('L', (w, 1))
    row.putdata([round(255 * min(ramp[i], ramp[w - 1 - i])) for i in range(w)])
    col = Image.new('L', (1, h))
    col.putdata([round(255 * min(ramp[i], ramp[h - 1 - i])) for i in range(h)])
    edge = ImageChops.multiply(row.resize((w, h)), col.resize((w, h)))
    Image.merge('RGBA', (r, g, b, ImageChops.multiply(a, edge))).save(path)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('folder', type=Path)
    p.add_argument('slugs', nargs='*')
    p.add_argument('--part', default='1/1')
    p.add_argument('--width', type=int, default=800)
    p.add_argument('--samples', type=int, default=8)
    o = p.parse_args()
    unknown = [s for s in o.slugs if s not in SCENES]
    if unknown:
        sys.exit(f'No scene for: {", ".join(unknown)}')
    k, n = map(int, o.part.split('/'))
    o.folder.mkdir(parents=True, exist_ok=True)
    failed = []
    for slug in (o.slugs or list(SCENES))[k - 1::n]:
        out = o.folder / f'{slug}.png'
        if out.exists():
            continue
        kit.reset()
        kit.stage()
        try:
            SCENES[slug]()
        except Exception:
            traceback.print_exc()
            failed.append(slug)
            continue
        kit.frame()
        part = o.folder / f'.{slug}.part.png'
        kit.render(str(part), o.width, o.samples * (4 if kit.has_glass() else 1))
        clean(part)
        os.replace(part, out)
        print('rendered', slug, flush=True)
    if failed:
        sys.exit(f'Scenes with an error: {", ".join(failed)}')


main()
