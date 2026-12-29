import React, { useEffect, useState } from 'react';
import { MessageCircle, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  useStore,
  type OrderRecord,
  type OrderStatus,
  type PaymentStatus,
} from '../context/StoreContext';
import { formatPrice } from '../data/perfumes';

const ORDER_STATUSES: OrderStatus[] = [
  'Confirmed',
  'Packing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  'Pending',
  'Awaiting WhatsApp Confirmation',
  'Paid',
];

const cleanPhoneForWhatsApp = (raw: string) => {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
};

export const AdminOrdersModal: React.FC = () => {
  const { isAdmin } = useAuth();
  const { isAdminOpen, setAdminOpen, adminOrders, updateOrderTracking } = useStore();
  const [filter, setFilter] = useState<'All' | OrderStatus>('All');
  const [drafts, setDrafts] = useState<
    Record<
      string,
      {
        status: OrderStatus;
        paymentStatus: PaymentStatus;
        courierName: string;
        trackingCode: string;
        trackingNote: string;
      }
    >
  >({});
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (isAdminOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isAdminOpen]);

  if (!isAdminOpen || !isAdmin) return null;

  const getDraft = (order: OrderRecord) =>
    drafts[order.id] ?? {
      status: order.status,
      paymentStatus: order.paymentStatus,
      courierName: order.courierName,
      trackingCode: order.trackingCode,
      trackingNote: order.trackingNote,
    };

  const patchDraft = (order: OrderRecord, patch: Partial<ReturnType<typeof getDraft>>) => {
    setDrafts((prev) => ({
      ...prev,
      [order.id]: { ...getDraft(order), ...patch },
    }));
  };

  const handleSave = async (order: OrderRecord) => {
    const draft = getDraft(order);
    setSavingId(order.id);
    try {
      await updateOrderTracking(order, draft);
    } finally {
      setSavingId(null);
    }
  };

  const filtered = filter === 'All' ? adminOrders : adminOrders.filter((o) => o.status === filter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Store Owner Order Management"
      onClick={() => setAdminOpen(false)}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-[#FAF8F5] text-[#1C1814] shadow-2xl pb-safe sm:rounded-2xl sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center bg-white pt-2.5 pb-1 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[#D5CCC0]" />
        </div>

        <div className="flex items-center justify-between border-b border-[#E7DFD3] bg-white px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#9E792C]" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#1C1814]">
                Store Order Console
              </h2>
              <p className="text-xs text-[#665E54]">
                Update fulfillment, courier tracking, and message customers on WhatsApp
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAdminOpen(false)}
            aria-label="Close admin console"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCD4C7] text-[#1C1814] hover:border-[#17120E] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Status Filter Chips */}
        <div className="flex gap-2 overflow-x-auto border-b border-[#E7DFD3] bg-white px-5 py-3 no-scrollbar">
          {(['All', ...ORDER_STATUSES] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab
                  ? 'bg-[#17120E] text-[#FAF8F5]'
                  : 'border border-[#DCD4C7] text-[#574E45] hover:border-[#C9A45C]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Orders List */}
        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-5 space-y-4 sm:px-6">
          {filtered.length === 0 ? (
            <p className="py-16 text-center text-sm text-[#7D7265]">
              No orders in this status yet.
            </p>
          ) : (
            filtered.map((order) => {
              const draft = getDraft(order);
              const customerWa = cleanPhoneForWhatsApp(order.phone);
              const waMessage = `Hello ${order.customerName}, update for your Mia She order *${order.orderNumber}*: Status is now *${draft.status}*${draft.courierName ? ` via ${draft.courierName}` : ''}${draft.trackingCode ? ` (Tracking ID: ${draft.trackingCode})` : ''}.`;
              const formatMoney = (v: number) =>
                order.currency === 'USD' ? formatPrice(0, v, 'USD') : formatPrice(v, 0, 'INR');

              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#EAE3D8] bg-white p-4 sm:p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold tracking-[0.06em] text-[#1C1814] tabular-nums">
                        {order.orderNumber} · {order.createdAt}
                      </p>
                      <p className="mt-0.5 text-xs text-[#574E45]">
                        <strong>{order.customerName}</strong> · {order.phone} · {order.email}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7D7265]">
                        {order.address}, {order.city} {order.postalCode}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-[#1C1814] tabular-nums">
                        {formatMoney(order.total)}
                      </p>
                      <p className="text-[11px] text-[#7D7265]">
                        {order.itemsCount} item{order.itemsCount === 1 ? '' : 's'} ·{' '}
                        {order.paymentMethod === 'whatsapp-booking' ? 'WhatsApp Booking' : 'COD'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D7265]">
                        Order Status
                      </label>
                      <select
                        value={draft.status}
                        onChange={(e) => patchDraft(order, { status: e.target.value as OrderStatus })}
                        className="mt-1 h-9 w-full rounded-lg border border-[#DDD4C7] bg-[#FAF8F5] px-2.5 text-xs text-[#1C1814]"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D7265]">
                        Payment Status
                      </label>
                      <select
                        value={draft.paymentStatus}
                        onChange={(e) => patchDraft(order, { paymentStatus: e.target.value as PaymentStatus })}
                        className="mt-1 h-9 w-full rounded-lg border border-[#DDD4C7] bg-[#FAF8F5] px-2.5 text-xs text-[#1C1814]"
                      >
                        {PAYMENT_STATUSES.map((ps) => (
                          <option key={ps} value={ps}>
                            {ps}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D7265]">
                        Courier Partner
                      </label>
                      <input
                        value={draft.courierName}
                        onChange={(e) => patchDraft(order, { courierName: e.target.value })}
                        placeholder="BlueDart / Delhivery"
                        className="mt-1 h-9 w-full rounded-lg border border-[#DDD4C7] bg-[#FAF8F5] px-2.5 text-xs text-[#1C1814]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D7265]">
                        Tracking Code
                      </label>
                      <input
                        value={draft.trackingCode}
                        onChange={(e) => patchDraft(order, { trackingCode: e.target.value })}
                        placeholder="AWB123456789"
                        className="mt-1 h-9 w-full rounded-lg border border-[#DDD4C7] bg-[#FAF8F5] px-2.5 text-xs text-[#1C1814]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D7265]">
                      Customer Tracking Note
                    </label>
                    <input
                      value={draft.trackingNote}
                      onChange={(e) => patchDraft(order, { trackingNote: e.target.value })}
                      placeholder="Handcrafted & sealed for express pickup..."
                      className="mt-1 h-9 w-full rounded-lg border border-[#DDD4C7] bg-[#FAF8F5] px-3 text-xs text-[#1C1814]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2.5">
                    {customerWa.length >= 10 && (
                      <a
                        href={`https://wa.me/${customerWa}?text=${encodeURIComponent(waMessage)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#25D366]/65 bg-[#F4FBF6] px-4 text-xs font-semibold text-[#125B2E] hover:bg-[#E7F6EC]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                        <span>Notify on WhatsApp</span>
                      </a>
                    )}
                    <button
                      type="button"
                      disabled={savingId === order.id}
                      onClick={() => handleSave(order)}
                      className="inline-flex h-9 items-center rounded-full bg-[#17120E] px-5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#33261C] disabled:opacity-60 cursor-pointer"
                    >
                      {savingId === order.id ? 'Updating...' : 'Save Tracking Update'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
