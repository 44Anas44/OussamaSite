import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheckIcon, ShoppingBagIcon, Trash2Icon, TriangleAlertIcon } from 'lucide-react';
import { ProductVisual } from '../components/products/ProductVisual';
import { EmptyState } from '../components/ui/EmptyState';
import { QuantitySelector } from '../components/ui/QuantitySelector';
import { useSiteContent } from '../contexts/SiteContentContext';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import { getCategoryLabel } from '../data/siteContent';
import { ApiError } from '../data/contentApi';
import { createOrder } from '../data/ordersApi';
import { formatPrice } from '../utils/format';
import { getProductById } from '../utils/products';
import type { Product } from '../types/clinic';
import { btn, cn, container, focusRing, inputBase } from '../utils/styles';

interface ConfirmedOrder {
  reference: string;
  locationName: string;
  total: number;
}

interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
  notes: string;
}

const EMPTY_CUSTOMER: CustomerDetails = { name: '', email: '', phone: '', notes: '' };

export function Cart() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { locations, productCategories } = content;
  const { items, subtotal, count, updateQty, removeItem, clear, pickupLocation, setPickupLocation } = useCart();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);
  const [customer, setCustomer] = useState<CustomerDetails>(EMPTY_CUSTOMER);

  const updateCustomer = (field: keyof CustomerDetails, value: string) => {
    setCustomer((previous) => ({ ...previous, [field]: value }));
    if (error) setError(null);
  };

  const lines = items.
  map((i) => ({ ...i, product: getProductById(i.productId) })).
  filter((l): l is {productId: string;qty: number;product: Product;} => Boolean(l.product));

  const pickup = locations.find((l) => l.id === pickupLocation);
  const hasStockIssue = Boolean(pickupLocation) && lines.some((l) => pickupLocation && (l.product.stock[pickupLocation] ?? 0) < l.qty);

  const handleReserve = async () => {
    if (!pickupLocation || !pickup) {
      setError(t('cart.pickupError'));
      return;
    }
    if (hasStockIssue) {
      setError(t('cart.stockError'));
      return;
    }
    const name = customer.name.trim();
    const email = customer.email.trim();
    const phone = customer.phone.trim();
    if (
      name.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      phone.replace(/\D/g, '').length < 5
    ) {
      setError(t('cart.detailsError'));
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const order = await createOrder({
        customer: { name, email, phone, notes: customer.notes.trim() },
        pickupLocationId: pickupLocation,
        items: lines.map(({ product, qty }) => ({ productId: product.id, qty })),
        language: lang
      });
      setConfirmed({ reference: order.reference, locationName: order.pickup.name, total: order.total });
      clear();
      setCustomer(EMPTY_CUSTOMER);
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(
          caught.status === 409
            ? t('cart.stockError')
            : caught.status === 503
              ? t('cart.orderUnavailable')
              : caught.status === 400
                ? t('cart.detailsError')
                : caught.message
        );
      } else {
        setError(t('cart.orderUnavailable'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className={cn(container, 'py-16 md:py-24')}>
        <div className="mx-auto max-w-xl text-center" role="status">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success-50 text-success-700">
            <CircleCheckIcon className="h-8 w-8" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-3xl font-bold tracking-tight text-ink">{t('cart.successTitle')}</h1>
          <p className="mt-3 text-ink-soft">
            {t('cart.successText', { location: confirmed.locationName, total: formatPrice(confirmed.total, lang) })}
          </p>
          <p className="mt-6 inline-flex rounded-xl bg-canvas px-5 py-3 font-mono text-lg font-semibold tracking-wider text-ink">
            {confirmed.reference}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/products" className={btn('primary', 'md')}>
              {t('cart.continue')}
            </Link>
            <Link to="/book" className={btn('secondary', 'md')}>
              {t('cta.book')}
            </Link>
          </div>
        </div>
      </div>);

  }

  return (
    <div className="bg-white">
      <div className={cn(container, 'py-10 md:py-14')}>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{t('cart.title')}</h1>

        {lines.length === 0 ?
        <div className="mt-8">
            <EmptyState
            icon={ShoppingBagIcon}
            title={t('cart.emptyTitle')}
            description={t('cart.emptyText')}
            action={
            <Link to="/products" className={btn('primary', 'md')}>
                  {t('hero.ctaProducts')}
                </Link>
            } />
          
          </div> :

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
            <section aria-labelledby="cart-items-title">
              <h2 id="cart-items-title" className="sr-only">
                {t('cart.itemsHeading')}
              </h2>
              <ul className="divide-y divide-line border-y border-line">
                {lines.map(({ product, qty }) => {
                const atPickup = pickupLocation ? (product.stock[pickupLocation] ?? 0) : null;
                return (
                  <li key={product.id} className="flex gap-4 py-5 sm:gap-6">
                      <Link to={`/products/${product.id}`} className={cn('shrink-0 rounded-xl', focusRing)} tabIndex={-1} aria-hidden="true">
                        <ProductVisual product={product} className="h-20 w-20 rounded-xl sm:h-24 sm:w-24" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-xs text-ink-muted">{getCategoryLabel(productCategories, product.category, lang)}</p>
                          <Link
                          to={`/products/${product.id}`}
                          className={cn('mt-0.5 block rounded font-semibold text-ink hover:text-brand-700', focusRing)}>
                          
                            {product.name}
                          </Link>
                          <p className="mt-1 text-sm text-ink-soft">{formatPrice(product.price, lang)}</p>
                          {atPickup !== null && pickup && atPickup < qty &&
                        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-warning-700">
                              <TriangleAlertIcon className="h-3.5 w-3.5" aria-hidden="true" />
                              {atPickup === 0 ?
                          t('cart.unavailableAt', { location: pickup.name }) :
                          t('cart.limited', { count: atPickup, location: pickup.name })}
                            </p>
                        }
                        </div>
                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                          <QuantitySelector
                          size="sm"
                          value={qty}
                          onChange={(v) => updateQty(product.id, v)}
                          label={`${t('qty.label')} — ${product.name}`} />
                        
                          <div className="flex items-center gap-3">
                            <p className="text-sm font-bold tabular-nums text-ink">{formatPrice(product.price * qty, lang)}</p>
                            <button
                            type="button"
                            onClick={() => removeItem(product.id)}
                            aria-label={t('cart.remove', { name: product.name })}
                            className={cn(
                              'grid h-8 w-8 place-items-center rounded-full text-ink-muted transition-colors duration-150 hover:bg-danger-50 hover:text-danger-700',
                              focusRing
                            )}>
                            
                              <Trash2Icon className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>);

              })}
              </ul>
              <Link to="/products" className={cn('mt-6 inline-flex rounded text-sm font-semibold text-brand-700 hover:underline', focusRing)}>
                ← {t('cart.continue')}
              </Link>
            </section>

            <aside aria-labelledby="summary-title" className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl border border-line bg-white p-6 shadow-soft">
                <h2 id="summary-title" className="text-lg font-semibold text-ink">
                  {t('cart.summary')}
                </h2>

                <fieldset className="mt-5">
                  <legend className="text-sm font-semibold text-ink">{t('cart.pickupLocation')}</legend>
                  <div className="mt-3 space-y-2">
                    {locations.map((l) =>
                  <label
                    key={l.id}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors duration-150',
                      pickupLocation === l.id ? 'border-brand-600 bg-brand-50' : 'border-line hover:border-brand-300'
                    )}>
                    
                        <input
                      type="radio"
                      name="pickup"
                      value={l.id}
                      checked={pickupLocation === l.id}
                      onChange={() => {
                        setPickupLocation(l.id);
                        setError(null);
                      }}
                      className="mt-1 h-4 w-4 accent-brand-600" />
                    
                        <span className="text-sm">
                          <span className="block font-medium text-ink">{l.name}</span>
                          <span className="block text-ink-muted">{l.address}</span>
                        </span>
                      </label>
                  )}
                  </div>
                </fieldset>

                <fieldset className="mt-6 border-t border-line pt-5">
                  <legend className="text-sm font-semibold text-ink">{t('cart.details')}</legend>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{t('cart.detailsText')}</p>
                  <div className="mt-3 space-y-3">
                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                        {t('cart.name')}
                      </span>
                      <input
                        type="text"
                        value={customer.name}
                        onChange={(event) => updateCustomer('name', event.target.value)}
                        autoComplete="name"
                        maxLength={120}
                        className={inputBase}
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                        {t('cart.email')}
                      </span>
                      <input
                        type="email"
                        value={customer.email}
                        onChange={(event) => updateCustomer('email', event.target.value)}
                        autoComplete="email"
                        maxLength={160}
                        className={inputBase}
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                        {t('cart.phone')}
                      </span>
                      <input
                        type="tel"
                        value={customer.phone}
                        onChange={(event) => updateCustomer('phone', event.target.value)}
                        autoComplete="tel"
                        maxLength={40}
                        className={inputBase}
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                        {t('cart.notes')}
                      </span>
                      <textarea
                        value={customer.notes}
                        onChange={(event) => updateCustomer('notes', event.target.value)}
                        rows={2}
                        maxLength={1000}
                        placeholder={t('cart.notesPlaceholder')}
                        className={cn(inputBase, 'resize-y leading-relaxed')}
                      />
                    </label>
                  </div>
                </fieldset>

                <dl className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
                  <div className="flex justify-between text-ink-soft">
                    <dt>{t('cart.itemCount', { count })}</dt>
                    <dd className="tabular-nums">{formatPrice(subtotal, lang)}</dd>
                  </div>
                  <div className="flex justify-between text-ink-soft">
                    <dt>{t('cart.pickupFee')}</dt>
                    <dd>{t('cart.free')}</dd>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-bold text-ink">
                    <dt>{t('cart.subtotal')}</dt>
                    <dd className="tabular-nums">{formatPrice(subtotal, lang)}</dd>
                  </div>
                </dl>

                {error &&
              <p className="mt-4 rounded-xl bg-danger-50 px-3 py-2 text-sm font-medium text-danger-700" role="alert">
                    {error}
                  </p>
              }

                <button
                type="button"
                onClick={handleReserve}
                disabled={submitting}
                className={cn(btn('primary', 'lg'), 'mt-5 w-full')}>
                
                  {submitting ? t('cart.reserving') : t('cart.reserve')}
                </button>
                <p className="mt-3 text-center text-xs text-ink-muted">{t('cart.payAtPickup')}</p>
              </div>
            </aside>
          </div>
        }
      </div>
    </div>);

}