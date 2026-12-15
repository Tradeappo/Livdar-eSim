"""Official travel advice snapshot for the LIVDAR weather finder.

Two official sources, both free to reuse:
  US Department of State travel advisories (cadataapi.state.gov), a work of
    the US federal government, public domain (17 U.S.C. 105).
  UK Foreign, Commonwealth and Development Office travel advice, through the
    GOV.UK Content API, Open Government Licence v3.0.

  capture  downloads both into data/toolkit/captures/ (dated)
  build    reads the captures and writes lib/toolkit/data/travel-advice.json

Policy, applied in build:
  exclude  US level 3 (Reconsider travel) or 4 (Do not travel), or the FCDO
           advises against all travel or all but essential travel to the whole
           country. The weather finder does not list these countries at all.
  partial  the FCDO advises against travel to parts of the country. Cities are
           listed with a notice that names the country and links the advice.

Run with python3 -I. Every country in lib/toolkit/data/climate.json must map
to both sources (or be the source's own country), or build fails.
"""

import datetime
import json
import os
import re
import ssl
import sys
import time
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CAPTURES = os.path.join(ROOT, 'data', 'toolkit', 'captures')
OUT = os.path.join(ROOT, 'lib', 'toolkit', 'data', 'travel-advice.json')
CLIMATE = os.path.join(ROOT, 'lib', 'toolkit', 'data', 'climate.json')

US_URL = 'https://cadataapi.state.gov/api/TravelAdvisories'
UK_INDEX = 'https://www.gov.uk/api/content/foreign-travel-advice'

# Names in the sources that differ from the names in climate.json.
US_ALIASES = {
    'Burma': 'MM', 'Democratic Republic of the Congo': 'CD', 'Republic of the Congo': 'CG', 'Republic of Congo': 'CG',
    "Cote d'Ivoire": 'CI', "Côte d'Ivoire": 'CI', 'Turkey': 'TR', 'Türkiye': 'TR', 'Turkiye': 'TR',
    'South Korea': 'KR', 'Korea, South': 'KR', 'North Korea': 'KP', 'Korea, North': 'KP',
    'Bosnia and Herzegovina': 'BA', 'The Bahamas': 'BS', 'Bahamas': 'BS', 'Kosovo': 'XK',
    'United Kingdom': 'GB', 'Myanmar': 'MM', 'Czechia': 'CZ', 'North Macedonia': 'MK',
}
UK_ALIASES = {
    'Myanmar (Burma)': 'MM', 'Burma': 'MM', 'Democratic Republic of the Congo': 'CD', 'Congo': 'CG',
    "Cote d'Ivoire": 'CI', "Côte d'Ivoire": 'CI', 'Turkey': 'TR', 'Türkiye': 'TR', 'South Korea': 'KR',
    'North Korea': 'KP', 'Bosnia and Herzegovina': 'BA', 'The Bahamas': 'BS', 'Bahamas': 'BS', 'Kosovo': 'XK',
    'USA': 'US', 'United States': 'US',
}
WHOLE = {'avoid_all_travel_to_whole_country', 'avoid_all_but_essential_travel_to_whole_country'}
PARTS = {'avoid_all_travel_to_parts', 'avoid_all_but_essential_travel_to_parts'}


def fetch(url):
    ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or None)
    req = urllib.request.Request(url, headers={'User-Agent': 'livdar-tools-data/1.0', 'Accept': 'application/json'})
    with urllib.request.urlopen(req, context=ctx, timeout=60) as r:
        return json.loads(r.read().decode('utf-8'))


def climate_countries():
    with open(CLIMATE, encoding='utf-8') as f:
        cities = json.load(f)['cities']
    return {c['country']: c['countryName'] for c in cities}


def capture():
    day = datetime.date.today().isoformat()
    us = fetch(US_URL)
    assert isinstance(us, list) and len(us) > 150, 'US advisories: unexpected shape'
    # Keep only what the build reads; the summaries are long prose.
    us = [{'Title': a.get('Title'), 'Link': a.get('Link'), 'Updated': a.get('Updated') or a.get('Published')} for a in us]
    index = fetch(UK_INDEX)
    children = index['links']['children']
    assert len(children) > 150, 'FCDO index: unexpected shape'
    uk = []
    for c in children:
        doc = fetch('https://www.gov.uk/api/content' + c['base_path'])
        d = doc.get('details', {})
        uk.append({
            'name': (d.get('country') or {}).get('name') or doc.get('title'),
            'slug': (d.get('country') or {}).get('slug'),
            'url': 'https://www.gov.uk' + c['base_path'],
            'alert_status': d.get('alert_status') or [],
            'updated_at': doc.get('public_updated_at'),
        })
        time.sleep(0.15)
    for name, data in (('us', us), ('uk', uk)):
        path = os.path.join(CAPTURES, 'travel-advice-%s-%s.json' % (name, day))
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=1)
            f.write('\n')
        print('wrote', path, len(data))


def latest(prefix):
    names = sorted(n for n in os.listdir(CAPTURES) if n.startswith(prefix))
    assert names, 'no capture ' + prefix
    return os.path.join(CAPTURES, names[-1]), names[-1][len(prefix):-5]


def build():
    countries = climate_countries()
    by_name = {v: k for k, v in countries.items()}
    us_path, us_day = latest('travel-advice-us-')
    uk_path, uk_day = latest('travel-advice-uk-')
    with open(us_path, encoding='utf-8') as f:
        us = json.load(f)
    with open(uk_path, encoding='utf-8') as f:
        uk = json.load(f)

    us_level = {}
    for a in us:
        m = re.match(r'^(.*?) - Level (\d):', a.get('Title', ''))
        if not m:
            continue
        name = re.sub(r'\s+Travel Advisory$', '', m.group(1).replace('\xa0', ' ').strip()).strip()
        code = US_ALIASES.get(name) or by_name.get(name)
        if code in countries:
            us_level[code] = {'level': int(m.group(2)), 'url': a.get('Link')}
    uk_status = {}
    for a in uk:
        code = UK_ALIASES.get(a['name']) or by_name.get(a['name'])
        if code in countries:
            uk_status[code] = {'status': sorted(a['alert_status']), 'url': a['url']}

    missing_us = sorted(c for c in countries if c not in us_level and c != 'US')
    missing_uk = sorted(c for c in countries if c not in uk_status and c != 'GB')
    if missing_us or missing_uk:
        print('unmapped US:', [(c, countries[c]) for c in missing_us], file=sys.stderr)
        print('unmapped UK:', [(c, countries[c]) for c in missing_uk], file=sys.stderr)
        sys.exit(1)

    out = {}
    for code in sorted(countries):
        u = us_level.get(code)
        k = uk_status.get(code)
        reasons = []
        if u and u['level'] >= 3:
            reasons.append('us-level-%d' % u['level'])
        if k and WHOLE.intersection(k['status']):
            reasons.append('fcdo-whole-country')
        if reasons:
            out[code] = {'action': 'exclude', 'reasons': reasons, 'us': u and u['url'], 'uk': k and k['url']}
        elif k and PARTS.intersection(k['status']):
            out[code] = {'action': 'partial', 'reasons': ['fcdo-parts'], 'us': u and u['url'], 'uk': k['url']}

    doc = {
        'builtFrom': 'scripts/toolkit/travel-advice.py',
        'asOf': min(us_day, uk_day),
        'policy': 'Countries are left out when the US Department of State advises Level 3 (Reconsider travel) or Level 4 (Do not travel), or when the UK FCDO advises against all or all but essential travel to the whole country. Where the FCDO advises against travel to parts of a country only, its cities are listed with a notice.',
        'sources': {
            'us': {'name': 'US Department of State travel advisories', 'url': 'https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories.html', 'licence': 'Public domain, work of the US federal government (17 U.S.C. 105)', 'capturedOn': us_day},
            'uk': {'name': 'UK FCDO foreign travel advice (GOV.UK)', 'url': 'https://www.gov.uk/foreign-travel-advice', 'licence': 'Open Government Licence v3.0', 'capturedOn': uk_day},
        },
        'countries': out,
    }
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(doc, f, ensure_ascii=False, indent=1)
        f.write('\n')
    ex = sorted(countries[c] for c, v in out.items() if v['action'] == 'exclude')
    pa = sorted(countries[c] for c, v in out.items() if v['action'] == 'partial')
    print('excluded', len(ex), ex)
    print('partial', len(pa), pa)


if __name__ == '__main__':
    {'capture': capture, 'build': build}[sys.argv[1]]()
