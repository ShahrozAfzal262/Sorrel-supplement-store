// Printed artwork for the bottle and the refill pouch.
import { FORMULA, STORE } from '../data/product.js';

const WINE = '#471528';
const BERRY = '#c22850';
const PALE = '#f8fafa';
const display = (px) => `800 ${px}px "Bricolage Grotesque Variable", sans-serif`;
const text = (px) => `600 ${px}px "Figtree Variable", sans-serif`;

export const loadFonts = () => Promise.all([
  document.fonts.load('800 100px "Bricolage Grotesque Variable"'),
  document.fonts.load('600 40px "Figtree Variable"'),
  document.fonts.load('italic 400 40px "Instrument Serif"'),
]);

// The brand mark: eight leaves around a point
function sprig(c, x, y, r, color) {
  c.fillStyle = color;
  for (let i = 0; i < 8; i++) {
    c.save();
    c.translate(x, y);
    c.rotate((i * Math.PI) / 4);
    c.beginPath();
    c.moveTo(0, -r * 0.1);
    c.quadraticCurveTo(r * 0.34, -r * 0.6, 0, -r);
    c.quadraticCurveTo(-r * 0.34, -r * 0.6, 0, -r * 0.1);
    c.fill();
    c.restore();
  }
}

function wordmark(c, x, y, px) {
  c.font = display(px);
  c.textAlign = 'left';
  c.letterSpacing = `${-px * 0.05}px`;
  const w = c.measureText(STORE.name).width;
  const left = x - (w + px * 0.16) / 2;
  c.fillStyle = WINE;
  c.fillText(STORE.name, left, y);
  c.fillStyle = BERRY;
  c.beginPath();
  c.arc(left + w + px * 0.1, y - px * 0.09, px * 0.095, 0, Math.PI * 2);
  c.fill();
  c.letterSpacing = '0px';
  c.textAlign = 'center';
}

// A round seal with the capsule count
function seal(c, x, y, r) {
  c.fillStyle = BERRY;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  sprig(c, x, y - r * 0.56, r * 0.2, PALE);
  c.fillStyle = PALE;
  c.font = display(r * 0.78);
  c.letterSpacing = `${-r * 0.03}px`;
  c.fillText('30', x, y + r * 0.28);
  c.font = text(r * 0.17);
  c.letterSpacing = '0px';
  c.fillText('vegan capsules', x, y + r * 0.56);
}

// Transparent, because it is printed straight onto the frosted bottle.
export function bottleLabel() {
  const el = document.createElement('canvas');
  el.width = 4096;
  el.height = 1350;
  const c = el.getContext('2d');
  c.scale(2, 2);
  c.textAlign = 'center';
  c.fillStyle = WINE;
  c.font = text(16);
  c.letterSpacing = '1px';
  c.fillText('WITH BREAKFAST', 1024, 68);
  c.letterSpacing = '0px';
  wordmark(c, 1024, 238, 136);
  c.fillStyle = WINE;
  c.font = `700 31px "Bricolage Grotesque Variable", sans-serif`;
  c.fillText('Daily multivitamin', 1024, 294);
  c.fillStyle = BERRY;
  c.font = 'italic 400 34px "Instrument Serif", serif';
  c.fillText('Just the one.', 1024, 344);
  seal(c, 1024, 516, 118);

  c.font = text(26);
  c.fillStyle = WINE;
  FORMULA.forEach(([name, amount], i) => {
    const y = 60 + (i % 12) * 48;
    const x = i < 12 ? 1800 : 190; // either side of the back seam
    c.fillText(`${name}  ${amount}`, x, y);
  });
  return el;
}

export function pouchLabel() {
  const el = document.createElement('canvas');
  el.width = 1024;
  el.height = 1280;
  const c = el.getContext('2d');
  c.fillStyle = '#cdbb9d';
  c.fillRect(0, 0, 1024, 1280);
  for (let i = 0; i < 2600; i++) { // paper fibres
    c.fillStyle = i % 2 ? 'rgba(110,70,30,.10)' : 'rgba(255,245,225,.16)';
    c.fillRect((i * 397) % 1024, (i * 631) % 1280, 2 + (i % 14), 1.5);
  }
  c.fillStyle = 'rgba(110,70,30,.25)';
  c.fillRect(0, 118, 1024, 5);
  c.fillRect(0, 142, 1024, 5);
  c.textAlign = 'center';
  wordmark(c, 512, 470, 230);
  c.fillStyle = WINE;
  c.font = text(50);
  c.fillText('Refill for your bottle', 512, 560);
  seal(c, 512, 900, 190);
  return el;
}
