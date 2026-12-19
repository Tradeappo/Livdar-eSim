"""Freeze dates of US weather stations for the LIVDAR frost date calculator.

Source: NOAA National Centers for Environmental Information (NCEI), U.S.
Climate Normals 1991-2020, annual and seasonal normals by station
(https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/access/).
A work of the US federal government, public domain in the United States
(17 U.S.C. 105).

  capture  reads the by-station CSV of each station below, one request at a
           time with a pause, and keeps only the fields the tool uses: the
           station metadata and, for 32F and 28F, the 10%, 50% and 90%
           probability dates of the last spring and first fall occurrence and
           the growing season length, each with its flags. Writes
           data/toolkit/captures/ncei-freeze-normals-<date>.json.
  build    writes lib/toolkit/data/freeze-dates-us.json from the newest capture.
           A station is kept only when every kept field has a value with the
           completeness flag S (standard) and no measurement flag.
  check    exits 1 when the built file differs from what build would write.

Query: https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/access/<GHCN id>.csv

Run with python3 -I scripts/toolkit/freeze-dates-us.py capture|build|check
"""

import csv
import datetime
import glob
import io
import json
import os
import ssl
import sys
import time
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CAPTURES = os.path.join(ROOT, 'data', 'toolkit', 'captures')
OUT = os.path.join(ROOT, 'lib', 'toolkit', 'data', 'freeze-dates-us.json')
BASE = 'https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/access/'
DOC = 'https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/doc/'

# GHCN-Daily ids of first order stations of major US cities, with the city
# label LIVDAR shows. The station name in the capture is the source's own.
STATIONS = [
    ('USW00013874', 'Atlanta, GA'), ('USW00003017', 'Denver, CO'), ('USW00094846', 'Chicago, IL'),
    ('USW00094728', 'New York City, NY (Central Park)'), ('USW00014739', 'Boston, MA'), ('USW00013739', 'Philadelphia, PA'),
    ('USW00013743', 'Washington, DC'), ('USW00093721', 'Baltimore, MD'), ('USW00094823', 'Pittsburgh, PA'),
    ('USW00014733', 'Buffalo, NY'), ('USW00014735', 'Albany, NY'), ('USW00014768', 'Rochester, NY'),
    ('USW00014740', 'Hartford, CT'), ('USW00014765', 'Providence, RI'), ('USW00014764', 'Portland, ME'),
    ('USW00014742', 'Burlington, VT'), ('USW00013740', 'Richmond, VA'), ('USW00013722', 'Raleigh, NC'),
    ('USW00013881', 'Charlotte, NC'), ('USW00013883', 'Columbia, SC'), ('USW00013880', 'Charleston, SC'),
    ('USW00003822', 'Savannah, GA'), ('USW00013889', 'Jacksonville, FL'), ('USW00013876', 'Birmingham, AL'),
    ('USW00013897', 'Nashville, TN'), ('USW00013893', 'Memphis, TN'), ('USW00013891', 'Knoxville, TN'),
    ('USW00093821', 'Louisville, KY'), ('USW00093814', 'Cincinnati, OH'), ('USW00014821', 'Columbus, OH'),
    ('USW00014820', 'Cleveland, OH'), ('USW00094847', 'Detroit, MI'), ('USW00094860', 'Grand Rapids, MI'),
    ('USW00093819', 'Indianapolis, IN'), ('USW00014839', 'Milwaukee, WI'), ('USW00014837', 'Madison, WI'),
    ('USW00014922', 'Minneapolis, MN'), ('USW00014933', 'Des Moines, IA'), ('USW00013994', 'St. Louis, MO'),
    ('USW00003947', 'Kansas City, MO'), ('USW00014942', 'Omaha, NE'), ('USW00003928', 'Wichita, KS'),
    ('USW00013967', 'Oklahoma City, OK'), ('USW00013968', 'Tulsa, OK'), ('USW00013963', 'Little Rock, AR'),
    ('USW00003927', 'Dallas Fort Worth, TX'), ('USW00013958', 'Austin, TX'), ('USW00012921', 'San Antonio, TX'),
    ('USW00012960', 'Houston, TX'), ('USW00023044', 'El Paso, TX'), ('USW00012916', 'New Orleans, LA'),
    ('USW00014914', 'Fargo, ND'), ('USW00014944', 'Sioux Falls, SD'), ('USW00024090', 'Rapid City, SD'),
    ('USW00024033', 'Billings, MT'), ('USW00024018', 'Cheyenne, WY'), ('USW00024127', 'Salt Lake City, UT'),
    ('USW00024131', 'Boise, ID'), ('USW00024157', 'Spokane, WA'), ('USW00024233', 'Seattle, WA'),
    ('USW00024229', 'Portland, OR'), ('USW00023185', 'Reno, NV'), ('USW00023169', 'Las Vegas, NV'),
    ('USW00023183', 'Phoenix, AZ'), ('USW00023160', 'Tucson, AZ'), ('USW00023050', 'Albuquerque, NM'),
    ('USW00093193', 'Fresno, CA'), ('USW00023232', 'Sacramento, CA'), ('USW00026451', 'Anchorage, AK'),
]

THRESHOLDS = ('32', '28')
PROBS = ('10', '50', '90')
FIELDS = [f'ANN-TMIN-{kind}-T{t}FP{p}' for kind in ('PRBLST', 'PRBFST', 'PRBGSL') for t in THRESHOLDS for p in PROBS]
META = ('STATION', 'NAME', 'LATITUDE', 'LONGITUDE', 'ELEVATION')

DASHES = dict.fromkeys([0x2010, 0x2011, 0x2012, 0x2013, 0x2014, 0x2015, 0x2212], '-')


def fetch_text(url, tries=6):
    ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or None)
    req = urllib.request.Request(url, headers={'User-Agent': 'livdar-tools-data/1.0'})
    for i in range(tries):
        try:
            with urllib.request.urlopen(req, context=ctx, timeout=120) as r:
                return r.read().decode('utf-8')
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                raise
            print('  retry after', repr(e)[:120], file=sys.stderr)
            time.sleep(5 * (i + 1))


def capture():
    rows = []
    for n, (sid, label) in enumerate(STATIONS, 1):
        print(f'[{n}/{len(STATIONS)}] {sid} {label}', file=sys.stderr)
        text = fetch_text(BASE + sid + '.csv')
        rec = next(csv.DictReader(io.StringIO(text)))
        keep = {k: rec[k].strip().translate(DASHES) for k in META}
        for f in FIELDS:
            keep[f] = rec.get(f, '').strip()
            for pre in ('meas_flag_', 'comp_flag_', 'years_'):
                keep[pre + f] = rec.get(pre + f, '').strip()
        rows.append({'label': label, 'record': keep})
        time.sleep(1)
    today = datetime.date.today().isoformat()
    cap = {
        'source': 'NOAA NCEI U.S. Climate Normals 1991-2020, annual and seasonal normals by station',
        'url': BASE, 'doc': DOC, 'capturedOn': today,
        'query': BASE + '<GHCN id>.csv',
        'fieldsKept': list(META) + FIELDS,
        'stations': rows,
    }
    path = os.path.join(CAPTURES, f'ncei-freeze-normals-{today}.json')
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(cap, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    print('wrote', path, file=sys.stderr)


def newest_capture():
    files = sorted(glob.glob(os.path.join(CAPTURES, 'ncei-freeze-normals-*.json')))
    if not files:
        raise SystemExit('no capture: run capture first')
    return files[-1]


def mmdd(v):
    m, d = v.split('/')
    datetime.date(2001, int(m), int(d))  # a valid day of a common year
    return f'{int(m):02d}-{int(d):02d}'


def build_data():
    path = newest_capture()
    cap = json.load(open(path, encoding='utf-8'))
    stations, dropped = [], []
    for s in cap['stations']:
        r = s['record']
        bad = [f for f in FIELDS if not r[f] or r['comp_flag_' + f] != 'S' or r['meas_flag_' + f]]
        if bad:
            dropped.append({'id': r['STATION'], 'label': s['label'], 'reason': 'incomplete or flagged: ' + ', '.join(sorted({f.split('-')[2] + ' ' + f.split('-')[3][:4] for f in bad}))})
            continue
        entry = {
            'id': r['STATION'], 'label': s['label'], 'station': r['NAME'],
            'lat': float(r['LATITUDE']), 'lon': float(r['LONGITUDE']), 'elevationM': float(r['ELEVATION']),
        }
        for t in THRESHOLDS:
            entry['t' + t] = {
                'lastSpring': {p: mmdd(r[f'ANN-TMIN-PRBLST-T{t}FP{p}']) for p in PROBS},
                'firstFall': {p: mmdd(r[f'ANN-TMIN-PRBFST-T{t}FP{p}']) for p in PROBS},
                'seasonDays': {p: int(float(r[f'ANN-TMIN-PRBGSL-T{t}FP{p}'])) for p in PROBS},
            }
        stations.append(entry)
    stations.sort(key=lambda x: x['label'])
    return {
        'builtFrom': 'scripts/toolkit/freeze-dates-us.py',
        'capture': os.path.relpath(path, ROOT),
        'asOf': cap['capturedOn'],
        'period': '1991-2020',
        'source': {
            'name': 'NOAA NCEI U.S. Climate Normals 1991-2020, annual and seasonal normals by station (ANN-TMIN-PRBLST, PRBFST and PRBGSL)',
            'url': 'https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals',
            'data': cap['url'],
            'licence': 'US federal government work, public domain in the United States (17 U.S.C. 105)',
            'attribution': 'Freeze dates: NOAA National Centers for Environmental Information, U.S. Climate Normals 1991-2020.',
        },
        'meaning': 'For 32F and 28F, the dates of the last spring and the first fall occurrence of a daily minimum temperature at or below the threshold, at 10%, 50% and 90% probability, and the growing season length between them, computed by NCEI from 1991-2020 at each station. In spring the 10% date is the latest of the three, in fall the earliest.',
        'caution': 'A 30 year climate normal at one weather station, not a forecast for this year. Gardens in low spots, valleys or away from the city can freeze later in spring and earlier in fall.',
        'method': 'Fields copied as published; a station is kept only when all 18 fields used have the completeness flag S and no measurement flag.',
        'dropped': dropped,
        'stations': stations,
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
