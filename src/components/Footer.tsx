import React, { useState } from 'react';
import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { WHATSAPP_DISPLAY, getWhatsAppUrl } from '../data/perfumes';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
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

  const jumpCategory = (cat: 'Men' | 'Women' | 'Unisex' | 'Gift Sets' | 'Miniatures' | 'Luxury Collection') => {
    setActiveCategory(cat);
    document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer id="contact" className="w-full">
      {/* Dark Espresso Newsletter Strip (exact template match) */}
      <div className="bg-gradient-to-r from-[#1A130E] via-[#120D09] to-[#1A130E] py-10 md:py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 md:flex-row md:items-center md:px-10">
          <div>
            <h2 className="font-serif text-3xl font-medium text-[#FAF8F5] md:text-[34px]">
              Be the First to Know
            </h2>
            <p className="mt-1 text-sm text-[#CFC5B8]">
              Get exclusive offers, limited harvest launches, and fragrance notes straight to your inbox.
            </p>
          </div>

          {subscribed ? (
            <p className="rounded-full border border-[#C9A45C]/50 bg-[#C9A45C]/15 px-5 py-2.5 text-xs font-medium text-[#E5C878]">
              Thank you — you are on the Mia She Private List.
            </p>
          ) : (
            <form onSubmit={handleSubscribe} className="flex w-full max-w-md items-center gap-2 rounded-full bg-white p-1.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Email address"
                className="h-9 flex-1 bg-transparent px-4 text-xs text-[#1C1814] placeholder-[#8E8478] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#17120E] px-5 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#33261C] whitespace-nowrap cursor-pointer"
              >
                <span>Subscribe</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Crisp Ivory Multi-Column Footer */}
      <div className="border-t border-[#EAE3D8] bg-white py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 sm:grid-cols-2 lg:grid-cols-12 md:px-10">
          {/* Logo Column */}
          <div className="lg:col-span-4">
            <BrandMark variant="light" heightClass="h-16" />
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#665E54]">
              Hand-poured Eau de Parfum creations crafted with botanical absolutes, aged resins, and architectural glass.
            </p>
          </div>

          {/* Shop Column */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold text-[#1C1814]">Shop</p>
            <ul className="mt-4 space-y-2 text-xs text-[#665E54]">
              <li><button type="button" onClick={() => jumpCategory('Men')} className="hover:text-[#1C1814] cursor-pointer">Men&apos;s Perfumes</button></li>
              <li><button type="button" onClick={() => jumpCategory('Women')} className="hover:text-[#1C1814] cursor-pointer">Women&apos;s Perfumes</button></li>
              <li><button type="button" onClick={() => jumpCategory('Unisex')} className="hover:text-[#1C1814] cursor-pointer">Unisex</button></li>
              <li><button type="button" onClick={() => jumpCategory('Gift Sets')} className="hover:text-[#1C1814] cursor-pointer">Gift Sets</button></li>
              <li><button type="button" onClick={() => jumpCategory('Miniatures')} className="hover:text-[#1C1814] cursor-pointer">Miniatures</button></li>
              <li><button type="button" onClick={() => jumpCategory('Luxury Collection')} className="hover:text-[#1C1814] cursor-pointer">Luxury Collection</button></li>
            </ul>
          </div>

          {/* Help Column */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold text-[#1C1814]">Help</p>
            <ul className="mt-4 space-y-2 text-xs text-[#665E54]">
              <li>
                <button type="button" onClick={() => setOrdersOpen(true)} className="hover:text-[#1C1814] cursor-pointer">
                  Track Order {orders.length > 0 ? `(${orders.length})` : ''}
                </button>
              </li>
              <li><a href="#collections" className="hover:text-[#1C1814]">Shipping Policy</a></li>
              <li><a href="#find-scent" className="hover:text-[#1C1814]">Scent Consultation</a></li>
              <li>
                <a
                  href={getWhatsAppUrl('Hello Mia She, I need assistance with an order or fragrance recommendation.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1C1814]"
                >
                  Chat on WhatsApp
                </a>
              </li>
              <li><span className="text-[#8E8478]">Privilege Code: MIASHE10</span></li>
            </ul>
          </div>

          {/* Company Column */}
          <div className="lg:col-span-1">
            <p className="text-xs font-semibold text-[#1C1814]">Maison</p>
            <ul className="mt-4 space-y-2 text-xs text-[#665E54]">
              <li><a href="#scents" className="hover:text-[#1C1814]">3D Showcase</a></li>
              <li><a href="#story" className="hover:text-[#1C1814]">Our Story</a></li>
              <li><a href="#categories" className="hover:text-[#1C1814]">Categories</a></li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold text-[#1C1814]">Contact</p>
            <ul className="mt-4 space-y-2.5 text-xs text-[#665E54]">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9E792C]" aria-hidden="true" />
                <span>Mia She Atelier, Mumbai, India</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#9E792C]" aria-hidden="true" />
                <a
                  href={getWhatsAppUrl('Hello Mia She Luxury Perfumes, I would like to connect on WhatsApp.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#1C1814] hover:text-[#9E792C]"
                >
                  {WHATSAPP_DISPLAY} (WhatsApp)
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#9E792C]" aria-hidden="true" />
                <a href="mailto:miashiperfumes159@gmail.com" className="hover:text-[#1C1814]">
                  miashiperfumes159@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#9E792C]" aria-hidden="true" />
                <span>Mon – Sat: 10 AM – 7 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-[#EAE3D8] px-5 pt-6 text-[11px] text-[#7D7265] sm:flex-row md:px-10">
          <p>© {new Date().getFullYear()} Mia She Luxury Perfumes. All rights reserved.</p>
          <p>Handcrafted Extraits de Parfum</p>
        </div>
      </div>
    </footer>
  );
};
