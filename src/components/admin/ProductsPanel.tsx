import { useMemo, useState } from 'react';
import { PlusIcon, SearchIcon, StarIcon, Trash2Icon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import type { CategoryOption, Product, ProductIconKey, ProductReview, ProductSpec } from '../../types/clinic';
import { btn, cn, focusRing, inputBase } from '../../utils/styles';
import { removeAt, replaceAt, todayIso, uniqueId } from './adminUtils';
import {
  CheckboxRow,
  EmptyNotice,
  ImageListField,
  ItemCard,
  NumberField,
  PanelHeader,
  SelectField,
  StringListField,
  SubSection,
  TextAreaField,
  TextField
} from './AdminUI';

const iconOptions: { value: ProductIconKey; label: string }[] = [
  { value: 'thermometer', label: 'Thermometer' },
  { value: 'gauge', label: 'Gauge' },
  { value: 'heartPulse', label: 'Heart pulse' },
  { value: 'pill', label: 'Pill' },
  { value: 'sun', label: 'Sun' },
  { value: 'droplet', label: 'Droplet' },
  { value: 'briefcase', label: 'Medical briefcase' },
  { value: 'bandage', label: 'Bandage' },
  { value: 'footprints', label: 'Footprints' },
  { value: 'hand', label: 'Hand' },
  { value: 'droplets', label: 'Droplets' }
];

export function ProductsPanel() {
  const { content, setContent } = useSiteContent();
  const { products, productCategories, locations } = content;
  const [query, setQuery] = useState('');

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((product) =>
      [product.name, product.category, product.short].some((value) => value.toLowerCase().includes(q))
    );
  }, [products, query]);

  const updateProduct = (index: number, patch: Partial<Product>) =>
    setContent((previous) => ({
      ...previous,
      products: replaceAt(previous.products, index, { ...previous.products[index], ...patch })
    }));

  const addProduct = () =>
    setContent((previous) => {
      const id = uniqueId('product', previous.products.map((product) => product.id));
      const product: Product = {
        id,
        name: 'New product',
        category: previous.productCategories[0]?.id ?? '',
        price: 0,
        rating: 0,
        reviewCount: 0,
        popularity: 50,
        addedAt: todayIso(),
        short: '',
        description: '',
        specs: [],
        usage: '',
        warnings: [],
        stock: Object.fromEntries(previous.locations.map((location) => [location.id, 0])),
        icon: 'pill',
        images: [],
        reviews: []
      };
      return { ...previous, products: [product, ...previous.products] };
    });

  const removeProduct = (index: number) => {
    const product = products[index];
    if (!product) return;
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;
    setContent((previous) => {
      const removed = previous.products[index];
      return {
        ...previous,
        products: removeAt(previous.products, index),
        featuredProductIds: previous.featuredProductIds.filter((id) => id !== removed.id)
      };
    });
  };

  const toggleFeatured = (productId: string, checked: boolean) =>
    setContent((previous) => ({
      ...previous,
      featuredProductIds: checked
        ? [...previous.featuredProductIds, productId]
        : previous.featuredProductIds.filter((id) => id !== productId)
    }));

  const updateCategory = (index: number, patch: Partial<CategoryOption>) =>
    setContent((previous) => ({
      ...previous,
      productCategories: replaceAt(previous.productCategories, index, {
        ...previous.productCategories[index],
        ...patch
      })
    }));

  const addCategory = () =>
    setContent((previous) => {
      const label = 'New category';
      return {
        ...previous,
        productCategories: [
          ...previous.productCategories,
          {
            id: uniqueId(label, previous.productCategories.map((category) => category.id)),
            label,
            labelFr: ''
          }
        ]
      };
    });

  const removeCategory = (index: number) => {
    const category = productCategories[index];
    if (!category) return;
    if (productCategories.length === 1) {
      window.alert('Keep at least one product category.');
      return;
    }
    const inUse = products.some((product) => product.category === category.id);
    if (inUse && !window.confirm(`Products in “${category.label}” will be moved to another category. Continue?`)) {
      return;
    }
    setContent((previous) => {
      const remaining = previous.productCategories.filter((_, i) => i !== index);
      const fallback = remaining[0]?.id ?? '';
      return {
        ...previous,
        productCategories: remaining,
        products: previous.products.map((product) =>
          product.category === category.id ? { ...product, category: fallback } : product
        )
      };
    });
  };

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Products"
        description="The shop catalogue, its categories, pricing and stock at each location."
        action={
          <button type="button" onClick={addProduct} className={btn('primary', 'md')}>
            <PlusIcon className="h-4 w-4" aria-hidden="true" />
            Add product
          </button>
        }
      />

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-ink">Categories</h3>
            <p className="mt-1 text-xs text-ink-muted">Used by the catalogue filters and product labels.</p>
          </div>
          <button type="button" onClick={addCategory} className={btn('secondary', 'sm')}>
            <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Add category
          </button>
        </div>
        <div className="mt-4 space-y-2">
          {productCategories.map((category, index) => (
            <div
              key={category.id}
              className="grid gap-3 rounded-xl border border-line bg-canvas/50 p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <TextField label="Label (EN)" value={category.label} onChange={(label) => updateCategory(index, { label })} />
              <TextField
                label="Label (FR)"
                value={category.labelFr ?? ''}
                onChange={(labelFr) => updateCategory(index, { labelFr })}
              />
              <button
                type="button"
                onClick={() => removeCategory(index)}
                aria-label={`Delete ${category.label}`}
                className={cn(
                  'mb-0.5 grid h-10 w-10 place-items-center rounded-lg border border-line text-ink-muted hover:bg-danger-50 hover:text-danger-700',
                  focusRing
                )}>
                <Trash2Icon className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="relative">
        <SearchIcon
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products…"
          aria-label="Search products"
          className={cn(inputBase, 'pl-10')}
        />
      </div>

      {products.length === 0 && <EmptyNotice>No products yet. Add the first item to the shop.</EmptyNotice>}
      {products.length > 0 && visibleProducts.length === 0 && (
        <EmptyNotice>No products match “{query}”.</EmptyNotice>
      )}

      <div className="space-y-3">
        {visibleProducts.map((product) => {
          const index = products.findIndex((item) => item.id === product.id);
          const featured = content.featuredProductIds.includes(product.id);
          return (
            <ItemCard
              key={product.id}
              title={product.name}
              subtitle={product.short}
              badge={`${product.price.toFixed(2)} €${featured ? ' · Featured' : ''}`}
              onRemove={() => removeProduct(index)}
              removeLabel={`Delete ${product.name}`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Name" value={product.name} onChange={(name) => updateProduct(index, { name })} />
                <SelectField
                  label="Category"
                  value={product.category}
                  onChange={(category) => updateProduct(index, { category })}
                  options={productCategories.map((category) => ({
                    value: category.id,
                    label: category.label
                  }))}
                />
                <TextField label="Short description" value={product.short} onChange={(short) => updateProduct(index, { short })} className="sm:col-span-2" />
                <TextAreaField
                  label="Full description"
                  value={product.description}
                  onChange={(description) => updateProduct(index, { description })}
                  rows={3}
                  className="sm:col-span-2"
                />
                <NumberField
                  label="Price (€)"
                  value={product.price}
                  onChange={(price) => updateProduct(index, { price })}
                  min={0}
                  step={0.5}
                />
                <NumberField
                  label="Popularity (0–100)"
                  value={product.popularity}
                  onChange={(popularity) => updateProduct(index, { popularity })}
                  min={0}
                  max={100}
                />
                <NumberField
                  label="Rating"
                  value={product.rating}
                  onChange={(rating) => updateProduct(index, { rating })}
                  min={0}
                  max={5}
                  step={0.1}
                />
                <NumberField
                  label="Review count"
                  value={product.reviewCount}
                  onChange={(reviewCount) => updateProduct(index, { reviewCount })}
                  min={0}
                />
                <TextField
                  label="Added on"
                  type="date"
                  value={product.addedAt}
                  onChange={(addedAt) => updateProduct(index, { addedAt })}
                />
                <SelectField
                  label="Visual icon"
                  value={product.icon}
                  onChange={(icon) => updateProduct(index, { icon: icon as ProductIconKey })}
                  options={iconOptions}
                />
                <TextAreaField
                  label="How to use"
                  value={product.usage}
                  onChange={(usage) => updateProduct(index, { usage })}
                  rows={2}
                  className="sm:col-span-2"
                />
              </div>

              <ImageListField
                label="Product images"
                values={product.images ?? []}
                onChange={(images) => updateProduct(index, { images })}
                hint="The first image is used on cards and in the cart. Upload several for the product gallery. Images are compressed automatically; use URLs for large catalogues."
              />

              <CheckboxRow
                label="Show on the home page"
                checked={featured}
                onChange={(checked) => toggleFeatured(product.id, checked)}
                hint="Featured products appear in the “Featured products” section."
              />

              <SubSection title="Stock by location">
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {locations.map((location) => (
                    <NumberField
                      key={location.id}
                      label={location.name}
                      value={product.stock[location.id] ?? 0}
                      onChange={(value) =>
                        updateProduct(index, { stock: { ...product.stock, [location.id]: value } })
                      }
                      min={0}
                    />
                  ))}
                  {locations.length === 0 && (
                    <p className="text-xs text-ink-muted">Add a location first to manage stock.</p>
                  )}
                </div>
              </SubSection>

              <SubSection title="Specifications">
                <div className="space-y-2">
                  {product.specs.map((spec, specIndex) => (
                    <div key={`${product.id}-spec-${specIndex}`} className="flex flex-col gap-2 sm:flex-row sm:items-end">
                      <TextField
                        label="Label"
                        value={spec.label}
                        onChange={(label) => {
                          const next = replaceAt(product.specs, specIndex, { ...spec, label } as ProductSpec);
                          updateProduct(index, { specs: next });
                        }}
                        className="flex-1"
                      />
                      <TextField
                        label="Value"
                        value={spec.value}
                        onChange={(value) => {
                          const next = replaceAt(product.specs, specIndex, { ...spec, value } as ProductSpec);
                          updateProduct(index, { specs: next });
                        }}
                        className="flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => updateProduct(index, { specs: removeAt(product.specs, specIndex) })}
                        className={cn(btn('ghost', 'sm'), 'mb-0.5 shrink-0 text-danger-700')}>
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => updateProduct(index, { specs: [...product.specs, { label: '', value: '' }] })}
                  className={cn(btn('secondary', 'sm'), 'mt-3')}>
                  <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  Add specification
                </button>
              </SubSection>

              <StringListField
                label="Warnings"
                values={product.warnings}
                onChange={(warnings) => updateProduct(index, { warnings })}
                placeholder="e.g. For external use only."
              />

              <SubSection title="Customer reviews">
                <div className="space-y-3">
                  {product.reviews.map((review, reviewIndex) => (
                    <div key={`${product.id}-review-${reviewIndex}`} className="rounded-xl border border-line bg-white p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex items-center gap-1 text-xs font-semibold text-ink-muted">
                          <StarIcon className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                          Review {reviewIndex + 1}
                        </p>
                        <button
                          type="button"
                          onClick={() => updateProduct(index, { reviews: removeAt(product.reviews, reviewIndex) })}
                          aria-label="Remove review"
                          className={cn(
                            'grid h-8 w-8 place-items-center rounded-lg text-ink-muted hover:bg-danger-50 hover:text-danger-700',
                            focusRing
                          )}>
                          <Trash2Icon className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="mt-2 grid gap-3 sm:grid-cols-2">
                        <TextField
                          label="Author"
                          value={review.author}
                          onChange={(author) =>
                            updateProduct(index, {
                              reviews: replaceAt(product.reviews, reviewIndex, { ...review, author } as ProductReview)
                            })
                          }
                        />
                        <TextField
                          label="Date"
                          type="date"
                          value={review.date}
                          onChange={(date) =>
                            updateProduct(index, {
                              reviews: replaceAt(product.reviews, reviewIndex, { ...review, date } as ProductReview)
                            })
                          }
                        />
                        <NumberField
                          label="Rating"
                          value={review.rating}
                          onChange={(rating) =>
                            updateProduct(index, {
                              reviews: replaceAt(product.reviews, reviewIndex, { ...review, rating } as ProductReview)
                            })
                          }
                          min={0}
                          max={5}
                          step={0.5}
                        />
                        <TextAreaField
                          label="Review text"
                          value={review.text}
                          rows={2}
                          onChange={(text) =>
                            updateProduct(index, {
                              reviews: replaceAt(product.reviews, reviewIndex, { ...review, text } as ProductReview)
                            })
                          }
                          className="sm:col-span-2"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateProduct(index, {
                      reviews: [
                        ...product.reviews,
                        { author: '', rating: 5, date: todayIso(), text: '' }
                      ]
                    })
                  }
                  className={cn(btn('secondary', 'sm'), 'mt-3')}>
                  <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  Add review
                </button>
              </SubSection>

              <p className="text-xs text-ink-muted">
                Internal ID: <code className="rounded bg-canvas px-1.5 py-0.5 font-mono">{product.id}</code>
              </p>
            </ItemCard>
          );
        })}
      </div>
    </div>
  );
}
