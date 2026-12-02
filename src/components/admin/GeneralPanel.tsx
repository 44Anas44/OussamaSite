import { PlusIcon, Trash2Icon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import type { ClinicIdentity, SocialLink, StatItem } from '../../data/siteContent';
import { btn, cn, focusRing } from '../../utils/styles';
import { moveItem, slugify, uniqueId } from './adminUtils';
import {
  EmptyNotice,
  ImageField,
  NumberField,
  PanelHeader,
  TextField
} from './AdminUI';

export function GeneralPanel() {
  const { content, setContent } = useSiteContent();
  const clinic = content.clinic;

  const updateClinic = (patch: Partial<ClinicIdentity>) =>
    setContent((previous) => ({ ...previous, clinic: { ...previous.clinic, ...patch } }));

  const updateStat = (index: number, patch: Partial<StatItem>) =>
    setContent((previous) => ({
      ...previous,
      clinic: {
        ...previous.clinic,
        stats: previous.clinic.stats.map((stat, i) => (i === index ? { ...stat, ...patch } : stat))
      }
    }));

  const addStat = () =>
    setContent((previous) => ({
      ...previous,
      clinic: {
        ...previous.clinic,
        stats: [
          ...previous.clinic.stats,
          {
            id: uniqueId('stat', previous.clinic.stats.map((stat) => stat.id)),
            value: '0',
            labelEn: 'New statistic',
            labelFr: 'Nouvelle statistique'
          }
        ]
      }
    }));

  const removeStat = (index: number) =>
    setContent((previous) => ({
      ...previous,
      clinic: { ...previous.clinic, stats: previous.clinic.stats.filter((_, i) => i !== index) }
    }));

  const updateSocial = (index: number, patch: Partial<SocialLink>) =>
    setContent((previous) => ({
      ...previous,
      clinic: {
        ...previous.clinic,
        social: previous.clinic.social.map((link, i) => (i === index ? { ...link, ...patch } : link))
      }
    }));

  const addSocial = () =>
    setContent((previous) => ({
      ...previous,
      clinic: {
        ...previous.clinic,
        social: [
          ...previous.clinic.social,
          {
            id: uniqueId('social', previous.clinic.social.map((link) => link.id)),
            label: 'Facebook',
            href: 'https://'
          }
        ]
      }
    }));

  const removeSocial = (index: number) =>
    setContent((previous) => ({
      ...previous,
      clinic: { ...previous.clinic, social: previous.clinic.social.filter((_, i) => i !== index) }
    }));

  return (
    <div className="space-y-8">
      <PanelHeader
        title="General & contact"
        description="Clinic identity, contact details and the statistics shown on the home page. Changes are visible immediately across the site."
      />

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <h3 className="text-base font-semibold text-ink">Brand</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField label="Clinic name" value={clinic.name} onChange={(name) => updateClinic({ name })} />
          <TextField
            label="Logo wordmark"
            value={clinic.wordmark}
            onChange={(wordmark) => updateClinic({ wordmark })}
            hint="Used when no logo image is set."
          />
          <TextField
            label="Logo accent"
            value={clinic.wordmarkAccent}
            onChange={(wordmarkAccent) => updateClinic({ wordmarkAccent })}
            hint="The coloured part of the text logo, e.g. “.health”."
          />
          <ImageField
            label="Logo image"
            value={clinic.logoImage ?? ''}
            onChange={(logoImage) => updateClinic({ logoImage })}
            hint="Optional. Use a transparent PNG or SVG. The footer background is dark, so a light/white logo works best there."
            previewClassName="aspect-square"
            fit="contain"
            className="sm:col-span-2"
          />
          <ImageField
            label="Hero image"
            value={clinic.heroImage}
            onChange={(heroImage) => updateClinic({ heroImage })}
            hint="Paste a URL or upload a photo. Large photos are compressed automatically."
            className="sm:col-span-2"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <h3 className="text-base font-semibold text-ink">Contact</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            label="Public email"
            type="email"
            value={clinic.email}
            onChange={(email) => updateClinic({ email })}
          />
          <TextField
            label="Public phone"
            value={clinic.phone}
            onChange={(phone) => updateClinic({ phone })}
            hint="Displayed where a central phone number is needed."
          />
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-ink">Home page statistics</h3>
            <p className="mt-1 text-xs text-ink-muted">
              Each statistic shows a value and a label in English and French.
            </p>
          </div>
          <button type="button" onClick={addStat} className={btn('secondary', 'sm')}>
            <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Add statistic
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {clinic.stats.length === 0 && <EmptyNotice>No statistics yet. Add one to populate the hero.</EmptyNotice>}
          {clinic.stats.map((stat, index) => (
            <div key={stat.id} className="rounded-xl border border-line bg-canvas/50 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Statistic {index + 1}</p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() =>
                      setContent((previous) => ({
                        ...previous,
                        clinic: { ...previous.clinic, stats: moveItem(previous.clinic.stats, index, index - 1) }
                      }))
                    }
                    className={cn(btn('ghost', 'sm'), 'px-2 text-xs')}>
                    Up
                  </button>
                  <button
                    type="button"
                    disabled={index === clinic.stats.length - 1}
                    onClick={() =>
                      setContent((previous) => ({
                        ...previous,
                        clinic: { ...previous.clinic, stats: moveItem(previous.clinic.stats, index, index + 1) }
                      }))
                    }
                    className={cn(btn('ghost', 'sm'), 'px-2 text-xs')}>
                    Down
                  </button>
                  <button
                    type="button"
                    onClick={() => removeStat(index)}
                    aria-label="Remove statistic"
                    className={cn(
                      'grid h-8 w-8 place-items-center rounded-lg text-ink-muted hover:bg-danger-50 hover:text-danger-700',
                      focusRing
                    )}>
                    <Trash2Icon className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-[120px_1fr_1fr]">
                <TextField label="Value" value={stat.value} onChange={(value) => updateStat(index, { value })} />
                <TextField
                  label="Label (EN)"
                  value={stat.labelEn}
                  onChange={(labelEn) => updateStat(index, { labelEn })}
                />
                <TextField
                  label="Label (FR)"
                  value={stat.labelFr}
                  onChange={(labelFr) => updateStat(index, { labelFr })}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-ink">Social links</h3>
            <p className="mt-1 text-xs text-ink-muted">
              Shown in the footer. Facebook, Instagram, LinkedIn, X, YouTube get their own icon; other labels use a link icon.
            </p>
          </div>
          <button type="button" onClick={addSocial} className={btn('secondary', 'sm')}>
            <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Add link
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {clinic.social.length === 0 && <EmptyNotice>No social links. Add one or leave the footer icons hidden.</EmptyNotice>}
          {clinic.social.map((link, index) => (
            <div key={link.id} className="grid gap-3 rounded-xl border border-line bg-canvas/50 p-4 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
              <TextField
                label="Label"
                value={link.label}
                onChange={(label) => {
                  const nextId = slugify(label) || link.id;
                  updateSocial(index, { label, id: nextId });
                }}
              />
              <TextField label="URL" value={link.href} onChange={(href) => updateSocial(index, { href })} />
              <button
                type="button"
                onClick={() => removeSocial(index)}
                aria-label="Remove social link"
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

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <h3 className="text-base font-semibold text-ink">Quick check</h3>
        <div className="mt-4 max-w-xs">
          <NumberField
            label="First statistic value"
            value={Number(clinic.stats[0]?.value ?? 0)}
            onChange={(value) => {
              if (clinic.stats[0]) updateStat(0, { value: String(value) });
            }}
            min={0}
            hint="Shortcut for the first statistic in the list above."
          />
        </div>
      </section>
    </div>
  );
}
