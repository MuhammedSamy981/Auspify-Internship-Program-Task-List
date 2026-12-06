import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const EMPTY = { items: [], total_quantity: 0, subtotal: 0 };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY);
  const [toast, setToast] = useState(null);

  const refresh = useCallback(async () => {
    if (!user) return setCart(EMPTY);
    try {
      setCart((await api('/cart')).data);
    } catch {
      setCart(EMPTY);
    }
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const run = async (request) => {
    const r = await request();
    setCart(r.data);
    return r.data;
  };

  const actions = {
    add: async (productId, quantity = 1) => {
      await run(() => api('/cart/items', { method: 'POST', body: { product_id: productId, quantity } }));
      setToast('Added to cart');
    },
    setQuantity: (itemId, quantity) =>
      run(() => api(`/cart/items/${itemId}`, { method: 'PATCH', body: { quantity } })),
    remove: (itemId) => run(() => api(`/cart/items/${itemId}`, { method: 'DELETE' })),
    clear: () => run(() => api('/cart', { method: 'DELETE' })),
    refresh,
  };

  const value = useMemo(() => ({ cart, ...actions }), [cart, refresh]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <CartContext.Provider value={value}>
      {children}
      {toast && <div className="toast" role="status">{toast}</div>}
    </CartContext.Provider>
  );
}
