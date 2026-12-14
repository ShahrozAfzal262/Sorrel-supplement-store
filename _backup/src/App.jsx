import { CartProvider } from './context/CartContext.jsx';
import Navbar from './components/Navbar.jsx';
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

export default function App() {
  return (
    <CartProvider>
      <Navbar />
      <main>
        <Story />
        <Lifestyle />
        <Marquee />
        <Ritual />
        <Compare />
        <Mornings />
        <Product />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <CartDrawer />
    </CartProvider>
  );
}
