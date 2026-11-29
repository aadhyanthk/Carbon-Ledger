/**
 * CarbonLedger — Icon set
 * Stroke icons on a 24px grid. All markup here is static and trusted.
 */
const PATHS = {
  home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chart: '<path d="M5 20v-8M12 20V4M19 20v-5"/>',
  car: '<path d="M4 17v-5l2-5.500h12l2 5.500v5zM4 12h16M7 17v2M17 17v2M7.5 14.500h.01M16.500 14.500h.01"/>',
  bus: '<rect x="5" y="4" width="14" height="13" rx="2"/><path d="M5 11h14M8 17v2.500M16 17v2.500M8.500 14h.01M15.500 14h.01"/>',
  train: '<rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 10h12M9 14h.01M15 14h.01M9 17l-2 4M15 17l2 4"/>',
  bike: '<circle cx="6" cy="16" r="3.500"/><circle cx="18" cy="16" r="3.500"/><path d="m6 16 4-7h6l2 7M10 9l3 7H6M9 6h3M16 9l-1-3h2"/>',
  plane: '<path d="M17.800 19.200 16 11l3.500-3.500C21 6 21.500 4 21 3c-1-.500-3 0-4.500 1.500L13 8 4.800 6.200c-.500-.100-.900.100-1.100.500l-.300.500c-.200.500-.100 1 .300 1.300L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.500 5.300c.300.400.800.500 1.300.300l.500-.200c.400-.300.600-.700.500-1.200z"/>',
  utensils: '<path d="M7 3v18M4.500 3v5a2.500 2.500 0 0 0 5 0V3M17 21V3c-2 1.500-3 4-3 7.500V14h3"/>',
  coffee: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.500a2.500 2.500 0 0 1 0 5H16M8 3v3M12 3v3"/>',
  leaf: '<path d="M5 19c0-9 5-14 15-14 0 10-5 14-11 14a6 6 0 0 1-4 0zM4 21c3-6 6-8.500 10-10.500"/>',
  sprout: '<path d="M12 21v-9M12 12c0-4-2.500-6-7-6 0 4 2.500 6 7 6zM12 14c0-4 2.500-6 7-6 0 4-2.500 6-7 6z"/>',
  fish: '<path d="M3 12c3-5 10-7 15 0-5 7-12 5-15 0zM18 12l3-4v8zM8 11h.01"/>',
  bolt: '<path d="M13 3 5 13.500h6L10 21l8-10.500h-6z"/>',
  droplet: '<path d="M12 3.500s6.500 7 6.500 11a6.500 6.500 0 0 1-13 0c0-4 6.500-11 6.500-11z"/>',
  shirt: '<path d="M8.500 4 3 7.500 5 12l2-1v9h10v-9l2 1 2-4.500L15.500 4a3.500 3.500 0 0 1-7 0z"/>',
  bag: '<path d="M5 8h14l-1 12H6zM9 10V7a3 3 0 0 1 6 0v3"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="1.500"/><path d="M3 19h18"/>',
  package: '<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
  cart: '<path d="M3 4h2l2.500 11h10L20 7H6"/><circle cx="9" cy="19" r="1.300"/><circle cx="17" cy="19" r="1.300"/>',
  flame: '<path d="M8.500 14.500A2.500 2.500 0 0 0 11 12c0-1.400-.500-2-1-3-1.100-2.100-.200-4 2-6 .500 2.500 2 4.900 4 6.500s3 3.500 3 5.500a7 7 0 1 1-14 0c0-1.200.400-2.300 1-3a2.500 2.500 0 0 0 2.500 2.500z"/>',
  snow: '<path d="M12 3v18M4.200 7.500l15.600 9M4.200 16.500l15.600-9"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
  building: '<path d="M6 21V4h12v17M4 21h16M9.500 8h.01M14.500 8h.01M9.500 12h.01M14.500 12h.01M10.500 21v-4h3v4"/>',
  recycle: '<path d="M20 12a8 8 0 0 1-14 5.300M4 12A8 8 0 0 1 18 6.700M18 2.500v4.200h-4.200M6 21.500v-4.200h4.200"/>',
  paw: '<circle cx="7" cy="9" r="1.800"/><circle cx="12" cy="6.500" r="1.800"/><circle cx="17" cy="9" r="1.800"/><path d="M12 11c3 0 5.500 4 5.500 6.500 0 3-3 2-5.500 2s-5.500 1-5.500-2C6.500 15 9 11 12 11z"/>',
  card: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10.500h18M7 15h3"/>',
  check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  share: '<circle cx="18" cy="5" r="2.500"/><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="19" r="2.500"/><path d="m8.300 13.300 7.400 4.400M15.700 6.300l-7.400 4.400"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  download: '<path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/>',
  ticket: '<path d="M3 8V6h18v2a4 4 0 0 0 0 8v2H3v-2a4 4 0 0 0 0-8zM14 6v2M14 11v2M14 16v2"/>',
  star: '<path d="m12 3 2.700 5.600 6.100.900-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100-4.400-4.300 6.100-.900z"/>',
  shield: '<path d="M12 3 5 6v5.500c0 4.500 3 8 7 9.500 4-1.500 7-5 7-9.500V6z"/><path d="m9 12 2 2 4-4"/>',
  calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  alert: '<path d="M12 4 2.500 20h19zM12 10v4M12 17h.01"/>',
};

const CATEGORY = {
  transport: 'car',
  food: 'utensils',
  energy: 'bolt',
  shopping: 'bag',
  lifestyle: 'leaf',
  other: 'chart',
};

/** Icon names grouped by the preset, onboarding option and pack ids they serve. */
const IDS_BY_ICON = {
  car: 'drive_5km drive_20km drive_50km rideshare car_small car_large',
  bus: 'bus_30min transit',
  train: 'train_commute',
  bike: 'bike walk_bike commute_shift',
  plane: 'flight_short flight_long travel_often',
  utensils: 'beef_meal chicken_meal cheeseburger pizza_slice meat_lover meatless_month',
  fish: 'fish_meal light_meat',
  leaf: 'veg_meal vegetarian green_week',
  sprout: 'vegan_meal vegan home_garden',
  coffee: 'coffee',
  bolt: 'elec_5kwh elec_10kwh car_ev energy_saver',
  droplet: 'hot_shower long_shower dishwasher',
  shirt: 'laundry tshirt jeans jacket',
  bag: 'shoes occasional',
  flame: 'heating_hr heavy_meat',
  phone: 'smartphone',
  laptop: 'laptop',
  package: 'online_order secondhand',
  cart: 'groceries regular',
  building: 'apartment_sm apartment_lg',
  home: 'house_sm house_lg no_pets',
  sun: 'solar_home',
  recycle: 'minimal',
  card: 'frequent',
  paw: 'cat dog',
};

/**
 * @param {string} name
 * @param {number} [size]
 * @returns {string} SVG markup
 */
export function icon(name, size = 20) {
  const key = PATHS[name] ? name : 'leaf';
  return `<svg class="icon" data-icon="${key}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[key]}</svg>`;
}

/** Icon for an activity category. */
export function categoryIcon(category, size) {
  return icon(CATEGORY[category] || 'leaf', size);
}

/** Icon for a preset, onboarding option or challenge pack id. */
export function iconFor(id, size) {
  const match = Object.entries(IDS_BY_ICON).find(([, ids]) =>
    ids.split(' ').includes(id)
  );
  return icon(match ? match[0] : 'leaf', size);
}
