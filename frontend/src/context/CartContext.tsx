import React, { createContext, useState, ReactNode, useCallback } from 'react';
import { Product, Variant } from '../types/Product';

export interface CartItem {
  product: Product;
  variant?: Variant;
  quantity: number;
  id: string; // Unique identifier for each cart item
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, variant?: Variant) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, newQuantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  isCartOpen: boolean;
  toggleCart: () => void;
  closeCart: () => void;
}

export const CartContext = createContext<CartContextType>({
  cartItems: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  getTotalItems: () => 0,
  getTotalPrice: () => 0,
  isCartOpen: false,
  toggleCart: () => {},
  closeCart: () => {}
});

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Create unique item identifier
  const generateItemId = useCallback((product: Product, variant?: Variant): string => {
    return `${product.id}-${variant?.id || 'no-variant'}`;
  }, []);

  const addToCart = useCallback((product: Product, variant?: Variant) => {
    const itemId = generateItemId(product, variant);
    
    console.log('🛒 [CartContext] Attempting to add product to cart:', {
      product: product.name,
      variant: variant?.value,
      itemId,
      currentCartItems: cartItems.length
    });
    
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === itemId);

      let newItems: CartItem[];
      
      if (existingItem) {
        // If item exists, increase quantity
        newItems = prevItems.map(item =>
          item.id === itemId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
        console.log('📦 [CartContext] Product exists, increasing quantity:', existingItem.quantity + 1);
      } else {
        // If new item, add it
        newItems = [...prevItems, { 
          product, 
          variant, 
          quantity: 1,
          id: itemId
        }];
        console.log('🆕 [CartContext] New product, adding to cart');
      }

      console.log('📊 [CartContext] Cart after addition:', newItems.length, 'items');
      console.log('📋 [CartContext] Cart contents:', newItems.map(item => ({
        name: item.product.name,
        quantity: item.quantity,
        id: item.id
      })));
      
      return newItems;
    });

    // Don't open cart automatically - removed this line
    // setIsCartOpen(true);
  }, [generateItemId, cartItems.length]);

  const removeFromCart = useCallback((itemId: string) => {
    console.log('🗑️ [CartContext] Attempting to remove item:', itemId);
    
    setCartItems(prevItems => {
      const newItems = prevItems.filter(item => item.id !== itemId);
      console.log('✅ [CartContext] Item removed, remaining items:', newItems.length);
      return newItems;
    });
  }, []);

  const updateQuantity = useCallback((itemId: string, newQuantity: number) => {
    console.log('🔢 [CartContext] Updating quantity:', itemId, '->', newQuantity);
    
    if (newQuantity < 1) {
      removeFromCart(itemId);
      return;
    }

    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === itemId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    console.log('🧹 [CartContext] Clearing entire cart');
    setCartItems([]);
  }, []);

  const getTotalItems = useCallback(() => {
    const total = cartItems.reduce((total, item) => total + item.quantity, 0);
    console.log('🔢 [CartContext] Calculating total items:', total);
    return total;
  }, [cartItems]);

  const getTotalPrice = useCallback(() => {
    const total = cartItems.reduce((total, item) => 
      total + (item.product.price * item.quantity), 0
    );
    console.log('💰 [CartContext] Calculating total price:', total);
    return total;
  }, [cartItems]);

  const toggleCart = useCallback(() => {
    console.log('📱 [CartContext] Toggling cart state:', !isCartOpen);
    setIsCartOpen(!isCartOpen);
  }, [isCartOpen]);

  const closeCart = useCallback(() => {
    console.log('❌ [CartContext] Closing cart');
    setIsCartOpen(false);
  }, []);

  // Log when cartItems changes
  React.useEffect(() => {
    console.log('🔄 [CartContext] cartItems updated:', {
      items: cartItems.length,
      totalQuantity: getTotalItems(),
      totalPrice: getTotalPrice()
    });
  }, [cartItems, getTotalItems, getTotalPrice]);

  const contextValue: CartContextType = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
    isCartOpen,
    toggleCart,
    closeCart
  };

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
};