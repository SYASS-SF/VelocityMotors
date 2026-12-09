import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Carousel from './components/Carousel.jsx';
import RegistrationForm from './components/RegistrationForm.jsx';
import AdminLogin from './components/AdminLogin.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import UserPanel from './components/UserPanel.jsx';
import VehicleGallery from './components/VehicleGallery.jsx';
import PasswordConfirmation from './components/PasswordConfirmation.jsx';
import Products from './components/Products.jsx';
import Services from './components/Services.jsx';
import ShoppingCart from './components/ShoppingCart.jsx';
import Checkout from './components/Checkout.jsx';
import ChatBot from './components/ChatBot.jsx';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { WhoWeAre, Contact } from './components/InfoPages.jsx';

const tokenStorageKey = 'accessToken';
const roleStorageKey = 'accessRole';
const userStorageKey = 'currentUser';
const cartStorageKey = 'velocityCart';

export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem(tokenStorageKey));
  const [role, setRole] = useState(() => sessionStorage.getItem(roleStorageKey));
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = sessionStorage.getItem(userStorageKey);
    return saved ? JSON.parse(saved) : null;
  });
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem(cartStorageKey)) || []; } catch { return []; }
  });
  const [section, setSection] = useState(() => window.location.hash || '#inicio');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleHashChange = () => setSection(window.location.hash || '#inicio');
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => { localStorage.setItem(cartStorageKey, JSON.stringify(cart)); }, [cart]);

  useEffect(() => {
    const map = {
      '/':'#inicio','/inicio':'#inicio','/galeria':'#galeria','/productos':'#productos','/servicios':'#servicios','/carrito':'#carrito','/checkout':'#checkout','/registro':'#registro','/acceso':'#admin-login','/administracion':'#administracion','/mi-cuenta':'#usuario-panel','/quienes-somos':'/quienes-somos','/contacto':'/contacto'
    };
    if (map[location.pathname]) setSection(map[location.pathname]);
  }, [location.pathname]);

  function handleLogin(accessToken, role, user) {
    sessionStorage.setItem(tokenStorageKey, accessToken);
    sessionStorage.setItem(roleStorageKey, role);
    if (user) sessionStorage.setItem(userStorageKey, JSON.stringify(user));
    setToken(accessToken);
    setRole(role);
    setCurrentUser(user);
    navigate(role === 'admin' ? '/#administracion' : '/#usuario-panel');
  }

  function handleLogout() {
    sessionStorage.removeItem(tokenStorageKey);
    sessionStorage.removeItem(roleStorageKey);
    sessionStorage.removeItem(userStorageKey);
    setToken(null);
    setRole(null);
    setCurrentUser(null);
    navigate('/#admin-login');
  }

  function handleUserUpdate(updatedUser) {
    sessionStorage.setItem(userStorageKey, JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
  }

  function addToCart(product, quantity = 1) {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) return current.map((item) => item.id === product.id ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) } : item);
      return [...current, { ...product, quantity: Math.min(quantity, product.stock) }];
    });
  }

  function changeQuantity(productId, quantity) {
    setCart((current) => current.map((item) => item.id === productId ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) } : item));
  }

  function removeFromCart(productId) { setCart((current) => current.filter((item) => item.id !== productId)); }

  return (
    <div className="app">
      <Header token={token} role={role} cartCount={cart.length} />
      <main id="contenido">
        {section === '#inicio' && (
          <div id="inicio">
            <Carousel />
          </div>
        )}
        {section === '#galeria' && <VehicleGallery />}
        {section === '#vehicle-gallery' && <VehicleGallery />}
        {section === '#productos' && <Products onAddToCart={addToCart} cartCount={cart.length} />}
        {section === '#servicios' && <Services />}
        {section === '#carrito' && <ShoppingCart cart={cart} onChangeQuantity={changeQuantity} onRemove={removeFromCart} />}
        {section === '#checkout' && <Checkout cart={cart} token={token} currentUser={currentUser} />}
        {section === '#registro' && <RegistrationForm token={token} />}
        {section === '#admin-login' && (
          role === 'admin'
            ? <AdminPanel token={token} onLogout={handleLogout} />
            : role === 'user'
              ? <UserPanel user={currentUser} token={token} onUpdate={handleUserUpdate} onLogout={handleLogout} />
              : <AdminLogin onLogin={handleLogin} />
        )}
        {section === '#administracion' && (
          role === 'admin'
            ? <AdminPanel token={token} onLogout={handleLogout} />
            : <AdminLogin onLogin={handleLogin} />
        )}
        {section === '#usuario-panel' && (
          role === 'user'
            ? <UserPanel user={currentUser} token={token} onUpdate={handleUserUpdate} onLogout={handleLogout} />
            : <AdminLogin onLogin={handleLogin} />
        )}
        {section === '#password-confirmation' && <PasswordConfirmation />}
        {section.startsWith('#confirmar-contrasena') && <PasswordConfirmation />}
        {section === '#quienes-somos' && <WhoWeAre />}
        {section === '#contacto' && <Contact />}
        {location.pathname === '/quienes-somos' && <WhoWeAre />}
        {location.pathname === '/contacto' && <Contact />}
      </main>
      {!(role === 'admin' && section === '#administracion') && (
        <>
          <Footer />
          <ChatBot />
        </>
      )}
    </div>
  );
}
