import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PLANS } from '../data/product.js';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);
const KEY = 'sorrel-cart-v2';
const MAX = 12;

// Keeps only known plans with sensible quantities.
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
    return Object.fromEntries(
      Object.keys(PLANS).map((id) => [id, Math.floor(Number(saved[id]))]).filter(([, n]) => n > 0 && n <= MAX),
    );
  } catch {
    return {};
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      // Private browsing can block storage; the cart still works for this visit.
    }
  }, [items]);

  const value = useMemo(() => {
    const lines = Object.entries(PLANS).filter(([id]) => items[id]).map(([id, plan]) => ({ id, plan, qty: items[id], was: PLANS.once.price }));
    return {
      lines, open, setOpen, max: MAX,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + l.qty * l.plan.price, 0),
      saving: lines.reduce((n, l) => n + l.qty * (l.was - l.plan.price), 0),
      add(id, qty = 1, showCart = true) {
        setItems((now) => ({ ...now, [id]: Math.min(MAX, (now[id] ?? 0) + qty) }));
        if (showCart) setOpen(true);
      },
      setQty(id, qty) {
        setItems((now) => {
          const { [id]: _, ...rest } = now;
          return qty > 0 ? { ...rest, [id]: Math.min(MAX, qty) } : rest;
        });
      },
    };
  }, [items, open]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
