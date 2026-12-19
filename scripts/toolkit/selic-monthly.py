"""Monthly Selic rate for the LIVDAR Selic monetary correction calculator.

Source: Banco Central do Brasil, Sistema Gerenciador de Séries Temporais (SGS),
series 4390 "Taxa de juros - Selic acumulada no mês" (% a month). Open data
portal of the BCB, licence ODbL (Open Data Commons Open Database License);
dataset page https://dadosabertos.bcb.gov.br/dataset/4390-taxa-de-juros---selic-acumulada-no-mes

  capture  downloads the whole series as JSON (one request) into
           data/toolkit/captures/bcb-sgs-4390-<date>.json, unchanged.
  build    writes lib/toolkit/data/selic-monthly.json from the newest capture:
           the months from July 1994 (the real, BRL) to the last month that
           ended before the capture date. The month of the capture is still
           accumulating and is left out.
  check    exits 1 when the built file differs from what build would write.

Query: https://api.bcb.gov.br/dados/serie/bcdata.sgs.4390/dados?formato=json

Run with python3 -I scripts/toolkit/selic-monthly.py capture|build|check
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
OUT = os.path.join(ROOT, 'lib', 'toolkit', 'data', 'selic-monthly.json')
API = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.4390/dados?formato=json'
FIRST = '1994-07'


def fetch_text(url, tries=6):
    ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or None)
    req = urllib.request.Request(url, headers={'User-Agent': 'livdar-tools-data/1.0', 'Accept': 'application/json'})
    for i in range(tries):
        try:
            with urllib.request.urlopen(req, context=ctx, timeout=60) as r:
                return r.read().decode('utf-8')
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                raise
            print('  retry after', repr(e)[:120], file=sys.stderr)
            time.sleep(5 * (i + 1))


def capture():
    text = fetch_text(API)
    json.loads(text)
    today = datetime.date.today().isoformat()
    path = os.path.join(CAPTURES, f'bcb-sgs-4390-{today}.json')
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(text.strip() + '\n')
    print('wrote', path, file=sys.stderr)


def newest_capture():
    files = sorted(glob.glob(os.path.join(CAPTURES, 'bcb-sgs-4390-*.json')))
    if not files:
        raise SystemExit('no capture: run capture first')
    return files[-1]


def build_data():
    path = newest_capture()
    captured = os.path.basename(path)[len('bcb-sgs-4390-'):-len('.json')]
    current = captured[:7]
    rows = json.load(open(path, encoding='utf-8'))
    months = []
    for r in rows:
        d, m, y = r['data'].split('/')
        ym = f'{y}-{m}'
        if ym < FIRST or ym >= current:
            continue
        months.append([ym, float(r['valor'])])
    months.sort()
    for a, b in zip(months, months[1:]):
        y, m = int(a[0][:4]), int(a[0][5:])
        nxt = f'{y + (m == 12)}-{m % 12 + 1:02d}'
        if b[0] != nxt:
            raise SystemExit(f'gap in the series after {a[0]}')
    return {
        'builtFrom': 'scripts/toolkit/selic-monthly.py',
        'capture': os.path.relpath(path, ROOT),
        'asOf': captured,
        'first': months[0][0],
        'last': months[-1][0],
        'source': {
            'name': 'Banco Central do Brasil, SGS series 4390: Taxa de juros, Selic acumulada no mês (% a month)',
            'url': 'https://dadosabertos.bcb.gov.br/dataset/4390-taxa-de-juros---selic-acumulada-no-mes',
            'data': API,
            'licence': 'Open Data Commons Open Database License (ODbL) 1.0',
            'attribution': 'Selic rates: Banco Central do Brasil, SGS series 4390 (ODbL).',
            'notice': 'Contains information from the BCB SGS series 4390, made available under the ODbL. This file is a derivative database and is also made available under the ODbL 1.0.',
        },
        'meaning': 'The Selic rate accumulated in each calendar month, in percent, as published by the BCB. The month of the capture is still accumulating and is left out.',
        'caution': 'A dated snapshot, refreshed by hand: months after the last month here are not included. Not the Receita Federal refund method and not a court or contract index.',
        'months': months,
    }


def render(data):
    head = {k: v for k, v in data.items() if k != 'months'}
    body = json.dumps(head, ensure_ascii=False, indent=1)[:-2]
    rows = ',\n'.join('  ["%s", %s]' % (ym, json.dumps(v)) for ym, v in data['months'])
    return body + ',\n "months": [\n' + rows + '\n ]\n}\n'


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
