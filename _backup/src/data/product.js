// Everything you are likely to change lives here: name, prices, formula, copy for cards.
// The brand, prices and amounts are sample content.
export const STORE = { name: 'sorrel', product: 'Daily multivitamin', currency: 'USD', locale: 'en-US' };

export const PLANS = {
  subscribe: {
    name: 'Subscribe and save', price: 39, days: 30,
    notes: ['Skip, pause or cancel any time', 'Refills come in a compostable pouch'],
  },
  once: { name: 'One-time purchase', price: 45, days: 30, notes: [] },
};

const formatter = new Intl.NumberFormat(STORE.locale, { style: 'currency', currency: STORE.currency });
export const money = (n) => formatter.format(n).replace(/\.00$/, '');
export const perDay = (plan) => money(plan.price / plan.days);

// 23 nutrients: [name, amount per capsule]
export const FORMULA = [
  ['Vitamin C', '45 mg'], ['Vitamin D3', '25 mcg'], ['Vitamin B12', '2.4 mcg'], ['Folate', '400 mcg'],
  ['Zinc', '11 mg'], ['Magnesium', '50 mg'], ['Vitamin K2', '45 mcg'], ['Iodine', '150 mcg'],
  ['Vitamin A', '450 mcg'], ['Vitamin E', '15 mg'], ['Vitamin K1', '60 mcg'], ['Vitamin B1', '1.2 mg'],
  ['Vitamin B2', '1.3 mg'], ['Vitamin B3', '16 mg'], ['Vitamin B5', '5 mg'], ['Vitamin B6', '1.7 mg'],
  ['Biotin', '30 mcg'], ['Choline', '25 mg'], ['Selenium', '55 mcg'], ['Copper', '0.9 mg'],
  ['Manganese', '2.3 mg'], ['Chromium', '35 mcg'], ['Molybdenum', '45 mcg'],
];
export const ORBIT = FORMULA.slice(0, 8); // the ones that circle the bottle

export const SHELF = ['Vitamin D3', 'B12', 'Magnesium', 'Zinc', 'Biotin', 'Vitamin K2', 'Folate', 'Iron', 'Vitamin C'];

export const FEATURES = [
  ['Complete', '23 vitamins and minerals, each with its amount on the label.'],
  ['One a day', 'Take it with breakfast. There is nothing to sort or count.'],
  ['Vegan', 'A plant-based shell with no gelatine and no added sugar.'],
  ['Refillable', 'Keep the bottle and top it up from a paper pouch.'],
];

// Images live in public/images. See CREDITS.md there.
export const RITUAL = [
  { day: 1, title: 'Wake', text: 'One capsule and a glass of water, next to breakfast.', image: 'water' },
  { day: 7, title: 'Settle', text: 'Same spot, same time. The habit starts to run itself.', image: 'spill' },
  { day: 14, title: 'Pair', text: 'Keep the good food going. The capsule is there to fill gaps.', image: 'bowl' },
  { day: 21, title: 'Refill', text: 'Your pouch ships before you run low. Move the date if you like.', image: 'pouch' },
  { day: 30, title: 'Pour', text: 'Top up the same bottle, or ask for your money back.', image: 'stone' },
];

// The stacked cards. Swap these for real customer reviews once you have them.
export const MORNINGS = [
  { tag: 'One lid', text: 'Nine lids become one. The whole thing takes less time than the kettle.', color: 'sand' },
  { tag: 'One label', text: 'Every nutrient and every amount is printed on one label you can read in a minute.', color: 'green' },
  { tag: 'One date', text: 'A single refill date each month, and we write to you before it ships.', color: 'gold' },
  { tag: 'One bottle', text: 'The bottle stays on your counter. Only the paper pouch comes and goes.', color: 'orange' },
];
