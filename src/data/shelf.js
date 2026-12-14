// The nine single supplements on the shelf in "Count the lids", left to right.
// Sizes are in shelf units: w, h of the bottle, cap: [width, height, colour].
// After a change run: npm run images -- shelf
export const JARS = [
  { name: 'Vitamin D3', label: 'D3', glass: 'amber', w: 0.93, h: 2.05, cap: [0.72, 0.36, '#f2eee6'] },
  { name: 'B12', label: 'B12', glass: 'amber', w: 1.08, h: 2.25, cap: [0.96, 0.5, '#1b1715'] },
  { name: 'Magnesium', label: 'MAGNESIUM', glass: 'white', w: 1.26, h: 2.52, cap: [1.2, 0.32, '#1f4fb0'] },
  { name: 'Zinc', label: 'ZINC', glass: 'amber', w: 1.48, h: 2.04, cap: [1.38, 0.32, 'metal'] },
  { name: 'Vitamin K2', label: 'K2', glass: 'white', w: 1.06, h: 2.6, cap: [1.02, 0.34, '#16703f'] },
  { name: 'Vitamin C', label: 'VITAMIN C', glass: 'white', w: 1.4, h: 1.86, cap: [1.56, 0.36, '#d6221d'] },
  { name: 'Folate', label: 'FOLATE', glass: 'amber', w: 1.02, h: 2.16, cap: [0.82, 0.34, '#f2eee6'] },
  { name: 'Selenium', label: 'SELENIUM', glass: 'amber', w: 1.06, h: 2.2, cap: [0.96, 0.42, '#1d48a0'] },
  { name: 'Biotin', label: 'BIOTIN', glass: 'white', w: 1.5, h: 2.72, cap: [1.16, 0.36, '#1b1715'], round: true },
];

// Where each bottle sits in public/images/shelf.webp
const GAP = 0.12;
export const TALL = 2.95;
let edge = 0;
export const SPOTS = JARS.map(({ w, cap }) => {
  const width = Math.max(w, cap[0]) + GAP;
  edge += width;
  return { x: edge - width, width };
});
export const WIDE = edge;
