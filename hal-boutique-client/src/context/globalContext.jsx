import { createContext, useState, useEffect, useCallback } from 'react';
import { getInfor } from '../services/Auth.api';

const globalContext = createContext();

function readStoredCart() {
  try {
    const raw = localStorage.getItem('hal_maison_cart');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem('hal_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const GlobalProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [ctUserID, setCtUserID] = useState(
    () => localStorage.getItem('userID') || sessionStorage.getItem('userID') || null
  );
  const [cartItems, setCartItems] = useState(readStoredCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    localStorage.setItem('hal_maison_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    const token = localStorage.getItem('hal_token');
    if (token && !user) {
      getInfor().then((res) => {
        if (res?.status === 200 && res.data) {
          setUser(res.data);
          setCtUserID(res.data._id);
          localStorage.setItem('hal_user', JSON.stringify(res.data));
        }
      });
    }
  }, [user]);

  const loginSession = (token, userObj) => {
    if (token) {
      localStorage.setItem('hal_token', token);
      sessionStorage.setItem('hal_token', token);
    }
    if (userObj) {
      localStorage.setItem('hal_user', JSON.stringify(userObj));
      localStorage.setItem('userID', userObj._id);
      sessionStorage.setItem('userID', userObj._id);
      setUser(userObj);
      setCtUserID(userObj._id);
    }
  };

  const logoutSession = () => {
    localStorage.removeItem('hal_token');
    localStorage.removeItem('hal_user');
    localStorage.removeItem('userID');
    sessionStorage.removeItem('hal_token');
    sessionStorage.removeItem('userID');
    setUser(null);
    setCtUserID(null);
    showToast('Đã đăng xuất khỏi tài khoản HAL MAISON.');
  };

  const addToCart = (product, variant, quantity = 1) => {
    if (!product) return;
    const chosenVariant = variant || product.variants?.[0] || 'Phiên bản Tiêu Chuẩn';
    const maxStock = Number(product.warehouse) || 10;

    setCartItems((prev) => {
      const idx = prev.findIndex(
        (item) => item.id === product._id && item.variant === chosenVariant
      );
      if (idx > -1) {
        const nextQty = Math.min(maxStock, prev[idx].quantity + Number(quantity));
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: nextQty,
          subtotal: nextQty * product.price,
        };
        return updated;
      }
      return [
        {
          id: product._id,
          sku: product.sku,
          category: product.category,
          title: product.title,
          img: Array.isArray(product.img) ? product.img[0] : product.img,
          variant: chosenVariant,
          price: product.price,
          warehouse: maxStock,
          quantity: Math.min(maxStock, Number(quantity) || 1),
          subtotal: Math.min(maxStock, Number(quantity) || 1) * product.price,
        },
        ...prev,
      ];
    });

    showToast(`Đã thêm "${product.title}" vào giỏ hàng.`);
  };

  const updateCartQuantity = (index, delta) => {
    setCartItems((prev) => {
      const target = prev[index];
      if (!target) return prev;
      const nextQty = target.quantity + delta;
      if (nextQty <= 0) {
        return prev.filter((_, i) => i !== index);
      }
      if (target.warehouse && nextQty > target.warehouse) {
        showToast(`Sản phẩm hiện chỉ còn tối đa ${target.warehouse} chiếc sẵn kho.`, 'error');
        return prev;
      }
      const copy = [...prev];
      copy[index] = {
        ...target,
        quantity: nextQty,
        subtotal: nextQty * target.price,
      };
      return copy;
    });
  };

  const removeFromCart = (index) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('hal_maison_cart');
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const value = {
    user,
    setUser,
    ctUserID,
    loginSession,
    logoutSession,
    cartItems,
    cartCount,
    cartSubtotal,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    showToast,
  };

  return (
    <globalContext.Provider value={value}>
      {children}
      {toast && (
        <div className={`hm-toast ${toast.type === 'error' ? 'is-error' : ''}`} role="status">
          <span className="hm-toast_dot" />
          <span>{toast.message}</span>
        </div>
      )}
    </globalContext.Provider>
  );
};

export { GlobalProvider, globalContext };
