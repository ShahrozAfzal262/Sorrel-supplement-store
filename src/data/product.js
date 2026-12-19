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

// Shown as small badges. List only what your payment provider supports.
export const PAYMENTS = ['VISA', 'Mastercard', 'AMEX', 'PayPal', 'Apple Pay', 'G Pay'];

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

export const SHELF = ['Vitamin D3', 'B12', 'Magnesium', 'Zinc', 'Biotin', 'Vitamin K2', 'Folate', 'Selenium', 'Vitamin C'];

export const FEATURES = [
  ['23 in one', 'Fourteen vitamins, eight minerals and choline, listed one by one.'],
  ['With food', 'Take it with breakfast. There is nothing to sort or count.'],
  ['Vegan', 'A plant-based shell with no gelatine and no added sugar.'],
  ['Refillable', 'Keep the bottle and top it up from a paper pouch.'],
];

// Images live in public/images. See CREDITS.md in the main folder.
export const RITUAL = [
  { day: 1, label: '07:30', icon: 'sunrise', title: 'Start', text: 'A glass of water, one capsule, then toast.', image: 'glass' },
  { day: 7, label: 'Day 07', icon: 'calendar', title: 'Repeat', text: 'Same spot, same time. The habit starts to run itself.', image: 'spill' },
  { day: 14, label: 'Day 14', icon: 'bolt', title: 'Eat well', text: 'Keep the good food going. The capsule is there to fill gaps.', image: 'flatlay' },
  { day: 21, label: 'Day 21', icon: 'box', title: 'Refill', text: 'Your pouch ships before you run low. Move the date if you like.', image: 'pouch' },
  { day: 30, label: 'Day 30', icon: 'leaf', title: 'Top up', text: 'Fill the same bottle again, or ask for your money back.', image: 'stone' },
];

// The stacked review cards. These are placeholders, not real customers:
// put real reviews (text, name, note) here before you launch.
const SAMPLE = { name: 'Customer name', note: 'Sample review, replace before launch' };
export const MORNINGS = [
  { tag: 'One lid', text: 'I used to open nine lids before coffee. Now I open one, and the kettle is still boiling.', color: 'sand', ...SAMPLE },
  { tag: 'Stuck with it', text: 'This is the first routine I have kept. The bottle sits next to my keys, so I see it every day.', color: 'green', ...SAMPLE },
  { tag: 'Label reader', text: 'Every nutrient and every amount is on one label. I could check it against my old shelf in a minute.', color: 'gold', ...SAMPLE },
  { tag: 'Never runs out', text: 'The refill pouch turns up before the bottle is empty. I have stopped keeping count.', color: 'orange', ...SAMPLE },
];
