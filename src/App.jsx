import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { captureUTMParameters, trackPageView } from './utils/analytics';
import { useLocation } from 'react-router-dom';

// Layout
import Layout from './components/Layout';

// Pages (Placeholders)
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import SetupDB from './pages/SetupDB';

function App() {
  const location = useLocation();

  useEffect(() => {
    // Capture UTMs on first load or route change
    captureUTMParameters();
  }, [location]);

  useEffect(() => {
    // Track page view on route change
    trackPageView(location.pathname);
  }, [location]);

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:id" element={<ProductDetails />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="profile" element={<Profile />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="setup-db" element={<SetupDB />} />
      </Route>
    </Routes>
  );
}

export default App;
