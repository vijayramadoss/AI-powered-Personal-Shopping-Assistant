// Documents for product questions. The store policies are demo wording; the
// product notes come from public product listings.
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
  'acer-aspire-lite-15': {
    box: 'Laptop, power adapter, user guide and warranty documents.',
    notes: 'It has one USB-C port, three USB-A ports, HDMI, Ethernet, a card reader and a headphone jack.',
  },
  'hp-15-core-i3': {
    notes: 'It has one USB-C port, two USB-A ports, HDMI 1.4b and a headphone jack. It has no Ethernet port.',
  },
  'lenovo-ideapad-slim-3': {
    notes: 'It has one USB-C port, two USB-A ports, HDMI, a card reader and a headphone jack.',
  },
  'asus-vivobook-15': {
    notes: 'It has one USB-C port, three USB-A ports, HDMI 1.4 and a headphone jack.',
  },
  'dell-inspiron-15-3530': {
    notes: 'It has one USB-C port, two USB-A ports, HDMI 1.4, a card reader and a headphone jack.',
  },
  'hp-victus-15': {
    notes: 'It has one USB-C port, two USB-A ports, HDMI 2.1, Ethernet and a headphone jack.',
  },
  'asus-tuf-gaming-a15': {
    box: 'Laptop and 240 W power adapter.',
    notes: 'It has two USB-C ports, two USB-A ports, HDMI 2.1, Ethernet and a headphone jack.',
  },
  'lenovo-loq-15': {
    notes: 'It has one USB-C port, three USB-A ports, HDMI 2.1, Ethernet, a headphone jack and two memory slots.',
  },
  'apple-macbook-air-13-m4': {
    box: 'Laptop, 30 W USB-C power adapter and MagSafe cable.',
    notes: 'It has two Thunderbolt 4 ports, MagSafe charging and a headphone jack. It runs macOS.',
  },
  'apple-macbook-pro-14-m5': {
    box: 'Laptop and 70 W USB-C power adapter.',
    notes: 'It has three Thunderbolt 4 ports, HDMI, an SDXC card slot and a headphone jack. It runs macOS.',
  },
  'redmi-a5': {
    box: 'Phone, 15 W charger, USB-C cable, SIM tool, guide and warranty card.',
    notes: 'It has a headphone jack and takes a memory card up to 2 TB. It does not support 5G.',
  },
  'samsung-galaxy-a17-5g': {
    notes: 'It takes a memory card and supports NFC payments. It has no headphone jack.',
  },
  'motorola-edge-60-fusion': {
    box: 'Phone, 68 W charger, USB-C cable, SIM tool and guides.',
    notes: 'It takes a memory card. It has no headphone jack, and the Indian model has no NFC.',
  },
  'nothing-phone-3a': {
    box: 'Phone, USB-C cable, screen protector, SIM tool and safety card. No charger.',
    notes: 'It supports NFC payments. It has no headphone jack or memory card slot.',
  },
  'oneplus-nord-5': {
    box: 'Phone, 80 W adapter, cable, case, screen protector, SIM tool and guide.',
    notes: 'It supports NFC payments. It has no headphone jack or memory card slot.',
  },
  'google-pixel-9a': {
    box: 'Phone, USB-C cable and SIM tool. No charger.',
    notes: 'It supports NFC payments. It has no headphone jack or memory card slot.',
  },
  'samsung-galaxy-a56': {
    box: 'Phone, USB-C cable, SIM pin and guide.',
    notes: 'It supports NFC payments. It has no headphone jack or memory card slot.',
  },
  'oneplus-13': {
    box: 'Phone, adapter, cable, case, SIM tool and guide.',
    notes: 'It supports NFC payments. It has no headphone jack or memory card slot.',
  },
  'apple-iphone-17': {
    box: 'iPhone, USB-C cable and documents. No power adapter.',
    notes: 'It supports NFC payments.',
  },
  'samsung-galaxy-z-fold-7': {
    box: 'Phone, USB-C cable and SIM tool.',
    notes: 'It supports NFC payments. It has no headphone jack or memory card slot.',
  },
  'sony-wh-1000xm5': {
    box: 'Headphones, carrying case, USB cable and 3.5 mm audio cable.',
    notes: 'Battery lasts 30 hours with noise cancelling on and 40 hours with it off.',
  },
  'sony-wh-ch520': {
    box: 'Headphones and USB cable.',
    notes: 'It has a built-in microphone, USB-C charging and an app with sound settings.',
  },
  'jbl-tune-770nc': {
    box: 'Headphones, USB charging cable, user guide and warranty card.',
    notes: 'The 70 hour battery figure is with noise cancelling off.',
  },
  'boat-rockerz-450': {
    box: 'Headphones and charging cable.',
    notes: 'It reduces noise only by covering the ears. It has no active noise cancelling.',
  },
  'boat-airdopes-141': {
    box: 'Earbuds, charging case, spare earbuds, charging cable, user manual and warranty card.',
    notes: 'It is rated IPX4 against sweat and splashes.',
  },
  'apple-airpods-pro-3': {
    box: 'Earbuds, USB-C charging case, five sizes of ear tips and documents. No charging cable.',
    notes: 'Battery lasts 8 hours in the earbuds and 24 hours with the case, with noise cancelling on.',
  },
  'oneplus-bullets-wireless-z3': {
    box: 'Earphones, three sizes of ear tips and user guide.',
    notes: 'Its noise reduction is for calls only.',
  },
  'hyperx-cloud-ii': {
    notes: 'It connects with a 3.5 mm plug, or to a PC through the included USB control box with virtual 7.1 sound.',
  },
  'noise-colorfit-pro-6-max': {
    box: 'Watch, magnetic charger, user manual and warranty card.',
    notes: 'Calls go through your phone over Bluetooth.',
  },
  'oneplus-watch-2r': {
    box: 'Watch, charging base, strap, user manual and USB-C cable.',
    notes: 'It has a microphone and speaker for calls.',
  },
  'amazfit-t-rex-3': {
    box: 'Watch, charger and user manual.',
    notes: 'It shows call notifications, but calls cannot be answered on the watch.',
  },
  'samsung-galaxy-watch8': {
    box: 'Watch, charger and user manual.',
    notes: 'Battery lasts up to 30 hours.',
  },
  'apple-watch-se-3': {
    box: 'Watch, charger and user manual.',
    notes: 'Battery lasts up to 18 hours of normal use.',
  },
  'keychron-k2': {
    box: 'Keyboard, USB-A to USB-C cable, keycap puller and user manual.',
    notes: 'It pairs with up to three devices and has a switch for Mac or Windows layout.',
  },
  'logitech-m221-silent': {
    box: 'Mouse, USB receiver, one AA battery and documents.',
    notes: 'It does not use Bluetooth, so the computer needs a free USB port.',
  },
  'ambrane-65w-gan-charger': {
    box: 'Charger and user manual. No cable.',
    notes: 'Check that your laptop can charge over USB-C.',
  },
  'ambrane-minicharge-20': {
    notes: 'It charges through USB-C.',
  },
  'portronics-mport-edge': {
    notes: 'It has no HDMI output.',
  },
  'dynotrek-laptop-sleeve-15': {
    notes: 'It fits laptops of up to 15.6 inches.',
  },
  'samsung-t7-1tb-ssd': {
    notes: 'It weighs 58 g.',
  },
};
