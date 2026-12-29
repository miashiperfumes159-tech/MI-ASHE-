import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  FREE_SHIPPING_THRESHOLD_INR,
  FREE_SHIPPING_THRESHOLD_USD,
  PERFUMES,
  PROMO_CODES,
  STANDARD_SHIPPING_INR,
  STANDARD_SHIPPING_USD,
  type BottleSizeVariant,
  type Perfume,
  type ShopCategory,
} from '../data/perfumes';

export interface CartItem {
  perfumeId: string;
  variantId: BottleSizeVariant['id'];
  quantity: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: 'Confirmed' | 'Macerating & Packing' | 'Dispatched';
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: 'online-preview' | 'cod-preview';
  currency: 'INR' | 'USD';
  items: Array<{
    name: string;
    volumeLabel: string;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

interface StoreContextValue {
  currency: 'INR' | 'USD';
  setCurrency: (c: 'INR' | 'USD') => void;
  cart: CartItem[];
  cartCount: number;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isOrdersOpen: boolean;
  setOrdersOpen: (open: boolean) => void;
  selectedPerfume: Perfume | null;
  setSelectedPerfume: (p: Perfume | null) => void;
  promoCode: string;
  appliedPromo: { code: string; discountPct: number; label: string } | null;
  promoError: string;
  applyPromoCode: (code: string) => boolean;
  clearPromo: () => void;
  addToCart: (perfumeId: string, variantId?: BottleSizeVariant['id'], quantity?: number) => void;
  updateQuantity: (perfumeId: string, variantId: BottleSizeVariant['id'], quantity: number) => void;
  removeFromCart: (perfumeId: string, variantId: BottleSizeVariant['id']) => void;
  clearCart: () => void;
  totals: {
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    total: number;
    freeShippingRemaining: number;
    qualifiesFreeShipping: boolean;
  };
  orders: OrderRecord[];
  placeOrder: (customer: Omit<OrderRecord, 'id' | 'createdAt' | 'status' | 'currency' | 'items' | 'subtotal' | 'discount' | 'shipping' | 'tax' | 'total'>) => OrderRecord;
  toast: string | null;
  showToast: (msg: string) => void;
  wishlist: string[];
  toggleWishlist: (perfumeId: string) => void;
  activeCategory: ShopCategory;
  setActiveCategory: (cat: ShopCategory) => void;
}

const CART_KEY = 'miashe_cart_v1';
const ORDERS_KEY = 'miashe_orders_v1';
const CURRENCY_KEY = 'miashe_currency_v1';
const WISHLIST_KEY = 'miashe_wishlist_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<'INR' | 'USD'>(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_KEY);
      return saved === 'USD' ? 'USD' : 'INR';
    } catch {
      return 'INR';
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setCartOpen] = useState(false);
  const [isOrdersOpen, setOrdersOpen] = useState(false);
  const [selectedPerfume, setSelectedPerfume] = useState<Perfume | null>(null);
  const [activeCategory, setActiveCategory] = useState<ShopCategory>('All');
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountPct: number; label: string } | null>(null);
  const [promoError, setPromoError] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist]);

  const toggleWishlist = (perfumeId: string) => {
    const perfume = PERFUMES.find((p) => p.id === perfumeId);
    setWishlist((prev) => {
      const exists = prev.includes(perfumeId);
      if (perfume) {
        showToast(exists ? `Removed ${perfume.name} from wishlist` : `Saved ${perfume.name} to wishlist`);
      }
      return exists ? prev.filter((id) => id !== perfumeId) : [...prev, perfumeId];
    });
  };

  const setCurrency = (c: 'INR' | 'USD') => {
    setCurrencyState(c);
    try {
      localStorage.setItem(CURRENCY_KEY, c);
    } catch {
      // ignore
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const addToCart = (perfumeId: string, variantId?: BottleSizeVariant['id'], quantity = 1) => {
    const perfume = PERFUMES.find((p) => p.id === perfumeId);
    if (!perfume) return;
    const variant = (variantId ? perfume.variants.find((v) => v.id === variantId) : undefined) ?? perfume.variants[0];
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.perfumeId === perfumeId && i.variantId === variant.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(next[idx].quantity + quantity, variant.stock) };
        return next;
      }
      return [...prev, { perfumeId, variantId: variant.id, quantity: Math.min(quantity, variant.stock) }];
    });
    showToast(`Added ${perfume.name} (${variant.volumeLabel}) to bag`);
  };

  const updateQuantity = (perfumeId: string, variantId: BottleSizeVariant['id'], quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(perfumeId, variantId);
      return;
    }
    const perfume = PERFUMES.find((p) => p.id === perfumeId);
    const variant = perfume?.variants.find((v) => v.id === variantId);
    const maxQty = variant ? variant.stock : 10;
    setCart((prev) =>
      prev.map((item) =>
        item.perfumeId === perfumeId && item.variantId === variantId
          ? { ...item, quantity: Math.min(quantity, maxQty) }
          : item
      )
    );
  };

  const removeFromCart = (perfumeId: string, variantId: BottleSizeVariant['id']) => {
    setCart((prev) => prev.filter((item) => !(item.perfumeId === perfumeId && item.variantId === variantId)));
  };

  const clearCart = () => setCart([]);

  const applyPromoCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    setPromoCode(normalized);
    const found = PROMO_CODES[normalized];
    if (!found) {
      setPromoError('Invalid privilege code. Try MIASHE10.');
      setAppliedPromo(null);
      return false;
    }
    setPromoError('');
    setAppliedPromo({ code: normalized, ...found });
    showToast(`Applied ${found.label}`);
    return true;
  };

  const clearPromo = () => {
    setPromoCode('');
    setAppliedPromo(null);
    setPromoError('');
  };

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => {
      const p = PERFUMES.find((x) => x.id === item.perfumeId);
      const v = p?.variants.find((x) => x.id === item.variantId);
      if (!v) return sum;
      return sum + (currency === 'USD' ? v.priceUsd : v.priceInr) * item.quantity;
    }, 0);

    const discount = appliedPromo ? Math.round((subtotal * appliedPromo.discountPct) / 100) : 0;
    const discountedSubtotal = Math.max(0, subtotal - discount);
    const threshold = currency === 'USD' ? FREE_SHIPPING_THRESHOLD_USD : FREE_SHIPPING_THRESHOLD_INR;
    const stdShipping = currency === 'USD' ? STANDARD_SHIPPING_USD : STANDARD_SHIPPING_INR;
    const qualifiesFreeShipping = discountedSubtotal >= threshold || discountedSubtotal === 0;
    const shipping = discountedSubtotal === 0 ? 0 : qualifiesFreeShipping ? 0 : stdShipping;
    const taxRate = currency === 'INR' ? 0.18 : 0; // 18% GST preview inside India
    const tax = currency === 'INR' ? Math.round(discountedSubtotal - discountedSubtotal / (1 + taxRate)) : 0;
    const total = discountedSubtotal + shipping;
    const freeShippingRemaining = Math.max(0, threshold - discountedSubtotal);

    return {
      subtotal,
      discount,
      shipping,
      tax,
      total,
      freeShippingRemaining,
      qualifiesFreeShipping: discountedSubtotal >= threshold,
    };
  }, [cart, currency, appliedPromo]);

  const placeOrder: StoreContextValue['placeOrder'] = (customer) => {
    const items = cart
      .map((item) => {
        const p = PERFUMES.find((x) => x.id === item.perfumeId);
        const v = p?.variants.find((x) => x.id === item.variantId);
        if (!p || !v) return null;
        return {
          name: p.name,
          volumeLabel: v.volumeLabel,
          quantity: item.quantity,
          unitPrice: currency === 'USD' ? v.priceUsd : v.priceInr,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const id = `MS-${new Date().getFullYear()}-${String(1042 + orders.length)}`;
    const record: OrderRecord = {
      id,
      createdAt: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Confirmed',
      currency,
      items,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      tax: totals.tax,
      total: totals.total,
      ...customer,
    };
    setOrders((prev) => [record, ...prev]);
    setCart([]);
    clearPromo();
    return record;
  };

  return (
    <StoreContext.Provider
      value={{
        currency,
        setCurrency,
        cart,
        cartCount,
        isCartOpen,
        setCartOpen,
        isOrdersOpen,
        setOrdersOpen,
        selectedPerfume,
        setSelectedPerfume,
        promoCode,
        appliedPromo,
        promoError,
        applyPromoCode,
        clearPromo,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totals,
        orders,
        placeOrder,
        toast,
        showToast,
        wishlist,
        toggleWishlist,
        activeCategory,
        setActiveCategory,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
