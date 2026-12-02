import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import type { Product } from '../types/clinic';

export function useAddToCart() {
  const { addItem } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();

  return useCallback(
    (product: Product, qty = 1) => {
      addItem(product.id, qty);
      toast.success(t('toast.added', { name: product.name }), {
        action: { label: t('toast.viewCart'), onClick: () => navigate('/cart') }
      });
    },
    [addItem, t, navigate]
  );
}