import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import './Cart.css';

const Cart = () => {
  const { tenant } = useParams();
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [cart, setCart] = useState([]);
  
  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(savedCart);
  }, []);
  
  const updateCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };
  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeItem(productId);
      return;
    }
    
    const updatedCart = cart.map(item =>
      item.id === productId ? { ...item, quantity: newQuantity } : item
    );
    updateCart(updatedCart);
  };

  const removeItem = (productId) => {
    const updatedCart = cart.filter(item => item.id !== productId);
    updateCart(updatedCart);
  };

  const getTotalQuantity = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Force reload to clear all cached state
      window.location.replace('/');
    }
  };
  
  if (cart.length === 0) {
    return (
      <div className="cart-page">
        <header className="cart-nav">
          <div className="nav-left">
            <button className="btn-secondary" onClick={() => navigate(`/${tenant}/catalog`)}>
              ← Back to Products
            </button>
            <h1>{tenant} - Shopping Cart</h1>
          </div>
          <div className="nav-right">
            <button className="btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        <div className="cart-empty">
          <h2>Your Cart is Empty</h2>
          <p>Add some products to your cart to get started!</p>
          <button className="btn-primary" onClick={() => navigate(`/${tenant}/catalog`)}>
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <header className="cart-nav">
        <div className="nav-left">
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/catalog`)}>
            ← Back to Products
          </button>
          <h1>{tenant} - Shopping Cart</h1>
        </div>
        <div className="nav-right">
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/favourites`)}>
            Favourites
          </button>
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/orders`)}>
            Orders
          </button>
          <button className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>
      <div className="cart">
      <div className="cart-header">
        <h2>Shopping Cart</h2>
        <div className="cart-summary">
          <span>Total Items: {getTotalQuantity()}</span>
          <span>Total Amount: ₹{getTotalAmount()}</span>
        </div>
      </div>

      <div className="cart-items">
        {cart.map(item => (
          <div key={item.id} className="cart-item">
            <div className="item-image">
              <img src={item.image} alt={item.name} />
            </div>
            
            <div className="item-details">
              <h3>{item.name}</h3>
              <p className="item-description">{item.description}</p>
              <div className="item-price">₹{item.price}</div>
            </div>
            
            <div className="item-controls">
              <div className="quantity-controls">
                <button 
                  className="quantity-btn"
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                >
                  -
                </button>
                <span className="quantity">{item.quantity}</span>
                <button 
                  className="quantity-btn"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                >
                  +
                </button>
              </div>
              
              <div className="item-total">
                ₹{(item.price * item.quantity).toFixed(2)}
              </div>
              
              <button 
                className="remove-btn"
                onClick={() => removeItem(item.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="cart-footer">
        <div className="cart-totals">
          <div className="total-row">
            <span>Total Quantity: {getTotalQuantity()}</span>
          </div>
          <div className="total-row final-total">
            <span>Total Amount: ₹{getTotalAmount()}</span>
          </div>
        </div>
        
        <div className="cart-actions">
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/catalog`)}>
            Continue Shopping
          </button>
          <button className="btn-primary checkout-btn" onClick={() => navigate(`/${tenant}/checkout`)}>
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
    </div>
  );
};

export default Cart;