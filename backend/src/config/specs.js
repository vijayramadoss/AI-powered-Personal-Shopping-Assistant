// The fixed list of specs for each category. Every product uses these exact
// names and units, so products can be filtered, compared and scored reliably.
const text = (label) => ({ type: 'string', label });
const number = (label, unit = '') => ({ type: 'number', label, unit });
const yesNo = (label) => ({ type: 'boolean', label });

export const SPECS = {
  laptops: {
    processor: text('Processor'),
    ramGb: number('Memory', 'GB'),
    storageGb: number('Storage', 'GB SSD'),
    graphics: text('Graphics'),
    displayInches: number('Display', 'inches'),
    batteryHours: number('Battery life', 'hours'),
    weightKg: number('Weight', 'kg'),
    ramUpgradeable: yesNo('Memory can be upgraded'),
    warrantyYears: number('Warranty', 'years'),
  },
  smartphones: {
    processor: text('Processor'),
    ramGb: number('Memory', 'GB'),
    storageGb: number('Storage', 'GB'),
    displayInches: number('Display', 'inches'),
    batteryMah: number('Battery capacity', 'mAh'),
    cameraMp: number('Main camera', 'MP'),
    has5g: yesNo('5G'),
    waterResistance: text('Water resistance'),
    warrantyYears: number('Warranty', 'years'),
  },
  headphones: {
    style: text('Style'),
    batteryHours: number('Battery life', 'hours'),
    noiseCancelling: yesNo('Active noise cancelling'),
    multipoint: yesNo('Connects to two devices'),
    waterResistance: text('Water resistance'),
    weightG: number('Weight', 'g'),
    warrantyYears: number('Warranty', 'years'),
  },
  smartwatches: {
    displayInches: number('Display', 'inches'),
    batteryDays: number('Battery life', 'days'),
    gps: yesNo('Built-in GPS'),
    bluetoothCalling: yesNo('Bluetooth calling'),
    waterResistance: text('Water resistance'),
    warrantyYears: number('Warranty', 'years'),
  },
  accessories: {
    kind: text('Type'),
    connectivity: text('Connection'),
    compatibility: text('Works with'),
    warrantyYears: number('Warranty', 'years'),
  },
};

// Turns stored specs into rows ready to display. A missing value is stated,
// never guessed.
export function describeSpecs(categorySlug, specs = {}) {
  return Object.entries(SPECS[categorySlug] ?? {}).map(([key, { label, type, unit }]) => {
    const value = specs[key];
    let display = 'Not specified';
    if (value !== undefined && value !== null) {
      if (type === 'boolean') display = value ? 'Yes' : 'No';
      else display = unit ? `${value} ${value === 1 && unit === 'years' ? 'year' : unit}` : String(value);
    }
    return { key, label, value: value ?? null, display };
  });
}

// Returns a list of problems, empty when the specs are acceptable.
export function findSpecErrors(categorySlug, specs = {}) {
  // A category added by an admin has no spec list, so its products carry none.
  const allowed = SPECS[categorySlug] ?? {};

  return Object.entries(specs).flatMap(([key, value]) => {
    if (!allowed[key]) return [`Unknown spec "${key}" for ${categorySlug}`];
    if (typeof value !== allowed[key].type) return [`Spec "${key}" must be a ${allowed[key].type}`];
    return [];
  });
}
