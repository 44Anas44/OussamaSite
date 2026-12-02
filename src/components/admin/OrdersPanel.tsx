import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircleIcon,
  ChevronDownIcon,
  ClipboardListIcon,
  DownloadIcon,
  Loader2Icon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  RefreshCwIcon,
  SearchIcon,
  Trash2Icon
} from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { ApiError } from '../../data/contentApi';
import {
  deleteOrder,
  fetchOrders,
  updateOrderStatus,
  type Order,
  type OrderCounts,
  type OrderStatus
} from '../../data/ordersApi';
import { formatPrice } from '../../utils/format';
import { btn, cn, focusRing, inputBase } from '../../utils/styles';
import { EmptyNotice, PanelHeader } from './AdminUI';

const PAGE_SIZE = 25;
const STATUS_ORDER: OrderStatus[] = ['pending', 'ready', 'completed', 'cancelled'];

const STATUS_META: Record<OrderStatus, { label: string; badge: string; dot: string }> = {
  pending: { label: 'Pending', badge: 'border-amber-200 bg-amber-50 text-amber-800', dot: 'bg-amber-500' },
  ready: { label: 'Ready', badge: 'border-brand-200 bg-brand-50 text-brand-700', dot: 'bg-brand-500' },
  completed: {
    label: 'Completed',
    badge: 'border-success-600/20 bg-success-50 text-success-700',
    dot: 'bg-success-600'
  },
  cancelled: { label: 'Cancelled', badge: 'border-line bg-canvas text-ink-muted', dot: 'bg-ink-muted' }
};

const TABS: { id: OrderStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'All orders' },
  { id: 'pending', label: 'Pending' },
  { id: 'ready', label: 'Ready' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' }
];

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function csvCell(value: unknown): string {
  let text = value === null || value === undefined ? '' : String(value);
  // Prevent spreadsheet formula injection from customer-provided text.
  if (/^[=@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function downloadCsv(orders: Order[]): void {
  const header = [
    'Reference',
    'Placed',
    'Status',
    'Customer',
    'Email',
    'Phone',
    'Pickup',
    'Address',
    'Items',
    'Total (TND)',
    'Customer notes'
  ];
  const rows = orders.map((order) => [
    order.reference,
    formatDateTime(order.createdAt),
    STATUS_META[order.status]?.label ?? order.status,
    order.customer.name,
    order.customer.email,
    order.customer.phone,
    order.pickup.name,
    order.pickup.address,
    order.items.map((item) => `${item.qty} × ${item.name}`).join('; '),
    order.total,
    order.customer.notes
  ]);

  const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `lumen-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function OrdersPanel() {
  const { authenticated, remoteEnabled } = useSiteContent();
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<OrderCounts | null>(null);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setAppliedQuery(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const load = useCallback(
    async (offset = 0) => {
      if (!authenticated) return;
      if (offset === 0) setLoading(true);
      else setLoadingMore(true);
      setError(null);
      try {
        const page = await fetchOrders({
          status: filter,
          q: appliedQuery,
          limit: PAGE_SIZE,
          offset
        });
        setCounts(page.counts);
        setTotal(page.total);
        setOrders((previous) => (offset === 0 ? page.orders : [...previous, ...page.orders]));
      } catch (caught) {
        setError(
          caught instanceof ApiError && caught.status === 401
            ? 'Your admin session expired. Log out and log in again.'
            : caught instanceof Error
              ? caught.message
              : 'Orders could not be loaded.'
        );
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [authenticated, filter, appliedQuery]
  );

  useEffect(() => {
    setOrders([]);
    setExpanded(null);
    void load(0);
  }, [load]);

  const handleStatus = async (order: Order, status: OrderStatus) => {
    if (status === order.status) return;
    setBusyId(order.id);
    setError(null);
    try {
      await updateOrderStatus(order.id, status);
      await load(0);
      setExpanded(order.id);
    } catch (caught) {
      setError(
        caught instanceof ApiError && caught.status === 401
          ? 'Your admin session expired. Log out and log in again.'
          : caught instanceof Error
            ? caught.message
            : 'The order status could not be updated.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (order: Order) => {
    const confirmed = window.confirm(
      `Delete order ${order.reference}? This cannot be undone.`
    );
    if (!confirmed) return;
    setBusyId(order.id);
    setError(null);
    try {
      await deleteOrder(order.id);
      setExpanded(null);
      await load(0);
    } catch (caught) {
      setError(
        caught instanceof ApiError && caught.status === 401
          ? 'Your admin session expired. Log out and log in again.'
          : caught instanceof Error
            ? caught.message
            : 'The order could not be deleted.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    setError(null);
    try {
      const all: Order[] = [];
      let offset = 0;
      for (let page = 0; page < 10; page += 1) {
        const result = await fetchOrders({
          status: filter,
          q: appliedQuery,
          limit: 200,
          offset
        });
        all.push(...result.orders);
        offset += result.orders.length;
        if (all.length >= result.total || result.orders.length === 0) break;
      }
      if (all.length === 0) {
        setError('There are no orders to export in this view.');
        return;
      }
      downloadCsv(all);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The orders could not be exported.');
    } finally {
      setExporting(false);
    }
  };

  if (!remoteEnabled || !authenticated) {
    return (
      <div className="space-y-5">
        <PanelHeader
          title="Orders"
          description="Pickup orders placed on the public shop appear here once the backend is connected."
        />
        <EmptyNotice>
          {!remoteEnabled
            ? 'Orders require the Node API and MongoDB. Set VITE_API_URL to your API address and reload.'
            : 'Log in to the admin to view and manage orders. Orders are never stored in the browser.'}
        </EmptyNotice>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PanelHeader
        title="Orders"
        description="Update the status as you prepare each pickup order. Customer details are only visible to logged-in admins."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void load(0)}
              disabled={loading}
              className={cn(btn('secondary', 'sm'))}>
              <RefreshCwIcon className={cn('h-3.5 w-3.5', loading && 'animate-spin')} aria-hidden="true" />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => void handleExport()}
              disabled={exporting || total === 0}
              className={cn(btn('primary', 'sm'))}>
              {exporting ? (
                <Loader2Icon className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <DownloadIcon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Export CSV
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {TABS.map((tab) => {
          const count = counts ? counts[tab.id] : null;
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              aria-pressed={active}
              className={cn(
                'rounded-2xl border p-3 text-left transition-colors',
                focusRing,
                active
                  ? 'border-ink bg-ink text-white shadow-sm'
                  : 'border-line bg-white text-ink hover:border-brand-300'
              )}>
              <span className="block text-xl font-bold tabular-nums">
                {count === null ? '—' : count}
              </span>
              <span className={cn('mt-0.5 block text-xs', active ? 'text-white/70' : 'text-ink-muted')}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      <section className="rounded-2xl border border-line bg-white p-4 shadow-soft sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <SearchIcon
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search reference, name, email or phone"
              aria-label="Search orders"
              className={cn(inputBase, 'pl-9')}
            />
          </div>
          <p className="text-xs text-ink-muted">
            {loading && orders.length === 0
              ? 'Loading orders…'
              : `${orders.length} of ${total} order${total === 1 ? '' : 's'} shown`}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-danger-600/30 bg-danger-50 px-4 py-3 text-sm text-danger-800">
            <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        {loading && orders.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-ink-muted">
            <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading orders…
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-4">
            <EmptyNotice>
              {appliedQuery || filter !== 'all'
                ? 'No orders match this filter yet.'
                : 'No orders yet. Orders placed from the public shop will appear here.'}
            </EmptyNotice>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {orders.map((order) => {
              const meta = STATUS_META[order.status] ?? STATUS_META.pending;
              const open = expanded === order.id;
              const busy = busyId === order.id;
              return (
                <li key={order.id} className="py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setExpanded(open ? null : order.id)}
                          className={cn(
                            'rounded font-mono text-sm font-semibold text-ink hover:text-brand-700',
                            focusRing
                          )}>
                          {order.reference}
                        </button>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                            meta.badge
                          )}>
                          <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} aria-hidden="true" />
                          {meta.label}
                        </span>
                        <span className="text-xs text-ink-muted">{formatDateTime(order.createdAt)}</span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-ink">{order.customer.name}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                        <a href={`mailto:${order.customer.email}`} className="inline-flex items-center gap-1 hover:text-ink">
                          <MailIcon className="h-3 w-3" aria-hidden="true" />
                          {order.customer.email}
                        </a>
                        <a href={`tel:${order.customer.phone}`} className="inline-flex items-center gap-1 hover:text-ink">
                          <PhoneIcon className="h-3 w-3" aria-hidden="true" />
                          {order.customer.phone}
                        </a>
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
                        <MapPinIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {order.pickup.name} · {order.itemCount} item{order.itemCount === 1 ? '' : 's'}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <span className="mr-1 text-sm font-bold tabular-nums text-ink">
                        {formatPrice(order.total, 'en')}
                      </span>
                      <select
                        value={order.status}
                        onChange={(event) => void handleStatus(order, event.target.value as OrderStatus)}
                        disabled={busy}
                        aria-label={`Status for ${order.reference}`}
                        className={cn(inputBase, 'h-9 w-32 py-0 text-xs font-medium')}>
                        {STATUS_ORDER.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_META[status].label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setExpanded(open ? null : order.id)}
                        aria-expanded={open}
                        aria-label={open ? 'Hide order details' : 'Show order details'}
                        className={cn(
                          'grid h-9 w-9 place-items-center rounded-lg border border-line text-ink-muted transition-colors hover:border-brand-300 hover:text-ink',
                          focusRing
                        )}>
                        {busy ? (
                          <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <ChevronDownIcon
                            className={cn('h-4 w-4 transition-transform', open && 'rotate-180')}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </div>
                  </div>

                  {open && (
                    <div className="mt-4 rounded-2xl border border-line bg-canvas/60 p-4">
                      <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                            Items
                          </h3>
                          <ul className="mt-2 divide-y divide-line border-y border-line">
                            {order.items.map((item) => (
                              <li
                                key={item.productId}
                                className="flex items-center justify-between gap-3 py-2 text-sm">
                                <span className="min-w-0">
                                  <span className="font-medium text-ink">{item.name}</span>
                                  <span className="ml-1.5 text-ink-muted">× {item.qty}</span>
                                </span>
                                <span className="shrink-0 tabular-nums text-ink">
                                  {formatPrice(item.lineTotal, 'en')}
                                </span>
                              </li>
                            ))}
                          </ul>
                          <div className="flex justify-between pt-3 text-sm font-bold text-ink">
                            <span>Total to pay on pickup</span>
                            <span className="tabular-nums">{formatPrice(order.total, 'en')}</span>
                          </div>
                          <p className="mt-2 text-xs text-ink-muted">
                            Placed {formatDateTime(order.createdAt)} · Last updated{' '}
                            {formatDateTime(order.updatedAt)}
                          </p>
                        </div>

                        <div className="space-y-4 text-sm">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                              Pickup
                            </p>
                            <p className="mt-1 font-medium text-ink">{order.pickup.name}</p>
                            <p className="text-xs text-ink-muted">{order.pickup.address}</p>
                          </div>
                          {order.customer.notes && (
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                                Customer notes
                              </p>
                              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink-soft">
                                {order.customer.notes}
                              </p>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleDelete(order)}
                            disabled={busy}
                            className={cn(btn('danger', 'sm'), 'w-full')}>
                            <Trash2Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            Delete order
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {orders.length < total && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => void load(orders.length)}
              disabled={loadingMore}
              className={cn(btn('secondary', 'sm'))}>
              {loadingMore ? (
                <Loader2Icon className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <ClipboardListIcon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Load more orders
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
