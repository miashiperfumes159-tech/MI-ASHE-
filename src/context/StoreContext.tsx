import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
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
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import { useAuth } from './AuthContext';

export interface CartItem {
  perfumeId: string;
  variantId: BottleSizeVariant['id'];
  quantity: number;
}

export type OrderStatus =
  | 'Confirmed'
  | 'Packing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'cod' | 'whatsapp-booking';
export type PaymentStatus = 'Pending' | 'Awaiting WhatsApp Confirmation' | 'Paid';

export interface OrderItemRecord {
  id?: string;
  orderId: string;
  userId: string;
  perfumeId: string;
  variantId: BottleSizeVariant['id'];
  name: string;
  volumeLabel: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderEventRecord {
  id?: string;
  orderId: string;
  userId: string;
  status: OrderStatus;
  note: string;
  actorEmail: string;
  createdAtLabel: string;
  createdAtMs: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  createdAt: string;
  createdAtMs: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  trackingNote: string;
  courierName: string;
  trackingCode: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  currency: 'INR' | 'USD';
  promoCode: string;
  itemsCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  items?: OrderItemRecord[];
  events?: OrderEventRecord[];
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
  isAdminOpen: boolean;
  setAdminOpen: (open: boolean) => void;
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
  adminOrders: OrderRecord[];
  ordersLoading: boolean;
  placeOrder: (customer: {
    customerName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
    paymentMethod: PaymentMethod;
  }) => Promise<OrderRecord>;
  loadOrderDetails: (orderId: string, ownerUserId: string) => Promise<{
    items: OrderItemRecord[];
    events: OrderEventRecord[];
  }>;
  cancelOrder: (orderId: string, reason?: string) => Promise<void>;
  updateOrderTracking: (
    order: OrderRecord,
    updates: {
      status: OrderStatus;
      paymentStatus: PaymentStatus;
      courierName: string;
      trackingCode: string;
      trackingNote: string;
    }
  ) => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
  wishlist: string[];
  toggleWishlist: (perfumeId: string) => void;
  activeCategory: ShopCategory;
  setActiveCategory: (cat: ShopCategory) => void;
}

const CART_KEY = 'miashe_cart_v1';
const CURRENCY_KEY = 'miashe_currency_v1';
const WISHLIST_KEY = 'miashe_wishlist_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

const clamp = (val: string, max: number) => val.trim().slice(0, max);

const formatTimestamp = (ts: unknown): { label: string; ms: number } => {
  if (ts && typeof ts === 'object' && 'toDate' in ts && typeof (ts as Timestamp).toDate === 'function') {
    const d = (ts as Timestamp).toDate();
    return {
      label: d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      ms: d.getTime(),
    };
  }
  const now = new Date();
  return {
    label: now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    ms: now.getTime(),
  };
};

const cartItemDocId = (perfumeId: string, variantId: string) =>
  `${perfumeId}_${variantId}`.replace(/[^a-zA-Z0-9_-]/g, '');

const mapOrderDoc = (id: string, data: Record<string, unknown>): OrderRecord => {
  const created = formatTimestamp(data.createdAt);
  return {
    id,
    orderNumber: String(data.orderNumber || id),
    userId: String(data.userId || ''),
    createdAt: created.label,
    createdAtMs: created.ms,
    status: (data.status as OrderStatus) || 'Confirmed',
    paymentStatus: (data.paymentStatus as PaymentStatus) || 'Pending',
    paymentMethod: (data.paymentMethod as PaymentMethod) || 'cod',
    trackingNote: String(data.trackingNote || ''),
    courierName: String(data.courierName || ''),
    trackingCode: String(data.trackingCode || ''),
    customerName: String(data.customerName || ''),
    email: String(data.email || ''),
    phone: String(data.phone || ''),
    address: String(data.address || ''),
    city: String(data.city || ''),
    postalCode: String(data.postalCode || ''),
    currency: data.currency === 'USD' ? 'USD' : 'INR',
    promoCode: String(data.promoCode || ''),
    itemsCount: Number(data.itemsCount || 0),
    subtotal: Number(data.subtotal || 0),
    discount: Number(data.discount || 0),
    shipping: Number(data.shipping || 0),
    tax: Number(data.tax || 0),
    total: Number(data.total || 0),
  };
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady, profileReady, isAdmin } = useAuth();
  const uid = user?.uid ?? null;
  const mergedCartForUid = useRef<string | null>(null);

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

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [adminOrders, setAdminOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [isCartOpen, setCartOpen] = useState(false);
  const [isOrdersOpen, setOrdersOpen] = useState(false);
  const [isAdminOpen, setAdminOpen] = useState(false);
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
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist]);

  // Sync guest cart with Firestore once authenticated and profile doc is ready
  useEffect(() => {
    if (!authReady || !profileReady || !uid) {
      mergedCartForUid.current = null;
      return;
    }
    if (mergedCartForUid.current === uid) return;
    mergedCartForUid.current = uid;

    const syncCartOnLogin = async () => {
      const cartPath = `users/${uid}/cart`;
      try {
        const q = query(collection(db, 'users', uid, 'cart'), where('userId', '==', uid), limit(40));
        const snap = await getDocs(q);
        const cloudItems: CartItem[] = [];
        snap.forEach((d) => {
          const data = d.data();
          const pid = String(data.perfumeId || '');
          const vid = data.variantId as BottleSizeVariant['id'];
          const qty = Number(data.quantity || 1);
          if (PERFUMES.some((p) => p.id === pid) && ['30ml', '50ml', '100ml'].includes(vid)) {
            cloudItems.push({ perfumeId: pid, variantId: vid, quantity: Math.max(1, Math.min(20, qty)) });
          }
        });

        setCart((localItems) => {
          const merged = new Map<string, CartItem>();
          cloudItems.forEach((it) => merged.set(cartItemDocId(it.perfumeId, it.variantId), it));
          localItems.forEach((it) => {
            const key = cartItemDocId(it.perfumeId, it.variantId);
            const prev = merged.get(key);
            if (prev) {
              merged.set(key, { ...it, quantity: Math.min(20, Math.max(prev.quantity, it.quantity)) });
            } else {
              merged.set(key, it);
            }
          });
          const nextArr = Array.from(merged.values());
          // Persist any newly added local items to Firestore in background
          localItems.forEach((it) => {
            const docRef = doc(db, 'users', uid, 'cart', cartItemDocId(it.perfumeId, it.variantId));
            const finalItem = merged.get(cartItemDocId(it.perfumeId, it.variantId));
            if (finalItem) {
              setDoc(docRef, {
                userId: uid,
                perfumeId: finalItem.perfumeId,
                variantId: finalItem.variantId,
                quantity: finalItem.quantity,
                updatedAt: serverTimestamp(),
              }).catch(() => {});
            }
          });
          return nextArr;
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, cartPath);
        } catch {
          // keep local cart usable
        }
      }
    };

    syncCartOnLogin();
  }, [authReady, profileReady, uid]);

  // Real-time customer orders listener (strictly scoped by userId == uid)
  useEffect(() => {
    if (!authReady || !uid) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }

    setOrdersLoading(true);
    const path = 'orders';
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => mapOrderDoc(d.id, d.data() as Record<string, unknown>));
        list.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setOrders(list);
        setOrdersLoading(false);
      },
      (error) => {
        setOrdersLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          // handled
        }
      }
    );

    return unsubscribe;
  }, [authReady, uid]);

  // Real-time admin orders listener (only when verified store owner opens Admin console)
  useEffect(() => {
    if (!authReady || !uid || !isAdmin || !isAdminOpen) {
      return;
    }

    const path = 'orders';
    const q = query(collection(db, path), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => mapOrderDoc(d.id, d.data() as Record<string, unknown>));
        list.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setAdminOrders(list);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          // handled
        }
      }
    );

    return unsubscribe;
  }, [authReady, uid, isAdmin, isAdminOpen]);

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

  const showToast = (msg: string) => setToast(msg);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const syncCartItemDoc = async (perfumeId: string, variantId: BottleSizeVariant['id'], quantity: number) => {
    if (!uid || !profileReady) return;
    const itemId = cartItemDocId(perfumeId, variantId);
    const ref = doc(db, 'users', uid, 'cart', itemId);
    try {
      if (quantity <= 0) {
        await deleteDoc(ref);
      } else {
        await setDoc(ref, {
          userId: uid,
          perfumeId,
          variantId,
          quantity: Math.max(1, Math.min(20, quantity)),
          updatedAt: serverTimestamp(),
        });
      }
    } catch {
      // keep optimistic local state responsive
    }
  };

  const addToCart = (perfumeId: string, variantId?: BottleSizeVariant['id'], quantity = 1) => {
    const perfume = PERFUMES.find((p) => p.id === perfumeId);
    if (!perfume) return;
    const variant = (variantId ? perfume.variants.find((v) => v.id === variantId) : undefined) ?? perfume.variants[0];
    let finalQty = Math.min(quantity, Math.min(20, variant.stock));

    setCart((prev) => {
      const idx = prev.findIndex((i) => i.perfumeId === perfumeId && i.variantId === variant.id);
      if (idx >= 0) {
        finalQty = Math.min(prev[idx].quantity + quantity, Math.min(20, variant.stock));
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: finalQty };
        return next;
      }
      return [...prev, { perfumeId, variantId: variant.id, quantity: finalQty }];
    });

    syncCartItemDoc(perfumeId, variant.id, finalQty);
    showToast(`Added ${perfume.name} (${variant.volumeLabel}) to bag`);
  };

  const updateQuantity = (perfumeId: string, variantId: BottleSizeVariant['id'], quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(perfumeId, variantId);
      return;
    }
    const perfume = PERFUMES.find((p) => p.id === perfumeId);
    const variant = perfume?.variants.find((v) => v.id === variantId);
    const maxQty = Math.min(20, variant ? variant.stock : 10);
    const bounded = Math.min(quantity, maxQty);
    setCart((prev) =>
      prev.map((item) =>
        item.perfumeId === perfumeId && item.variantId === variantId
          ? { ...item, quantity: bounded }
          : item
      )
    );
    syncCartItemDoc(perfumeId, variantId, bounded);
  };

  const removeFromCart = (perfumeId: string, variantId: BottleSizeVariant['id']) => {
    setCart((prev) => prev.filter((item) => !(item.perfumeId === perfumeId && item.variantId === variantId)));
    syncCartItemDoc(perfumeId, variantId, 0);
  };

  const clearCart = () => {
    const previous = [...cart];
    setCart([]);
    if (uid && profileReady) {
      previous.forEach((it) => {
        deleteDoc(doc(db, 'users', uid, 'cart', cartItemDocId(it.perfumeId, it.variantId))).catch(() => {});
      });
    }
  };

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
    const taxRate = currency === 'INR' ? 0.18 : 0;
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

  const placeOrder: StoreContextValue['placeOrder'] = async (customer) => {
    if (!user) throw new Error('Please sign in to place an order and enable live tracking.');
    if (cart.length === 0) throw new Error('Your shopping bag is empty.');

    const lineItems = cart
      .map((item) => {
        const p = PERFUMES.find((x) => x.id === item.perfumeId);
        const v = p?.variants.find((x) => x.id === item.variantId);
        if (!p || !v) return null;
        const unitPrice = currency === 'USD' ? v.priceUsd : v.priceInr;
        return {
          perfumeId: p.id,
          variantId: v.id,
          name: p.name,
          volumeLabel: v.volumeLabel,
          quantity: item.quantity,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const itemsCount = lineItems.reduce((sum, i) => sum + i.quantity, 0);
    const orderNumber = `MS-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const orderId = orderNumber;
    const paymentStatus: PaymentStatus =
      customer.paymentMethod === 'whatsapp-booking' ? 'Awaiting WhatsApp Confirmation' : 'Pending';
    const initialNote =
      customer.paymentMethod === 'whatsapp-booking'
        ? 'Booked via Mia She website — send receipt on WhatsApp (+91 8054868505) for instant dispatch confirmation.'
        : 'Order received and confirmed for handcrafted packing.';

    const orderRef = doc(db, 'orders', orderId);
    const batch = writeBatch(db);

    batch.set(orderRef, {
      orderNumber,
      userId: user.uid,
      customerName: clamp(customer.customerName, 120),
      email: clamp(customer.email, 160),
      phone: clamp(customer.phone, 24),
      address: clamp(customer.address, 260),
      city: clamp(customer.city, 80),
      postalCode: clamp(customer.postalCode, 20),
      paymentMethod: customer.paymentMethod,
      paymentStatus,
      status: 'Confirmed',
      trackingNote: clamp(initialNote, 240),
      courierName: '',
      trackingCode: '',
      currency,
      promoCode: appliedPromo ? appliedPromo.code : '',
      itemsCount,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      tax: totals.tax,
      total: totals.total,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    lineItems.forEach((it, idx) => {
      const itemRef = doc(db, 'orders', orderId, 'items', `item_${idx + 1}`);
      batch.set(itemRef, {
        orderId,
        userId: user.uid,
        perfumeId: it.perfumeId,
        variantId: it.variantId,
        name: clamp(it.name, 120),
        volumeLabel: clamp(it.volumeLabel, 32),
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        lineTotal: it.lineTotal,
        createdAt: serverTimestamp(),
      });
    });

    const eventRef = doc(db, 'orders', orderId, 'events', `evt_${Date.now()}`);
    batch.set(eventRef, {
      orderId,
      userId: user.uid,
      status: 'Confirmed',
      note: clamp(initialNote, 240),
      actorEmail: clamp(user.email || customer.email, 160),
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
    }

    // Also update saved customer shipping details if profile doc exists
    if (profileReady) {
      updateDoc(doc(db, 'users', user.uid), {
        displayName: clamp(customer.customerName, 120),
        phone: clamp(customer.phone, 24),
        defaultAddress: clamp(customer.address, 260),
        defaultCity: clamp(customer.city, 80),
        defaultPostalCode: clamp(customer.postalCode, 20),
        updatedAt: serverTimestamp(),
      }).catch(() => {});
    }

    const record: OrderRecord = {
      id: orderId,
      orderNumber,
      userId: user.uid,
      createdAt: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      createdAtMs: Date.now(),
      status: 'Confirmed',
      paymentStatus,
      paymentMethod: customer.paymentMethod,
      trackingNote: initialNote,
      courierName: '',
      trackingCode: '',
      customerName: customer.customerName,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      postalCode: customer.postalCode,
      currency,
      promoCode: appliedPromo ? appliedPromo.code : '',
      itemsCount,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      tax: totals.tax,
      total: totals.total,
      items: lineItems.map((it) => ({ ...it, orderId, userId: user.uid })),
    };

    clearCart();
    clearPromo();
    showToast(`Order ${orderNumber} placed!`);
    return record;
  };

  const loadOrderDetails: StoreContextValue['loadOrderDetails'] = async (orderId, ownerUserId) => {
    if (!user) return { items: [], events: [] };
    try {
      const itemsQuery = isAdmin
        ? query(collection(db, 'orders', orderId, 'items'), limit(50))
        : query(
            collection(db, 'orders', orderId, 'items'),
            where('userId', '==', ownerUserId),
            limit(50)
          );
      const eventsQuery = isAdmin
        ? query(collection(db, 'orders', orderId, 'events'), limit(50))
        : query(
            collection(db, 'orders', orderId, 'events'),
            where('userId', '==', ownerUserId),
            limit(50)
          );

      const [itemsSnap, eventsSnap] = await Promise.all([getDocs(itemsQuery), getDocs(eventsQuery)]);

      const items: OrderItemRecord[] = itemsSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          orderId: String(data.orderId || orderId),
          userId: String(data.userId || ownerUserId),
          perfumeId: String(data.perfumeId || ''),
          variantId: (data.variantId as BottleSizeVariant['id']) || '100ml',
          name: String(data.name || ''),
          volumeLabel: String(data.volumeLabel || ''),
          quantity: Number(data.quantity || 1),
          unitPrice: Number(data.unitPrice || 0),
          lineTotal: Number(data.lineTotal || 0),
        };
      });

      const events: OrderEventRecord[] = eventsSnap.docs.map((d) => {
        const data = d.data();
        const ts = formatTimestamp(data.createdAt);
        return {
          id: d.id,
          orderId: String(data.orderId || orderId),
          userId: String(data.userId || ownerUserId),
          status: (data.status as OrderStatus) || 'Confirmed',
          note: String(data.note || ''),
          actorEmail: String(data.actorEmail || ''),
          createdAtLabel: ts.label,
          createdAtMs: ts.ms,
        };
      });
      events.sort((a, b) => a.createdAtMs - b.createdAtMs);

      return { items, events };
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `orders/${orderId}/items`);
    }
  };

  const cancelOrder = async (orderId: string, reason = 'Cancelled by customer before dispatch.') => {
    if (!user) throw new Error('Please sign in first.');
    const orderRef = doc(db, 'orders', orderId);
    const eventRef = doc(db, 'orders', orderId, 'events', `evt_${Date.now()}`);
    const batch = writeBatch(db);

    batch.update(orderRef, {
      status: 'Cancelled',
      trackingNote: clamp(reason, 240),
      updatedAt: serverTimestamp(),
    });
    batch.set(eventRef, {
      orderId,
      userId: user.uid,
      status: 'Cancelled',
      note: clamp(reason, 240),
      actorEmail: clamp(user.email || '', 160),
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      showToast(`Order ${orderId} cancelled`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const updateOrderTracking: StoreContextValue['updateOrderTracking'] = async (order, updates) => {
    if (!user || !isAdmin) throw new Error('Admin access required.');
    const orderRef = doc(db, 'orders', order.id);
    const eventRef = doc(db, 'orders', order.id, 'events', `evt_${Date.now()}`);
    const note = clamp(
      updates.trackingNote || `Order status updated to ${updates.status}.`,
      240
    );

    const batch = writeBatch(db);
    batch.update(orderRef, {
      status: updates.status,
      paymentStatus: updates.paymentStatus,
      courierName: clamp(updates.courierName, 80),
      trackingCode: clamp(updates.trackingCode, 60),
      trackingNote: note,
      updatedAt: serverTimestamp(),
    });
    batch.set(eventRef, {
      orderId: order.id,
      userId: order.userId,
      status: updates.status,
      note,
      actorEmail: clamp(user.email || '', 160),
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      showToast(`Updated ${order.orderNumber} → ${updates.status}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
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
        isAdminOpen,
        setAdminOpen,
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
        adminOrders,
        ordersLoading,
        placeOrder,
        loadOrderDetails,
        cancelOrder,
        updateOrderTracking,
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
