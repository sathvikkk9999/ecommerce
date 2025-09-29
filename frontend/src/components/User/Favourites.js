import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import './Favourites.css';

const Favourites = () => {
  const { tenant } = useParams();
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [favourites, setFavourites] = useState([]);
  const [cart, setCart] = useState([]);
  
  useEffect(() => {
    const savedFavourites = JSON.parse(localStorage.getItem('favourites') || '[]');
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setFavourites(savedFavourites);
    setCart(savedCart);
  }, []);
  
  const onToggleFavourite = (product) => {
    const isFav = favourites.some(fav => fav.id === product.id);
    let newFavourites;
    if (isFav) {
      newFavourites = favourites.filter(fav => fav.id !== product.id);
    } else {
      newFavourites = [...favourites, product];
    }
    setFavourites(newFavourites);
    localStorage.setItem('favourites', JSON.stringify(newFavourites));
  };
  
  const onAddToCart = (product, quantity = 1) => {
    const existingItem = cart.find(item => item.id === product.id);
    let newCart;
    if (existingItem) {
      newCart = cart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      newCart = [...cart, { ...product, quantity }];
    }
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };
  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error', error);
    } finally {
      // Force reload to clear all cached state
      window.location.replace('/');
    }
  };
  
  if (favourites.length === 0) {
    return (
      <div className="favourites-page">
        <header className="favourites-nav">
          <div className="nav-left">
            <button className="btn-secondary" onClick={() => navigate(`/${tenant}/catalog`)}>
              ← Back to Products
            </button>
            <h1>{tenant} - Favourites</h1>
          </div>
          <div className="nav-right">
            <button className="btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        <div className="favourites-empty">
          <h2>No Favourites Yet</h2>
          <p>Add products to your favourites by clicking the ❤️ button on any product!</p>
          <button className="btn-primary" onClick={() => navigate(`/${tenant}/catalog`)}>
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="favourites-page">
      <header className="favourites-nav">
        <div className="nav-left">
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/catalog`)}>
            ← Back to Products
          </button>
          <h1>{tenant} - Favourites</h1>
        </div>
        <div className="nav-right">
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/cart`)}>
            Cart
          </button>
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/orders`)}>
            Orders
          </button>
          <button className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>
      <div className="favourites">
      <div className="favourites-header">
        <h2>My Favourites</h2>
        <p>Your favourite products ({favourites.length} items)</p>
      </div>

      <div className="favourites-grid">
        {favourites.map(product => (
          <div key={product.id} className="favourite-card">
            <div className="product-image">
              <img src={product.image} alt={product.name} />
              <button 
                className="remove-favourite-btn"
                onClick={() => onToggleFavourite(product)}
                title="Remove from favourites"
              >
                💔
              </button>
            </div>
            
            <div className="product-info">
              <h3>{product.name}</h3>
              <p className="product-description">{product.description}</p>
              <div className="product-footer">
                <span className="product-price">${product.price}</span>
                <button 
                  className="btn-primary add-to-cart-btn"
                  onClick={() => onAddToCart(product)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
    </div>
  );
};

export default Favourites;