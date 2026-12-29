import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Package,
  Search,
  Truck,
  X,
} from 'lucide-react';
import { formatPrice, getWhatsAppUrl } from '../data/perfumes';
import { useAuth } from '../context/AuthContext';
import {
  useStore,
  type OrderEventRecord,
  type OrderItemRecord,
  type OrderRecord,
  type OrderStatus,
} from '../context/StoreContext';

const TRACKING_STEPS: OrderStatus[] = [
  'Confirmed',
  'Packing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

const STATUS_STYLE: Record<OrderStatus, string> = {
  Confirmed: 'bg-[#F4EEE1] text-[#8A641A] border-[#C9A45C]/45',
  Packing: 'bg-[#F5EFE6] text-[#574E45] border-[#C9A45C]/40',
  Shipped: 'bg-[#E9F2F9] text-[#1D4E73] border-[#99C2E3]',
  'Out for Delivery': 'bg-[#FFF3E3] text-[#9A4E0B] border-[#F0C188]',
  Delivered: 'bg-[#EAF7EE] text-[#145C2E] border-[#8BD1A3]',
  Cancelled: 'bg-[#FCEEEE] text-[#9B1C1C] border-[#E7B5B5]',
};

export const OrdersModal: React.FC = () => {
  const { user, setAccountOpen } = useAuth();
  const {
    isOrdersOpen,
    setOrdersOpen,
    orders,
    ordersLoading,
    loadOrderDetails,
    cancelOrder,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [detailsMap, setDetailsMap] = useState<
    Record<string, { items: OrderItemRecord[]; events: OrderEventRecord[]; loading: boolean }>
  >({});
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (isOrdersOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOrdersOpen]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q)
    );
  }, [orders, searchQuery]);

  if (!isOrdersOpen) return null;

  const toggleExpand = async (order: OrderRecord) => {
    if (expandedId === order.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(order.id);
    setDetailsMap((prev) => ({
      ...prev,
      [order.id]: {
        items: prev[order.id]?.items ?? [],
        events: prev[order.id]?.events ?? [],
        loading: true,
      },
    }));
    try {
      const loaded = await loadOrderDetails(order.id, order.userId);
      setDetailsMap((prev) => ({
        ...prev,
        [order.id]: { ...loaded, loading: false },
      }));
    } catch {
      setDetailsMap((prev) => ({
        ...prev,
        [order.id]: { items: [], events: [], loading: false },
      }));
    }
  };

  const handleCancel = async (order: OrderRecord) => {
    setCancellingId(order.id);
    try {
      await cancelOrder(order.id);
      if (expandedId === order.id) {
        const loaded = await loadOrderDetails(order.id, order.userId);
        setDetailsMap((prev) => ({
          ...prev,
          [order.id]: { ...loaded, loading: false },
        }));
      }
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Order Tracking and History"
      onClick={() => setOrdersOpen(false)}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[#FAF8F5] text-[#1C1814] shadow-2xl pb-safe sm:rounded-2xl sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center bg-white pt-2.5 pb-1 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[#D5CCC0]" />
        </div>

        <div className="flex items-center justify-between border-b border-[#E7DFD3] bg-white px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#1C1814]">
              My Orders &amp; Tracking
            </h2>
            <p className="mt-0.5 text-xs text-[#665E54]">
              Real-time shipment progress synced directly to your account
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOrdersOpen(false)}
            aria-label="Close order tracker"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCD4C7] text-[#1C1814] hover:border-[#17120E] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {!user ? (
            <div className="py-12 text-center">
              <Package className="mx-auto h-10 w-10 text-[#C9A45C]" aria-hidden="true" />
              <p className="mt-4 font-serif text-2xl text-[#1C1814]">Sign in to track orders</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-[#665E54]">
                Log in to view your live order timeline, courier tracking ID, and order receipts from any device.
              </p>
              <div className="mt-6 flex flex-col items-center gap-2.5 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setOrdersOpen(false);
                    setAccountOpen(true);
                  }}
                  className="h-11 rounded-full bg-[#17120E] px-6 text-xs font-semibold text-[#FAF8F5] hover:bg-[#33261C] cursor-pointer"
                >
                  Sign In / Sign Up
                </button>
                <a
                  href={getWhatsAppUrl('Hello Mia She, I would like to track my perfume order via WhatsApp.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-[#25D366]/65 bg-[#F4FBF6] px-5 text-xs font-semibold text-[#125B2E] hover:bg-[#E7F6EC]"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" />
                  <span>Track on WhatsApp</span>
                </a>
              </div>
            </div>
          ) : ordersLoading ? (
            <p className="py-14 text-center text-sm text-[#665E54]">Loading your live orders...</p>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center">
              <Package className="mx-auto h-10 w-10 text-[#C9A45C]" aria-hidden="true" />
              <p className="mt-4 font-serif text-2xl text-[#1C1814]">No orders yet</p>
              <p className="mt-1.5 text-sm text-[#665E54]">
                Orders placed online or booked with your account appear here with live tracking updates.
              </p>
              <a
                href={getWhatsAppUrl('Hello Mia She, I would like to order a fragrance on WhatsApp.')}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[#25D366] px-5 text-xs font-semibold text-white hover:bg-[#1FB858]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Order on WhatsApp</span>
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Order Search */}
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#877C6F]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by Order ID (e.g. MS-2026-...)"
                  className="h-10 w-full rounded-full border border-[#DDD4C7] bg-white pl-9 pr-4 text-xs text-[#1C1814] placeholder-[#8E8478] focus:border-[#17120E] focus:outline-none"
                />
              </div>

              {filteredOrders.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#7D7265]">No matching orders found.</p>
              ) : (
                filteredOrders.map((order) => {
                  const isExpanded = expandedId === order.id;
                  const detail = detailsMap[order.id];
                  const activeIdx = TRACKING_STEPS.indexOf(order.status);
                  const formatMoney = (v: number) =>
                    order.currency === 'USD' ? formatPrice(0, v, 'USD') : formatPrice(v, 0, 'INR');

                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-[#EAE3D8] bg-white p-4 sm:p-5 transition-shadow hover:shadow-sm"
                    >
                      {/* Top Summary Row */}
                      <div className="flex flex-wrap items-start justify-between gap-2.5">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold tracking-[0.06em] text-[#1C1814] tabular-nums">
                              {order.orderNumber}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[order.status]}`}
                            >
                              {order.status}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-[#7D7265]">
                            {order.createdAt} · {order.itemsCount} item{order.itemsCount === 1 ? '' : 's'} ·{' '}
                            {order.paymentMethod === 'whatsapp-booking' ? 'WhatsApp Booking' : 'Cash on Delivery'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-[#1C1814] tabular-nums">
                            {formatMoney(order.total)}
                          </p>
                          <p className="text-[10px] text-[#8E8478]">{order.paymentStatus}</p>
                        </div>
                      </div>

                      {/* Live 5-Step Progress Tracker */}
                      {order.status !== 'Cancelled' && (
                        <div className="mt-4 pt-2">
                          <div className="flex items-center justify-between gap-1">
                            {TRACKING_STEPS.map((stepName, i) => {
                              const done = i <= activeIdx;
                              return (
                                <React.Fragment key={stepName}>
                                  <div className="flex flex-col items-center">
                                    <span
                                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                                        done
                                          ? 'bg-[#17120E] text-[#E5C878]'
                                          : 'bg-[#EFEAE2] text-[#9A9085]'
                                      }`}
                                    >
                                      {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                                    </span>
                                    <span
                                      className={`mt-1 text-center text-[9px] leading-tight sm:text-[10px] ${
                                        done ? 'font-semibold text-[#1C1814]' : 'text-[#8E8478]'
                                      }`}
                                    >
                                      {stepName === 'Out for Delivery' ? 'On Way' : stepName}
                                    </span>
                                  </div>
                                  {i < TRACKING_STEPS.length - 1 && (
                                    <span
                                      className={`-mt-4 h-0.5 flex-1 ${
                                        i < activeIdx ? 'bg-[#C9A45C]' : 'bg-[#EAE3D8]'
                                      }`}
                                      aria-hidden="true"
                                    />
                                  )}
                                </React.Fragment>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Courier Info Banner */}
                      {(order.courierName || order.trackingCode || order.trackingNote) && (
                        <div className="mt-4 rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-xs text-[#574E45]">
                          {(order.courierName || order.trackingCode) && (
                            <p className="flex items-center gap-1.5 font-semibold text-[#1C1814]">
                              <Truck className="h-3.5 w-3.5 text-[#9E792C]" aria-hidden="true" />
                              <span>
                                {order.courierName || 'Express Courier'}
                                {order.trackingCode ? ` · AWB: ${order.trackingCode}` : ''}
                              </span>
                            </p>
                          )}
                          {order.trackingNote && (
                            <p className={order.courierName || order.trackingCode ? 'mt-1' : ''}>
                              {order.trackingNote}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Action Row */}
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={getWhatsAppUrl(
                              `Hello Mia She, I want to check/confirm my order *${order.orderNumber}* (${order.status}, Total: ${formatMoney(order.total)}).`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#25D366]/65 bg-[#F4FBF6] px-3 text-[11px] font-semibold text-[#125B2E] hover:bg-[#E7F6EC]"
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                            <span>WhatsApp Help</span>
                          </a>

                          {order.status === 'Confirmed' && (
                            <button
                              type="button"
                              disabled={cancellingId === order.id}
                              onClick={() => handleCancel(order)}
                              className="inline-flex h-8 items-center rounded-full border border-[#E7B5B5] px-3 text-[11px] font-medium text-[#9B1C1C] hover:bg-[#FCEEEE] disabled:opacity-60 cursor-pointer"
                            >
                              {cancellingId === order.id ? 'Cancelling...' : 'Cancel Order'}
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleExpand(order)}
                          className="inline-flex h-8 items-center gap-1 text-xs font-medium text-[#1C1814] hover:text-[#9E792C] cursor-pointer"
                        >
                          <span>{isExpanded ? 'Hide Details' : 'Items & Timeline'}</span>
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      {/* Expanded Line Items & Chronological Timeline */}
                      {isExpanded && (
                        <div className="mt-4 space-y-4 border-t border-[#EAE3D8] pt-4 text-xs">
                          {detail?.loading ? (
                            <p className="text-[#7D7265]">Loading items &amp; tracking log...</p>
                          ) : (
                            <>
                              <div>
                                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9E792C]">
                                  Ordered Perfumes
                                </p>
                                <div className="space-y-1.5">
                                  {(detail?.items ?? []).map((it, idx) => (
                                    <div key={idx} className="flex justify-between text-[#4B443D]">
                                      <span>
                                        {it.name} ({it.volumeLabel}) × {it.quantity}
                                      </span>
                                      <span className="font-medium tabular-nums">
                                        {formatMoney(it.lineTotal)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                                <p className="mt-2.5 text-[11px] text-[#7D7265]">
                                  Delivering to: {order.customerName}, {order.address}, {order.city} {order.postalCode}
                                </p>
                              </div>

                              {(detail?.events ?? []).length > 0 && (
                                <div>
                                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9E792C]">
                                    Tracking Timeline
                                  </p>
                                  <div className="space-y-2 border-l border-[#C9A45C]/45 pl-3">
                                    {(detail?.events ?? []).map((ev, idx) => (
                                      <div key={idx}>
                                        <p className="font-semibold text-[#1C1814]">
                                          {ev.status}{' '}
                                          <span className="font-normal text-[#8E8478]">
                                            · {ev.createdAtLabel}
                                          </span>
                                        </p>
                                        <p className="text-[11px] text-[#574E45]">{ev.note}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
