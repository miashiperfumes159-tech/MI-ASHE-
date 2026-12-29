import React, { useEffect, useState } from 'react';
import {
  Check,
  LogOut,
  MessageCircle,
  Package,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { WHATSAPP_DISPLAY, getWhatsAppUrl } from '../data/perfumes';

const GoogleLogo: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
    />
  </svg>
);

export const AccountModal: React.FC = () => {
  const {
    user,
    profile,
    isAdmin,
    isSigningIn,
    authError,
    isAccountOpen,
    setAccountOpen,
    signInWithGoogle,
    logout,
    saveProfile,
  } = useAuth();
  const { orders, setOrdersOpen, setAdminOpen, showToast } = useStore();

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [defaultCity, setDefaultCity] = useState('');
  const [defaultPostalCode, setDefaultPostalCode] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (isAccountOpen) {
      document.body.style.overflow = 'hidden';
      setDisplayName(profile?.displayName || user?.displayName || '');
      setPhone(profile?.phone || '');
      setDefaultAddress(profile?.defaultAddress || '');
      setDefaultCity(profile?.defaultCity || '');
      setDefaultPostalCode(profile?.defaultPostalCode || '');
      setSavedNotice(false);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isAccountOpen, profile, user]);

  if (!isAccountOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await saveProfile({
        displayName,
        phone,
        defaultAddress,
        defaultCity,
        defaultPostalCode,
      });
      setSavedNotice(true);
      showToast('Delivery profile saved');
    } catch {
      showToast('Could not save profile right now');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Customer Account"
      onClick={() => setAccountOpen(false)}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#FAF8F5] text-[#1C1814] shadow-2xl pb-safe sm:rounded-2xl sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center bg-white pt-2.5 pb-1 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[#D5CCC0]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E7DFD3] bg-white px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#1C1814]">
              {user ? 'My Account' : 'Sign In / Sign Up'}
            </h2>
            <p className="mt-0.5 text-xs text-[#665E54]">
              {user
                ? 'Saved delivery details, cloud bag & live order tracking'
                : 'Access your orders, live tracking & saved addresses'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAccountOpen(false)}
            aria-label="Close account modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCD4C7] text-[#1C1814] hover:border-[#17120E] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          {!user ? (
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#17120E] text-[#E5C878]">
                <User className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-serif text-3xl text-[#1C1814]">Welcome to Mia She</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#665E54]">
                Continue with Google to instantly create your account or sign back in across devices. Track every perfume order live and check out in seconds.
              </p>

              <button
                type="button"
                disabled={isSigningIn}
                onClick={signInWithGoogle}
                className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[#17120E] bg-white px-6 text-xs font-semibold text-[#17120E] shadow-sm transition-colors hover:bg-[#F3EFE9] disabled:opacity-60 cursor-pointer"
              >
                <GoogleLogo />
                <span>{isSigningIn ? 'Signing you in...' : 'Continue with Google'}</span>
              </button>

              {authError && (
                <p className="mt-3 text-xs text-[#9B1C1C]">{authError}</p>
              )}

              <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-[#8E8478]">
                <span className="h-px flex-1 bg-[#E7DFD3]" />
                <span>or book directly</span>
                <span className="h-px flex-1 bg-[#E7DFD3]" />
              </div>

              <a
                href={getWhatsAppUrl('Hello Mia She Luxury Perfumes, I would like to book a fragrance order on WhatsApp.')}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-xs font-semibold text-white transition-colors hover:bg-[#1FB858]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Order Directly on WhatsApp ({WHATSAPP_DISPLAY})</span>
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Signed-in Identity Summary */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#EAE3D8] bg-white p-4">
                <div className="flex items-center gap-3 min-w-0">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={profile?.displayName || 'Customer'}
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 rounded-full object-cover border border-[#C9A45C]/50 shrink-0"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#17120E] text-sm font-semibold text-[#E5C878] shrink-0">
                      {(profile?.displayName || user.email || 'M').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1C1814]">
                      {profile?.displayName || user.displayName}
                    </p>
                    <p className="truncate text-xs text-[#7D7265]">{user.email}</p>
                    {isAdmin && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#17120E] px-2 py-0.5 text-[10px] font-medium text-[#E5C878]">
                        <ShieldCheck className="h-3 w-3" /> Store Owner
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#DCD4C7] px-3.5 text-xs font-medium text-[#574E45] hover:border-[#9B1C1C] hover:text-[#9B1C1C] shrink-0 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Log Out</span>
                </button>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    setOrdersOpen(true);
                  }}
                  className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#17120E] px-4 text-xs font-semibold text-[#FAF8F5] hover:bg-[#33261C] cursor-pointer"
                >
                  <Package className="h-4 w-4 text-[#E5C878]" />
                  <span>My Orders ({orders.length})</span>
                </button>

                {isAdmin ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      setAdminOpen(true);
                    }}
                    className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#C9A45C] bg-[#F4EEE1] px-4 text-xs font-semibold text-[#17120E] hover:bg-[#EAE0CB] cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#9E792C]" />
                    <span>Manage All Orders</span>
                  </button>
                ) : (
                  <a
                    href={getWhatsAppUrl(`Hello Mia She, I am ${profile?.displayName || user.email} and I need help with my account/orders.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#25D366]/65 bg-[#F4FBF6] px-4 text-xs font-semibold text-[#125B2E] hover:bg-[#E7F6EC]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#25D366]" />
                    <span>WhatsApp Support</span>
                  </a>
                )}
              </div>

              {/* Saved Delivery Profile Form */}
              <form onSubmit={handleSave} className="space-y-3.5 rounded-2xl border border-[#EAE3D8] bg-white p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E792C]">
                  Saved Delivery Details
                </p>

                <div>
                  <label className="block text-[11px] font-medium text-[#574E45]">Full Name</label>
                  <input
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#DDD4C7] bg-[#FAF8F5] px-3 text-sm text-[#1C1814] focus:border-[#17120E] focus:outline-none"
                    placeholder="Your full name"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#574E45]">Phone / WhatsApp Number</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    type="tel"
                    className="mt-1 h-10 w-full rounded-lg border border-[#DDD4C7] bg-[#FAF8F5] px-3 text-sm text-[#1C1814] focus:border-[#17120E] focus:outline-none"
                    placeholder="+91 98765 43210"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#574E45]">Default Street Address</label>
                  <input
                    value={defaultAddress}
                    onChange={(e) => setDefaultAddress(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#DDD4C7] bg-[#FAF8F5] px-3 text-sm text-[#1C1814] focus:border-[#17120E] focus:outline-none"
                    placeholder="House / Flat, Street, Landmark"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#574E45]">City</label>
                    <input
                      value={defaultCity}
                      onChange={(e) => setDefaultCity(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-[#DDD4C7] bg-[#FAF8F5] px-3 text-sm text-[#1C1814] focus:border-[#17120E] focus:outline-none"
                      placeholder="Mumbai"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#574E45]">PIN / Postal Code</label>
                    <input
                      value={defaultPostalCode}
                      onChange={(e) => setDefaultPostalCode(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-[#DDD4C7] bg-[#FAF8F5] px-3 text-sm text-[#1C1814] focus:border-[#17120E] focus:outline-none"
                      placeholder="400001"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#17120E] text-xs font-semibold text-[#FAF8F5] hover:bg-[#33261C] disabled:opacity-60 cursor-pointer"
                >
                  {savedNotice ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#E5C878]" />
                      <span>Saved to Account</span>
                    </>
                  ) : (
                    <span>{saving ? 'Saving...' : 'Save Delivery Profile'}</span>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
