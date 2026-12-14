// Printed artwork for the bottle and the refill pouch.
import { FORMULA, STORE } from '../data/product.js';

const GREEN = '#1f3a2e';
const ORANGE = '#e2662b';
const CREAM = '#f6ecd8';
const display = (px) => `800 ${px}px "Bricolage Grotesque Variable", sans-serif`;
const text = (px) => `600 ${px}px "Figtree Variable", sans-serif`;

export const loadFonts = () => Promise.all([
  document.fonts.load('800 100px "Bricolage Grotesque Variable"'),
  document.fonts.load('600 40px "Figtree Variable"'),
  document.fonts.load('italic 400 40px "Instrument Serif"'),
]);

function sun(c, x, y, r, color) {
  c.strokeStyle = c.fillStyle = color;
  c.lineWidth = r * 0.15;
  c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.moveTo(x + Math.cos(a) * r * 0.68, y + Math.sin(a) * r * 0.68);
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.stroke();
  c.beginPath();
  c.arc(x, y, r * 0.45, 0, Math.PI * 2);
  c.fill();
}

function wordmark(c, x, y, px) {
  c.font = display(px);
  c.textAlign = 'left';
  c.letterSpacing = `${-px * 0.05}px`;
  const w = c.measureText(STORE.name).width;
  const left = x - (w + px * 0.16) / 2;
  c.fillStyle = GREEN;
  c.fillText(STORE.name, left, y);
  c.fillStyle = ORANGE;
  c.beginPath();
  c.arc(left + w + px * 0.1, y - px * 0.09, px * 0.095, 0, Math.PI * 2);
  c.fill();
  c.letterSpacing = '0px';
  c.textAlign = 'center';
}

function arch(c, x, bottom, w, h) {
  c.fillStyle = ORANGE;
  c.beginPath();
  c.roundRect(x - w / 2, bottom - h, w, h, [w / 2, w / 2, 3, 3]);
  c.fill();
  sun(c, x, bottom - h * 0.6, w * 0.15, CREAM);
  c.fillStyle = CREAM;
  c.font = text(w * 0.092);
  c.letterSpacing = `${w * 0.008}px`;
  c.fillText('30 VEGAN', x, bottom - h * 0.36);
  c.fillText('CAPSULES', x, bottom - h * 0.25);
  c.letterSpacing = '0px';
}

// Transparent, because it is printed straight onto the frosted bottle.
export function bottleLabel() {
  const el = document.createElement('canvas');
  el.width = 4096;
  el.height = 1350;
  const c = el.getContext('2d');
  c.scale(2, 2);
  c.textAlign = 'center';
  c.fillStyle = GREEN;
  c.font = text(16);
  c.letterSpacing = '1px';
  c.fillText('MULTIVITAMIN', 1024, 68);
  c.letterSpacing = '0px';
  wordmark(c, 1024, 238, 136);
  c.fillStyle = GREEN;
  c.font = `700 31px "Bricolage Grotesque Variable", sans-serif`;
  c.fillText('Daily multivitamin', 1024, 294);
  c.fillStyle = ORANGE;
  c.font = 'italic 400 34px "Instrument Serif", serif';
  c.fillText('Just the one.', 1024, 344);
  arch(c, 1024, 652, 192, 228);

  c.font = text(26);
  c.fillStyle = GREEN;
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
  c.fillStyle = '#d8b98c';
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
  c.fillStyle = GREEN;
  c.font = text(50);
  c.fillText('Refill for your bottle', 512, 560);
  arch(c, 512, 1130, 330, 410);
  return el;
}
