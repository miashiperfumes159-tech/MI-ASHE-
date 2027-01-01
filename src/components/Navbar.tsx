import React from 'react';
import {
  Heart,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { WHATSAPP_DISPLAY, getWhatsAppUrl } from '../data/perfumes';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

const NAV_LINKS = [
  { href: '#top', label: 'Home' },
  { href: '#collections', label: 'Shop' },
  { href: '#categories', label: 'Collections' },
  { href: '#find-scent', label: 'Find Scent' },
  { href: '#story', label: 'About Us' },
];

export const Navbar: React.FC = () => {
  const { user, profile, isAdmin, setAccountOpen } = useAuth();
  const { cartCount, setCartOpen, orders, setOrdersOpen, setAdminOpen, wishlist } = useStore();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="fixed top-0 left-0 right-0 z-40 pt-safe">
      {/* Slim obsidian announcement bar matching reference layout */}
      <div className="hidden h-8 items-center justify-between border-b border-white/10 bg-[#070605] px-6 text-[10px] font-medium tracking-[0.12em] text-[#D8CEBE] uppercase md:flex lg:px-10">
        <span className="whitespace-nowrap">
          Free shipping on orders over ₹4,999
        </span>
        <span className="hidden lg:inline text-[#D4B36D] whitespace-nowrap">
          ✦ Luxury Scents, Timeless Memories ✦
        </span>
        <div className="flex items-center gap-4 shrink-0">
          <a
            href={getWhatsAppUrl('Hello Mia She Luxury Perfumes, I would like assistance on WhatsApp.')}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#D4B36D] transition-colors whitespace-nowrap"
          >
            WhatsApp: {WHATSAPP_DISPLAY}
          </a>
          <span className="h-3 w-px bg-white/20" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            className="hover:text-[#D9B66B] transition-colors whitespace-nowrap cursor-pointer uppercase"
          >
            {user ? (profile?.displayName?.split(' ')[0] || 'My Account') : 'My Account'}
          </button>
        </div>
      </div>

      {/* Deep obsidian luxury header */}
      <header className="border-b border-white/10 bg-[#0D0B09]/95">
        <div className="mx-auto flex h-[54px] max-w-7xl items-center justify-between gap-4 px-4 md:h-[72px] md:gap-8 md:px-10">
          {/* Brand Logo */}
          <a
            href="#top"
            className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4B36D]"
            aria-label="Mia She Luxury Perfumes"
          >
            <BrandMark variant="dark" heightClass="h-9 md:h-12" showSubline={false} />
          </a>

          {/* Primary Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 lg:gap-8" aria-label="Primary navigation">
            {NAV_LINKS.map((link, idx) => (
              <a
                key={link.href}
                href={link.href}
                className={`group relative py-1 text-[11px] font-medium tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                  idx === 0 ? 'text-[#D4B36D]' : 'text-[#EDE6DA] hover:text-[#D4B36D]'
                }`}
              >
                {link.label}
                <span
                  className={`absolute bottom-0 left-0 h-[1.5px] bg-[#D4B36D] transition-all duration-200 ${
                    idx === 0 ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </a>
            ))}
          </nav>

          {/* Right Icon Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                aria-label="Manage orders"
                title="Store Order Console"
                className="hidden lg:inline-flex h-8 items-center gap-1.5 rounded-sm border border-[#D9B66B]/60 bg-[#D9B66B]/15 px-3 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#E5C878] hover:bg-[#D9B66B] hover:text-[#0D0B09] whitespace-nowrap cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setOrdersOpen(true)}
              aria-label="Track orders"
              title="My Orders & Tracking"
              className="hidden md:inline-flex h-9 items-center gap-1.5 text-[11px] font-medium tracking-[0.08em] text-[#EDE6DA] hover:text-[#D9B66B] whitespace-nowrap cursor-pointer"
            >
              <Package className="h-4 w-4 stroke-[1.6]" />
              {orders.length > 0 && (
                <span className="text-[10px] font-semibold text-[#D9B66B] tabular-nums">
                  {orders.length}
                </span>
              )}
            </button>

            <a
              href="#collections"
              aria-label="Wishlist"
              className="hidden sm:inline-flex relative h-9 w-9 items-center justify-center text-[#EDE6DA] hover:text-[#D9B66B] transition-colors"
            >
              <Heart className="h-4 w-4 stroke-[1.6]" />
              {wishlist.length > 0 && (
                <span className="absolute right-0.5 top-1 h-2 w-2 rounded-full bg-[#D9B66B]" />
              )}
            </a>

            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label={user ? 'My account' : 'Sign in'}
              title={user ? profile?.displayName || 'Account' : 'Sign In'}
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center text-[#EDE6DA] hover:text-[#D9B66B] transition-colors cursor-pointer"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={profile?.displayName || 'Account'}
                  referrerPolicy="no-referrer"
                  className="h-6 w-6 rounded-full border border-[#D9B66B]/60 object-cover"
                />
              ) : (
                <User className="h-4 w-4 stroke-[1.6]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="relative inline-flex h-9 w-9 items-center justify-center text-[#EDE6DA] hover:text-[#D9B66B] transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-[18px] w-[18px] stroke-[1.6]" aria-hidden="true" />
              <span className="absolute -right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D4B36D] px-1 text-[9px] font-bold tabular-nums text-[#0D0B09]">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-[#FAF8F5] md:hidden shrink-0 cursor-pointer"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileOpen && (
          <nav
            className="border-t border-white/10 bg-[#120F0C] px-5 py-4 md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-11 items-center justify-between border-b border-white/10 text-sm font-medium text-[#FAF8F5]"
                >
                  <span>{link.label}</span>
                  <span className="text-xs text-[#D9B66B]">→</span>
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setAccountOpen(true);
                }}
                className="flex h-11 items-center justify-between border-b border-white/10 text-sm font-medium text-[#FAF8F5] cursor-pointer"
              >
                <span>{user ? `Account (${profile?.displayName?.split(' ')[0] || 'Signed In'})` : 'Sign In / Sign Up'}</span>
                <span className="text-xs text-[#D9B66B]">→</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setOrdersOpen(true);
                }}
                className="flex h-11 items-center justify-between border-b border-white/10 text-sm font-medium text-[#FAF8F5] cursor-pointer"
              >
                <span>Track Orders {orders.length > 0 ? `(${orders.length})` : ''}</span>
                <span className="text-xs text-[#D9B66B]">→</span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setAdminOpen(true);
                  }}
                  className="flex h-11 items-center justify-between border-b border-white/10 text-sm font-semibold text-[#D9B66B] cursor-pointer"
                >
                  <span>Store Order Console</span>
                  <span className="text-xs">→</span>
                </button>
              )}
              <a
                href={getWhatsAppUrl('Hello Mia She Luxury Perfumes, I would like to connect on WhatsApp.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 items-center justify-between text-sm font-semibold text-[#4ADE80]"
              >
                <span>WhatsApp ({WHATSAPP_DISPLAY})</span>
                <span className="text-xs">↗</span>
              </a>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
};
