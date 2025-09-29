import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '../../services/apiService';
import authService from '../../services/authService';
import './ProductCatalog.css';
import '../pagination.css';

const ProductCatalog = () => {
  const { tenant } = useParams();
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    loadProducts(0);
    loadCartAndFavourites();
  }, [tenant]);
  
  const loadCartAndFavourites = () => {
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    const savedFavourites = JSON.parse(localStorage.getItem('favourites') || '[]');
    setCart(savedCart);
    setFavourites(savedFavourites);
  };

  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, selectedCategory]);

  const loadProducts = async (page = 0) => {
    setLoading(true);
    try {
      const data = await apiService.getProducts(tenant, page, pageSize);
      if (data && data.content) {
        setProducts(data.content);
        setTotalPages(data.totalPages);
        setTotalElements(data.totalElements);
        setCurrentPage(page);
      } else {
        setProducts(data || []);
      }
    } catch (error) {
      console.error('ProductCatalog: Failed to load products:', error);
      setProducts([]);
      alert('Failed to load products. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };



  const filterProducts = async () => {
    if (selectedCategory && !searchTerm) {
      // Use backend category filtering
      try {
        const data = await apiService.getShopProductsByCategory(selectedCategory);
        setFilteredProducts(data || []);
      } catch (error) {
        console.error('Category filter failed:', error);
        // Fallback to client-side filtering
        const filtered = products.filter(product => product.category === selectedCategory);
        setFilteredProducts(filtered);
      }
    } else {
      // Client-side filtering for search or combined filters
      let filtered = products;

      if (searchTerm) {
        filtered = filtered.filter(product =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      if (selectedCategory) {
        filtered = filtered.filter(product => product.category === selectedCategory);
      }

      setFilteredProducts(filtered);
    }
  };

  const getCategories = () => {
    const categories = [...new Set(products.map(product => product.category))];
    return categories;
  };

  const isFavourite = (productId) => {
    return favourites.some(fav => fav.id === productId);
  };
  
  const addToCart = (product, quantity = 1) => {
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
  
  const toggleFavourite = (product) => {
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
  
  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const renderProductCard = (product) => (
    <div key={product.id} className={`product-card ${viewMode}`}>
      <div className="product-image">
        <img src={product.image || '/api/placeholder/300/200'} alt={product.name} />
        <button 
          className={`favourite-btn ${isFavourite(product.id) ? 'active' : ''}`}
          onClick={() => toggleFavourite(product)}
        >
          ❤️
        </button>
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <p className="product-description">{product.description || 'No description available'}</p>
        <div className="product-footer">
          <span className="product-price">₹{product.price}</span>
          <button 
            className="btn-primary add-to-cart-btn"
            onClick={() => addToCart(product)}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="product-catalog">
      <header className="catalog-nav">
        <div className="nav-left">
          <button className="btn-secondary" onClick={() => navigate('/brands')}>
            ← Back to Brands
          </button>
          <h1>{tenant} Products</h1>
        </div>
        <div className="nav-right">
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/cart`)}>
            Cart {getCartItemCount() > 0 && <span className="cart-badge">{getCartItemCount()}</span>}
          </button>
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/favourites`)}>
            Favourites {favourites.length > 0 && <span className="fav-badge">{favourites.length}</span>}
          </button>
          <button className="btn-secondary" onClick={() => navigate(`/${tenant}/orders`)}>
            Orders
          </button>
          <button className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>
      
      <div className="catalog-header">
        <h2>Browse Products</h2>
        <div className="view-toggle">
          <button 
            className={viewMode === 'grid' ? 'active' : ''}
            onClick={() => setViewMode('grid')}
          >
            ⊞ Grid
          </button>
          <button 
            className={viewMode === 'list' ? 'active' : ''}
            onClick={() => setViewMode('list')}
          >
            ☰ List
          </button>
        </div>
      </div>

      <div className="catalog-filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="category-filter">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {getCategories().map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading products...</div>
      ) : (
        <>
          <div className={`products-container ${viewMode}`}>
            {filteredProducts.length > 0 ? (
              filteredProducts.map(renderProductCard)
            ) : (
              <div className="no-products">No products found</div>
            )}
          </div>
          
          {totalPages > 1 && (
            <div className="pagination">
              <button 
                className="btn-secondary" 
                onClick={() => loadProducts(currentPage - 1)}
                disabled={currentPage === 0}
              >
                Previous
              </button>
              <span className="page-info">
                Page {currentPage + 1} of {totalPages} ({totalElements} items)
              </span>
              <button 
                className="btn-secondary" 
                onClick={() => loadProducts(currentPage + 1)}
                disabled={currentPage >= totalPages - 1}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ProductCatalog;