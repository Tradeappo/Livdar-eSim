"""School holidays by country for the LIVDAR school holiday tool.

Source: OpenHolidays API (https://www.openholidaysapi.org/), the OpenHolidays
data set, Open Database License (ODbL) 1.0. The capture and the built file are
derivative databases of it and are also made available under the ODbL 1.0.

  capture  for every country the API lists, reads the school holidays from
           2026-08-01 to 2028-07-31, the subdivisions and the groups (three
           requests per country, sequential, with a pause), and keeps only the
           fields the tool uses. Writes
           data/toolkit/captures/openholidays-school-<date>.json.
  build    writes lib/toolkit/data/school-holidays.json from the newest capture:
           two windows, August 2026 to July 2027 and August 2027 to July 2028,
           a period belonging to the window its first day falls in. Periods
           with the same dates, name and school group are merged and list the
           regions they apply to. Regions are the top level subdivisions, or
           the groups for Belgium (language communities) and the Netherlands
           (North, Central, South). A period published for part of a region
           only (some districts) is marked as such. Switzerland is left out:
           its holidays are published by municipality and school type.
  check    exits 1 when the built file differs from what build would write.

Queries:
  https://openholidaysapi.org/Countries?languageIsoCode=EN
  https://openholidaysapi.org/SchoolHolidays?countryIsoCode=XX&languageIsoCode=EN&validFrom=2026-08-01&validTo=2028-07-31
  https://openholidaysapi.org/Subdivisions?countryIsoCode=XX&languageIsoCode=EN
  https://openholidaysapi.org/Groups?countryIsoCode=XX&languageIsoCode=EN

Run with python3 -I scripts/toolkit/school-holidays.py capture|build|check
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
OUT = os.path.join(ROOT, 'lib', 'toolkit', 'data', 'school-holidays.json')
API = 'https://openholidaysapi.org'
FROM, TO = '2026-08-01', '2028-07-31'
WINDOWS = [
    {'id': '2026-27', 'label': 'August 2026 to July 2027', 'from': '2026-08-01', 'to': '2027-07-31'},
    {'id': '2027-28', 'label': 'August 2027 to July 2028', 'from': '2027-08-01', 'to': '2028-07-31'},
]
GROUP_REGIONS = {'BE', 'NL'}
LEFT_OUT = {'CH': 'published by municipality and school type'}
# LIVDAR Atlas public holiday pages that exist and answered HTTP 200 on
# 2026-12-19 (read only check). Other countries have no such page yet.
ATLAS = {'DE': '/en/public-holidays/germany/', 'ZA': '/en/public-holidays/south-africa/'}

DASHES = dict.fromkeys([0x2010, 0x2011, 0x2012, 0x2013, 0x2014, 0x2015, 0x2212], '-')


def clean(s):
    return s.translate(DASHES).replace('\u2019', "'") if isinstance(s, str) else s


def fetch_json(path, tries=6):
    ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or None)
    req = urllib.request.Request(API + path, headers={'User-Agent': 'livdar-tools-data/1.0', 'Accept': 'application/json'})
    for i in range(tries):
        try:
            with urllib.request.urlopen(req, context=ctx, timeout=60) as r:
                return json.loads(r.read().decode('utf-8'))
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                raise
            print('  retry after', repr(e)[:120], file=sys.stderr)
            time.sleep(5 * (i + 1))


def en(names):
    for n in names or []:
        if n.get('language') == 'EN':
            return clean(n['text'])
    return clean((names or [{}])[0].get('text', ''))


def flat_subdivisions(items):
    out = []
    for x in items:
        out.append({'code': x['code'], 'name': en(x.get('name'))})
        out += flat_subdivisions(x.get('children') or [])
    return out


def capture():
    countries = fetch_json('/Countries?languageIsoCode=EN')
    out = []
    for c in countries:
        iso = c['isoCode']
        print(iso, file=sys.stderr)
        hol = fetch_json(f'/SchoolHolidays?countryIsoCode={iso}&languageIsoCode=EN&validFrom={FROM}&validTo={TO}')
        time.sleep(0.5)
        subs = fetch_json(f'/Subdivisions?countryIsoCode={iso}&languageIsoCode=EN')
        time.sleep(0.5)
        groups = fetch_json(f'/Groups?countryIsoCode={iso}&languageIsoCode=EN')
        time.sleep(0.5)
        out.append({
            'isoCode': iso, 'name': en(c.get('name')),
            'subdivisions': flat_subdivisions(subs),
            'groups': [{'code': g['code'], 'name': en(g.get('name'))} for g in groups],
            'holidays': [{
                'startDate': h['startDate'], 'endDate': h['endDate'], 'name': en(h.get('name')),
                'nationwide': h.get('nationwide', False),
                'subdivisions': [s['code'] for s in h.get('subdivisions') or []],
                'groups': [g['code'] for g in h.get('groups') or []],
            } for h in sorted(hol, key=lambda h: (h['startDate'], h['endDate'], en(h.get('name'))))],
        })
    today = datetime.date.today().isoformat()
    cap = {
        'source': 'OpenHolidays API, school holidays, subdivisions and groups',
        'url': API, 'licence': 'ODbL 1.0', 'capturedOn': today,
        'queries': [
            f'{API}/Countries?languageIsoCode=EN',
            f'{API}/SchoolHolidays?countryIsoCode=XX&languageIsoCode=EN&validFrom={FROM}&validTo={TO}',
            f'{API}/Subdivisions?countryIsoCode=XX&languageIsoCode=EN',
            f'{API}/Groups?countryIsoCode=XX&languageIsoCode=EN',
        ],
        'notice': 'Contains information from the OpenHolidays data set, which is made available here under the Open Database License (ODbL). This capture keeps only the fields LIVDAR uses.',
        'countries': out,
    }
    path = os.path.join(CAPTURES, f'openholidays-school-{today}.json')
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(cap, fh, ensure_ascii=False, separators=(',', ':'))
        fh.write('\n')
    print('wrote', path, file=sys.stderr)


def newest_capture():
    files = sorted(glob.glob(os.path.join(CAPTURES, 'openholidays-school-*.json')))
    if not files:
        raise SystemExit('no capture: run capture first')
    return files[-1]


def top(code):
    return '-'.join(code.split('-')[:2])


def build_data():
    path = newest_capture()
    cap = json.load(open(path, encoding='utf-8'))
    countries, left_out = {}, []
    for c in cap['countries']:
        iso = c['isoCode']
        if iso in LEFT_OUT:
            left_out.append({'country': iso, 'name': c['name'], 'reason': LEFT_OUT[iso]})
            continue
        sub_names = {s['code']: s['name'] for s in c['subdivisions']}
        group_names = {g['code']: g['name'] for g in c['groups']}
        merged = {}
        for h in c['holidays']:
            window = next((w['id'] for w in WINDOWS if w['from'] <= h['startDate'] <= w['to']), None)
            if not window:
                continue
            if iso in GROUP_REGIONS:
                whole, part, school = set(h['groups']), set(), None
            else:
                whole = {s for s in h['subdivisions'] if s == top(s)}
                part = {top(s) for s in h['subdivisions'] if s != top(s)} - whole
                school = ', '.join(group_names.get(g, g) for g in h['groups']) or None
            nationwide = h['nationwide'] or (not whole and not part)
            key = (window, h['startDate'], h['endDate'], h['name'], school, nationwide)
            m = merged.setdefault(key, {'whole': set(), 'part': set()})
            m['whole'] |= whole
            m['part'] |= part
        if not merged:
            continue
        periods = {w['id']: [] for w in WINDOWS}
        used = set()
        for (window, s, e, name, school, nationwide), m in sorted(merged.items(), key=lambda kv: (kv[0][0], kv[0][1], kv[0][2], kv[0][3], kv[0][4] or ''), reverse=False):
            part = sorted(m['part'] - m['whole'])
            p = {'s': s, 'e': e, 'n': name}
            if not nationwide:
                p['r'] = sorted(m['whole'])
                if part:
                    p['p'] = part
                used |= m['whole'] | set(part)
            if school:
                p['g'] = school
            periods[window].append(p)
        names = group_names if iso in GROUP_REGIONS else sub_names
        regions = sorted(([code, names.get(code, code)] for code in used), key=lambda x: x[1])
        countries[iso] = {
            'name': c['name'].replace(' (the)', ''),
            'regions': regions,
            'atlas': ATLAS.get(iso),
            'periods': periods,
        }
    countries = dict(sorted(countries.items(), key=lambda kv: kv[1]['name']))  # by English name
    return {
        'builtFrom': 'scripts/toolkit/school-holidays.py',
        'capture': os.path.relpath(path, ROOT),
        'asOf': cap['capturedOn'],
        'source': {
            'name': 'OpenHolidays data set, school holidays (OpenHolidays API)',
            'url': 'https://www.openholidaysapi.org/',
            'licence': 'Open Database License (ODbL) 1.0',
            'attribution': 'School holidays: OpenHolidays data set, ODbL 1.0, compiled from official sources.',
            'notice': 'Contains information from the OpenHolidays data set, which is made available here under the Open Database License (ODbL). This file is a derivative database and is also made available under the ODbL 1.0.',
        },
        'meaning': 'School holiday periods as published in the OpenHolidays data set on the capture date, first and last day inclusive, by country and region, for the windows below. A period belongs to the window its first day falls in.',
        'caution': 'A dated snapshot, not live data: schools, municipalities and private schools can differ, and a period missing here may not have been published yet. Check with the school or the education authority.',
        'windows': WINDOWS,
        'leftOut': left_out,
        'countries': countries,
    }


def render(data):
    return json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'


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
