#!/usr/bin/env python3
"""LIVDAR Tools: fuel price snapshot for the road trip fuel cost calculator.

Reads one capture of the European Commission Weekly Oil Bulletin ("prices with
taxes", EUR per 1000 litres, one row per EU member state) and writes
lib/toolkit/data/fuel-prices.json with the price per litre of Euro-super 95,
diesel and LPG where the bulletin publishes one.

The bulletin is published by the European Commission (DG ENER) and may be
reused with acknowledgement under Commission Decision 2011/833/EU. The
calculator labels every figure with the bulletin date and never calls it a
live pump price.

Usage (from the repository root):
    python3 -I scripts/toolkit/fuel-prices.py data/toolkit/captures/<capture>.xlsx

Requires openpyxl. Runs offline against the stored capture; nothing is fetched.
"""
import datetime
import json
import sys
from pathlib import Path

import openpyxl

ISO = {
    'Austria': 'AT', 'Belgium': 'BE', 'Bulgaria': 'BG', 'Croatia': 'HR', 'Cyprus': 'CY',
    'Czechia': 'CZ', 'Denmark': 'DK', 'Estonia': 'EE', 'Finland': 'FI', 'France': 'FR',
    'Germany': 'DE', 'Greece': 'GR', 'Hungary': 'HU', 'Ireland': 'IE', 'Italy': 'IT',
    'Latvia': 'LV', 'Lithuania': 'LT', 'Luxembourg': 'LU', 'Malta': 'MT', 'Netherlands': 'NL',
    'Poland': 'PL', 'Portugal': 'PT', 'Romania': 'RO', 'Slovakia': 'SK', 'Slovenia': 'SI',
    'Spain': 'ES', 'Sweden': 'SE',
}


def per_litre(value):
    if value is None or value == '':
        return None
    return round(float(value) / 1000.0, 3)


def main(path):
    wb = openpyxl.load_workbook(path, data_only=True)
    ws = wb.worksheets[0]
    rows = list(ws.iter_rows(values_only=True))
    header, units = rows[0], rows[1]
    if 'Euro-super 95' not in str(header[1]) or 'Gas oil automobile' not in str(header[2]):
        raise SystemExit('unexpected column layout: ' + repr(header[:3]))
    if units[1] != '1000 l' or units[2] != '1000 l':
        raise SystemExit('unexpected units: ' + repr(units[:3]))
    as_of = units[0]
    if not isinstance(as_of, datetime.datetime):
        raise SystemExit('bulletin date missing')
    countries = {}
    eu_average = None
    for row in rows[2:]:
        name = (row[0] or '').strip() if isinstance(row[0], str) else row[0]
        if not name:
            continue
        petrol, diesel, lpg = per_litre(row[1]), per_litre(row[2]), per_litre(row[6])
        if name in ISO:
            countries[ISO[name]] = {'name': name, 'petrol95': petrol, 'diesel': diesel, 'lpg': lpg}
        elif str(name).startswith('CE/EC/EG EUR27'):
            eu_average = {'petrol95': petrol, 'diesel': diesel, 'lpg': lpg}
    if len(countries) != 27:
        raise SystemExit('expected 27 member states, found %d' % len(countries))
    out = {
        'source': 'European Commission, Weekly Oil Bulletin, prices with taxes',
        'url': 'https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en',
        'licence': 'CC BY 4.0, the Commission default under Decision 2011/833/EU (European Union). Changed: EUR per 1000 litres divided by 1000 to EUR per litre, rounded to 3 decimals',
        'asOf': as_of.date().isoformat(),
        'unit': 'EUR per litre, national average consumer price including taxes',
        'caution': 'A weekly national average. Pump prices vary by station, motorway and day; this is not a live price.',
        'capture': Path(path).name,
        'euAverage': eu_average,
        'countries': dict(sorted(countries.items())),
    }
    target = Path('lib/toolkit/data/fuel-prices.json')
    target.write_text(json.dumps(out, indent=1, ensure_ascii=True) + '\n')
    print('wrote', target, 'as of', out['asOf'], len(countries), 'countries')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
