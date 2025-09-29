import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '../../services/apiService';
import authService from '../../services/authService';
import './Checkout.css';

const Checkout = () => {
  const { tenant } = useParams();
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [cart, setCart] = useState([]);
  
  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(savedCart);
  }, []);
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const getTotalQuantity = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
  };

  const handleConfirmOrder = async () => {
    setLoading(true);
    try {
      const orderData = cart.map(item => ({
        productId: item.id,
        productName: item.name,
        quantity: item.quantity,
        price: item.price
      }));

      await apiService.createOrder(orderData, tenant);

      setOrderPlaced(true);
      setTimeout(() => {
        localStorage.setItem('cart', JSON.stringify([]));
        navigate(`/${tenant}/orders`);
      }, 2000);
    } catch (error) {
      console.error('Failed to place order:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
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
      <div className="checkout-page">
        <header className="checkout-nav">
          <div className="nav-left">
            <button className="btn-secondary" onClick={() => navigate(`/${tenant}/cart`)}>
              ← Back to Cart
            </button>
            <h1>{tenant} - Checkout</h1>
          </div>
          <div className="nav-right">
            <button className="btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        <div className="checkout-empty">
          <h2>No Items to Checkout</h2>
          <p>Add some products to your cart first!</p>
          <button className="btn-primary" onClick={() => navigate(`/${tenant}/catalog`)}>
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="order-success">
        <div className="success-icon">✅</div>
        <h2>Order Placed Successfully!</h2>
        <p>Thank you for your purchase. You will be redirected to your orders shortly.</p>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <header className="checkout-nav">
        <div className="nav-left">
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/cart`)}>
            ← Back to Cart
          </button>
          <h1>{tenant} - Checkout</h1>
        </div>
        <div className="nav-right">
          <button className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>
      <div className="checkout">
      <div className="checkout-header">
        <h2>Checkout</h2>
      </div>

      <div className="checkout-content">
        <div className="order-summary">
          <h3>Order Summary</h3>
          
          <div className="summary-items">
            {cart.map(item => (
              <div key={item.id} className="summary-item">
                <div className="item-info">
                  <span className="item-name">{item.name}</span>
                  <span className="item-quantity">Qty: {item.quantity}</span>
                </div>
                <div className="item-total">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <div className="summary-totals">
            <div className="total-row">
              <span>Total Items:</span>
              <span>{getTotalQuantity()}</span>
            </div>
            <div className="total-row final-total">
              <span>Total Amount:</span>
              <span>₹{getTotalAmount()}</span>
            </div>
          </div>
        </div>

        <div className="customer-info">
          <h3>Customer Information</h3>
          <div className="info-item">
            <label>Email:</label>
            <span>{user.email}</span>
          </div>
          <div className="info-item">
            <label>Name:</label>
            <span>{user.name || 'Customer'}</span>
          </div>
        </div>

        <div className="checkout-actions">
          <button 
            className="btn-primary confirm-order-btn"
            onClick={handleConfirmOrder}
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Confirm Order'}
          </button>
        </div>
      </div>
    </div>
    </div>
  );
};

export default Checkout;