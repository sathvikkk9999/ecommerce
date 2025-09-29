import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '../../services/apiService';
import authService from '../../services/authService';
import './OrderHistory.css';
import '../pagination.css';

const OrderHistory = () => {
  const { tenant } = useParams();
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    loadOrders(0);
  }, []);

  const loadOrders = async (page = 0) => {
    setLoading(true);
    try {
      const data = await apiService.getOrders(tenant, page, pageSize).catch(() => ({ content: getMockOrders() }));
      if (data && data.content) {
        setOrders(data.content);
        setTotalPages(data.totalPages);
        setTotalElements(data.totalElements);
        setCurrentPage(page);
      } else {
        setOrders(data || getMockOrders());
      }
    } catch (error) {
      console.error('Failed to load orders:', error);
      setOrders(getMockOrders());
    } finally {
      setLoading(false);
    }
  };

  const getMockOrders = () => [
    {
      id: 1,
      orderId: 'ORD-001',
      date: '2024-01-15',
      items: [
        { productName: 'Wireless Headphones', quantity: 1, price: 99.99 },
        { productName: 'Smart Watch', quantity: 1, price: 199.99 }
      ],
      totalAmount: 299.98,
      status: 'Delivered'
    },
    {
      id: 2,
      orderId: 'ORD-002',
      date: '2024-01-10',
      items: [
        { productName: 'Coffee Mug', quantity: 2, price: 15.99 }
      ],
      totalAmount: 31.98,
      status: 'Shipped'
    },
    {
      id: 3,
      orderId: 'ORD-003',
      date: '2024-01-05',
      items: [
        { productName: 'Laptop Stand', quantity: 1, price: 49.99 },
        { productName: 'Desk Lamp', quantity: 1, price: 39.99 }
      ],
      totalAmount: 89.98,
      status: 'Processing'
    }
  ];

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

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
  
  if (orders.length === 0) {
    return (
      <div className="orders-page">
        <header className="orders-nav">
          <div className="nav-left">
            <button className="btn-secondary" onClick={() => navigate(`/${tenant}/catalog`)}>
              ← Back to Products
            </button>
            <h1>{tenant} - Order History</h1>
          </div>
          <div className="nav-right">
            <button className="btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        <div className="orders-empty">
          <h2>No Orders Yet</h2>
          <p>You haven't placed any orders yet. Start shopping to see your order history here!</p>
          <button className="btn-primary" onClick={() => navigate(`/${tenant}/catalog`)}>
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <header className="orders-nav">
        <div className="nav-left">
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/catalog`)}>
            ← Back to Products
          </button>
          <h1>{tenant} - Order History</h1>
        </div>
        <div className="nav-right">
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/cart`)}>
            Cart
          </button>
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/favourites`)}>
            Favourites
          </button>
          <button className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>
      <div className="order-history">
      <div className="orders-header">
        <h2>Order History</h2>
        <p>View all your past orders and their status</p>
      </div>

      <div className="orders-list">
        {orders.map(order => (
          <div key={order.id} className="order-card">
            <div className="order-header">
              <div className="order-info">
                <h3>Order #{order.orderId}</h3>
                <span className="order-date">{formatDate(order.date)}</span>
              </div>
              <div className="order-status">
                <span className={`status ${order.status ? order.status.toLowerCase() : 'unknown'}`}>
                  {order.status || 'Unknown'}
                </span>
              </div>
            </div>

            <div className="order-items">
              <h4>Items:</h4>
              {order.items.map((item, index) => (
                <div key={index} className="order-item">
                  <span className="item-name">{item.productName}</span>
                  <span className="item-details">
                    Qty: {item.quantity} × ₹{item.price} = ₹{(item.quantity * item.price).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="order-total">
              <strong>Total Amount: ₹{order.totalAmount}</strong>
            </div>
          </div>
        ))}
        
        {totalPages > 1 && (
          <div className="pagination">
            <button 
              className="btn-secondary" 
              onClick={() => loadOrders(currentPage - 1)}
              disabled={currentPage === 0}
            >
              Previous
            </button>
            <span className="page-info">
              Page {currentPage + 1} of {totalPages} ({totalElements} orders)
            </span>
            <button 
              className="btn-secondary" 
              onClick={() => loadOrders(currentPage + 1)}
              disabled={currentPage >= totalPages - 1}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
    </div>
  );
};

export default OrderHistory;