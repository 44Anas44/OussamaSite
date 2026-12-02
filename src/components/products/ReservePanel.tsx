import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StoreIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import { useCart } from '../../contexts/CartContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAddToCart } from '../../hooks/useAddToCart';
import type { LocationId, Product } from '../../types/clinic';
import { btn, cn, inputBase, inputErrorClass } from '../../utils/styles';

interface ReservePanelProps {
  product: Product;
  qty: number;
}

export function ReservePanel({ product, qty }: ReservePanelProps) {
  const { t } = useLanguage();
  const { content } = useSiteContent();
  const { locations } = content;
  const { setPickupLocation } = useCart();
  const addToCart = useAddToCart();
  const navigate = useNavigate();
  const [locationId, setLocationId] = useState<LocationId | ''>('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationId) {
      setError(t('product.reserveError'));
      return;
    }
    const available = product.stock[locationId] ?? 0;
    if (qty > available) {
      setError(t('product.reserveQtyError', { count: available }));
      return;
    }
    setError(null);
    setPickupLocation(locationId);
    addToCart(product, qty);
    navigate('/cart');
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-2xl bg-canvas p-5">
      <div className="flex items-start gap-3">
        <StoreIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-semibold text-ink">{t('product.reserveTitle')}</h2>
          <p className="mt-0.5 text-sm text-ink-soft">{t('product.reserveText')}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="reserve-location" className="sr-only">
            {t('product.pickupAt')}
          </label>
          <select
            id="reserve-location"
            value={locationId}
            onChange={(e) => {
              setLocationId(e.target.value as LocationId);
              setError(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'reserve-error' : undefined}
            className={cn(inputBase, 'h-11', error && inputErrorClass)}>
            
            <option value="">{t('product.pickupAt')}</option>
            {locations.map((l) =>
            <option key={l.id} value={l.id} disabled={(product.stock[l.id] ?? 0) <= 0}>
                {l.name}
                {(product.stock[l.id] ?? 0) <= 0 ? ` — ${t('stock.out')}` : ''}
              </option>
            )}
          </select>
        </div>
        <button type="submit" className={btn('secondary', 'md')}>
          {t('product.reserve')}
        </button>
      </div>
      {error &&
      <p id="reserve-error" className="mt-2 text-sm font-medium text-danger-700" role="alert">
          {error}
        </p>
      }
    </form>);

}
