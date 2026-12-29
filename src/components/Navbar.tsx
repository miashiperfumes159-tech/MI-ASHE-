import React, { useState } from 'react';
import { Menu, Package, ShieldCheck, ShoppingBag, User, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { WHATSAPP_DISPLAY, getWhatsAppUrl } from '../data/perfumes';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

const NAV_LINKS = [
  { href: '#top', label: 'Home' },
  { href: '#categories', label: 'Categories' },
  { href: '#collections', label: 'Shop' },
  { href: '#find-scent', label: 'Find Scent' },
  { href: '#story', label: 'Our Story' },
];

export const Navbar: React.FC = () => {
  const { user, profile, isAdmin, setAccountOpen } = useAuth();
  const { cartCount, setCartOpen, orders, setOrdersOpen, setAdminOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  return (
    <div className="fixed top-0 left-0 right-0 z-40 pt-safe">
      {/* Slim announcement strip (desktop/tablet only so mobile stays compact) */}
      {!bannerDismissed && (
        <div className="hidden h-8 items-center justify-center bg-[#14100C] px-4 text-[11px] font-medium tracking-[0.06em] text-[#F5EFE6] md:flex">
          <p className="truncate">
            Complimentary express shipping &amp; gold gift box above ₹4,999
            <span className="mx-2 text-[#C9A45C]" aria-hidden="true">·</span>
            <span className="text-[#E5C878]">Code: MIASHE10</span>
            <span className="mx-2 text-[#C9A45C]" aria-hidden="true">·</span>
            <a
              href={getWhatsAppUrl('Hello Mia She Luxury Perfumes, I would like assistance on WhatsApp.')}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F5EFE6] underline decoration-[#C9A45C]/70 underline-offset-2 hover:text-[#E5C878]"
            >
              WhatsApp: {WHATSAPP_DISPLAY}
            </a>
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="ml-3 text-[#B8AFA3] hover:text-white cursor-pointer shrink-0"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Clean ivory top bar — compact 52px Android app bar on mobile, spacious 72px on desktop */}
      <header className="border-b border-[#EAE3D9] bg-white">
        <div className="mx-auto flex h-[54px] max-w-7xl items-center justify-between gap-4 px-4 md:h-[72px] md:gap-8 md:px-10">
          {/* Zone 1: Brand Logo */}
          <a
            href="#top"
            className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A45C]"
            aria-label="Mia She Luxury Perfumes"
          >
            <BrandMark variant="light" heightClass="h-9 md:h-12" />
          </a>

          {/* Zone 2: 5 Single-line Nav Links */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group relative py-1 text-[13px] font-medium tracking-[0.02em] text-[#4B443D] transition-colors hover:text-[#1C1814] whitespace-nowrap shrink-0"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-[#1C1814] transition-all duration-200 group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* Zone 3: Account, Orders, Admin & Bag */}
          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                aria-label="Manage orders"
                title="Store Order Console"
                className="hidden lg:inline-flex h-10 items-center gap-1.5 rounded-full border border-[#C9A45C] bg-[#F4EEE1] px-3.5 text-xs font-semibold text-[#17120E] hover:bg-[#EAE0CB] whitespace-nowrap cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#9E792C]" />
                <span>Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setOrdersOpen(true)}
              aria-label="Track orders"
              title="My Orders & Tracking"
              className="hidden md:inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DCD4C8] px-3.5 text-xs font-medium text-[#1C1814] hover:border-[#17120E] whitespace-nowrap cursor-pointer"
            >
              <Package className="h-3.5 w-3.5 text-[#9E792C]" />
              <span>{orders.length > 0 ? `Orders (${orders.length})` : 'Track'}</span>
            </button>

            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label={user ? 'My account' : 'Sign in'}
              className="hidden sm:inline-flex h-10 items-center gap-2 rounded-full border border-[#DCD4C8] px-3.5 text-xs font-medium text-[#1C1814] hover:border-[#17120E] whitespace-nowrap cursor-pointer"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={profile?.displayName || 'Account'}
                  referrerPolicy="no-referrer"
                  className="h-5 w-5 rounded-full object-cover"
                />
              ) : (
                <User className="h-3.5 w-3.5 text-[#574E45]" />
              )}
              <span>{user ? (profile?.displayName?.split(' ')[0] || 'Account') : 'Sign In'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#17120E] px-4 md:px-5 text-xs font-medium tracking-[0.06em] text-[#FAF8F5] transition-colors hover:bg-[#33261C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">Bag ({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCD4C8] text-[#1C1814] md:hidden shrink-0 cursor-pointer"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <nav
            className="border-t border-[#EAE3D9] bg-[#FAF8F5] px-5 py-4 md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-11 items-center justify-between border-b border-[#EAE3D9] text-sm font-medium text-[#1C1814] last:border-b-0"
                >
                  <span>{link.label}</span>
                  <span className="text-xs text-[#9E792C]">→</span>
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setAccountOpen(true);
                }}
                className="flex h-11 items-center justify-between border-b border-[#EAE3D9] text-sm font-medium text-[#1C1814] cursor-pointer"
              >
                <span>{user ? `Account (${profile?.displayName?.split(' ')[0] || 'Signed In'})` : 'Sign In / Sign Up'}</span>
                <span className="text-xs text-[#9E792C]">→</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setOrdersOpen(true);
                }}
                className="flex h-11 items-center justify-between border-b border-[#EAE3D9] text-sm font-medium text-[#1C1814] cursor-pointer"
              >
                <span>Track Orders {orders.length > 0 ? `(${orders.length})` : ''}</span>
                <span className="text-xs text-[#9E792C]">→</span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setAdminOpen(true);
                  }}
                  className="flex h-11 items-center justify-between border-b border-[#EAE3D9] text-sm font-semibold text-[#9E792C] cursor-pointer"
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
                className="flex h-11 items-center justify-between text-sm font-semibold text-[#125B2E]"
              >
                <span>WhatsApp ({WHATSAPP_DISPLAY})</span>
                <span className="text-xs text-[#25D366]">↗</span>
              </a>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
};
