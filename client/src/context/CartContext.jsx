import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('ruralmed_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [lastAddedItem, setLastAddedItem] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('ruralmed_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [cartItems]);

  const addToCart = (medicine, quantity = 1, pharmacy = null) => {
    if (!medicine) return;

    setCartItems((prevItems) => {
      const existingIdx = prevItems.findIndex(
        (item) => item.medicine._id === medicine._id && (pharmacy ? item.pharmacy?._id === pharmacy._id : true)
      );

      const price = pharmacy?.sellingPrice || medicine.standardPriceMRP || 50;

      if (existingIdx > -1) {
        const next = [...prevItems];
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: next[existingIdx].quantity + quantity,
        };
        return next;
      } else {
        const slug = (medicine.brandName || medicine.name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const newItem = {
          id: medicine._id,
          medicine: {
            ...medicine,
            imageUrl: medicine.imageUrl || `/medicines/${slug}.svg`,
          },
          quantity,
          price,
          pharmacy: pharmacy || null,
        };
        return [...prevItems, newItem];
      }
    });

    setLastAddedItem(medicine.name);
    setIsCartOpen(true);
  };

  const removeFromCart = (medicineId) => {
    setCartItems((prev) => prev.filter((item) => item.medicine._id !== medicineId));
  };

  const updateQuantity = (medicineId, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.medicine._id === medicineId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cartItems.reduce((sum, item) => sum + item.quantity * item.price, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalCount,
        totalAmount,
        lastAddedItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;
