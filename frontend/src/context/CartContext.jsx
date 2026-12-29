import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import client from '../api/client';
import { useAuth } from './AuthContext';
import { trackEvent } from '../api/analytics';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], itemCount: 0, subtotal: 0, deliveryCharge: 0, total: 0 });
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setCart({ items: [], itemCount: 0, subtotal: 0, deliveryCharge: 0, total: 0 });
      return;
    }
    setLoading(true);
    try {
      const res = await client.get('/cart');
      setCart(res.data);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function addItem(productId, quantity = 1) {
    const res = await client.post('/cart/items', { productId, quantity });
    setCart(res.data);
    trackEvent('add_to_cart', { productId });
    return res.data;
  }

  async function updateItem(itemId, quantity) {
    const res = await client.put(`/cart/items/${itemId}`, { quantity });
    setCart(res.data);
    return res.data;
  }

  async function removeItem(itemId) {
    const res = await client.delete(`/cart/items/${itemId}`);
    setCart(res.data);
    return res.data;
  }

  return (
    <CartContext.Provider value={{ cart, loading, addItem, updateItem, removeItem, refresh }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
