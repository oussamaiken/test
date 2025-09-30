import React, { useState, useContext, useEffect } from 'react';
import { Product, Variant } from '../types/Product';
import { CartContext, CartItem } from '../context/CartContext';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
    product.variants ? product.variants[0] : null
  );
  
  const [isAdded, setIsAdded] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const { addToCart, cartItems } = useContext(CartContext);

  // Find product in cart
  const cartItem: CartItem | undefined = cartItems.find(item => 
    item.product.id === product.id && 
    item.variant?.id === selectedVariant?.id
  );

  const itemQuantity = cartItem ? cartItem.quantity : 0;

  // Hide add indicator after time
  useEffect(() => {
    if (isAdded) {
      const timer = setTimeout(() => {
        setIsAdded(false);
      }, 2000); // Disappears after 2 seconds

      return () => clearTimeout(timer);
    }
  }, [isAdded]);

  // Hide confirmation message
  useEffect(() => {
    if (showConfirmation) {
      const timer = setTimeout(() => {
        setShowConfirmation(false);
      }, 3000); // Disappears after 3 seconds

      return () => clearTimeout(timer);
    }
  }, [showConfirmation]);

  const handleAddToCart = () => {
    if (product.inStock) {
      setIsAdding(true);
      
      // Simulate add process
      setTimeout(() => {
        addToCart(product, selectedVariant || undefined);
        setIsAdded(true);
        setShowConfirmation(true);
        setIsAdding(false);
        
        console.log('✅ Product added to cart:', product.name);
      }, 300);
    }
  };

  const generateItemId = (product: Product, variant?: Variant): string => {
    return `${product.id}-${variant?.id || 'no-variant'}`;
  };

  const currentItemId = generateItemId(product, selectedVariant || undefined);
  const isInCart = cartItems.some(item => item.id === currentItemId);

  return (
    <>
      <div className={`product-card ${isInCart ? 'added' : ''}`}>
        {/* Add to cart indicator */}
        {isAdded && (
          <div className="added-to-cart-indicator">
            <span>✅</span>
            Added!
            {itemQuantity > 0 && (
              <span className="added-to-cart-count">{itemQuantity}</span>
            )}
          </div>
        )}

        {/* Quantity indicator if product is in cart */}
        {!isAdded && itemQuantity > 0 && (
          <div className="added-to-cart-indicator">
            <span>🛒</span>
            In Cart
            <span className="added-to-cart-count">{itemQuantity}</span>
          </div>
        )}

        {/* Product image */}
        <div className="product-image">
          <img 
            src={product.image} 
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = 'https://via.placeholder.com/300x300/ecf0f1/000000?text=No+Image';
            }}
          />
          {!product.inStock && (
            <div className="out-of-stock-overlay">Out of Stock</div>
          )}
        </div>

        {/* Product information */}
        <div className="product-info">
          <h3 className="product-name">{product.name}</h3>
          <p className="product-category">Category: {product.category}</p>
          <p className="product-price">${product.price.toFixed(2)}</p>
          
          {/* Variant options */}
          {product.variants && product.variants.length > 0 && (
            <div className="variant-selector">
              <label htmlFor={`variant-${product.id}`}>Options:</label>
              <select
                id={`variant-${product.id}`}
                value={selectedVariant?.id || ''}
                onChange={(e) => {
                  const variant = product.variants?.find(
                    v => v.id === parseInt(e.target.value)
                  );
                  setSelectedVariant(variant || null);
                }}
              >
                {product.variants.map(variant => (
                  <option key={variant.id} value={variant.id}>
                    {variant.value}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Add to cart button */}
          <button
            className={`add-to-cart-btn ${isAdding ? 'adding' : ''} ${isInCart ? 'added' : ''} ${
              !product.inStock ? 'disabled' : ''
            }`}
            onClick={handleAddToCart}
            disabled={!product.inStock || isAdding}
          >
            {isAdding ? (
              <>
                <span>⏳</span> Adding...
              </>
            ) : isInCart ? (
              <>
                <span>✅</span> Added ({itemQuantity})
              </>
            ) : !product.inStock ? (
              'Out of Stock'
            ) : (
              <>
                <span>🛒</span> Add to Cart
              </>
            )}
          </button>

          {/* Small message under button */}
          {isInCart && (
            <div style={{
              fontSize: '12px',
              color: '#27ae60',
              textAlign: 'center',
              marginTop: '5px',
              fontWeight: 'bold'
            }}>
              ✓ In Cart
            </div>
          )}
        </div>
      </div>

      {/* Floating confirmation message */}
      {showConfirmation && (
        <div className="add-confirmation">
          <span>✅</span>
          Added "{product.name}" to cart!
          {selectedVariant && (
            <span style={{fontSize: '12px', opacity: '0.9'}}>
              ({selectedVariant.value})
            </span>
          )}
        </div>
      )}
    </>
  );
};

export default ProductCard;