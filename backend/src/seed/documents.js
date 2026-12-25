// Sample documents for product questions. Like the catalogue, they are made up.
// Edit this file and run "npm run index-docs".

export const storeDocuments = [
  {
    title: 'Delivery',
    text: 'This is a demonstration store, so orders are recorded but nothing is shipped. The sample delivery time is three to five working days across India. Delivery is free.',
  },
  {
    title: 'Returns',
    text: 'Under the sample policy, a product can be returned within seven days of delivery if it is unused and complete with its box and accessories. Earbuds cannot be returned once opened, unless faulty. A faulty product is replaced or refunded after inspection.',
  },
  {
    title: 'Warranty claims',
    text: 'The warranty period is shown in each product\'s specifications and starts on the delivery date. It covers manufacturing faults. It does not cover drops, liquid damage beyond the stated rating, or repairs by unauthorised shops. Keep the order number to make a claim.',
  },
  {
    title: 'Payment',
    text: 'No payment is taken in this demonstration store. Checkout records a simulated order. Never enter card or bank details anywhere on the site.',
  },
];

export const categoryDocuments = {
  laptops: [
    {
      title: 'Laptop care',
      text: 'Use a laptop on a hard surface so the vents stay clear. Keeping the charge between 20 and 80 percent helps the battery last longer. Battery life figures are for light use; games and video editing drain it much faster.',
    },
  ],
  smartphones: [
    {
      title: 'Phone care and water resistance',
      text: 'Water resistance ratings are tested in fresh water and wear off with age. Do not charge a phone while its port is wet. Damage from sea water or pool water is not covered by the warranty.',
    },
  ],
  headphones: [
    {
      title: 'Headphone care',
      text: 'Wipe ear pads and tips with a dry or slightly damp cloth. Charge wireless models at least once every few months if they are stored. Listening at high volume for long periods can harm hearing.',
    },
  ],
  smartwatches: [
    {
      title: 'Watch care and swimming',
      text: 'A rating of 5 ATM or 10 ATM suits swimming. IP67 and IP68 protect against splashes and short dips but are not meant for swimming. Rinse and dry the watch after contact with salt water.',
    },
  ],
  accessories: [
    {
      title: 'Accessory compatibility',
      text: 'Check the connector your device has before buying. A USB-C shape alone does not guarantee charging or video output; the device port must support it.',
    },
  ],
};

export const productNotes = {
  'veltro-swift-14': {
    box: 'Laptop, 45 W USB-C charger, power cable and quick start guide. No bag or mouse.',
    notes: 'It has two USB-A ports, one USB-C port, HDMI and a headphone jack. The memory can be upgraded by a service centre using one free slot.',
  },
  'kestrel-note-15': {
    box: 'Laptop, 65 W USB-C charger, power cable and quick start guide. No bag or mouse.',
    notes: 'It has a full number pad, two USB-A ports, one USB-C port, HDMI and an SD card reader. There are two memory slots.',
  },
  'arvon-codebook-14': {
    box: 'Laptop, 65 W USB-C charger, power cable and quick start guide. No bag or mouse.',
    notes: 'It has two USB-C ports that both charge the laptop, two USB-A ports and HDMI 2.1. The keyboard is backlit. The memory is soldered and cannot be upgraded. It ships with Windows 11 and runs common Linux distributions.',
  },
  'veltro-strike-g15': {
    box: 'Laptop, 180 W power adapter, power cable and guide.',
    notes: 'It charges with its own barrel adapter, not a phone charger. The fans are audible under load. It has a second slot for more storage.',
  },
  'kestrel-air-13': {
    box: 'Laptop, 65 W USB-C charger, power cable and quick start guide. No bag or mouse.',
    notes: 'It has two USB-C ports and a headphone jack, so a hub is needed for HDMI or USB-A. The webcam has a privacy shutter.',
  },
  'norvik-studio-16': {
    box: 'Laptop, 100 W USB-C charger, power cable and quick start guide. No bag or mouse.',
    notes: 'The screen covers 100 percent of the DCI-P3 colour range and is calibrated at the factory. It has Thunderbolt 4, HDMI and a full size SD card reader.',
  },
  'veltro-strike-pro-16': {
    box: 'Laptop, 240 W power adapter, power cable and guide.',
    notes: 'The display refreshes at 165 Hz. It has two memory slots and two storage slots. It is heavy to carry with its adapter.',
  },
  'arvon-lite-15': {
    box: 'Laptop, 45 W USB-C charger, power cable and quick start guide. No bag or mouse.',
    notes: 'It suits classes, documents and video calls. It is not meant for video editing or new games.',
  },
  'norvik-pro-14': {
    box: 'Laptop, 100 W USB-C charger, power cable and quick start guide. No bag or mouse.',
    notes: 'It has two Thunderbolt 4 ports, HDMI and an SD card reader. The keyboard is backlit and the webcam supports face sign-in.',
  },
  'kestrel-edge-15': {
    box: 'Laptop, 180 W USB-C charger, power cable and quick start guide. No bag or mouse.',
    notes: 'The graphics card can drive two external screens. It has a second storage slot and a backlit keyboard.',
  },
  'lumo-a1': {
    box: 'Phone, 10 W charger, USB cable, SIM tool and guide.',
    notes: 'It takes two SIM cards and a memory card, and has a 3.5 mm headphone jack. There is no NFC, so tap to pay does not work.',
  },
  'lumo-a3-5g': {
    box: 'Phone, USB-C cable, SIM tool, clear case and guide. The charger is sold separately.',
    notes: 'It takes two SIM cards, or one SIM and a memory card. It has a headphone jack. It gets two years of security updates.',
  },
  'orbit-neo-6': {
    box: 'Phone, USB-C cable, SIM tool, clear case and guide. The charger is sold separately.',
    notes: 'The camera has optical image stabilisation. There is no headphone jack or memory card slot. It gets three years of security updates.',
  },
  'orbit-neo-6-pro': {
    box: 'Phone, USB-C cable, SIM tool, clear case and guide. The charger is sold separately.',
    notes: 'It supports 67 W charging with a compatible charger. It has NFC for tap to pay and no headphone jack.',
  },
  'pinnacle-p7': {
    box: 'Phone, USB-C cable, SIM tool, clear case and guide. The charger is sold separately.',
    notes: 'It has NFC and wireless charging. It gets four years of security updates.',
  },
  'pinnacle-p7-ultra': {
    box: 'Phone, USB-C cable, SIM tool, clear case and guide. The charger is sold separately.',
    notes: 'The camera has a 5x optical zoom lens. It has wireless charging, NFC and USB 3.2 transfer. It gets five years of security updates.',
  },
  'lumo-play-5': {
    box: 'Phone, USB-C cable, SIM tool, clear case and guide. The charger is sold separately.',
    notes: 'The display refreshes at 120 Hz. It has a headphone jack and a memory card slot.',
  },
  'orbit-mini-2': {
    box: 'Phone, USB-C cable, SIM tool, clear case and guide. The charger is sold separately.',
    notes: 'It is small enough to use with one hand. It supports wireless charging and NFC.',
  },
  'pinnacle-fold-v': {
    box: 'Phone, USB-C cable, SIM tool, clear case and guide. The charger is sold separately.',
    notes: 'The inner screen folds and has a factory film that should not be removed. It is not rated against dust, so keep grit away from the hinge.',
  },
  'lumo-go': {
    box: 'Phone, 10 W charger, USB cable and guide.',
    notes: 'It runs a light version of Android for payment and messaging apps. It takes two SIM cards and a memory card.',
  },
  'aurel-studio-700': {
    box: 'Headphones, hard case, USB-C cable and 3.5 mm audio cable.',
    notes: 'Noise cancelling has a transparency mode for hearing announcements. Ten minutes of charging gives about five hours of play. They work wired when the battery is empty.',
  },
  'aurel-studio-300': {
    box: 'Headphones, USB-C cable and guide. No carry case.',
    notes: 'They fold flat. There is no noise cancelling. A built-in microphone handles calls.',
  },
  'sonik-buds-air': {
    box: 'Two earbuds, charging case, three ear tip sizes and USB-C cable.',
    notes: 'The case adds several charges to the earbuds. Touch controls play, pause and answer calls.',
  },
  'sonik-buds-pro': {
    box: 'Two earbuds, charging case, four ear tip sizes and USB-C cable.',
    notes: 'They connect to a laptop and a phone at once and switch when a call comes in. The case supports wireless charging.',
  },
  'sonik-sport-loop': {
    box: 'Neckband, three ear tip sizes, ear hooks and USB-C cable.',
    notes: 'The earbuds snap together magnetically when not in use. Rinse sweat off with a damp cloth, not under a tap.',
  },
  'aurel-game-x': {
    box: 'Headset, splitter cable for separate microphone and headphone sockets, and guide.',
    notes: 'The microphone boom detaches. It needs a 3.5 mm socket and never needs charging.',
  },
  'aurel-commute-500': {
    box: 'Headphones, soft pouch and USB-C cable.',
    notes: 'They rest on the ear rather than around it, which some people find tight after a few hours. They fold into the pouch.',
  },
  'tempo-fit-2': {
    box: 'Watch, silicone strap and magnetic charging cable.',
    notes: 'It works with Android and iPhone through the companion app. It has no GPS and no speaker, so it cannot take calls.',
  },
  'tempo-fit-pro': {
    box: 'Watch, silicone strap and magnetic charging cable.',
    notes: 'It works with Android and iPhone. The strap is a standard 22 mm and can be replaced. The screen can stay always on, which shortens battery life.',
  },
  'pinnacle-watch-3': {
    box: 'Watch, strap in two lengths and wireless charging puck.',
    notes: 'Apps and contactless payments need an Android phone. Heart rate and blood oxygen readings are for fitness, not medical use.',
  },
  'tempo-trail': {
    box: 'Watch, silicone strap and magnetic charging cable.',
    notes: 'It records routes without a phone and can guide you back to the start. The case is rated for knocks and dust.',
  },
  'orbit-watch-lite': {
    box: 'Watch, strap and charging cable.',
    notes: 'Calls work through the watch when the phone is nearby. It has no GPS of its own.',
  },
  'pinnacle-watch-3-pro': {
    box: 'Watch, leather strap, sport strap and wireless charging puck.',
    notes: 'Dual-band GPS holds a signal better between tall buildings. Sapphire glass resists scratches.',
  },
  'keyline-mech-75-keyboard': {
    box: 'Keyboard, USB-C cable, switch puller and two spare switches.',
    notes: 'It connects to three devices over Bluetooth or by cable. Switches can be changed without soldering. Keys can be remapped for Windows and macOS.',
  },
  'keyline-silent-mouse': {
    box: 'Mouse, USB receiver, one AA battery and guide.',
    notes: 'The receiver stores inside the mouse. It does not support Bluetooth, so it needs a USB-A port.',
  },
  'voltix-65w-gan-charger': {
    box: 'Charger and one USB-C cable.',
    notes: 'One device gets up to 65 W. With several connected the power is shared, so a laptop charges more slowly.',
  },
  'voltix-power-bank-20000': {
    box: 'Power bank, short USB-C cable and guide.',
    notes: 'It charges phones, earbuds and watches. It does not have enough output to charge most laptops. It can be carried in cabin baggage but not checked in.',
  },
  'keyline-usb-c-hub-7-in-1': {
    box: 'Hub and soft pouch.',
    notes: 'It has HDMI up to 4K at 30 Hz, two USB-A ports, one USB-C charging port, SD and microSD slots and Ethernet. The laptop USB-C port must support video for HDMI to work.',
  },
  'norvik-laptop-sleeve-15': {
    box: 'Sleeve only.',
    notes: 'It is water resistant but not waterproof. It has a front pocket for a charger.',
  },
  'voltix-1tb-portable-ssd': {
    box: 'Drive, USB-C to USB-C cable and USB-C to USB-A adapter.',
    notes: 'Format it as exFAT to use it with both Windows and macOS. It needs no power adapter.',
  },
};
