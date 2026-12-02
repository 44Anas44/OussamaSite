// Single source of mock data. Replace these exports with API calls when a backend is available.
import type {
  CategoryOption,
  ClinicLocation,
  Doctor,
  Faq,
  Product,
  Service,
  Testimonial,
  TimeSlotGroups } from
'../types/clinic';

export const clinicInfo = {
  name: 'Lumen Health',
  email: 'hello@lumenhealth.fr',
  yearsExperience: 18,
  practitioners: 12,
  locationsCount: 3
};

export const locations: ClinicLocation[] = [
{
  id: 'a',
  name: 'Lumen Centre',
  label: 'Location A',
  address: '12 Rue de la République',
  city: '69002 Lyon',
  phone: '+33 4 78 00 12 10',
  email: 'centre@lumenhealth.fr',
  transit: 'Metro A · Cordeliers',
  hours: [
  { days: 'Mon – Fri', hours: '08:00 – 19:00' },
  { days: 'Saturday', hours: '09:00 – 13:00' },
  { days: 'Sunday', hours: 'Closed' }],

  serviceIds: ['general', 'pediatrics', 'cardiology', 'dermatology', 'lab', 'physio']
},
{
  id: 'b',
  name: 'Lumen Part-Dieu',
  label: 'Location B',
  address: '48 Boulevard Vivier-Merle',
  city: '69003 Lyon',
  phone: '+33 4 78 00 12 20',
  email: 'partdieu@lumenhealth.fr',
  transit: 'Metro B · Part-Dieu',
  hours: [
  { days: 'Mon – Fri', hours: '07:30 – 20:00' },
  { days: 'Saturday', hours: '09:00 – 13:00' },
  { days: 'Sunday', hours: 'Closed' }],

  serviceIds: ['general', 'cardiology', 'dermatology', 'lab', 'physio']
},
{
  id: 'c',
  name: 'Lumen Croix-Rousse',
  label: 'Location C',
  address: '7 Place de la Croix-Rousse',
  city: '69004 Lyon',
  phone: '+33 4 78 00 12 30',
  email: 'croixrousse@lumenhealth.fr',
  transit: 'Metro C · Croix-Rousse',
  hours: [
  { days: 'Mon – Fri', hours: '08:30 – 18:00' },
  { days: 'Saturday', hours: '09:00 – 12:30' },
  { days: 'Sunday', hours: 'Closed' }],

  serviceIds: ['general', 'pediatrics', 'dermatology', 'lab', 'physio']
}];


export const services: Service[] = [
{
  id: 'general',
  name: 'General Consultation',
  summary: 'Check-ups, everyday health concerns, prescriptions and referrals.',
  description:
  'A complete consultation with a general practitioner for new symptoms, chronic condition follow-up, vaccinations, medical certificates and prescription renewals.',
  durationMin: 30,
  price: 60,
  icon: 'stethoscope',
  includes: ['Physical examination', 'Prescriptions & certificates', 'Specialist referral if needed']
},
{
  id: 'pediatrics',
  name: 'Pediatrics',
  summary: 'Gentle care for babies, children and teenagers.',
  description:
  'Growth and development check-ups, childhood vaccinations, and care for common illnesses — in a calm, child-friendly setting.',
  durationMin: 30,
  price: 70,
  icon: 'baby',
  includes: ['Growth & development review', 'Vaccination schedule', 'Parent guidance']
},
{
  id: 'cardiology',
  name: 'Cardiology',
  summary: 'Heart health assessments with on-site ECG.',
  description:
  'Specialist evaluation of blood pressure, palpitations, chest discomfort and cardiovascular risk, including a resting electrocardiogram.',
  durationMin: 45,
  price: 120,
  icon: 'heart',
  includes: ['Resting ECG', 'Blood pressure assessment', 'Personalised risk plan']
},
{
  id: 'dermatology',
  name: 'Dermatology',
  summary: 'Skin, hair and nail concerns, including mole checks.',
  description:
  'Diagnosis and treatment of acne, eczema, rashes and hair loss, plus full-body mole screening with dermatoscopy.',
  durationMin: 30,
  price: 90,
  icon: 'sparkles',
  includes: ['Dermatoscopy mole check', 'Treatment plan', 'Skincare recommendations']
},
{
  id: 'lab',
  name: 'Laboratory Tests',
  summary: 'Blood tests and samples with fast, secure results.',
  description:
  'Blood draws, urine analysis and routine panels performed on site. Results are shared securely within 24–48 hours.',
  durationMin: 15,
  price: 35,
  priceFrom: true,
  icon: 'flask',
  includes: ['Blood & urine samples', 'Results in 24–48 h', 'Doctor review on request']
},
{
  id: 'physio',
  name: 'Physiotherapy',
  summary: 'Rehabilitation, back pain and sports injury recovery.',
  description:
  'One-to-one sessions combining manual therapy and guided exercise for post-operative rehab, back and joint pain, and sports injuries.',
  durationMin: 45,
  price: 50,
  icon: 'activity',
  includes: ['Movement assessment', 'Manual therapy', 'Home exercise programme']
}];


export const doctors: Doctor[] = [
{ id: 'd1', name: 'Dr. Claire Martin', title: 'General Practitioner', serviceIds: ['general'], locationIds: ['a', 'b'], languages: ['FR', 'EN'] },
{ id: 'd2', name: 'Dr. Karim Haddad', title: 'General Practitioner', serviceIds: ['general'], locationIds: ['c'], languages: ['FR', 'EN', 'AR'] },
{ id: 'd3', name: 'Dr. Hugo Lambert', title: 'General Practitioner', serviceIds: ['general'], locationIds: ['b'], languages: ['FR'] },
{ id: 'd4', name: 'Dr. Sophie Laurent', title: 'Pediatrician', serviceIds: ['pediatrics'], locationIds: ['a'], languages: ['FR', 'EN'] },
{ id: 'd5', name: 'Dr. Inès Roux', title: 'Pediatrician', serviceIds: ['pediatrics'], locationIds: ['c'], languages: ['FR', 'ES'] },
{ id: 'd6', name: 'Dr. Marc Dubois', title: 'Cardiologist', serviceIds: ['cardiology'], locationIds: ['a'], languages: ['FR', 'EN'] },
{ id: 'd7', name: 'Dr. Paul Mercier', title: 'Cardiologist', serviceIds: ['cardiology'], locationIds: ['b'], languages: ['FR'] },
{ id: 'd8', name: 'Dr. Amina Benali', title: 'Dermatologist', serviceIds: ['dermatology'], locationIds: ['a', 'c'], languages: ['FR', 'EN', 'AR'] },
{ id: 'd9', name: 'Dr. Julien Moreau', title: 'Dermatologist', serviceIds: ['dermatology'], locationIds: ['b'], languages: ['FR', 'EN'] },
{ id: 'd10', name: 'Nadia Petit', title: 'Medical Biologist', serviceIds: ['lab'], locationIds: ['a', 'b', 'c'], languages: ['FR', 'EN'] },
{ id: 'd11', name: 'Thomas Girard', title: 'Physiotherapist', serviceIds: ['physio'], locationIds: ['b', 'c'], languages: ['FR', 'EN'] },
{ id: 'd12', name: 'Léa Fontaine', title: 'Physiotherapist', serviceIds: ['physio'], locationIds: ['a'], languages: ['FR', 'DE'] }];


export const timeSlots: TimeSlotGroups = {
  morning: ['08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30'],
  afternoon: ['14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30']
};

export const productCategories: CategoryOption[] = [
{ id: 'devices', label: 'Medical devices' },
{ id: 'supplements', label: 'Supplements' },
{ id: 'skincare', label: 'Skincare' },
{ id: 'firstaid', label: 'First aid' },
{ id: 'mobility', label: 'Mobility aids' },
{ id: 'hygiene', label: 'Hygiene' }];


export const products: Product[] = [
{
  id: 'infrared-thermometer',
  name: 'Digital Infrared Thermometer',
  category: 'devices',
  price: 89,
  rating: 4.7,
  reviewCount: 128,
  popularity: 98,
  addedAt: '2026-06-02',
  short: 'Contact-free forehead readings in one second, suitable for the whole family.',
  description:
  'A fast, hygienic thermometer that measures forehead temperature without contact. A colour-coded display flags fever at a glance, and the last 32 readings are stored for easy follow-up with your doctor.',
  specs: [
  { label: 'Measurement time', value: '1 second' },
  { label: 'Accuracy', value: '± 0.2 °C' },
  { label: 'Memory', value: '32 readings' },
  { label: 'Power', value: '2 × AAA batteries (included)' }],

  usage: 'Hold 1–3 cm from the centre of the forehead and press the button. Wait 10 minutes after coming indoors from the cold.',
  warnings: ['Not a substitute for medical diagnosis.', 'Do not use on wet or sweaty skin.'],
  stock: { a: 12, b: 4, c: 0 },
  icon: 'thermometer',
  reviews: [
  { author: 'Camille R.', rating: 5, date: '2026-09-14', text: 'Quick and quiet — I can check my toddler without waking her.' },
  { author: 'Jonathan P.', rating: 4, date: '2026-08-02', text: 'Reliable readings, display is easy to read at night.' }]

},
{
  id: 'blood-pressure-monitor',
  name: 'Upper-Arm Blood Pressure Monitor',
  category: 'devices',
  price: 189,
  rating: 4.8,
  reviewCount: 214,
  popularity: 95,
  addedAt: '2026-03-18',
  short: 'Clinically validated monitor with irregular heartbeat detection.',
  description:
  'Recommended by our cardiologists for home monitoring. The wide-range cuff fits most adults, and readings sync with a free app so you can share trends at your next consultation.',
  specs: [
  { label: 'Cuff size', value: '22–42 cm' },
  { label: 'Users', value: '2 × 60 readings' },
  { label: 'Validation', value: 'ESH International Protocol' },
  { label: 'Connectivity', value: 'Bluetooth' }],

  usage: 'Sit for 5 minutes before measuring, arm resting at heart level. Measure at the same times each day.',
  warnings: ['Consult a doctor before changing medication based on readings.'],
  stock: { a: 8, b: 15, c: 3 },
  icon: 'gauge',
  reviews: [
  { author: 'Michel D.', rating: 5, date: '2026-10-01', text: 'My cardiologist accepted the app export directly. Very practical.' },
  { author: 'Sarah K.', rating: 5, date: '2026-07-21', text: 'Comfortable cuff and consistent results.' }]

},
{
  id: 'pulse-oximeter',
  name: 'Fingertip Pulse Oximeter',
  category: 'devices',
  price: 75,
  rating: 4.5,
  reviewCount: 87,
  popularity: 80,
  addedAt: '2026-08-11',
  short: 'Measures blood oxygen saturation and pulse rate in seconds.',
  description:
  'A lightweight oximeter with a bright OLED display that rotates in four directions. Ideal for monitoring respiratory conditions or high-altitude activities.',
  specs: [
  { label: 'SpO₂ range', value: '70–100 %' },
  { label: 'Pulse range', value: '30–250 bpm' },
  { label: 'Display', value: 'Rotating OLED' },
  { label: 'Battery life', value: 'Approx. 30 hours' }],

  usage: 'Insert a clean, warm finger fully into the clip and stay still for 10 seconds before reading.',
  warnings: ['Nail polish may affect accuracy.', 'Seek urgent care if SpO₂ stays below 92 %.'],
  stock: { a: 0, b: 6, c: 9 },
  icon: 'heartPulse',
  reviews: [
  { author: 'Élodie M.', rating: 4, date: '2026-09-30', text: 'Does the job well, a bit small for large fingers.' },
  { author: 'Antoine B.', rating: 5, date: '2026-06-17', text: 'Accurate compared to the clinic device.' }]

},
{
  id: 'vitamin-d3',
  name: 'Vitamin D3 1000 IU — 90 capsules',
  category: 'supplements',
  price: 28.5,
  rating: 4.6,
  reviewCount: 302,
  popularity: 99,
  addedAt: '2026-01-09',
  short: 'Daily support for bones, muscles and immunity during darker months.',
  description:
  'High-quality cholecalciferol in small, easy-to-swallow softgels. One capsule a day provides 500 % of the recommended daily intake.',
  specs: [
  { label: 'Dose', value: '1000 IU (25 µg) per capsule' },
  { label: 'Quantity', value: '90 softgels' },
  { label: 'Suitable for', value: 'Gluten-free, lactose-free' }],

  usage: 'Take one capsule daily with a meal, or as advised by your doctor.',
  warnings: ['Do not exceed the recommended dose.', 'Keep out of reach of children.'],
  stock: { a: 30, b: 22, c: 18 },
  icon: 'pill',
  reviews: [
  { author: 'Lucie T.', rating: 5, date: '2026-10-12', text: 'Small capsules, easy to take. My levels improved by spring.' },
  { author: 'Omar H.', rating: 4, date: '2026-02-03', text: 'Good value and recommended by my GP.' }]

},
{
  id: 'magnesium-b6',
  name: 'Magnesium + B6 Complex',
  category: 'supplements',
  price: 32,
  rating: 4.4,
  reviewCount: 156,
  popularity: 76,
  addedAt: '2026-04-27',
  short: 'Helps reduce tiredness and supports normal muscle function.',
  description:
  'Marine magnesium combined with vitamin B6 for better absorption. A 30-day course to help with fatigue, cramps and stress.',
  specs: [
  { label: 'Magnesium', value: '300 mg per daily dose' },
  { label: 'Vitamin B6', value: '1.4 mg per daily dose' },
  { label: 'Quantity', value: '60 tablets (30 days)' }],

  usage: 'Take two tablets per day with a glass of water, preferably with meals.',
  warnings: ['Not recommended for people with kidney conditions without medical advice.'],
  stock: { a: 2, b: 10, c: 14 },
  icon: 'pill',
  reviews: [
  { author: 'Nathalie G.', rating: 4, date: '2026-08-19', text: 'Fewer night cramps after two weeks.' },
  { author: 'Pierre L.', rating: 5, date: '2026-05-05', text: 'No stomach upset, unlike other brands.' }]

},
{
  id: 'mineral-sunscreen',
  name: 'Mineral Sunscreen SPF 50+',
  category: 'skincare',
  price: 54.9,
  rating: 4.6,
  reviewCount: 94,
  popularity: 84,
  addedAt: '2026-05-14',
  short: 'Very high protection for sensitive and reactive skin.',
  description:
  'A fragrance-free mineral filter recommended by our dermatologists. Lightweight, non-greasy and suitable for children from 3 years old.',
  specs: [
  { label: 'Protection', value: 'SPF 50+ / UVA' },
  { label: 'Volume', value: '50 ml' },
  { label: 'Skin type', value: 'Sensitive, reactive' },
  { label: 'Water resistance', value: '40 minutes' }],

  usage: 'Apply generously before sun exposure. Reapply every 2 hours and after swimming.',
  warnings: ['Avoid contact with eyes.', 'Keep babies under 12 months out of direct sunlight.'],
  stock: { a: 9, b: 0, c: 5 },
  icon: 'sun',
  reviews: [
  { author: 'Inès F.', rating: 5, date: '2026-07-08', text: 'No white cast and no reaction on my sensitive skin.' },
  { author: 'Hélène V.', rating: 4, date: '2026-06-22', text: 'Great for the kids, a little thick.' }]

},
{
  id: 'barrier-repair-cream',
  name: 'Barrier Repair Cream',
  category: 'skincare',
  price: 46,
  rating: 4.7,
  reviewCount: 71,
  popularity: 70,
  addedAt: '2026-09-03',
  short: 'Soothes dry, irritated skin and restores the skin barrier.',
  description:
  'An intensive cream with ceramides, shea butter and panthenol. Ideal for eczema-prone skin and after dermatological treatments.',
  specs: [
  { label: 'Key ingredients', value: 'Ceramides, shea butter, panthenol' },
  { label: 'Volume', value: '100 ml' },
  { label: 'Fragrance', value: 'Fragrance-free' }],

  usage: 'Apply to clean skin once or twice daily, massaging gently until absorbed.',
  warnings: ['For external use only.', 'Discontinue if irritation occurs.'],
  stock: { a: 6, b: 7, c: 1 },
  icon: 'droplet',
  reviews: [
  { author: 'Marion C.', rating: 5, date: '2026-10-20', text: 'The only cream that calms my hands in winter.' },
  { author: 'Youssef A.', rating: 4, date: '2026-09-28', text: 'Rich but absorbs well.' }]

},
{
  id: 'family-first-aid-kit',
  name: 'Family First Aid Kit — 64 pieces',
  category: 'firstaid',
  price: 85,
  rating: 4.8,
  reviewCount: 63,
  popularity: 82,
  addedAt: '2026-10-05',
  short: 'Everything you need for minor injuries at home or on the go.',
  description:
  'A compact, organised kit assembled with our nursing team: dressings, bandages, antiseptic wipes, scissors, tweezers, an emergency blanket and a quick-reference guide.',
  specs: [
  { label: 'Contents', value: '64 items' },
  { label: 'Dimensions', value: '22 × 16 × 7 cm' },
  { label: 'Case', value: 'Water-resistant, with handle' }],

  usage: 'Store in an accessible, dry place. Check expiry dates every six months.',
  warnings: ['For minor injuries only — call 15 or 112 in an emergency.'],
  stock: { a: 5, b: 3, c: 8 },
  icon: 'briefcase',
  reviews: [
  { author: 'Guillaume S.', rating: 5, date: '2026-10-25', text: 'Well organised, everything is easy to find.' },
  { author: 'Anaïs D.', rating: 5, date: '2026-10-11', text: 'Perfect size for the car.' }]

},
{
  id: 'hydrocolloid-plasters',
  name: 'Hydrocolloid Plasters — 20 pack',
  category: 'firstaid',
  price: 19.5,
  rating: 4.3,
  reviewCount: 48,
  popularity: 60,
  addedAt: '2026-02-20',
  short: 'Promotes faster healing of blisters and small wounds.',
  description:
  'Advanced dressings that create a moist healing environment and cushion painful blisters. Waterproof and discreet.',
  specs: [
  { label: 'Quantity', value: '20 plasters, 3 sizes' },
  { label: 'Wear time', value: 'Up to 3 days' },
  { label: 'Waterproof', value: 'Yes' }],

  usage: 'Apply to clean, dry skin. Leave in place until it begins to detach naturally.',
  warnings: ['Do not use on infected wounds.'],
  stock: { a: 20, b: 0, c: 0 },
  icon: 'bandage',
  reviews: [
  { author: 'Clara N.', rating: 4, date: '2026-07-30', text: 'Saved my feet on a hiking trip.' },
  { author: 'Rémi J.', rating: 4, date: '2026-04-14', text: 'Stays on well, even in the shower.' }]

},
{
  id: 'folding-cane',
  name: 'Adjustable Folding Cane',
  category: 'mobility',
  price: 65,
  rating: 4.5,
  reviewCount: 39,
  popularity: 55,
  addedAt: '2026-07-19',
  short: 'Lightweight aluminium cane that folds into four sections.',
  description:
  'A sturdy, height-adjustable cane with an ergonomic soft-grip handle and a non-slip rubber tip. Folds to fit in a handbag.',
  specs: [
  { label: 'Height', value: '84–94 cm, 5 positions' },
  { label: 'Weight', value: '340 g' },
  { label: 'Max. user weight', value: '100 kg' }],

  usage: 'Adjust so the handle sits at wrist height with arms relaxed. Hold on the side opposite the weaker leg.',
  warnings: ['Check the rubber tip regularly and replace when worn.'],
  stock: { a: 3, b: 5, c: 0 },
  icon: 'footprints',
  reviews: [
  { author: 'Jeanne B.', rating: 5, date: '2026-09-09', text: 'Light and easy to fold — the staff adjusted it for me.' },
  { author: 'Henri M.', rating: 4, date: '2026-08-14', text: 'Comfortable handle.' }]

},
{
  id: 'wrist-brace',
  name: 'Wrist Support Brace',
  category: 'mobility',
  price: 42,
  rating: 4.2,
  reviewCount: 52,
  popularity: 58,
  addedAt: '2026-10-22',
  short: 'Stabilises the wrist for sprains, tendonitis and carpal tunnel.',
  description:
  'A breathable brace with a removable palmar splint and adjustable straps. Recommended by our physiotherapists for daytime or night-time wear.',
  specs: [
  { label: 'Sizes', value: 'S, M, L' },
  { label: 'Side', value: 'Left or right' },
  { label: 'Material', value: 'Breathable neoprene-free fabric' }],

  usage: 'Fasten the straps firmly without cutting off circulation. Remove for hygiene and skin checks daily.',
  warnings: ['Seek medical advice if numbness or swelling increases.'],
  stock: { a: 0, b: 0, c: 0 },
  icon: 'hand',
  reviews: [
  { author: 'Sophie P.', rating: 4, date: '2026-10-28', text: 'Helped a lot with typing pain.' },
  { author: 'Mathis E.', rating: 4, date: '2026-10-24', text: 'Good support, runs slightly small.' }]

},
{
  id: 'hand-sanitiser',
  name: 'Hydroalcoholic Hand Gel — 500 ml',
  category: 'hygiene',
  price: 14.5,
  rating: 4.4,
  reviewCount: 177,
  popularity: 88,
  addedAt: '2026-03-02',
  short: 'Kills 99.9 % of germs without water, with soothing aloe vera.',
  description:
  'A fast-drying gel that complies with EN 1500 and EN 14476 standards. Enriched with aloe vera and glycerine to prevent dryness. Pump bottle for home or office.',
  specs: [
  { label: 'Volume', value: '500 ml, pump' },
  { label: 'Alcohol content', value: '70 % ethanol' },
  { label: 'Standards', value: 'EN 1500, EN 14476' }],

  usage: 'Apply one pump to dry hands and rub for 30 seconds until fully dry.',
  warnings: ['Flammable — keep away from heat.', 'Avoid contact with eyes.'],
  stock: { a: 40, b: 35, c: 25 },
  icon: 'droplets',
  reviews: [
  { author: 'Laura W.', rating: 4, date: '2026-05-28', text: "Doesn't leave hands sticky." },
  { author: 'Bastien C.', rating: 5, date: '2026-04-09', text: 'Big bottle, great price.' }]

}];


export const featuredProductIds: string[] = [
'blood-pressure-monitor',
'vitamin-d3',
'family-first-aid-kit',
'mineral-sunscreen'];


export const testimonials: Testimonial[] = [
{
  name: 'Isabelle Moreau',
  context: 'Cardiology patient, Lumen Centre',
  quote:
  'I booked online in two minutes and was seen the same week. Dr. Dubois took the time to explain my ECG and gave me a clear plan. I left feeling genuinely looked after.',
  rating: 5
},
{
  name: 'Thomas & Julie',
  context: 'Parents, Lumen Croix-Rousse',
  quote: 'Our daughter actually looks forward to her check-ups. The pediatric team is patient and kind.',
  rating: 5
},
{
  name: 'Rachid Benyahia',
  context: 'Physiotherapy, Lumen Part-Dieu',
  quote: 'Six sessions after my knee surgery and I am back on my bike. Great follow-up between visits.',
  rating: 5
}];


export const faqs: Faq[] = [
{
  id: 'insurance',
  question: 'Are consultations reimbursed by health insurance?',
  answer:
  'Yes. All our practitioners are contracted with the national health insurance (Sector 1 or OPTAM). Bring your Carte Vitale and your complementary insurance card to your appointment.'
},
{
  id: 'cancel',
  question: 'How do I cancel or reschedule an appointment?',
  answer:
  'Use the link in your confirmation email, or call your location at least 24 hours in advance. Rescheduling is free of charge.'
},
{
  id: 'walkin',
  question: 'Do you accept walk-in patients?',
  answer:
  'General consultations accept a limited number of walk-ins each morning. We recommend booking online to guarantee your time slot.'
},
{
  id: 'pickup',
  question: 'How does product reservation and pickup work?',
  answer:
  'Reserve products online and choose a location. Your order is held at the reception desk for 48 hours — pay on pickup by card or cash.'
},
{
  id: 'results',
  question: 'When will I receive my lab results?',
  answer:
  'Most results are available within 24 to 48 hours. You will receive a secure link by email, and your doctor will contact you if anything needs attention.'
}];