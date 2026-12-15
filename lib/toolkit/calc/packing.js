// Packing list generator.
//
// A rule table, not a model: every item on the list is there because one of
// the reader's answers put it there, and the item says which. Clothing counts
// follow the number of days until a wash, so a two week trip with a washing
// machine packs like a one week trip.
//
// Airline rules are not invented here. The cabin liquids rule in the EU is
// containers of up to 100 ml in one transparent resealable bag of about one
// litre (Commission Implementing Regulation (EU) 2015/1998, as applied by the
// airport); some airports with new scanners allow more, so the list tells the
// reader to check their departure airport rather than state one limit.

export const CLIMATES = ['hot', 'mild', 'cold', 'mixed'];
export const TRIP_TYPES = ['city', 'beach', 'business', 'outdoor', 'ski'];

function item(group, name, qty, reason) {
  return { group, name, qty: qty || 1, reason };
}

export function packingList({ days, climate = 'mild', type = 'city', laundry = false, international = true, carryOnOnly = false, children = false, rain = false }) {
  const d = Math.max(1, Math.min(60, Math.floor(Number(days) || 1)));
  const cycle = laundry ? Math.min(d, 7) : d; // days of clothes before a wash
  const tops = Math.min(cycle + (d > 2 ? 1 : 0), carryOnOnly ? 6 : 14);
  const underwear = Math.min(cycle + 1, carryOnOnly ? 7 : 15);
  const bottoms = Math.max(1, Math.min(Math.ceil(cycle / 3), 4));
  const list = [];

  // Documents and money.
  list.push(item('Documents and money', 'Passport or ID card', 1, 'every trip'));
  if (international) {
    list.push(item('Documents and money', 'Visa or travel authorisation, printed or saved offline', 1, 'international trip'));
    list.push(item('Documents and money', 'Travel insurance details and emergency number', 1, 'international trip'));
    list.push(item('Documents and money', 'Payment card that works abroad, plus a backup card', 2, 'international trip'));
    list.push(item('Electronics', 'Plug adapter for the destination', 1, 'international trip'));
  } else {
    list.push(item('Documents and money', 'Payment card', 1, 'every trip'));
  }
  list.push(item('Documents and money', 'Bookings and tickets, saved offline', 1, 'every trip'));

  // Clothing.
  list.push(item('Clothing', 'Underwear', underwear, laundry ? `a wash every ${cycle} days` : `${d} days, no laundry`));
  list.push(item('Clothing', 'Socks (pairs)', underwear, laundry ? `a wash every ${cycle} days` : `${d} days, no laundry`));
  if (climate === 'hot' || type === 'beach') {
    list.push(item('Clothing', 'T-shirts or light tops', tops, 'hot weather'));
    list.push(item('Clothing', 'Shorts or light trousers', bottoms + 1, 'hot weather'));
    list.push(item('Clothing', 'Sun hat', 1, 'hot weather'));
    list.push(item('Health and toiletries', 'Sunscreen (100 ml or less for cabin bags)', 1, 'hot weather'));
    list.push(item('Clothing', 'Sunglasses', 1, 'hot weather'));
  } else if (climate === 'cold' || type === 'ski') {
    list.push(item('Clothing', 'Thermal base layers (top and bottom)', Math.min(3, Math.ceil(cycle / 2)), 'cold weather'));
    list.push(item('Clothing', 'Warm tops or jumpers', Math.max(2, Math.ceil(cycle / 2)), 'cold weather'));
    list.push(item('Clothing', 'Trousers', bottoms, 'cold weather'));
    list.push(item('Clothing', 'Insulated coat', 1, 'cold weather'));
    list.push(item('Clothing', 'Hat, scarf and gloves', 1, 'cold weather'));
  } else {
    list.push(item('Clothing', 'Tops', tops, climate === 'mixed' ? 'changeable weather' : 'mild weather'));
    list.push(item('Clothing', 'Trousers, skirts or jeans', bottoms, 'mild weather'));
    list.push(item('Clothing', 'Jumper or fleece', climate === 'mixed' ? 2 : 1, climate === 'mixed' ? 'changeable weather' : 'cool evenings'));
    list.push(item('Clothing', 'Light jacket', 1, 'mild weather'));
  }
  if (rain || climate === 'mixed') list.push(item('Clothing', 'Waterproof jacket or compact umbrella', 1, rain ? 'rain expected' : 'changeable weather'));
  list.push(item('Clothing', 'Sleepwear', laundry || d <= 7 ? 1 : 2, 'every trip'));
  list.push(item('Clothing', 'Comfortable walking shoes', 1, 'every trip'));

  // Trip type.
  if (type === 'beach') {
    list.push(item('Trip specific', 'Swimwear', d > 4 ? 2 : 1, 'beach trip'));
    list.push(item('Trip specific', 'Sandals or flip-flops', 1, 'beach trip'));
    list.push(item('Trip specific', 'Beach towel or travel towel', 1, 'beach trip'));
    list.push(item('Trip specific', 'After-sun', 1, 'beach trip'));
  }
  if (type === 'business') {
    list.push(item('Trip specific', 'Business outfits', Math.min(cycle, 5), 'business trip'));
    list.push(item('Trip specific', 'Formal shoes', 1, 'business trip'));
    list.push(item('Trip specific', 'Laptop and charger', 1, 'business trip'));
    list.push(item('Trip specific', 'Presentation adapter (HDMI or USB-C)', 1, 'business trip'));
  }
  if (type === 'outdoor') {
    list.push(item('Trip specific', 'Hiking shoes or boots', 1, 'outdoor trip'));
    list.push(item('Trip specific', 'Daypack', 1, 'outdoor trip'));
    list.push(item('Trip specific', 'Refillable water bottle', 1, 'outdoor trip'));
    list.push(item('Trip specific', 'Small first aid kit', 1, 'outdoor trip'));
    list.push(item('Trip specific', 'Head torch', 1, 'outdoor trip'));
  }
  if (type === 'ski') {
    list.push(item('Trip specific', 'Ski jacket and trousers', 1, 'ski trip'));
    list.push(item('Trip specific', 'Ski socks (pairs)', Math.min(d, 5), 'ski trip'));
    list.push(item('Trip specific', 'Goggles and helmet (or rent them)', 1, 'ski trip'));
    list.push(item('Trip specific', 'Lip balm with sun protection', 1, 'ski trip'));
  }
  if (type === 'city') {
    list.push(item('Trip specific', 'Small day bag or crossbody bag', 1, 'city trip'));
    list.push(item('Trip specific', 'Refillable water bottle', 1, 'city trip'));
  }

  // Health and toiletries.
  list.push(item('Health and toiletries', 'Toothbrush and toothpaste', 1, 'every trip'));
  list.push(item('Health and toiletries', 'Prescription medicines in original packaging', 1, 'every trip'));
  list.push(item('Health and toiletries', 'Basic painkillers and plasters', 1, 'every trip'));
  if (carryOnOnly) list.push(item('Health and toiletries', 'Transparent liquids bag; containers of 100 ml or less unless your airport says otherwise', 1, 'cabin bag only'));
  else list.push(item('Health and toiletries', 'Toiletries', 1, 'every trip'));

  // Electronics.
  list.push(item('Electronics', 'Phone and charger', 1, 'every trip'));
  if (d >= 3) list.push(item('Electronics', 'Power bank (in hand luggage, not checked in)', 1, `${d} days away`));
  list.push(item('Electronics', 'Headphones', 1, 'every trip'));

  if (children) {
    list.push(item('Children', 'Children\'s documents (passport or ID for each child)', 1, 'travelling with children'));
    list.push(item('Children', 'Snacks and a refillable bottle', 1, 'travelling with children'));
    list.push(item('Children', 'Something to do on the journey', 1, 'travelling with children'));
    list.push(item('Children', 'Children\'s clothes (outfits)', Math.min(cycle + 2, 14), 'travelling with children'));
    list.push(item('Children', 'Children\'s medicines and thermometer', 1, 'travelling with children'));
  }
  if (laundry && d > 7) list.push(item('Clothing', 'Travel wash or a few detergent sheets', 1, 'washing on the way'));

  // Merge duplicates by name, keeping the larger quantity.
  const byName = new Map();
  for (const it of list) {
    const prev = byName.get(it.name);
    if (!prev || it.qty > prev.qty) byName.set(it.name, it);
  }
  const groups = ['Documents and money', 'Clothing', 'Trip specific', 'Health and toiletries', 'Electronics', 'Children'];
  return groups
    .map((g) => ({ group: g, items: [...byName.values()].filter((it) => it.group === g) }))
    .filter((g) => g.items.length);
}

export function countItems(groups) {
  return groups.reduce((n, g) => n + g.items.reduce((m, it) => m + it.qty, 0), 0);
}
