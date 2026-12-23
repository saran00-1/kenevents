import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
  const { isLoggedIn } = useAuth();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const fetchCart = useCallback(async () => {
    if (!isLoggedIn) {
      setItems([]);
      setTotal(0);
      setCount(0);
      return;
    }
    try {
      const { data } = await api.get('/cart');
      setItems(data.data.items || []);
      setTotal(data.data.total || 0);
      setCount(data.data.count || 0);
    } catch { /* silent */ }
  }, [isLoggedIn]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (product_id, quantity = 1, customization = null) => {
    if (!isLoggedIn) return { success: false, message: 'Please login first' };
    setLoading(true);
    try {
      await api.post('/cart', { product_id, quantity, customization });
      await fetchCart();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to add to cart' };
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      await api.delete(`/cart/${cartItemId}`);
      await fetchCart();
    } catch { /* silent */ }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart');
      setItems([]);
      setTotal(0);
      setCount(0);
    } catch { /* silent */ }
  };

  return (
    <CartContext.Provider
      value={{
        items,
        total,
        count,
        loading,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        addToCart,
        removeFromCart,
        clearCart,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
