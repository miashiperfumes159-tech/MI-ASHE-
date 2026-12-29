/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { ScrollShowcase } from './components/ScrollShowcase';
import { CategoryStrip } from './components/CategoryStrip';
import { CollectionSection } from './components/CollectionSection';
import { SplitBanners } from './components/SplitBanners';
import { CampaignBanner } from './components/CampaignBanner';
import { AtelierSection } from './components/AtelierSection';
import { ScentFinder } from './components/ScentFinder';
import { TestimonialsSection } from './components/TestimonialsSection';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { OrdersModal } from './components/OrdersModal';
import { AccountModal } from './components/AccountModal';
import { AdminOrdersModal } from './components/AdminOrdersModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { WhatsAppButton } from './components/WhatsAppButton';

const ToastBanner: React.FC = () => {
  const { toast } = useStore();
  if (!toast) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#17120E] px-5 py-2.5 text-xs font-medium tracking-[0.04em] text-[#FAF8F5] shadow-xl whitespace-nowrap md:bottom-6"
    >
      {toast}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StoreProvider>
          <div id="top" className="min-h-screen bg-[#FAF8F5] pb-[60px] text-[#1C1814] md:pb-0">
            <Navbar />
            <main>
              <ScrollShowcase />
              <CategoryStrip />
              <CollectionSection />
              <SplitBanners />
              <CampaignBanner />
              <AtelierSection />
              <ScentFinder />
              <TestimonialsSection />
            </main>
            <Footer />
            <MobileBottomNav />
            <WhatsAppButton />
            <ProductDetailModal />
            <CartDrawer />
            <OrdersModal />
            <AccountModal />
            <AdminOrdersModal />
            <ToastBanner />
          </div>
        </StoreProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
