import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeftIcon, ArrowRightIcon, ChevronDownIcon, LoaderCircleIcon } from 'lucide-react';
import { BookingConfirmation } from '../components/booking/BookingConfirmation';
import { BookingStepper } from '../components/booking/BookingStepper';
import { BookingSummary } from '../components/booking/BookingSummary';
import { StepDateTime } from '../components/booking/StepDateTime';
import { StepLocation } from '../components/booking/StepLocation';
import { StepPatient } from '../components/booking/StepPatient';
import { StepReview } from '../components/booking/StepReview';
import { StepService } from '../components/booking/StepService';
import { useLanguage } from '../contexts/LanguageContext';
import type { TranslationKey } from '../data/translations';
import { BOOKING_STEP_COUNT, useBookingForm } from '../hooks/useBookingForm';
import { btn, cn, container } from '../utils/styles';

const stepCopy: {title: TranslationKey;text: TranslationKey;}[] = [
{ title: 'book.step0.title', text: 'book.step0.text' },
{ title: 'book.step1.title', text: 'book.step1.text' },
{ title: 'book.step2.title', text: 'book.step2.text' },
{ title: 'book.step3.title', text: 'book.step3.text' },
{ title: 'book.step4.title', text: 'book.step4.text' }];


export function Book() {
  const { t } = useLanguage();
  const booking = useBookingForm();
  const { step, submitting, reference } = booking;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  if (reference) return <BookingConfirmation booking={booking} />;

  const isLast = step === BOOKING_STEP_COUNT - 1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLast) booking.confirm();else
    booking.next();
  };

  return (
    <div className="bg-canvas">
      <div className={cn(container, 'py-10 md:py-14')}>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{t('book.title')}</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">{t('book.subtitle')}</p>

        <div className="mt-8 rounded-2xl border border-line bg-white p-4 md:px-6 md:py-5">
          <BookingStepper current={step} onStepClick={booking.goTo} />
        </div>

        <details className="group mt-4 rounded-2xl border border-line bg-white lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {t('book.summaryTitle')}
            <ChevronDownIcon className="h-4 w-4 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="border-t border-line px-5 py-5">
            <BookingSummary booking={booking} compact />
          </div>
        </details>

        <div className="mt-4 grid items-start gap-6 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
          <form onSubmit={handleSubmit} noValidate className="rounded-3xl border border-line bg-white p-5 sm:p-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}>
                
                <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold tracking-tight text-ink focus:outline-none sm:text-2xl">
                  {t(stepCopy[step].title)}
                </h2>
                <p className="mt-1.5 text-sm text-ink-soft">{t(stepCopy[step].text)}</p>
                <div className="mt-6">
                  {step === 0 && <StepLocation booking={booking} />}
                  {step === 1 && <StepService booking={booking} />}
                  {step === 2 && <StepDateTime booking={booking} />}
                  {step === 3 && <StepPatient booking={booking} />}
                  {step === 4 && <StepReview booking={booking} />}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
              {step > 0 ?
              <button type="button" onClick={booking.back} className={btn('ghost', 'md')}>
                  <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                  {t('book.back')}
                </button> :

              <span />
              }
              <button type="submit" disabled={submitting} className={btn('primary', 'lg')}>
                {submitting ?
                <>
                    <LoaderCircleIcon className="h-4 w-4 animate-spin" aria-hidden="true" />
                    {t('book.confirming')}
                  </> :
                isLast ?
                t('book.confirm') :

                <>
                    {t('book.continue')}
                    <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                  </>
                }
              </button>
            </div>
          </form>

          <aside aria-label={t('book.summaryTitle')} className="hidden lg:sticky lg:top-24 lg:block">
            <BookingSummary booking={booking} />
          </aside>
        </div>
      </div>
    </div>);

}