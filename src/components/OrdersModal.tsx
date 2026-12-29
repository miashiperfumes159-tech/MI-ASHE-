import React from 'react';
import { Package, X } from 'lucide-react';
import { formatPrice } from '../data/perfumes';
import { useStore } from '../context/StoreContext';

export const OrdersModal: React.FC = () => {
  const { isOrdersOpen, setOrdersOpen, orders } = useStore();

  if (!isOrdersOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Order History"
      onClick={() => setOrdersOpen(false)}
    >
      <div
        className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#EAE3D8] bg-[#FAF8F5] pb-safe shadow-2xl sm:rounded-2xl sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center bg-white pt-2.5 pb-1 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[#D5CCC0]" />
        </div>
        <div className="flex items-center justify-between border-b border-[#EAE3D8] bg-white px-5 py-4 sm:px-6">
          <h2 className="font-serif text-2xl font-medium text-[#1C1814]">Your Order History</h2>
          <button
            type="button"
            onClick={() => setOrdersOpen(false)}
            aria-label="Close order history"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCD4C7] text-[#1C1814] hover:border-[#17120E] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="custom-scrollbar flex-1 overflow-y-auto p-6">
          {orders.length === 0 ? (
            <div className="py-12 text-center">
              <Package className="mx-auto h-9 w-9 text-[#C9A45C]" aria-hidden="true" />
              <p className="mt-3 font-serif text-2xl text-[#1C1814]">No orders yet</p>
              <p className="mt-1.5 text-sm text-[#665E54]">
                Orders placed in this storefront preview appear here with itemized receipts.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const money = (v: number) =>
                  order.currency === 'USD' ? formatPrice(0, v, 'USD') : formatPrice(v, 0, 'INR');
                return (
                  <div key={order.id} className="rounded-xl border border-[#EAE3D8] bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0EAE0] pb-3">
                      <div>
                        <p className="font-sans text-sm font-bold tabular-nums text-[#1C1814]">
                          {order.id}
                        </p>
                        <p className="text-xs text-[#7D7265]">
                          {order.createdAt} · {order.city} · {order.paymentMethod === 'cod-preview' ? 'Cash on Delivery (Preview)' : 'Online Payment (Preview)'}
                        </p>
                      </div>
                      <span className="text-xs font-semibold tracking-[0.1em] text-[#9E792C] uppercase">
                        {order.status}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs text-[#574E45]">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {item.name} ({item.volumeLabel}) × {item.quantity}
                          </span>
                          <span className="tabular-nums font-medium">{money(item.unitPrice * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex justify-between border-t border-[#F0EAE0] pt-3 text-sm font-bold text-[#1C1814]">
                      <span>Total</span>
                      <span className="tabular-nums">{money(order.total)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
