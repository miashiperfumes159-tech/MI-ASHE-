import React, { useEffect, useState } from 'react';
import {
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD_INR,
  FREE_SHIPPING_THRESHOLD_USD,
  PERFUMES,
  WHATSAPP_DISPLAY,
  formatPrice,
  getWhatsAppUrl,
} from '../data/perfumes';
import { BottleIllustration } from './BrandMark';
import { useAuth } from '../context/AuthContext';
import {
  useStore,
  type OrderRecord,
  type PaymentMethod,
} from '../context/StoreContext';

export const CartDrawer: React.FC = () => {
  const { user, profile, signInWithGoogle, isSigningIn, authError } = useAuth();
  const {
    cart,
    isCartOpen,
    setCartOpen,
    currency,
    updateQuantity,
    removeFromCart,
    totals,
    promoCode,
    appliedPromo,
    promoError,
    applyPromoCode,
    clearPromo,
    placeOrder,
    setOrdersOpen,
    showToast,
  } = useStore();

  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [promoInput, setPromoInput] = useState(promoCode);
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('whatsapp-booking');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill delivery details from signed-in Firestore profile
  useEffect(() => {
    if (isCartOpen && (profile || user)) {
      setCustomerName((prev) => prev || profile?.displayName || user?.displayName || '');
      setEmail((prev) => prev || profile?.email || user?.email || '');
      setPhone((prev) => prev || profile?.phone || '');
      setAddress((prev) => prev || profile?.defaultAddress || '');
      setCity((prev) => prev || profile?.defaultCity || '');
      setPostalCode((prev) => prev || profile?.defaultPostalCode || '');
    }
  }, [isCartOpen, profile, user]);

  useEffect(() => {
    if (!isCartOpen) {
      setStep('bag');
      setFormError('');
      document.body.style.overflow = '';
    } else {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const threshold = currency === 'USD' ? FREE_SHIPPING_THRESHOLD_USD : FREE_SHIPPING_THRESHOLD_INR;
  const progressPct = Math.min(100, Math.round(((threshold - totals.freeShippingRemaining) / threshold) * 100));

  const formatMoney = (val: number) =>
    currency === 'USD' ? formatPrice(0, val, 'USD') : formatPrice(val, 0, 'INR');

  // Builds complete pre-filled WhatsApp bag booking message
  const buildDirectBagWhatsAppUrl = () => {
    const lines = cart
      .map((item) => {
        const p = PERFUMES.find((x) => x.id === item.perfumeId);
        const v = p?.variants.find((x) => x.id === item.variantId);
        if (!p || !v) return null;
        const unit = currency === 'USD' ? v.priceUsd : v.priceInr;
        return `• ${p.name} (${v.volumeLabel}) × ${item.quantity} = ${formatMoney(unit * item.quantity)}`;
      })
      .filter(Boolean);

    const customerLines = [
      customerName ? `Name: ${customerName}` : '',
      phone ? `Phone: ${phone}` : '',
      address ? `Address: ${address}${city ? `, ${city}` : ''}${postalCode ? ` ${postalCode}` : ''}` : '',
    ].filter(Boolean);

    const msg = [
      'Hello Mia She Luxury Perfumes, I would like to *book / order* the following items directly on WhatsApp:',
      '',
      ...lines,
      '',
      `Subtotal: ${formatMoney(totals.subtotal)}`,
      appliedPromo ? `Promo (${appliedPromo.code}): -${formatMoney(totals.discount)}` : '',
      `Shipping: ${totals.shipping === 0 ? 'Complimentary' : formatMoney(totals.shipping)}`,
      `*Total: ${formatMoney(totals.total)}*`,
      ...(customerLines.length > 0 ? ['', ...customerLines] : []),
    ]
      .filter((line) => line !== '')
      .join('\n');

    return getWhatsAppUrl(msg);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setFormError('Please sign in with Google to save your order and enable live tracking, or tap Book Directly on WhatsApp below.');
      return;
    }
    if (
      !customerName.trim() ||
      !email.includes('@') ||
      phone.trim().length < 8 ||
      !address.trim() ||
      !city.trim() ||
      !postalCode.trim()
    ) {
      setFormError('Please complete all required delivery details with a valid email and phone number.');
      return;
    }
    setFormError('');
    setSubmitting(true);
    try {
      const order = await placeOrder({
        customerName: customerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
        paymentMethod,
      });
      setLatestOrder(order);
      setStep('confirmed');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to place order right now.';
      setFormError(msg);
      showToast('Could not complete order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/55 sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={() => setCartOpen(false)}
    >
      <div
        className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-[#FAF8F5] text-[#1C1814] shadow-2xl sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Android Bottom Sheet Grab Handle */}
        <div className="flex justify-center bg-white pt-2.5 pb-1 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[#D5CCC0]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E7DFD3] bg-white px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#1C1814]">
              {step === 'bag'
                ? 'Your Shopping Bag'
                : step === 'checkout'
                ? 'Checkout & Booking'
                : 'Order Confirmed'}
            </h2>
            {step === 'bag' && cart.length > 0 && (
              <p className="mt-0.5 text-xs text-[#665E54] tabular-nums">
                {totals.qualifiesFreeShipping
                  ? 'Complimentary express shipping unlocked'
                  : `Add ${formatMoney(totals.freeShippingRemaining)} for complimentary express shipping`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCD4C7] text-[#1C1814] hover:border-[#17120E] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {step === 'bag' && cart.length > 0 && (
          <div className="h-1 w-full bg-[#E8E0D4]">
            <div
              className="h-full bg-[#C9A45C] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        {/* Body */}
        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {step === 'bag' && (
            <>
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                  <ShoppingBag className="h-10 w-10 text-[#C9A45C]" aria-hidden="true" />
                  <p className="mt-4 font-serif text-2xl text-[#1C1814]">Your bag is empty</p>
                  <p className="mt-2 max-w-xs text-sm text-[#665E54]">
                    Explore our handcrafted Eau de Parfum collection or book directly via WhatsApp concierge.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 h-10 rounded-full bg-[#17120E] px-6 text-xs font-semibold text-[#FAF8F5] hover:bg-[#33261C] cursor-pointer"
                  >
                    Browse Collection
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => {
                    const perfume = PERFUMES.find((p) => p.id === item.perfumeId);
                    const variant = perfume?.variants.find((v) => v.id === item.variantId);
                    if (!perfume || !variant) return null;
                    const unit = currency === 'USD' ? variant.priceUsd : variant.priceInr;

                    return (
                      <div
                        key={`${item.perfumeId}-${item.variantId}`}
                        className="flex gap-4 rounded-xl border border-[#EAE3D8] bg-white p-3.5"
                      >
                        <div className="h-24 w-20 shrink-0 rounded-lg bg-[#F3EFE9] p-1">
                          <BottleIllustration
                            name={perfume.name}
                            liquidHex={perfume.visual.liquidHex}
                            attenuationHex={perfume.visual.attenuationHex}
                            volumeLabel={variant.volumeLabel}
                          />
                        </div>

                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-serif text-lg font-medium text-[#1C1814] leading-tight">
                                {perfume.name}
                              </h3>
                              <p className="mt-0.5 text-xs text-[#7D7265]">
                                {variant.volumeLabel} · {perfume.family}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.perfumeId, item.variantId)}
                              aria-label={`Remove ${perfume.name}`}
                              className="p-1 text-[#8E8478] hover:text-[#9B1C1C] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-[#DDD4C7]">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.perfumeId, item.variantId, item.quantity - 1)}
                                aria-label="Decrease quantity"
                                className="flex h-7 w-7 items-center justify-center text-[#1C1814] hover:bg-[#F3EFE9] rounded-l-full cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#1C1814]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.perfumeId, item.variantId, item.quantity + 1)}
                                aria-label="Increase quantity"
                                className="flex h-7 w-7 items-center justify-center text-[#1C1814] hover:bg-[#F3EFE9] rounded-r-full cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="text-sm font-bold tabular-nums text-[#1C1814]">
                              {formatMoney(unit * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Privilege Code */}
                  <div className="pt-2">
                    {appliedPromo ? (
                      <div className="flex items-center justify-between rounded-lg border border-[#C9A45C]/50 bg-[#F4EEE1] px-3.5 py-2.5 text-xs text-[#1C1814]">
                        <span>
                          Code <strong>{appliedPromo.code}</strong> · {appliedPromo.label}
                        </span>
                        <button
                          type="button"
                          onClick={clearPromo}
                          className="text-[#9E792C] font-medium underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          applyPromoCode(promoInput);
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="Privilege code (try MIASHE10)"
                          className="h-10 flex-1 rounded-full border border-[#DDD4C7] bg-white px-4 text-xs text-[#1C1814] placeholder-[#8E8478] focus:border-[#17120E] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="h-10 rounded-full border border-[#17120E] px-5 text-xs font-medium text-[#1C1814] hover:bg-[#17120E] hover:text-[#FAF8F5] transition-colors cursor-pointer"
                        >
                          Apply
                        </button>
                      </form>
                    )}
                    {promoError && <p className="mt-1.5 text-xs text-[#9B1C1C]">{promoError}</p>}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {!user ? (
                <div className="rounded-xl border border-[#C9A45C]/50 bg-[#F4EEE1] p-4 text-center">
                  <p className="text-xs font-semibold text-[#1C1814]">
                    Sign in to save your order &amp; track delivery live
                  </p>
                  <p className="mt-1 text-[11px] text-[#574E45]">
                    Create your Mia She account in one tap—or book immediately via WhatsApp below without signing in.
                  </p>
                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={signInWithGoogle}
                    className="mt-3 inline-flex h-10 items-center justify-center rounded-full bg-[#17120E] px-5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#33261C] disabled:opacity-60 cursor-pointer"
                  >
                    {isSigningIn ? 'Signing in...' : 'Continue with Google'}
                  </button>
                  {authError && <p className="mt-2 text-[11px] text-[#9B1C1C]">{authError}</p>}
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-[#DCEAD9] bg-[#F2F8F3] px-3.5 py-2.5 text-xs text-[#1B512A]">
                  <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    Signed in as <strong>{user.email}</strong> · Live tracking enabled
                  </span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#574E45]">
                  Full Name
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#DDD4C7] bg-white px-3 text-sm text-[#1C1814] focus:border-[#17120E] focus:outline-none"
                  placeholder="Aanya Sharma"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#574E45]">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#DDD4C7] bg-white px-3 text-sm text-[#1C1814] focus:border-[#17120E] focus:outline-none"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#574E45]">
                    WhatsApp / Phone
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#DDD4C7] bg-white px-3 text-sm text-[#1C1814] focus:border-[#17120E] focus:outline-none"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#574E45]">
                  Street Address
                </label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#DDD4C7] bg-white px-3 text-sm text-[#1C1814] focus:border-[#17120E] focus:outline-none"
                  placeholder="House / Suite, Street, Landmark"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#574E45]">
                    City
                  </label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#DDD4C7] bg-white px-3 text-sm text-[#1C1814] focus:border-[#17120E] focus:outline-none"
                    placeholder="Mumbai"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#574E45]">
                    Postal / PIN
                  </label>
                  <input
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#DDD4C7] bg-white px-3 text-sm text-[#1C1814] focus:border-[#17120E] focus:outline-none"
                    placeholder="400001"
                  />
                </div>
              </div>

              <div className="pt-1">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#574E45]">
                  Booking &amp; Payment Method
                </p>
                <div className="space-y-2">
                  {[
                    {
                      id: 'whatsapp-booking' as const,
                      label: 'Book & Confirm via WhatsApp / UPI Concierge',
                    },
                    {
                      id: 'cod' as const,
                      label: 'Cash on Delivery',
                    },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                        paymentMethod === pm.id
                          ? 'border-[#17120E] bg-[#17120E] text-[#FAF8F5]'
                          : 'border-[#DDD4C7] bg-white text-[#4B443D] hover:border-[#C9A45C]'
                      }`}
                    >
                      <span>{pm.label}</span>
                      {paymentMethod === pm.id && <Check className="h-3.5 w-3.5 text-[#E5C878]" />}
                    </button>
                  ))}
                </div>
              </div>

              {formError && <p className="text-xs text-[#9B1C1C]">{formError}</p>}
            </form>
          )}

          {step === 'confirmed' && latestOrder && (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#17120E] text-[#E5C878]">
                <Check className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-serif text-3xl text-[#1C1814]">
                Thank you, {latestOrder.customerName.split(' ')[0]}
              </h3>
              <p className="mt-1.5 text-xs font-semibold tracking-[0.14em] text-[#9E792C] uppercase tabular-nums">
                Order {latestOrder.orderNumber} · Confirmed
              </p>
              <p className="mt-2.5 text-sm text-[#665E54]">
                Saved to your account for live tracking. Send your receipt on WhatsApp for priority dispatch!
              </p>

              <div className="mt-6 rounded-xl border border-[#EAE3D8] bg-white p-4 text-left text-xs space-y-2">
                {(latestOrder.items ?? []).map((it, i) => (
                  <div key={i} className="flex justify-between text-[#4B443D]">
                    <span>
                      {it.name} ({it.volumeLabel}) × {it.quantity}
                    </span>
                    <span className="tabular-nums font-medium">{formatMoney(it.lineTotal)}</span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-[#EAE3D8] pt-2 font-bold text-[#1C1814]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatMoney(latestOrder.total)}</span>
                </div>
              </div>

              <a
                href={getWhatsAppUrl(
                  `Hello Mia She, I just booked order *${latestOrder.orderNumber}*:\n${(latestOrder.items ?? [])
                    .map((it) => `• ${it.name} (${it.volumeLabel}) × ${it.quantity}`)
                    .join('\n')}\nTotal: ${formatMoney(latestOrder.total)}\nPayment: ${
                    latestOrder.paymentMethod === 'whatsapp-booking'
                      ? 'WhatsApp / UPI Concierge'
                      : 'Cash on Delivery'
                  }\nName: ${latestOrder.customerName}\nPhone: ${latestOrder.phone}\nAddress: ${latestOrder.address}, ${latestOrder.city} ${latestOrder.postalCode}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-xs font-semibold text-white transition-colors hover:bg-[#1FB858]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Confirm &amp; Send on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  setOrdersOpen(true);
                }}
                className="mt-2.5 h-11 w-full rounded-full bg-[#17120E] text-xs font-semibold text-[#FAF8F5] hover:bg-[#33261C] cursor-pointer"
              >
                Track My Order Live
              </button>
            </div>
          )}
        </div>

        {/* Sticky Footer Totals */}
        {cart.length > 0 && step !== 'confirmed' && (
          <div className="border-t border-[#E7DFD3] bg-white px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-5">
            <div className="space-y-1.5 text-xs text-[#665E54]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#1C1814] font-medium">{formatMoney(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-[#9E792C] font-medium">
                  <span>Privilege Discount</span>
                  <span className="tabular-nums">-{formatMoney(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Express Shipping</span>
                <span className="tabular-nums text-[#1C1814] font-medium">
                  {totals.shipping === 0 ? 'Complimentary' : formatMoney(totals.shipping)}
                </span>
              </div>
              {totals.tax > 0 && (
                <div className="flex justify-between text-[#8E8478]">
                  <span>Included GST (18%)</span>
                  <span className="tabular-nums">{formatMoney(totals.tax)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#EAE3D8] pt-2.5 text-sm font-bold text-[#1C1814]">
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(totals.total)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="flex h-11 w-full items-center justify-center rounded-full bg-[#17120E] text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#33261C] cursor-pointer"
                >
                  Checkout &amp; Track Online
                </button>
                <a
                  href={buildDirectBagWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#25D366]/65 bg-[#F4FBF6] text-xs font-semibold text-[#125B2E] transition-colors hover:bg-[#E7F6EC]"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                  <span>Book Directly on WhatsApp</span>
                </a>
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStep('bag')}
                    className="h-11 rounded-full border border-[#CFC6B8] px-5 text-xs font-medium text-[#1C1814] hover:border-[#17120E] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={submitting || !user}
                    className="h-11 flex-1 rounded-full bg-[#17120E] text-xs font-semibold text-[#FAF8F5] hover:bg-[#33261C] disabled:opacity-55 cursor-pointer"
                  >
                    {submitting ? 'Placing Order...' : `Place Order (${formatMoney(totals.total)})`}
                  </button>
                </div>
                <a
                  href={buildDirectBagWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#25D366]/65 bg-[#F4FBF6] text-[11px] font-semibold text-[#125B2E] hover:bg-[#E7F6EC]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" aria-hidden="true" />
                  <span>Or Book Directly on WhatsApp ({WHATSAPP_DISPLAY})</span>
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
