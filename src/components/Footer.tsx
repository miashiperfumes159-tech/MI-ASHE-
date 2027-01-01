import React, { useState } from 'react';
import { Globe, Mail, Phone } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { WHATSAPP_DISPLAY, getWhatsAppUrl } from '../data/perfumes';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { setAccountOpen } = useAuth();
  const { setOrdersOpen, setActiveCategory, showToast, orders } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
    showToast('Welcome to the Mia She Private List');
  };

  const jumpCategory = (
    cat: 'All' | 'Men' | 'Women' | 'Unisex' | 'Gift Sets' | 'Miniatures' | 'Luxury Collection'
  ) => {
    setActiveCategory(cat);
    document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer id="contact" className="w-full bg-[#0B0908] text-[#D8CEBE]">
      <div className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-3">
            <BrandMark variant="dark" heightClass="h-24 md:h-28" showSubline />
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#B2A690]">
              Luxury fragrances crafted to inspire, enchant, and leave a lasting impression.
            </p>
            <div className="mt-4 space-y-2 text-xs text-[#C5BBA9]">
              <a
                href={getWhatsAppUrl('Hello Mia She Luxury Perfumes, I would like to connect on WhatsApp.')}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-[#D4B36D]"
              >
                <Phone className="h-3.5 w-3.5 text-[#D4B36D]" aria-hidden="true" />
                <span>{WHATSAPP_DISPLAY} (WhatsApp)</span>
              </a>
              <a
                href="mailto:miashiperfumes159@gmail.com"
                className="flex items-center gap-2 hover:text-[#D4B36D]"
              >
                <Mail className="h-3.5 w-3.5 text-[#D4B36D]" aria-hidden="true" />
                <span>miashiperfumes159@gmail.com</span>
              </a>
            </div>
          </div>

          {/* Shop Column */}
          <div className="lg:col-span-2">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FAF8F5]">
              Shop
            </p>
            <ul className="mt-4 space-y-2 text-xs text-[#A89E90]">
              <li><button type="button" onClick={() => jumpCategory('All')} className="hover:text-[#D9B66B] cursor-pointer">All Perfumes</button></li>
              <li><button type="button" onClick={() => jumpCategory('Women')} className="hover:text-[#D9B66B] cursor-pointer">Women</button></li>
              <li><button type="button" onClick={() => jumpCategory('Men')} className="hover:text-[#D9B66B] cursor-pointer">Men</button></li>
              <li><button type="button" onClick={() => jumpCategory('Unisex')} className="hover:text-[#D9B66B] cursor-pointer">Unisex</button></li>
              <li><button type="button" onClick={() => jumpCategory('Gift Sets')} className="hover:text-[#D9B66B] cursor-pointer">Gift Sets</button></li>
              <li><button type="button" onClick={() => jumpCategory('Miniatures')} className="hover:text-[#D9B66B] cursor-pointer">Miniatures</button></li>
              <li><button type="button" onClick={() => jumpCategory('Luxury Collection')} className="hover:text-[#D9B66B] cursor-pointer">Luxury Collection</button></li>
            </ul>
          </div>

          {/* Customer Service Column */}
          <div className="lg:col-span-2">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FAF8F5]">
              Customer Service
            </p>
            <ul className="mt-4 space-y-2 text-xs text-[#A89E90]">
              <li>
                <button type="button" onClick={() => setOrdersOpen(true)} className="hover:text-[#D9B66B] cursor-pointer">
                  Track Your Order {orders.length > 0 ? `(${orders.length})` : ''}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setAccountOpen(true)} className="hover:text-[#D9B66B] cursor-pointer">
                  My Account
                </button>
              </li>
              <li>
                <a
                  href={getWhatsAppUrl('Hello Mia She, I need assistance with an order or fragrance booking.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#D9B66B]"
                >
                  Order on WhatsApp
                </a>
              </li>
              <li><a href="#collections" className="hover:text-[#D9B66B]">Shipping &amp; Delivery</a></li>
              <li><a href="#find-scent" className="hover:text-[#D9B66B]">Scent Consultation</a></li>
            </ul>
          </div>

          {/* About Column */}
          <div className="lg:col-span-2">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FAF8F5]">
              About Us
            </p>
            <ul className="mt-4 space-y-2 text-xs text-[#A89E90]">
              <li><a href="#story" className="hover:text-[#D9B66B]">Our Story</a></li>
              <li><a href="#scents" className="hover:text-[#D9B66B]">3D Showcase</a></li>
              <li><a href="#campaign" className="hover:text-[#D9B66B]">Campaign Film</a></li>
              <li><span className="text-[#D9B66B]">Code: MIASHE10</span></li>
            </ul>
          </div>

          {/* Inline Newsletter Column */}
          <div className="lg:col-span-3">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FAF8F5]">
              Stay in the Scent
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#A89E90]">
              Subscribe to get exclusive offers, new arrivals &amp; limited releases.
            </p>

            {subscribed ? (
              <p className="mt-4 rounded-sm border border-[#D9B66B]/45 bg-[#D9B66B]/10 px-4 py-2.5 text-xs text-[#E5C878]">
                Thank you — you are on the Mia She list.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 flex overflow-hidden rounded-sm border border-white/15 bg-[#161310]">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address"
                  className="h-10 min-w-0 flex-1 bg-transparent px-3 text-xs text-[#FAF8F5] placeholder-[#8E8478] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 shrink-0 bg-[#D4B36D] px-4 text-[10px] font-bold tracking-[0.12em] uppercase text-[#110E0B] transition-colors hover:bg-[#E4C98C] cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Payment Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-[#8E8478] sm:flex-row">
          <p>© {new Date().getFullYear()} Mia She Luxury Perfumes. All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <span className="text-[10px] tracking-[0.1em] uppercase text-[#C5BBA9]">
              COD · UPI · WhatsApp Booking
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#C5BBA9]">
              <Globe className="h-3.5 w-3.5 text-[#D9B66B]" aria-hidden="true" />
              <span>Worldwide Shipping</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
