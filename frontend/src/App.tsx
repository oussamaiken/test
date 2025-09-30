import React, { useState, useEffect, useContext } from 'react';
import './App.css';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import { Product } from './types/Product';
import { CartContext } from './context/CartContext';

// Base URL for backend server
const API_BASE_URL = 'http://localhost:3001/api';

// Fallback mock data
const fallbackProducts: Product[] = [
  {
    id: 1,
    name: 'Sports T-Shirt',
    price: 29.99,
    image: 'https://via.placeholder.com/300x300/3498db/ffffff?text=T-Shirt',
    category: 'Clothing',
    inStock: true,
    variants: [
      { id: 1, name: 'Size', value: 'Small' },
      { id: 2, name: 'Size', value: 'Medium' },
      { id: 3, name: 'Size', value: 'Large' }
    ]
  },
  {
    id: 2,
    name: 'Sports Shoes',
    price: 89.99,
    image: 'https://via.placeholder.com/300x300/e74c3c/ffffff?text=Shoes',
    category: 'Footwear',
    inStock: true,
    variants: [
      { id: 1, name: 'Size', value: '40' },
      { id: 2, name: 'Size', value: '42' },
      { id: 3, name: 'Size', value: '44' }
    ]
  },
  {
    id: 3,
    name: 'Smart Watch',
    price: 199.99,
    image: 'https://via.placeholder.com/300x300/2ecc71/ffffff?text=Watch',
    category: 'Electronics',
    inStock: false
  },
  {
    id: 4,
    name: 'Wireless Headphones',
    price: 149.99,
    image: 'https://via.placeholder.com/300x300/9b59b6/ffffff?text=Headphones',
    category: 'Electronics',
    inStock: true
  }
];

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const { 
    getTotalItems, 
    cartItems, 
    clearCart, 
    getTotalPrice,
    toggleCart,
    isCartOpen
  } = useContext(CartContext);

  // Fetch all products
  const fetchProducts = async (category?: string) => {
    try {
      setLoading(true);
      setError('');
      
      const url = category 
        ? `${API_BASE_URL}/products?category=${category}`
        : `${API_BASE_URL}/products`;
      
      console.log('🔄 Fetching data from:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors'
      });
      
      console.log('📡 Response status:', response.status, response.statusText, response.ok);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch data: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Data received from server:', data);
      
      if (data && Array.isArray(data)) {
        setProducts(data);
        setFilteredProducts(data);
        console.log(`🎉 Successfully loaded ${data.length} products`);
      } else {
        throw new Error('Received data is invalid');
      }
      
    } catch (err: any) {
      console.error('❌ Error fetching data:', err);
      setError(`Connection error: ${err.message}`);
      
      // Use fallback data when connection fails
      setProducts(fallbackProducts);
      setFilteredProducts(fallbackProducts);
    } finally {
      setLoading(false);
    }
  };

  // Fetch all categories
  const fetchCategories = async () => {
    try {
      console.log('📋 Fetching categories...');
      const response = await fetch(`${API_BASE_URL}/products`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }
      
      const data = await response.json();
      console.log('✅ Categories data received:', data);
      
      if (data && Array.isArray(data)) {
        const uniqueCategories = Array.from(
          new Set(data.map((product: Product) => product.category))
        ) as string[];
        
        console.log('🎯 Extracted categories:', uniqueCategories);
        setCategories(uniqueCategories);
      }
    } catch (err) {
      console.error('❌ Error fetching categories:', err);
      // On error, use default categories
      const uniqueCategories = Array.from(
        new Set(fallbackProducts.map(product => product.category))
      ) as string[];
      setCategories(uniqueCategories);
    }
  };

  // When component first loads
  useEffect(() => {
    console.log('🚀 Starting app load...');
    fetchProducts();
    fetchCategories();
  }, []);

  // When selected category changes
  useEffect(() => {
    if (selectedCategory) {
      const filtered = products.filter(product => 
        product.category === selectedCategory
      );
      console.log(`🔍 Filtering category "${selectedCategory}": ${filtered.length} products`);
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [selectedCategory, products]);

  // When search term changes
  useEffect(() => {
    if (searchTerm) {
      const searched = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      console.log(`🔍 Searching for "${searchTerm}": ${searched.length} products`);
      setFilteredProducts(searched);
    } else {
      setFilteredProducts(products);
    }
  }, [searchTerm, products]);

  // Handle category change
  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
  };

  // Handle search change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // Clear filters
  const clearFilters = () => {
    setSelectedCategory('');
    setSearchTerm('');
    console.log('🧹 Filters cleared');
  };

  // Reload data
  const reloadData = () => {
    console.log('🔄 Reloading data...');
    fetchProducts();
    fetchCategories();
  };

  // Handle cart clearance with confirmation
  const handleClearCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (cartItems.length > 0 && window.confirm('Are you sure you want to clear your shopping cart?')) {
      clearCart();
    }
  };

  if (loading) {
    return (
      <div className="App">
        <div className="loading">
          <div className="spinner"></div>
          Loading products from server...
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="App-header">
        <div className="header-top">
          <div className="store-logo">
            <span className="logo-icon">🛒</span>
            <span>ShopMall</span>
          </div>
          <div className="cart-indicator" onClick={toggleCart}>
            <span className="cart-icon">🛒</span>
            <div className="cart-text">
              <span className="cart-count">{getTotalItems()}</span>
              <span className="cart-label">Shopping Cart</span>
            </div>
          </div>
        </div>
        
        <div className="header-controls">
          <div className="search-bar">
            <div className="search-container">
              <select className="search-select">
                <option>All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Search in ShopMall"
                value={searchTerm}
                onChange={handleSearchChange}
                className="search-input"
              />
              <button className="search-button">
                🔍
              </button>
            </div>
          </div>

          <div className="category-filter">
            <span>Category:</span>
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
            >
              <option value="">All Products</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="products-container">
        <div className="hero-banner">
          <h2>Welcome to ShopMall</h2>
          <p>Shop millions of products at ShopMall prices</p>
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
            <div className="error-actions">
              <button onClick={reloadData} className="retry-btn">
                🔄 Retry
              </button>
            </div>
          </div>
        )}

        <div className="products-count">
          Showing {filteredProducts.length} of {products.length} products
          {(selectedCategory || searchTerm) && (
            <button onClick={clearFilters} className="clear-filters-btn" style={{marginLeft: '1rem'}}>
              ✕ Clear Filters
            </button>
          )}
        </div>

        {filteredProducts.length === 0 && !loading ? (
          <div className="no-products">
            🚫 No products match your search
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      {/* Shopping Cart Component */}
      <Cart />

      <button className="back-to-top" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
        Back to Top
      </button>

      <footer className="app-footer">
        <div className="footer-content">
          <p>© 1996-2024, ShopMall.com, Inc. or its affiliates</p>
          <div className="debug-links">
            <a href="http://localhost:3001/api/products" target="_blank" rel="noopener noreferrer">🔗 Test API</a>
            <a href="http://localhost:5555" target="_blank" rel="noopener noreferrer">🔗 Prisma Studio</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;