"""Sea surface temperature by month for the LIVDAR sea temperature tool.

Source: NOAA 1/4 degree Daily Optimum Interpolation Sea Surface Temperature
(OISST) v2.1, AVHRR only, final, served by NOAA CoastWatch ERDDAP as dataset
ncdcOisst21Agg_LonPM180. Dataset licence (ERDDAP): "The data may be used and
redistributed for free but is not intended for legal use, since it may contain
inaccuracies." NOAA Climate Data Record, US federal work.

  capture  reads the time axis of the dataset for 1991-2020 (the ERDDAP
           aggregation lacks some days in 1992 to 1998), then for each coastal
           city below finds the nearest valid ocean cell in a 1 x 1 degree box
           around the city (one request for one day) and reads that cell at
           every 5th available time step from 1991-01-01 to 2020-12-31 (one
           request per city, sequential, with a pause). A calendar month of a
           year that this stride misses is read in full (stride 1). Writes
           data/toolkit/captures/oisst-sea-temperature-<date>.json with the
           sampled dates once, and per city the cell, its distance and the
           sampled values only.
  build    reads the newest capture and writes lib/toolkit/data/sea-temperature.json.
           For each calendar month: the mean of the sampled days of that month
           in each year, then the mean of the 30 yearly values, so every year
           counts the same. A city whose nearest ocean cell is farther than
           MAX_KM, or that lacks a value for any month of any year, is dropped
           (never filled by a guess).
  check    exits 1 when the built file differs from what build would write.

City coordinates come from the LIVDAR place index (public/toolkit/data/places.json,
GeoNames, CC BY 4.0), looked up by GeoNames id.

Exact queries (ERDDAP griddap, CSV):
  cell:   {ERDDAP}.csv?sst[(2000-01-01T12:00:00Z)][(0.0)][(lat-0.5):(lat+0.5)][(lon-0.5):(lon+0.5)]
  axis:   {ERDDAP}.csv?time[(1991-01-01T12:00:00Z):1:(2020-12-31T12:00:00Z)]
  series: {ERDDAP}.csv?sst[(1991-01-01T12:00:00Z):5:(2020-12-31T12:00:00Z)][(0.0)][(cellLat)][(cellLon)]
  month:  {ERDDAP}.csv?sst[(YYYY-MM-01T12:00:00Z):1:(YYYY-MM-lastT12:00:00Z)][(0.0)][(cellLat)][(cellLon)]

Run with python3 -I scripts/toolkit/sea-temperature.py capture|build|check
"""

import datetime
import glob
import json
import math
import os
import ssl
import sys
import time
import urllib.parse
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CAPTURES = os.path.join(ROOT, 'data', 'toolkit', 'captures')
OUT = os.path.join(ROOT, 'lib', 'toolkit', 'data', 'sea-temperature.json')
PLACES = os.path.join(ROOT, 'public', 'toolkit', 'data', 'places.json')

ERDDAP = 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/ncdcOisst21Agg_LonPM180'
INFO = 'https://coastwatch.pfeg.noaa.gov/erddap/info/ncdcOisst21Agg_LonPM180/index.html'
START, END, STRIDE = '1991-01-01', '2020-12-31', 5
CELL_DAY = '2000-01-01'
MAX_KM = 35.0

# GeoNames ids of well known coastal cities and resorts in the LIVDAR place index.
CITIES = [
    3128760, 2509954, 2514256, 2512989, 2515270, 2511174,  # ES
    2267057, 2735943,  # PT
    2990440, 2995469,  # FR
    3172394, 2523920, 3182351,  # IT
    264371, 734077,  # GR
    323777, 311046,  # TR
    146384, 726050, 732770,  # CY, BG
    3099434, 2891122,  # PL, DE
    2654710,  # GB
    4164138, 5391811, 5856195, 4930956, 5391959,  # US
    3531673, 3991328, 3553478, 4568127,  # MX, CU, PR
    3451190, 3450554, 3390760, 3399415, 3463237, 3449433,  # BR
    3441575, 3430863, 3868121, 3687238,  # UY, AR, CL, CO
    1856035, 1863967, 1848354,  # JP
    1838524,  # KR
    1645528, 1635882,  # ID
    1717512, 1572151, 1583992,  # PH, VN
    1819729, 1880252, 1735106,  # HK, SG, MY
    2147714, 2165087, 2063523,  # AU
    2193733,  # NZ
    292223, 293397, 361291,  # AE, IL, EG
    2561668, 2464915,  # MA, TN
    3369157, 1007311, 186301,  # ZA, KE
    1248991,  # LK
]

DASHES = dict.fromkeys([0x2010, 0x2011, 0x2012, 0x2013, 0x2014, 0x2015, 0x2212], '-')


def clean(s):
    return s.translate(DASHES) if isinstance(s, str) else s


def fetch_text(url, tries=6):
    ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or None)
    req = urllib.request.Request(url, headers={'User-Agent': 'livdar-tools-data/1.0'})
    for i in range(tries):
        try:
            with urllib.request.urlopen(req, context=ctx, timeout=600) as r:
                return r.read().decode('utf-8')
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                raise
            print('  retry after', repr(e)[:120], file=sys.stderr)
            time.sleep(10 * (i + 1))


def q(s):
    return urllib.parse.quote(s, safe='(),:.=')


def csv_rows(text):
    lines = text.strip().split('\n')[2:]
    return [l.split(',') for l in lines]


def haversine(a, b, c, d):
    r = math.pi / 180
    x = math.sin((c - a) * r / 2) ** 2 + math.cos(a * r) * math.cos(c * r) * math.sin((d - b) * r / 2) ** 2
    return 2 * 6371.0088 * math.asin(math.sqrt(x))


def month_end(ym):
    y, m = int(ym[:4]), int(ym[5:7])
    nxt = datetime.date(y + (m == 12), m % 12 + 1, 1)
    return (nxt - datetime.timedelta(days=1)).isoformat()


def capture():
    places = json.load(open(PLACES, encoding='utf-8'))
    by_id = {c[0]: c for c in places['cities']}
    axis = [r[0][:10] for r in csv_rows(fetch_text(f"{ERDDAP}.csv?{q(f'time[({START}T12:00:00Z):1:({END}T12:00:00Z)]')}"))]
    sampled = axis[::STRIDE]
    have = {d[:7] for d in sampled}
    months = ['%d-%02d' % (y, m) for y in range(int(START[:4]), int(END[:4]) + 1) for m in range(1, 13)]
    extra = [ym for ym in months if ym not in have]
    dates = sorted(sampled + [d for d in axis if d[:7] in extra])
    out = []
    for n, gid in enumerate(CITIES, 1):
        gid_, name, country, lat, lon, _zone = by_id[gid]
        print(f'[{n}/{len(CITIES)}] {name}', file=sys.stderr)
        box = q(f'sst[({CELL_DAY}T12:00:00Z)][(0.0)][({lat - 0.5:.3f}):({lat + 0.5:.3f})][({lon - 0.5:.3f}):({lon + 0.5:.3f})]')
        rows = csv_rows(fetch_text(f'{ERDDAP}.csv?{box}'))
        cells = [(haversine(lat, lon, float(r[2]), float(r[3])), float(r[2]), float(r[3])) for r in rows if r[4] != 'NaN']
        entry = {'geonameId': gid, 'name': clean(name), 'country': country, 'lat': lat, 'lon': lon}
        time.sleep(1)
        if not cells:
            entry['cell'] = None
            out.append(entry)
            continue
        km, clat, clon = min(cells)
        entry['cell'] = {'lat': clat, 'lon': clon, 'km': round(km, 1)}
        rows = csv_rows(fetch_text(f"{ERDDAP}.csv?{q(f'sst[({START}T12:00:00Z):{STRIDE}:({END}T12:00:00Z)][(0.0)][({clat})][({clon})]')}"))
        for ym in extra:
            time.sleep(1)
            # ERDDAP snaps a bound to the nearest available day, which may lie in the next or previous month.
            rows += [r for r in csv_rows(fetch_text(f"{ERDDAP}.csv?{q(f'sst[({ym}-01T12:00:00Z):1:({month_end(ym)}T12:00:00Z)][(0.0)][({clat})][({clon})]')}")) if r[0][:7] == ym]
        rows.sort(key=lambda r: r[0])
        if [r[0][:10] for r in rows] != dates:
            raise SystemExit(f'unexpected time axis for {name}')
        entry['values'] = [None if r[4] == 'NaN' else float(r[4]) for r in rows]
        out.append(entry)
        time.sleep(2)
    today = datetime.date.today().isoformat()
    cap = {
        'source': 'NOAA OISST v2.1 (ncdcOisst21Agg_LonPM180) via NOAA CoastWatch ERDDAP',
        'url': INFO,
        'capturedOn': today,
        'axisQuery': f'{ERDDAP}.csv?time[({START}T12:00:00Z):1:({END}T12:00:00Z)]',
        'cellQuery': f'{ERDDAP}.csv?sst[({CELL_DAY}T12:00:00Z)][(0.0)][(lat-0.5):(lat+0.5)][(lon-0.5):(lon+0.5)]',
        'seriesQuery': f'{ERDDAP}.csv?sst[({START}T12:00:00Z):{STRIDE}:({END}T12:00:00Z)][(0.0)][(cellLat)][(cellLon)]',
        'monthQuery': f'{ERDDAP}.csv?sst[(YYYY-MM-01T12:00:00Z):1:(YYYY-MM-lastT12:00:00Z)][(0.0)][(cellLat)][(cellLon)] for ' + ', '.join(extra),
        'start': START, 'end': END, 'strideSteps': STRIDE, 'availableSteps': len(axis), 'units': 'degree_C',
        'note': 'values[i] is the daily SST of dates[i] at the cell; null where the source gave NaN',
        'dates': dates,
        'cities': out,
    }
    path = os.path.join(CAPTURES, f'oisst-sea-temperature-{today}.json')
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(cap, fh, ensure_ascii=False, separators=(',', ':'))
        fh.write('\n')
    print('wrote', path, file=sys.stderr)


def newest_capture():
    files = sorted(glob.glob(os.path.join(CAPTURES, 'oisst-sea-temperature-*.json')))
    if not files:
        raise SystemExit('no capture: run capture first')
    return files[-1]


def build_data():
    path = newest_capture()
    cap = json.load(open(path, encoding='utf-8'))
    years = list(range(int(cap['start'][:4]), int(cap['end'][:4]) + 1))
    cities, dropped = [], []
    for c in cap['cities']:
        cell = c.get('cell')
        if not cell or cell['km'] > MAX_KM:
            dropped.append({'name': c['name'], 'country': c['country'], 'reason': 'no ocean cell within %d km' % MAX_KM})
            continue
        acc = {}
        for d, v in zip(cap['dates'], c['values']):
            if v is None:
                continue
            key = (int(d[:4]), int(d[5:7]))
            s_, n_ = acc.get(key, (0.0, 0))
            acc[key] = (s_ + v, n_ + 1)
        if any((y, m) not in acc for y in years for m in range(1, 13)):
            dropped.append({'name': c['name'], 'country': c['country'], 'reason': 'a month of a year without values'})
            continue
        counts = [sum(acc[(y, m)][1] for y in years) for m in range(1, 13)]
        yearly = [[acc[(y, m)][0] / acc[(y, m)][1] for y in years] for m in range(1, 13)]
        means = [round(sum(yearly[m]) / len(years), 1) for m in range(12)]
        cities.append({
            'id': str(c['geonameId']), 'name': c['name'], 'country': c['country'],
            'lat': c['lat'], 'lon': c['lon'],
            'cell': {'lat': cell['lat'], 'lon': cell['lon'], 'km': cell['km']},
            'samples': counts,
            'c': means,
        })
    cities.sort(key=lambda x: (x['name'], x['country']))
    return {
        'builtFrom': 'scripts/toolkit/sea-temperature.py',
        'capture': os.path.relpath(path, ROOT),
        'asOf': cap['capturedOn'],
        'period': '1991-2020',
        'source': {
            'name': 'NOAA 1/4 degree Daily Optimum Interpolation Sea Surface Temperature (OISST) v2.1, AVHRR only, final, via NOAA CoastWatch ERDDAP (ncdcOisst21Agg_LonPM180)',
            'url': cap['url'],
            'licence': 'The data may be used and redistributed for free but is not intended for legal use (ERDDAP dataset licence); NOAA Climate Data Record, US federal work',
            'attribution': 'Sea surface temperature: NOAA NCEI OISST v2.1, via NOAA CoastWatch ERDDAP. City coordinates: GeoNames (CC BY 4.0).',
        },
        'meaning': 'Mean sea surface temperature (C) of each calendar month over 1991-2020 at the 0.25 degree ocean cell nearest to the city, from every 5th available day of the daily analysis (%s to %s), each year weighted equally.' % (cap['start'], cap['end']),
        'caution': 'A 30 year monthly average of the open water cell, not today\'s water and not a forecast. Water at a beach, in a bay or after wind and upwelling can be several degrees warmer or colder.',
        'method': 'Nearest valid ocean cell within %d km of the city (searched in a 1 x 1 degree box); every 5th available daily value from 1991-01-01 to 2020-12-31 (a month the stride misses is read in full); for each calendar month the mean of each year, then the mean of the 30 years, rounded to 0.1 C.' % int(MAX_KM),
        'dropped': dropped,
        'cities': cities,
    }


def render(data):
    return json.dumps(data, ensure_ascii=False, indent=1) + '\n'


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'build'
    if cmd == 'capture':
        capture()
    elif cmd == 'build':
        text = render(build_data())
        with open(OUT, 'w', encoding='utf-8') as fh:
            fh.write(text)
        print('wrote', OUT)
    elif cmd == 'check':
        cur = open(OUT, encoding='utf-8').read()
        sys.exit(0 if cur == render(build_data()) else 1)
    else:
        raise SystemExit('usage: capture | build | check')
