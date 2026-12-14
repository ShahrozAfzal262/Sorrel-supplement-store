import { STORE } from '../data/product.js';
import Sun from './Sun.jsx';

export default function Footer() {
  return (
    <footer className="foot">
      <div>
        <p>
          Food supplements do not replace a varied diet. This product is not intended to diagnose, treat, cure or
          prevent any disease.
        </p>
        <nav aria-label="Footer">
          <a href="#story">Story</a>
          <a href="#formula">Formula</a>
          <a href="#ritual">Ritual</a>
          <a href="#compare">Compare</a>
          <a href="#buy">Buy</a>
          <a href="#faq">FAQ</a>
        </nav>
      </div>
      <p className="mark" aria-hidden="true">{STORE.name}<Sun rays={8} /></p>
      <p className="note"><span>Demo store. The brand, amounts and prices are samples.</span> <a href="#top">Back to top</a></p>
    </footer>
  );
}
