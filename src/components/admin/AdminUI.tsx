import React, { useRef, useState } from 'react';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  ImageIcon,
  PlusIcon,
  Trash2Icon,
  UploadIcon,
  XIcon
} from 'lucide-react';
import { btn, cn, focusRing, inputBase } from '../../utils/styles';
import { prepareImageFile } from '../../utils/images';

export function Field({
  label,
  hint,
  children,
  className
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-muted">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs leading-relaxed text-ink-muted">{hint}</span>}
    </label>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = 'text',
  className
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  type?: string;
  className?: string;
}) {
  return (
    <Field label={label} hint={hint} className={className}>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={inputBase}
      />
    </Field>
  );
}

export function ImageField({
  label,
  value,
  onChange,
  hint,
  className,
  previewClassName = 'aspect-[4/3]',
  fit = 'cover'
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  className?: string;
  previewClassName?: string;
  fit?: 'cover' | 'contain';
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uploaded = value.startsWith('data:');

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await prepareImageFile(file));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The image could not be prepared.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className={cn('block', className)}>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-muted">{label}</span>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div
          className={cn(
            'relative w-full shrink-0 overflow-hidden rounded-xl border border-line bg-canvas sm:w-40',
            previewClassName
          )}>
          {value ? (
            <img
              src={value}
              alt=""
              className={cn('h-full w-full', fit === 'contain' ? 'object-contain p-2' : 'object-cover')}
            />
          ) : (
            <div className="grid h-full min-h-20 place-items-center text-ink-muted">
              <ImageIcon className="h-6 w-6" aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          {uploaded ? (
            <p className="rounded-lg bg-canvas px-3 py-2 text-xs text-ink-muted">Uploaded from your computer</p>
          ) : (
            <input
              type="text"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder="https://example.com/image.jpg"
              aria-label={`${label} URL`}
              className={inputBase}
            />
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className={cn(btn('secondary', 'sm'))}>
              <UploadIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {busy ? 'Preparing…' : uploaded ? 'Replace image' : 'Upload image'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className={cn(btn('ghost', 'sm'), 'text-danger-700')}>
                <XIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label={`Upload ${label}`}
              onChange={(event) => void handleFile(event.target.files?.[0])}
            />
          </div>
          {error && (
            <p role="alert" className="text-xs leading-relaxed text-danger-700">
              {error}
            </p>
          )}
          {hint && !error && <p className="text-xs leading-relaxed text-ink-muted">{hint}</p>}
        </div>
      </div>
    </div>
  );
}

export function ImageListField({
  label,
  values,
  onChange,
  hint
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  hint?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addUrl = () => {
    const next = draft.trim();
    if (!next) return;
    onChange([...values, next]);
    setDraft('');
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const prepared = [];
      for (const file of Array.from(files)) {
        prepared.push(await prepareImageFile(file));
      }
      onChange([...values, ...prepared]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The images could not be prepared.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const updateAt = (index: number, value: string) =>
    onChange(values.map((item, i) => (i === index ? value : item)));

  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-muted">{label}</span>
      {hint && <p className="mb-2 text-xs leading-relaxed text-ink-muted">{hint}</p>}

      {values.length === 0 && (
        <p className="rounded-xl border border-dashed border-line bg-canvas/50 px-4 py-3 text-xs text-ink-muted">
          No images yet. Paste a URL or upload one below.
        </p>
      )}

      <div className="space-y-2">
        {values.map((src, index) => (
          <div key={`image-${index}-${src.slice(0, 32)}`} className="flex items-start gap-3 rounded-xl border border-line bg-canvas/40 p-2">
            <img src={src} alt="" className="h-16 w-16 shrink-0 rounded-lg bg-white object-cover" />
            <div className="min-w-0 flex-1">
              {src.startsWith('data:') ? (
                <p className="py-2 text-xs text-ink-muted">Uploaded image {index + 1}</p>
              ) : (
                <input
                  type="text"
                  value={src}
                  onChange={(event) => updateAt(index, event.target.value)}
                  placeholder="https://example.com/image.jpg"
                  aria-label={`Image ${index + 1} URL`}
                  className={inputBase}
                />
              )}
            </div>
            <button
              type="button"
              onClick={() => onChange(values.filter((_, i) => i !== index))}
              aria-label={`Remove image ${index + 1}`}
              className={cn(
                'grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-muted hover:bg-danger-50 hover:text-danger-700',
                focusRing
              )}>
              <Trash2Icon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              addUrl();
            }
          }}
          placeholder="Paste an image URL"
          aria-label={`${label} URL`}
          className={inputBase}
        />
        <button type="button" onClick={addUrl} disabled={!draft.trim()} className={cn(btn('secondary', 'sm'), 'shrink-0')}>
          <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Add URL
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className={cn(btn('secondary', 'sm'), 'shrink-0')}>
          <UploadIcon className="h-3.5 w-3.5" aria-hidden="true" />
          {busy ? 'Preparing…' : 'Upload'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          aria-label={`Upload ${label}`}
          onChange={(event) => void handleFiles(event.target.files)}
        />
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs leading-relaxed text-danger-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  hint,
  className
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  className?: string;
}) {
  return (
    <Field label={label} hint={hint} className={className}>
      <input
        type="number"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(event.target.value === '' ? 0 : Number(event.target.value))}
        className={inputBase}
      />
    </Field>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
  hint,
  className
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  hint?: string;
  className?: string;
}) {
  return (
    <Field label={label} hint={hint} className={className}>
      <textarea
        value={value}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn(inputBase, 'resize-y leading-relaxed')}
      />
    </Field>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  hint,
  className
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  hint?: string;
  className?: string;
}) {
  return (
    <Field label={label} hint={hint} className={className}>
      <select value={value} onChange={(event) => onChange(event.target.value)} className={inputBase}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function CheckboxRow({
  label,
  checked,
  onChange,
  hint
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 rounded-lg px-1 py-1 text-sm text-ink transition-colors hover:bg-canvas">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
      />
      <span>
        <span className="block font-medium">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-ink-muted">{hint}</span>}
      </span>
    </label>
  );
}

export function StringListField({
  label,
  values,
  onChange,
  placeholder = 'Add an item',
  hint
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-muted">{label}</span>
      {hint && <p className="mb-2 text-xs leading-relaxed text-ink-muted">{hint}</p>}
      <div className="space-y-2">
        {values.map((value, index) => (
          <div key={`${label}-${index}`} className="flex items-center gap-2">
            <input
              value={value}
              onChange={(event) => {
                const next = [...values];
                next[index] = event.target.value;
                onChange(next);
              }}
              className={inputBase}
              placeholder={placeholder}
            />
            <button
              type="button"
              onClick={() => onChange(values.filter((_, i) => i !== index))}
              aria-label={`Remove ${value || 'item'}`}
              className={cn(
                'grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line text-ink-muted transition-colors hover:border-danger-600/30 hover:bg-danger-50 hover:text-danger-700',
                focusRing
              )}>
              <Trash2Icon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...values, ''])}
        className={cn(btn('secondary', 'sm'), 'mt-2')}>
        <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
        Add
      </button>
    </div>
  );
}

export function ItemCard({
  title,
  subtitle,
  badge,
  defaultOpen = false,
  onRemove,
  onMoveUp,
  onMoveDown,
  removeLabel = 'Delete',
  children
}: {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  defaultOpen?: boolean;
  onRemove?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  removeLabel?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div className="flex items-center gap-2 px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className={cn('flex min-w-0 flex-1 items-center gap-3 rounded-lg py-1 text-left', focusRing)}>
          <ChevronDownIcon
            className={cn('h-4 w-4 shrink-0 text-ink-muted transition-transform', open && 'rotate-180')}
            aria-hidden="true"
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink">{title || 'Untitled'}</span>
            {subtitle && <span className="mt-0.5 block truncate text-xs text-ink-muted">{subtitle}</span>}
          </span>
          {badge && (
            <span className="ml-auto hidden shrink-0 rounded-full bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink-muted sm:inline">
              {badge}
            </span>
          )}
        </button>
        <div className="flex shrink-0 items-center gap-1">
          {onMoveUp && (
            <button
              type="button"
              onClick={onMoveUp}
              aria-label="Move up"
              className={cn(
                'grid h-8 w-8 place-items-center rounded-lg text-ink-muted hover:bg-canvas hover:text-ink',
                focusRing
              )}>
              <ArrowUpIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {onMoveDown && (
            <button
              type="button"
              onClick={onMoveDown}
              aria-label="Move down"
              className={cn(
                'grid h-8 w-8 place-items-center rounded-lg text-ink-muted hover:bg-canvas hover:text-ink',
                focusRing
              )}>
              <ArrowDownIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={removeLabel}
              className={cn(
                'grid h-8 w-8 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-danger-50 hover:text-danger-700',
                focusRing
              )}>
              <Trash2Icon className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      {open && <div className="space-y-5 border-t border-line bg-white px-4 py-5 sm:px-5">{children}</div>}
    </div>
  );
}

export function PanelHeader({
  title,
  description,
  action
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-ink">{title}</h2>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function EmptyNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center text-sm text-ink-muted">
      {children}
    </div>
  );
}

export function SubSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-canvas/60 p-4">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1 text-xs text-ink-muted">{description}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}
