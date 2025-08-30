import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface CartItem {
  productId: string;
  productName: string;
  quantity: number;
  size?: string;
  color?: string;
  price: number;
  imageUrl: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string, size?: string, color?: string) => void;
  updateQuantity: (productId: string, quantity: number, size?: string, color?: string) => void;
  updateCartItem: (productId: string, newItem: Partial<CartItem>, oldSize?: string, oldColor?: string) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalValue: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);

  // localStorage에서 장바구니 데이터 로드
  useEffect(() => {
    const savedCart = localStorage.getItem('citrinee-cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('장바구니 데이터 로드 실패:', error);
      }
    }
  }, []);

  // 장바구니 변경 시 localStorage에 저장
  useEffect(() => {
    localStorage.setItem('citrinee-cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (newItem: CartItem) => {
    setCart(currentCart => {
      const existingItemIndex = currentCart.findIndex(
        item => 
          item.productId === newItem.productId &&
          item.size === newItem.size &&
          item.color === newItem.color
      );

      if (existingItemIndex >= 0) {
        // 이미 있는 아이템이면 수량 업데이트
        const updatedCart = [...currentCart];
        updatedCart[existingItemIndex].quantity += newItem.quantity;
        return updatedCart;
      } else {
        // 새로운 아이템 추가
        return [...currentCart, newItem];
      }
    });
  };

  const removeFromCart = (productId: string, size?: string, color?: string) => {
    setCart(currentCart => 
      currentCart.filter(item => 
        !(item.productId === productId && 
          item.size === size && 
          item.color === color)
      )
    );
  };

  const updateQuantity = (productId: string, quantity: number, size?: string, color?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }

    setCart(currentCart =>
      currentCart.map(item =>
        item.productId === productId && 
        item.size === size && 
        item.color === color
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalValue = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const updateCartItem = (productId: string, newItem: Partial<CartItem>, oldSize?: string, oldColor?: string) => {
    setCart(currentCart => {
      const itemIndex = currentCart.findIndex(
        item => 
          item.productId === productId &&
          item.size === oldSize &&
          item.color === oldColor
      );

      if (itemIndex >= 0) {
        const updatedCart = [...currentCart];
        updatedCart[itemIndex] = { ...updatedCart[itemIndex], ...newItem };
        return updatedCart;
      }
      return currentCart;
    });
  };

  const value: CartContextType = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    updateCartItem,
    clearCart,
    getTotalItems,
    getTotalValue,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};