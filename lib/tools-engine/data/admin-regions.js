// Names of the first-level regions (GeoNames admin1 codes) of the countries
// whose city names repeat across regions in the place index, so the place
// search can tell "Springfield, Missouri" from "Springfield, Massachusetts".
// GeoNames writes US states with their postal code; Canada and Australia with
// a number (admin1CodesASCII.txt, CC BY 4.0).
export const ADMIN_REGIONS = {
  US: {
    AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware',
    DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa',
    KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota',
    MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey',
    NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon',
    PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah',
    VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
  },
  CA: {
    '01': 'Alberta', '02': 'British Columbia', '03': 'Manitoba', '04': 'New Brunswick', '05': 'Newfoundland and Labrador', '07': 'Nova Scotia',
    '08': 'Ontario', '09': 'Prince Edward Island', 10: 'Quebec', 11: 'Saskatchewan', 12: 'Yukon', 13: 'Northwest Territories', 14: 'Nunavut',
  },
  AU: {
    '01': 'Australian Capital Territory', '02': 'New South Wales', '03': 'Northern Territory', '04': 'Queensland', '05': 'South Australia',
    '06': 'Tasmania', '07': 'Victoria', '08': 'Western Australia',
  },
};
export const regionName = (country, admin1) => (admin1 != null && ADMIN_REGIONS[country]?.[admin1]) || null;
