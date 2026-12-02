import { PlusIcon, StarIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import type { Faq, Testimonial } from '../../types/clinic';
import { btn, cn } from '../../utils/styles';
import { moveItem, removeAt, replaceAt } from './adminUtils';
import {
  EmptyNotice,
  ItemCard,
  NumberField,
  PanelHeader,
  StringListField,
  SubSection,
  TextAreaField,
  TextField
} from './AdminUI';

export function ContentPanel() {
  const { content, setContent } = useSiteContent();

  const updateCopy = (lang: 'en' | 'fr', patch: Partial<(typeof content.homeCopy)['en']>) =>
    setContent((previous) => ({
      ...previous,
      homeCopy: { ...previous.homeCopy, [lang]: { ...previous.homeCopy[lang], ...patch } }
    }));

  const updateStep = (lang: 'en' | 'fr', index: number, patch: { title?: string; text?: string }) =>
    setContent((previous) => {
      const copy = previous.homeCopy[lang];
      return {
        ...previous,
        homeCopy: {
          ...previous.homeCopy,
          [lang]: {
            ...copy,
            steps: copy.steps.map((step, i) => (i === index ? { ...step, ...patch } : step))
          }
        }
      };
    });

  const addStep = (lang: 'en' | 'fr') =>
    setContent((previous) => {
      const copy = previous.homeCopy[lang];
      return {
        ...previous,
        homeCopy: {
          ...previous.homeCopy,
          [lang]: {
            ...copy,
            steps: [...copy.steps, { title: '', text: '' }]
          }
        }
      };
    });

  const removeStep = (lang: 'en' | 'fr', index: number) =>
    setContent((previous) => ({
      ...previous,
      homeCopy: {
        ...previous.homeCopy,
        [lang]: {
          ...previous.homeCopy[lang],
          steps: removeAt(previous.homeCopy[lang].steps, index)
        }
      }
    }));

  const updateTestimonial = (index: number, patch: Partial<Testimonial>) =>
    setContent((previous) => ({
      ...previous,
      testimonials: replaceAt(previous.testimonials, index, { ...previous.testimonials[index], ...patch })
    }));

  const addTestimonial = () =>
    setContent((previous) => ({
      ...previous,
      testimonials: [
        ...previous.testimonials,
        { name: '', context: '', quote: '', rating: 5 }
      ]
    }));

  const removeTestimonial = (index: number) =>
    setContent((previous) => ({ ...previous, testimonials: removeAt(previous.testimonials, index) }));

  const updateFaq = (index: number, patch: Partial<Faq>) =>
    setContent((previous) => ({
      ...previous,
      faqs: replaceAt(previous.faqs, index, { ...previous.faqs[index], ...patch })
    }));

  const addFaq = () =>
    setContent((previous) => ({
      ...previous,
      faqs: [
        ...previous.faqs,
        { id: `faq-${previous.faqs.length + 1}`, question: '', answer: '' }
      ]
    }));

  const removeFaq = (index: number) =>
    setContent((previous) => ({ ...previous, faqs: removeAt(previous.faqs, index) }));

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Page copy & social proof"
        description="Homepage headlines, the care journey steps, patient testimonials, FAQs and bookable time slots. English and French are edited side by side."
      />

      {(['en', 'fr'] as const).map((lang) => {
        const copy = content.homeCopy[lang];
        return (
          <section key={lang} className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
            <h3 className="text-base font-semibold text-ink">
              Homepage copy — {lang === 'en' ? 'English' : 'French'}
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <TextField
                label="Hero title"
                value={copy.heroTitle}
                onChange={(heroTitle) => updateCopy(lang, { heroTitle })}
                className="sm:col-span-2"
              />
              <TextAreaField
                label="Hero subtitle"
                value={copy.heroSubtitle}
                onChange={(heroSubtitle) => updateCopy(lang, { heroSubtitle })}
                rows={2}
                className="sm:col-span-2"
              />
              <TextField
                label="Manifesto eyebrow"
                value={copy.manifestoEyebrow}
                onChange={(manifestoEyebrow) => updateCopy(lang, { manifestoEyebrow })}
              />
              <TextAreaField
                label="Manifesto"
                value={copy.manifesto}
                onChange={(manifesto) => updateCopy(lang, { manifesto })}
                rows={3}
              />
              <TextField
                label="Services eyebrow"
                value={copy.servicesEyebrow}
                onChange={(servicesEyebrow) => updateCopy(lang, { servicesEyebrow })}
              />
              <TextField
                label="Footer tagline"
                value={copy.footerTagline}
                onChange={(footerTagline) => updateCopy(lang, { footerTagline })}
              />
              <TextField
                label="Journey title"
                value={copy.journeyTitle}
                onChange={(journeyTitle) => updateCopy(lang, { journeyTitle })}
                className="sm:col-span-2"
              />
              <TextAreaField
                label="Journey subtitle"
                value={copy.journeySubtitle}
                onChange={(journeySubtitle) => updateCopy(lang, { journeySubtitle })}
                rows={2}
                className="sm:col-span-2"
              />
              <TextField
                label="Final CTA title"
                value={copy.ctaTitle}
                onChange={(ctaTitle) => updateCopy(lang, { ctaTitle })}
                className="sm:col-span-2"
              />
              <TextAreaField
                label="Final CTA subtitle"
                value={copy.ctaSubtitle}
                onChange={(ctaSubtitle) => updateCopy(lang, { ctaSubtitle })}
                rows={2}
                className="sm:col-span-2"
              />
            </div>

            <SubSection title="Care journey steps" description="The numbered steps shown in the “Care, without the runaround” section.">
              <div className="space-y-2">
                {copy.steps.map((step, index) => (
                  <div key={`${lang}-step-${index}`} className="rounded-xl border border-line bg-white p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Step {index + 1}</p>
                      <button
                        type="button"
                        onClick={() => removeStep(lang, index)}
                        className={cn(btn('ghost', 'sm'), 'px-2 text-xs text-danger-700')}>
                        Remove
                      </button>
                    </div>
                    <div className="mt-2 grid gap-3 sm:grid-cols-2">
                      <TextField
                        label="Title"
                        value={step.title}
                        onChange={(title) => updateStep(lang, index, { title })}
                      />
                      <TextField
                        label="Description"
                        value={step.text}
                        onChange={(text) => updateStep(lang, index, { text })}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => addStep(lang)}
                className={cn(btn('secondary', 'sm'), 'mt-3')}>
                <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Add step
              </button>
            </SubSection>
          </section>
        );
      })}

      <section className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-ink">Testimonials</h3>
            <p className="mt-1 text-xs text-ink-muted">
              The first testimonial is highlighted on the home page.
            </p>
          </div>
          <button type="button" onClick={addTestimonial} className={btn('secondary', 'sm')}>
            <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Add testimonial
          </button>
        </div>
        {content.testimonials.length === 0 && <EmptyNotice>No testimonials yet.</EmptyNotice>}
        {content.testimonials.map((testimonial, index) => (
          <ItemCard
            key={`${testimonial.name}-${index}`}
            title={testimonial.name || 'Unnamed testimonial'}
            subtitle={testimonial.context}
            badge={
              <span className="inline-flex items-center gap-1">
                <StarIcon className="h-3 w-3 text-signal" aria-hidden="true" />
                {testimonial.rating}
              </span>
            }
            onMoveUp={
              index > 0
                ? () =>
                    setContent((previous) => ({
                      ...previous,
                      testimonials: moveItem(previous.testimonials, index, index - 1)
                    }))
                : undefined
            }
            onMoveDown={
              index < content.testimonials.length - 1
                ? () =>
                    setContent((previous) => ({
                      ...previous,
                      testimonials: moveItem(previous.testimonials, index, index + 1)
                    }))
                : undefined
            }
            onRemove={() => removeTestimonial(index)}
            removeLabel="Delete testimonial">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Name" value={testimonial.name} onChange={(name) => updateTestimonial(index, { name })} />
              <TextField
                label="Context"
                value={testimonial.context}
                onChange={(context) => updateTestimonial(index, { context })}
                placeholder="e.g. Patient at Lumen Centre"
              />
              <NumberField
                label="Rating"
                value={testimonial.rating}
                onChange={(rating) => updateTestimonial(index, { rating })}
                min={0}
                max={5}
                step={0.5}
              />
              <TextAreaField
                label="Quote"
                value={testimonial.quote}
                onChange={(quote) => updateTestimonial(index, { quote })}
                rows={3}
                className="sm:col-span-2"
              />
            </div>
          </ItemCard>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-ink">Frequently asked questions</h3>
            <p className="mt-1 text-xs text-ink-muted">Shown on the home page as an accordion.</p>
          </div>
          <button type="button" onClick={addFaq} className={btn('secondary', 'sm')}>
            <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Add FAQ
          </button>
        </div>
        {content.faqs.length === 0 && <EmptyNotice>No FAQs yet.</EmptyNotice>}
        {content.faqs.map((faq, index) => (
          <ItemCard
            key={faq.id}
            title={faq.question || 'Untitled question'}
            onMoveUp={
              index > 0
                ? () => setContent((previous) => ({ ...previous, faqs: moveItem(previous.faqs, index, index - 1) }))
                : undefined
            }
            onMoveDown={
              index < content.faqs.length - 1
                ? () => setContent((previous) => ({ ...previous, faqs: moveItem(previous.faqs, index, index + 1) }))
                : undefined
            }
            onRemove={() => removeFaq(index)}
            removeLabel="Delete FAQ">
            <TextField label="Question" value={faq.question} onChange={(question) => updateFaq(index, { question })} />
            <TextAreaField label="Answer" value={faq.answer} onChange={(answer) => updateFaq(index, { answer })} rows={4} />
          </ItemCard>
        ))}
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <h3 className="text-base font-semibold text-ink">Booking time slots</h3>
        <p className="mt-1 text-xs text-ink-muted">
          Times offered in the booking calendar. Saturdays use morning slots only; Sundays are closed.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <StringListField
            label="Morning slots"
            values={content.timeSlots.morning}
            onChange={(values) => setContent((previous) => ({ ...previous, timeSlots: { ...previous.timeSlots, morning: values } }))}
            placeholder="09:00"
          />
          <StringListField
            label="Afternoon slots"
            values={content.timeSlots.afternoon}
            onChange={(values) => setContent((previous) => ({ ...previous, timeSlots: { ...previous.timeSlots, afternoon: values } }))}
            placeholder="14:00"
          />
        </div>
      </section>
    </div>
  );
}
