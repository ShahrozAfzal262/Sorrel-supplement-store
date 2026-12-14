# Sorrel supplement store

React + Vite store with a scroll-driven 3D story (Three.js).

    npm install
    npm run dev       # http://localhost:5173
    npm run build     # production files in dist/

## Where things are

| Path | What it holds |
| --- | --- |
| `public/images/` | Photos (sources in `CREDITS.md`) and product stills |
| `src/data/product.js` | Store name, prices, nutrients, ritual steps, card texts |
| `src/components/` | One file per section. `Story.jsx` is the scroll story, with its scene times at the top |
| `src/context/CartContext.jsx` | Cart (subscription and one-time), saved in the browser |
| `src/three/` | Bottle, capsule and pouch models, label artwork, scroll scene |
| `src/index.css` | All styles |

After changing the name or label artwork, run `npm run images` to redraw the
product stills from the 3D models (needs Chrome or Edge). You can also replace
any image with your own photo under the same file name.

Checkout is not connected. Add your payment provider in `CartDrawer.jsx`.
