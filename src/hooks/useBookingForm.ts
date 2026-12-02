import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSiteContent } from '../contexts/SiteContentContext';
import type { TranslationKey } from '../data/translations';
import type { LocationId } from '../types/clinic';
import { generateReference } from '../utils/booking';
import { toISODate } from '../utils/format';

export const BOOKING_STEP_COUNT = 5;

export interface PatientDetails {
  fullName: string;
  phone: string;
  email: string;
  dob: string;
  reason: string;
  firstVisit: boolean;
  consent: boolean;
}

export interface BookingState {
  locationId: LocationId | null;
  serviceId: string | null;
  doctorId: string | null;
  date: string | null;
  time: string | null;
  patient: PatientDetails;
}

export type BookingField = 'location' | 'service' | 'date' | 'time' | keyof PatientDetails;
export type BookingErrors = Partial<Record<BookingField, TranslationKey>>;

const emptyPatient: PatientDetails = {
  fullName: '',
  phone: '',
  email: '',
  dob: '',
  reason: '',
  firstVisit: false,
  consent: false
};

const emptyState: BookingState = {
  locationId: null,
  serviceId: null,
  doctorId: null,
  date: null,
  time: null,
  patient: emptyPatient
};

function validateStep(step: number, state: BookingState): BookingErrors {
  const e: BookingErrors = {};
  if (step === 0 && !state.locationId) e.location = 'book.err.location';
  if (step === 1 && !state.serviceId) e.service = 'book.err.service';
  if (step === 2) {
    if (!state.date) e.date = 'book.err.date';
    else if (!state.time) e.time = 'book.err.time';
  }
  if (step === 3) {
    const p = state.patient;
    if (p.fullName.trim().length < 2) e.fullName = 'book.err.fullName';
    const digits = p.phone.replace(/\D/g, '');
    if (!p.phone.trim()) e.phone = 'book.err.phoneRequired';
    else if (digits.length < 8 || !/^[+\d\s().-]+$/.test(p.phone)) e.phone = 'book.err.phone';
    if (!p.email.trim()) e.email = 'book.err.emailRequired';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email.trim())) e.email = 'book.err.email';
    if (!p.dob) e.dob = 'book.err.dobRequired';
    else if (p.dob >= toISODate(new Date()) || p.dob < '1900-01-01') e.dob = 'book.err.dob';
    if (p.reason.length > 500) e.reason = 'book.err.reason';
    if (!p.consent) e.consent = 'book.err.consent';
  }
  return e;
}

function focusFirstInvalid() {
  window.setTimeout(() => {
    const el = document.querySelector<HTMLElement>('[aria-invalid="true"]');
    el?.focus();
  }, 30);
}

function scrollTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function useBookingForm() {
  const [params] = useSearchParams();
  const { content } = useSiteContent();
  const { doctors, locations, services } = content;

  const [state, setState] = useState<BookingState>(() => {
    const loc = params.get('location');
    const svc = params.get('service');
    const locationId = loc && locations.some((l) => l.id === loc) ? loc : null;
    let serviceId = svc && services.some((s) => s.id === svc) ? svc : null;
    if (locationId && serviceId && !locations.find((l) => l.id === locationId)?.serviceIds.includes(serviceId)) {
      serviceId = null;
    }
    return { ...emptyState, locationId, serviceId };
  });
  const [step, setStep] = useState<number>(() =>
    params.get('location') && locations.some((l) => l.id === params.get('location')) ? 1 : 0
  );
  const [errors, setErrors] = useState<BookingErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  const location = locations.find((l) => l.id === state.locationId) ?? null;
  const service = services.find((s) => s.id === state.serviceId) ?? null;
  const doctor = doctors.find((d) => d.id === state.doctorId) ?? null;

  const availableDoctors = useMemo(
    () =>
      doctors.filter(
        (d) =>
          (!state.locationId || d.locationIds.includes(state.locationId)) &&
          (!state.serviceId || d.serviceIds.includes(state.serviceId))
      ),
    [doctors, state.locationId, state.serviceId]
  );

  const resourceKey = state.doctorId ?? `${state.locationId ?? 'x'}-${state.serviceId ?? 'x'}`;

  const clearErrors = useCallback((fields: BookingField[]) => {
    setErrors((prev) => {
      const next = { ...prev };
      fields.forEach((f) => delete next[f]);
      return next;
    });
  }, []);

  const selectLocation = useCallback(
    (id: LocationId) => {
      setState((s) => {
        const loc = locations.find((l) => l.id === id);
        const serviceOk = Boolean(s.serviceId && loc?.serviceIds.includes(s.serviceId));
        const doctorOk = Boolean(s.doctorId && doctors.find((d) => d.id === s.doctorId)?.locationIds.includes(id));
        return {
          ...s,
          locationId: id,
          serviceId: serviceOk ? s.serviceId : null,
          doctorId: doctorOk ? s.doctorId : null,
          time: null
        };
      });
      clearErrors(['location']);
    },
    [clearErrors, doctors, locations]
  );

  const selectService = useCallback(
    (id: string) => {
      setState((s) => {
        const doctorOk = Boolean(s.doctorId && doctors.find((d) => d.id === s.doctorId)?.serviceIds.includes(id));
        return { ...s, serviceId: id, doctorId: doctorOk ? s.doctorId : null, time: null };
      });
      clearErrors(['service']);
    },
    [clearErrors, doctors]
  );

  const selectDoctor = useCallback((id: string | null) => {
    setState((s) => ({ ...s, doctorId: id, time: null }));
  }, []);

  const selectDate = useCallback(
    (iso: string) => {
      setState((s) => ({ ...s, date: iso, time: null }));
      clearErrors(['date', 'time']);
    },
    [clearErrors]
  );

  const selectTime = useCallback(
    (time: string) => {
      setState((s) => ({ ...s, time }));
      clearErrors(['time']);
    },
    [clearErrors]
  );

  const updatePatient = useCallback(
    (patch: Partial<PatientDetails>) => {
      setState((s) => ({ ...s, patient: { ...s.patient, ...patch } }));
      clearErrors(Object.keys(patch) as BookingField[]);
    },
    [clearErrors]
  );

  const next = useCallback(() => {
    const e = validateStep(step, state);
    setErrors(e);
    if (Object.keys(e).length > 0) {
      focusFirstInvalid();
      return;
    }
    setStep((s) => Math.min(BOOKING_STEP_COUNT - 1, s + 1));
    scrollTop();
  }, [step, state]);

  const back = useCallback(() => {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
    scrollTop();
  }, []);

  const goTo = useCallback(
    (target: number) => {
      if (target < step) {
        setErrors({});
        setStep(target);
        scrollTop();
      }
    },
    [step]
  );

  const confirm = useCallback(() => {
    for (let s = 0; s < BOOKING_STEP_COUNT - 1; s += 1) {
      const e = validateStep(s, state);
      if (Object.keys(e).length > 0) {
        setErrors(e);
        setStep(s);
        focusFirstInvalid();
        return;
      }
    }
    setSubmitting(true);
    window.setTimeout(() => {
      setReference(generateReference());
      setSubmitting(false);
      scrollTop();
    }, 1000);
  }, [state]);

  const reschedule = useCallback(() => {
    setState((s) => ({ ...s, date: null, time: null }));
    setReference(null);
    setStep(2);
    scrollTop();
  }, []);

  const startOver = useCallback(() => {
    setState(emptyState);
    setReference(null);
    setErrors({});
    setStep(0);
    scrollTop();
  }, []);

  return {
    state,
    step,
    errors,
    submitting,
    reference,
    location,
    service,
    doctor,
    availableDoctors,
    resourceKey,
    selectLocation,
    selectService,
    selectDoctor,
    selectDate,
    selectTime,
    updatePatient,
    next,
    back,
    goTo,
    confirm,
    reschedule,
    startOver
  };
}

export type BookingController = ReturnType<typeof useBookingForm>;
