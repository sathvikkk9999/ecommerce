import React, { useState, useEffect } from 'react';
import ProductCatalog from '../User/ProductCatalog';
import Cart from '../User/Cart';
import Checkout from '../User/Checkout';
import OrderHistory from '../User/OrderHistory';
import Favourites from '../User/Favourites';
import authService from '../../services/authService';
import './UserDashboard.css';

const UserDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('catalog');
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [cart, setCart] = useState([]);
  const [favourites, setFavourites] = useState([]);

  useEffect(() => {
    // Load cart and favourites from localStorage
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    const savedFavourites = JSON.parse(localStorage.getItem('favourites') || '[]');
    setCart(savedCart);
    setFavourites(savedFavourites);
    loadTenants();
  }, []);

  const loadTenants = () => {
    // Mock tenants data
    const mockTenants = [
      { id: 1, name: 'TechStore', description: 'Electronics & Gadgets' },
      { id: 2, name: 'HomeComfort', description: 'Home & Living' },
      { id: 3, name: 'SportZone', description: 'Sports & Fitness' }
    ];
    setTenants(mockTenants);
  };

  const updateCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const updateFavourites = (newFavourites) => {
    setFavourites(newFavourites);
    localStorage.setItem('favourites', JSON.stringify(newFavourites));
  };

  const addToCart = (product, quantity = 1) => {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      updateCart(cart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ));
    } else {
      updateCart([...cart, { ...product, quantity }]);
    }
  };

  const toggleFavourite = (product) => {
    const isFavourite = favourites.some(fav => fav.id === product.id);
    if (isFavourite) {
      updateFavourites(favourites.filter(fav => fav.id !== product.id));
    } else {
      updateFavourites([...favourites, product]);
    }
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      onLogout();
    }
  };

  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const renderTenantSelection = () => (
    <div className="tenant-selection">
      <h2>Select a Brand</h2>
      <div className="tenant-grid">
        {tenants.map(tenant => (
          <div 
            key={tenant.id} 
            className="tenant-card"
            onClick={() => setSelectedTenant(tenant)}
          >
            <h3>{tenant.name}</h3>
            <p>{tenant.description}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'catalog':
        if (!selectedTenant) {
          return renderTenantSelection();
        }
        return (
          <div>
            <div className="tenant-header">
              <h2>{selectedTenant.name} Products</h2>
              <button 
                className="btn-secondary"
                onClick={() => setSelectedTenant(null)}
              >
                ← Back to Brands
              </button>
            </div>
            <ProductCatalog 
              tenantId={selectedTenant.id}
              onAddToCart={addToCart}
              onToggleFavourite={toggleFavourite}
              favourites={favourites}
            />
          </div>
        );
      case 'cart':
        return (
          <Cart 
            cart={cart}
            updateCart={updateCart}
            onCheckout={() => setActiveTab('checkout')}
          />
        );
      case 'checkout':
        return (
          <Checkout 
            cart={cart}
            user={user}
            onOrderComplete={() => {
              updateCart([]);
              setActiveTab('orders');
            }}
          />
        );
      case 'orders':
        return <OrderHistory user={user} />;
      case 'favourites':
        return (
          <Favourites 
            favourites={favourites}
            onToggleFavourite={toggleFavourite}
            onAddToCart={addToCart}
          />
        );
      default:
        return <ProductCatalog />;
    }
  };

  return (
    <div className="user-dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Shopping Dashboard</h1>
          <span className="user-info">Welcome, {user.email}</span>
        </div>
        <div className="header-right">
          <button className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        <nav className="sidebar">
          <ul className="nav-menu">
            <li 
              className={activeTab === 'catalog' ? 'active' : ''}
              onClick={() => setActiveTab('catalog')}
            >
              🛍️ Products
            </li>
            <li 
              className={activeTab === 'cart' ? 'active' : ''}
              onClick={() => setActiveTab('cart')}
            >
              🛍️ Cart {getCartItemCount() > 0 && <span className="cart-badge">{getCartItemCount()}</span>}
            </li>
            <li 
              className={activeTab === 'orders' ? 'active' : ''}
              onClick={() => setActiveTab('orders')}
            >
              📋 Orders
            </li>
            <li 
              className={activeTab === 'favourites' ? 'active' : ''}
              onClick={() => setActiveTab('favourites')}
            >
              ❤️ Favourites {favourites.length > 0 && <span className="fav-badge">{favourites.length}</span>}
            </li>
          </ul>
        </nav>

        <main className="main-content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default UserDashboard;