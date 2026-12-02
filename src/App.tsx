import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { CartProvider } from './contexts/CartContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { SiteContentProvider } from './contexts/SiteContentContext';
import { Admin } from './pages/Admin';
import { Book } from './pages/Book';
import { Cart } from './pages/Cart';
import { Home } from './pages/Home';
import { Locations } from './pages/Locations';
import { NotFound } from './pages/NotFound';
import { ProductDetail } from './pages/ProductDetail';
import { Products } from './pages/Products';
import { Services } from './pages/Services';

export function App() {
  return (
    <BrowserRouter>
      <SiteContentProvider>
        <LanguageProvider>
          <CartProvider>
            <Routes>
              <Route path="admin" element={<Admin />} />
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="services" element={<Services />} />
                <Route path="products" element={<Products />} />
                <Route path="products/:id" element={<ProductDetail />} />
                <Route path="cart" element={<Cart />} />
                <Route path="locations" element={<Locations />} />
                <Route path="book" element={<Book />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </CartProvider>
        </LanguageProvider>
      </SiteContentProvider>
    </BrowserRouter>
  );
}
