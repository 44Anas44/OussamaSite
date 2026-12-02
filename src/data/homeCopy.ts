export interface HomeCopy {
  heroTitle: string;
  heroSubtitle: string;
  manifestoEyebrow: string;
  manifesto: string;
  servicesEyebrow: string;
  journeyTitle: string;
  journeySubtitle: string;
  steps: { title: string; text: string }[];
  ctaTitle: string;
  ctaSubtitle: string;
  footerTagline: string;
}

export const homeCopy: Record<'en' | 'fr', HomeCopy> = {
  en: {
    heroTitle: 'Calm, expert care — close to home.',
    heroSubtitle:
      'See a doctor or specialist at one of our three Lyon clinics, and pick up trusted health products at the location nearest you.',
    manifestoEyebrow: 'Our approach',
    manifesto:
      'Good medicine is unhurried. Careful examination, clear answers, and the right products in your hands, at any of our three clinics.',
    servicesEyebrow: 'What we do',
    journeyTitle: 'Care, without the runaround',
    journeySubtitle: 'From booking to pickup, every step is designed to take less of your time.',
    steps: [
      { title: 'Book in two minutes', text: 'Choose a clinic, a service and a time slot that suits you.' },
      { title: 'Be seen on time', text: 'An unhurried consultation with a practitioner at the clinic you picked.' },
      {
        title: 'Leave with what you need',
        text: 'Reserve products online and collect them at any of our three clinics.'
      }
    ],
    ctaTitle: 'Your next appointment is two minutes away.',
    ctaSubtitle: 'Pick a clinic, choose a time, and we will take it from there.',
    footerTagline: 'Family medicine, specialist care and trusted health products across three clinics in Lyon.'
  },
  fr: {
    heroTitle: 'Des soins experts et sereins, tout près de chez vous.',
    heroSubtitle:
      'Consultez un médecin ou un spécialiste dans l’un de nos trois cabinets lyonnais et retirez vos produits de santé dans le cabinet le plus proche.',
    manifestoEyebrow: 'Notre approche',
    manifesto:
      'Une bonne médecine prend le temps. Un examen attentif, des réponses claires et les bons produits entre vos mains, dans chacun de nos trois cabinets.',
    servicesEyebrow: 'Ce que nous faisons',
    journeyTitle: 'Des soins, sans détour',
    journeySubtitle:
      'De la prise de rendez-vous au retrait de vos produits, chaque étape vous fait gagner du temps.',
    steps: [
      { title: 'Réservez en deux minutes', text: 'Choisissez un cabinet, un soin et un horaire qui vous convient.' },
      {
        title: 'Soyez reçu à l’heure',
        text: 'Une consultation sans précipitation avec un praticien du cabinet choisi.'
      },
      {
        title: 'Repartez avec l’essentiel',
        text: 'Réservez vos produits en ligne et retirez-les dans l’un de nos trois cabinets.'
      }
    ],
    ctaTitle: 'Votre prochain rendez-vous est à deux minutes.',
    ctaSubtitle: 'Choisissez un cabinet, un horaire, et nous nous occupons du reste.',
    footerTagline:
      'Médecine de famille, soins spécialisés et produits de santé de confiance dans trois cabinets à Lyon.'
  }
};
