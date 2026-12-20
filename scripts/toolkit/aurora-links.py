"""Static data of the LIVDAR aurora viewing planner. Nothing is fetched at runtime.

  capture  reads the IGRF-14 coefficient table of the International Association
           of Geomagnetism and Aeronomy, served by NOAA NCEI, and keeps its
           header and the three degree 1 lines (g10, g11, h11); checks that
           each official link below answers (HTTP status recorded). Writes
           data/toolkit/captures/aurora-igrf14-links-<date>.json.
  build    writes lib/toolkit/data/aurora-links.json from the newest capture:
           the links that answered with HTTP 200, the IGRF-14 dipole
           coefficients of epoch 2025.0 and a list of high latitude cities
           whose coordinates come from the LIVDAR place index
           (public/toolkit/data/places.json, GeoNames, CC BY 4.0).
  check    exits 1 when the built file differs from what build would write.

Queries:
  https://www.ngdc.noaa.gov/IAGA/vmod/coeffs/igrf14coeffs.txt
  each URL in LINKS (GET, redirects followed)

Run with python3 -I scripts/toolkit/aurora-links.py capture|build|check
"""

import datetime
import glob
import json
import os
import ssl
import sys
import time
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CAPTURES = os.path.join(ROOT, 'data', 'toolkit', 'captures')
OUT = os.path.join(ROOT, 'lib', 'toolkit', 'data', 'aurora-links.json')
PLACES = os.path.join(ROOT, 'public', 'toolkit', 'data', 'places.json')
IGRF = 'https://www.ngdc.noaa.gov/IAGA/vmod/coeffs/igrf14coeffs.txt'
EPOCH = '2025.0'
REFERENCE_YEAR = 2027

# Official live aurora and space weather products (public sector services).
LINKS = [
    {'id': 'swpcOval', 'provider': 'NOAA Space Weather Prediction Center (US)', 'name': 'Aurora, 30 minute forecast', 'url': 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast'},
    {'id': 'swpcKp', 'provider': 'NOAA Space Weather Prediction Center (US)', 'name': 'Planetary K index', 'url': 'https://www.swpc.noaa.gov/products/planetary-k-index'},
    {'id': 'swpc3day', 'provider': 'NOAA Space Weather Prediction Center (US)', 'name': '3 day forecast', 'url': 'https://www.swpc.noaa.gov/products/3-day-forecast'},
    {'id': 'swpcAurora', 'provider': 'NOAA Space Weather Prediction Center (US)', 'name': 'Aurora dashboard', 'url': 'https://www.swpc.noaa.gov/phenomena/aurora'},
    {'id': 'metOffice', 'provider': 'Met Office (UK)', 'name': 'Space weather forecast', 'url': 'https://www.metoffice.gov.uk/weather/specialist-forecasts/space-weather'},
    {'id': 'fmi', 'provider': 'Finnish Meteorological Institute', 'name': 'Auroras and space weather', 'url': 'https://en.ilmatieteenlaitos.fi/auroras-and-space-weather'},
    {'id': 'canada', 'provider': 'Natural Resources Canada, Space Weather Canada', 'name': 'Short term forecast by zone', 'url': 'https://www.spaceweather.gc.ca/forecast-prevision/short-court/zone-en.php'},
    {'id': 'bom', 'provider': 'Australian Bureau of Meteorology, Space Weather Forecasting Centre', 'name': 'Aurora', 'url': 'https://www.sws.bom.gov.au/Aurora'},
    {'id': 'vedur', 'provider': 'Icelandic Met Office', 'name': 'Aurora forecast', 'url': 'https://en.vedur.is/weather/forecasts/aurora/'},
]

# GeoNames ids of high latitude cities in the LIVDAR place index, and two in
# the south (the aurora australis).
CITIES = [524305, 643492, 3133880, 5879400, 634963, 3161732, 658225, 3143244, 588409, 2673730, 498817, 633679,
          2657832, 2711537, 456172, 2650225, 2648579, 2618425, 5946768, 6141256, 5913490, 6183235, 5037649, 5809844,
          2163355, 2192362]


def fetch(url, timeout=40):
    ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or None)
    req = urllib.request.Request(url, headers={'User-Agent': 'livdar-tools-data/1.0'})
    with urllib.request.urlopen(req, context=ctx, timeout=timeout) as r:
        return r.status, r.read().decode('utf-8', 'replace')


def capture():
    status, text = fetch(IGRF)
    lines = text.split('\n')
    keep = [l for l in lines[:4]] + [l for l in lines if l.split()[:3] in (['g', '1', '0'], ['g', '1', '1'], ['h', '1', '1'])]
    checks = []
    for l in LINKS:
        try:
            code, _ = fetch(l['url'])
        except Exception as e:  # noqa: BLE001
            code = getattr(e, 'code', None) or ('error: ' + type(e).__name__)
        checks.append({'url': l['url'], 'status': code})
        time.sleep(1)
    today = datetime.date.today().isoformat()
    cap = {'capturedOn': today, 'igrfUrl': IGRF, 'igrfLines': keep, 'linkChecks': checks}
    path = os.path.join(CAPTURES, f'aurora-igrf14-links-{today}.json')
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(cap, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    print('wrote', path, file=sys.stderr)


def newest_capture():
    files = sorted(glob.glob(os.path.join(CAPTURES, 'aurora-igrf14-links-*.json')))
    if not files:
        raise SystemExit('no capture: run capture first')
    return files[-1]


def build_data():
    path = newest_capture()
    cap = json.load(open(path, encoding='utf-8'))
    head = cap['igrfLines'][3].split()
    col = head.index(EPOCH)
    coef = {}
    for l in cap['igrfLines'][4:]:
        p = l.split()
        coef[f'{p[0]}{p[1]}{p[2]}'] = float(p[col])
    ok = {c['url'] for c in cap['linkChecks'] if c['status'] == 200}
    places = json.load(open(PLACES, encoding='utf-8'))
    by_id = {c[0]: c for c in places['cities']}
    cities = sorted(({'id': str(g), 'name': by_id[g][1], 'country': by_id[g][2], 'lat': by_id[g][3], 'lon': by_id[g][4]} for g in CITIES), key=lambda c: (-abs(c['lat']), c['name']))
    return {
        'builtFrom': 'scripts/toolkit/aurora-links.py',
        'capture': os.path.relpath(path, ROOT),
        'asOf': cap['capturedOn'],
        'source': {
            'name': 'Official live aurora and space weather products (links only); IGRF-14 (IAGA, served by NOAA NCEI) dipole coefficients; NOAA solar equations',
            'url': 'https://www.ncei.noaa.gov/products/international-geomagnetic-reference-field',
            'licence': 'Links only, nothing copied from the linked services. IGRF coefficients: published model of the International Association of Geomagnetism and Aeronomy, served by NOAA NCEI (US federal work). City coordinates: GeoNames (CC BY 4.0).',
            'attribution': 'Geomagnetic latitude: IGRF-14 dipole (IAGA, NOAA NCEI). Darkness: NOAA solar equations. City coordinates: GeoNames.',
        },
        'meaning': 'Links to official live aurora forecasts that answered on the capture date, the degree 1 coefficients of IGRF-14 at epoch %s (nT) for the centred dipole, and the cities offered in the planner.' % EPOCH,
        'caution': 'No aurora forecast or probability is stored or computed here: the aurora depends on live space weather and clouds. Use the linked live services.',
        'referenceYear': REFERENCE_YEAR,
        'dipole': {'epoch': f'IGRF-14 {EPOCH}', 'g10': coef['g10'], 'g11': coef['g11'], 'h11': coef['h11']},
        'links': [dict(l, checked=cap['capturedOn']) for l in LINKS if l['url'] in ok],
        'linksLeftOut': [{'url': c['url'], 'status': c['status']} for c in cap['linkChecks'] if c['status'] != 200],
        'cities': cities,
    }


def render(data):
    return json.dumps(data, ensure_ascii=False, indent=1) + '\n'


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'build'
    if cmd == 'capture':
        capture()
    elif cmd == 'build':
        with open(OUT, 'w', encoding='utf-8') as fh:
            fh.write(render(build_data()))
        print('wrote', OUT)
    elif cmd == 'check':
        sys.exit(0 if open(OUT, encoding='utf-8').read() == render(build_data()) else 1)
    else:
        raise SystemExit('usage: capture | build | check')
