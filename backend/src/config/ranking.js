// How the assistant scores products. Change the numbers here to tune it.

// How much each part counts. Parts that do not apply to a request are left out
// and the rest are scaled so that the score is always out of 100.
export const WEIGHTS = {
  priorities: 30, // the things they said matter to them
  match: 35, // is its description close in meaning to what they need?
  usage: 25, // is it tagged for that use? Only used when "match" is not available
  specs: 25, // do its specs suit that use?
  rating: 12, // customer ratings
  budget: 8, // money left over from their budget
  brand: 10, // a brand they saved as a preference
};

// Things that can be measured. "keys" are spec names from specs.js; a measure is
// skipped for categories that have none of them.
export const MEASURES = {
  memory: { keys: ['ramGb'] },
  storage: { keys: ['storageGb'] },
  battery: { keys: ['batteryHours', 'batteryMah', 'batteryDays'] },
  lightness: { keys: ['weightKg', 'weightG'], lowerIsBetter: true },
  camera: { keys: ['cameraMp'] },
  screen: { keys: ['displayInches'] },
  warranty: { keys: ['warrantyYears'] },
  noiseCancelling: { keys: ['noiseCancelling'] },
  gps: { keys: ['gps'] },
  calling: { keys: ['bluetoothCalling'] },
  fiveG: { keys: ['has5g'] },
  waterResistance: { keys: ['waterResistance'], grade: (v) => (/IP|ATM/i.test(v) ? 1 : 0) },
  // A separate graphics card beats strong built-in graphics, which beats basic.
  graphics: {
    keys: ['graphics'],
    grade: (v) => (/RTX|GTX/i.test(v) ? 1 : /680M|780M|880M|Arc|Apple M\d/i.test(v) ? 0.4 : 0),
  },
};

// Which measures matter for each use.
export const USAGE_MEASURES = {
  study: ['battery', 'lightness'],
  office: ['battery', 'warranty'],
  programming: ['memory', 'storage', 'battery'],
  gaming: ['graphics', 'memory'],
  battery: ['battery'],
  travel: ['lightness', 'battery'],
  creative: ['graphics', 'memory', 'storage'],
  camera: ['camera'],
  music: ['noiseCancelling', 'battery'],
  fitness: ['gps', 'waterResistance'],
  budget: [],
};

// Things a customer can say matter to them. "low_price" uses the price itself.
export const PRIORITIES = {
  lightweight: { measure: 'lightness', label: 'lightweight' },
  long_battery: { measure: 'battery', label: 'long battery life' },
  more_memory: { measure: 'memory', label: 'more memory' },
  more_storage: { measure: 'storage', label: 'more storage' },
  good_camera: { measure: 'camera', label: 'good camera' },
  big_screen: { measure: 'screen', label: 'big screen' },
  long_warranty: { measure: 'warranty', label: 'long warranty' },
  noise_cancelling: { measure: 'noiseCancelling', label: 'noise cancelling' },
  gps: { measure: 'gps', label: 'GPS' },
  calling: { measure: 'calling', label: 'calling' },
  five_g: { measure: 'fiveG', label: '5G' },
  water_resistant: { measure: 'waterResistance', label: 'water resistance' },
  low_price: { measure: null, label: 'low price' },
};

// A 5.0 from three people should not beat a 4.6 from four hundred, so every
// product starts with this many imaginary ratings of this value.
export const RATING_PRIOR = { rating: 4, count: 50, lowest: 3.5, highest: 4.7 };

// Specs where one number is clearly better, for marking the comparison table.
// Screen size is left out: bigger is a matter of taste.
export const BETTER_SPECS = {
  ramGb: 'higher',
  storageGb: 'higher',
  batteryHours: 'higher',
  batteryMah: 'higher',
  batteryDays: 'higher',
  cameraMp: 'higher',
  warrantyYears: 'higher',
  weightKg: 'lower',
  weightG: 'lower',
};
