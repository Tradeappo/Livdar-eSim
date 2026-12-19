"""British embassies, high commissions and consulates abroad, for the LIVDAR
embassy finder (UK perspective).

Source: GOV.UK Content API and GOV.UK search API, worldwide organisations
(https://www.gov.uk/world/embassies). Contains public sector information
licensed under the Open Government Licence v3.0.

  capture  lists every worldwide organisation (one search request), keeps the
           embassies, high commissions, consulates and similar consular offices
           by their title, and reads each one from the Content API (one request
           each, sequential, with a pause). Keeps only the fields the tool uses:
           title, path, update time, the countries and territories it covers,
           and the main office contact (address, phone numbers, contact form
           links). Writes data/toolkit/captures/govuk-uk-embassies-<date>.json.
  build    writes lib/toolkit/data/uk-embassies.json from the newest capture:
           for each country or territory, the offices that cover it, the
           embassy or high commission first.
  check    exits 1 when the built file differs from what build would write.

Queries:
  https://www.gov.uk/api/search.json?filter_format=worldwide_organisation&count=1000&fields=title,link
  https://www.gov.uk/api/content/world/organisations/<slug>

Run with python3 -I scripts/toolkit/uk-embassies.py capture|build|check
"""

import datetime
import glob
import json
import os
import re
import ssl
import sys
import time
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CAPTURES = os.path.join(ROOT, 'data', 'toolkit', 'captures')
OUT = os.path.join(ROOT, 'lib', 'toolkit', 'data', 'uk-embassies.json')
SEARCH = 'https://www.gov.uk/api/search.json?filter_format=worldwide_organisation&count=1000&fields=title,link'
CONTENT = 'https://www.gov.uk/api/content'
ORG_PATH = '/world/organisations/'
FORM_BASE = 'https://www.contact.service.csd.fcdo.gov.uk/posts/'
KEEP = re.compile(r'^British (Embassy|High Commission|Deputy High Commission|Consulate|Vice Consulate|Honorary Consulate|Office Taipei|Nationals Assistance Office)\b')
RANK = [('Embassy', 0), ('High Commission', 0), ('Office Taipei', 0), ('Deputy High Commission', 1), ('Consulate General', 2), ('Consulate-General', 2), ('Consulate', 3), ('Vice Consulate', 4), ('Honorary Consulate', 5), ('Nationals Assistance Office', 5)]

DASHES = dict.fromkeys([0x2010, 0x2011, 0x2012, 0x2013, 0x2014, 0x2015, 0x2212], '-')


def clean(s):
    if not isinstance(s, str):
        return s
    return re.sub(r'\s+', ' ', s.translate(DASHES).replace('\u2019', "'").replace('\r', ' ')).strip()


def fetch_json(url, tries=6):
    ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or None)
    req = urllib.request.Request(url, headers={'User-Agent': 'livdar-tools-data/1.0', 'Accept': 'application/json'})
    for i in range(tries):
        try:
            with urllib.request.urlopen(req, context=ctx, timeout=60) as r:
                return json.loads(r.read().decode('utf-8'))
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                raise
            print('  retry after', repr(e)[:120], file=sys.stderr)
            time.sleep(5 * (i + 1))


def contact_of(c):
    d = c.get('details') or {}
    return {
        'title': clean(d.get('title') or c.get('title')),
        'description': clean(d.get('description')),
        'addresses': [{k: clean(a.get(k)) for k in ('street_address', 'locality', 'region', 'postal_code', 'world_location', 'iso2_country_code')} for a in d.get('post_addresses') or []],
        'phones': [{'title': clean(p.get('title')), 'number': clean(p.get('number'))} for p in d.get('phone_numbers') or []],
        'forms': [{'title': clean(f.get('title')), 'link': f.get('link')} for f in d.get('contact_form_links') or []],
    }


def capture():
    found = fetch_json(SEARCH)['results']
    keep = sorted((r for r in found if KEEP.match(r['title'])), key=lambda r: r['link'])
    out = []
    for n, r in enumerate(keep, 1):
        print(f'[{n}/{len(keep)}] {r["title"]}', file=sys.stderr)
        d = fetch_json(CONTENT + r['link'])
        links = d.get('links') or {}
        main = [m.get('content_id') for m in links.get('main_office') or []]
        assoc = {a.get('office_content_id'): a.get('contact_content_id') for a in (d.get('details') or {}).get('office_contact_associations') or []}
        contacts = {c.get('content_id'): c for c in links.get('contacts') or []}
        main_contact = contacts.get(assoc.get(main[0])) if main else None
        out.append({
            'title': clean(d['title']), 'path': d['base_path'],
            'updatedAt': d.get('updated_at'), 'publicUpdatedAt': d.get('public_updated_at'),
            'worldLocations': [clean(w['title']) for w in links.get('world_locations') or []],
            'mainContact': contact_of(main_contact) if main_contact else None,
            'otherContacts': len(contacts) - (1 if main_contact else 0),
        })
        time.sleep(0.4)
    today = datetime.date.today().isoformat()
    cap = {
        'source': 'GOV.UK Content API, worldwide organisations',
        'url': 'https://www.gov.uk/world/embassies',
        'licence': 'Open Government Licence v3.0',
        'capturedOn': today,
        'queries': [SEARCH, CONTENT + '/world/organisations/<slug>'],
        'kept': 'titles matching ' + KEEP.pattern,
        'organisations': out,
    }
    path = os.path.join(CAPTURES, f'govuk-uk-embassies-{today}.json')
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(cap, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    print('wrote', path, file=sys.stderr)


def newest_capture():
    files = sorted(glob.glob(os.path.join(CAPTURES, 'govuk-uk-embassies-*.json')))
    if not files:
        raise SystemExit('no capture: run capture first')
    return files[-1]


def rank(title):
    rest = title[len('British '):]
    return min((r for k, r in RANK if rest.startswith(k)), default=9)


def phone_of(c):
    for p in c['phones']:
        if re.search(r'\d{3}', p['number'] or ''):
            return p['number']
    return None


def form_of(c):
    for f in c['forms']:
        if f['link']:
            return f['link']
    m = re.search(r'https://[^\s)]+', c['description'] or '')
    return m.group(0).rstrip('.,') if m else None


def build_data():
    path = newest_capture()
    cap = json.load(open(path, encoding='utf-8'))
    offices, countries = [], {}
    for o in sorted(cap['organisations'], key=lambda o: (rank(o['title']), o['title'])):
        c = o['mainContact']
        a = (c or {}).get('addresses') or [{}]
        a = a[0]
        address = ', '.join(x for x in [a.get('street_address'), a.get('postal_code'), a.get('locality'), a.get('world_location')] if x) or None
        idx = len(offices)
        form = form_of(c) if c else None
        if not o['path'].startswith(ORG_PATH):
            raise SystemExit('unexpected path ' + o['path'])
        offices.append({
            'name': o['title'],
            'slug': o['path'][len(ORG_PATH):],
            'updated': (o['publicUpdatedAt'] or o['updatedAt'] or '')[:10],
            'address': address,
            'phone': phone_of(c) if c else None,
            'form': form[len(FORM_BASE):] if form and form.startswith(FORM_BASE) else None,
            'contact': form if form and not form.startswith(FORM_BASE) else None,
        })
        for w in o['worldLocations']:
            countries.setdefault(w, []).append(idx)
    return {
        'builtFrom': 'scripts/toolkit/uk-embassies.py',
        'capture': os.path.relpath(path, ROOT),
        'asOf': cap['capturedOn'],
        'source': {
            'name': 'GOV.UK worldwide organisations (Content API): British embassies, high commissions and consulates',
            'url': 'https://www.gov.uk/world/embassies',
            'licence': 'Open Government Licence v3.0',
            'attribution': 'Contains public sector information licensed under the Open Government Licence v3.0 (GOV.UK).',
        },
        'meaning': 'For each country or territory GOV.UK lists, the British offices that cover it (indexes into offices), with the address, the first phone number and the online contact link of the main office as published, and the date GOV.UK last updated the office page. Page = pageBase + slug; online contact = formBase + form, or contact when it is another link.',
        'caution': 'A dated copy, not live data. Opening hours, phone numbers and services change: in an emergency use the live GOV.UK page of the office or the 24/7 FCDO contact it gives.',
        'pageBase': 'https://www.gov.uk' + ORG_PATH,
        'formBase': FORM_BASE,
        'offices': offices,
        'countries': dict(sorted(countries.items())),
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
