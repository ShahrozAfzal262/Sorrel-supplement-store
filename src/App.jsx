import { useEffect, useState } from 'react';
import { CartProvider } from './context/CartContext.jsx';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Film from './components/Film.jsx';
import About from './components/About.jsx';
import Story from './components/Story.jsx';
import Lifestyle from './components/Lifestyle.jsx';
import Marquee from './components/Marquee.jsx';
import Ritual from './components/Ritual.jsx';
import Compare from './components/Compare.jsx';
import Mornings from './components/Mornings.jsx';
import Product from './components/Product.jsx';
import Faq from './components/Faq.jsx';
import Closing from './components/Closing.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Checkout from './components/Checkout.jsx';

const atCheckout = () => location.hash === '#checkout';

function Shop() {
  // Coming back from checkout: the section in the link only exists once the shop is drawn
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, []);
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Film />
        <About />
        <div className="mount">
          <Story />
          <Lifestyle />
          <Marquee />
          <Ritual />
          <Compare />
          <Mornings />
          <Product />
          <Faq />
          <Closing />
          <Footer />
        </div>
      </main>
      <CartDrawer />
    </>
  );
}

export default function App() {
  const [checkout, setCheckout] = useState(atCheckout);
  useEffect(() => {
    const change = () => setCheckout(atCheckout());
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  return <CartProvider>{checkout ? <Checkout /> : <Shop />}</CartProvider>;
}
