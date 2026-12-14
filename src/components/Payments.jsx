import { PAYMENTS } from '../data/product.js';

export default function Payments() {
  return <ul className="payments" aria-label="Payment methods">{PAYMENTS.map((p) => <li key={p}>{p}</li>)}</ul>;
}
