# Sorrel supplement store

React + Vite store with a scroll-driven story. The product pictures and the pouring film are path-traced, so the site itself only loads images.

    npm install
    npm run dev       # http://localhost:5173
    npm run build     # production files in dist/

## Where things are

| Path | What it holds |
| --- | --- |
| `public/images/` | Photos (sources in `CREDITS.md`) and product stills |
| `src/data/product.js` | Store name, prices, nutrients, ritual steps, card texts |
| `src/components/` | One file per section. `Hero.jsx`: picture and intro. `Film.jsx`: the video and the words laid over it. `Story.jsx`: the scroll version with our own bottle, shown when the video is missing (videos are not in git) |
| `src/story/` | `timeline.js`: how much scrolling each moment gets. `film.js`: plays the pour frames |
| `src/context/CartContext.jsx` | Cart (subscription and one-time), saved in the browser |
| `src/studio/` | Bottle model, label artwork, physics, photo scenes. Used only to make pictures |
| `src/index.css` | All styles |

After changing the name or the label artwork (`src/studio/label.js`), make the pictures again.
This needs Chrome with WebGPU, and takes a while on a laptop:

    npm run images            # bottle, capsule and the still-life photos
    npm run images -- pour    # the "Open. Tip. Take one." film in public/images/pour

You can also replace any image with your own photo under the same file name.

Before launch:

- Payment is not connected. Add your provider in `Checkout.jsx` (the page at `#checkout`).
- The newsletter form in `Footer.jsx` does not send anything yet.
- The review cards are placeholders. Put real reviews in `MORNINGS` in `product.js`.
- The policy buttons in `Footer.jsx` need your own text.
