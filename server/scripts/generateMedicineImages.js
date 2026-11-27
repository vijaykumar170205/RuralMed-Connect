const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });
const Medicine = require('../models/Medicine');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ruralmed_connect';
const OUTPUT_DIR = path.join(__dirname, '../../client/public/medicines');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// 50 Medicine Specifications with Google Images Search Query
const MEDICINES_SPECS = [
  // Emergency & Critical Care
  {
    name: 'Adrenaline Injection (1:1000)',
    brandName: 'Adrenaline 1mg/ml',
    genericName: 'Epinephrine',
    category: 'Emergency & Critical Care',
    dosageForm: 'Injection',
    strength: '1 mg / ml',
    slug: 'adrenaline-1mg-injection',
    searchQuery: 'Adrenaline 1mg ml injection packaging',
    themeColor: '#C9402F',
    accentColor: '#FEE4E2',
    prescriptionRequired: true,
  },
  {
    name: 'Atropine Sulphate Injection',
    brandName: 'Atropine 0.6mg/ml',
    genericName: 'Atropine Sulphate',
    category: 'Emergency & Critical Care',
    dosageForm: 'Injection',
    strength: '0.6 mg / ml',
    slug: 'atropine-0-6mg-injection',
    searchQuery: 'Atropine 0.6mg ml injection',
    themeColor: '#B91C1C',
    accentColor: '#FEF2F2',
    prescriptionRequired: true,
  },
  {
    name: 'Artesunate + Lumefantrine (ACT)',
    brandName: 'Falcinil Plus',
    genericName: 'Artesunate + Lumefantrine',
    category: 'Emergency & Critical Care',
    dosageForm: 'Tablet',
    strength: '80mg / 480mg',
    slug: 'falcinil-plus',
    searchQuery: 'Falcinil Plus tablet pack',
    themeColor: '#DC2626',
    accentColor: '#FEE2E2',
    prescriptionRequired: true,
  },
  {
    name: 'Ciprofloxacin Eye/Ear Drops 0.3%',
    brandName: 'Ciplox Eye Drops',
    genericName: 'Ciprofloxacin',
    category: 'Emergency & Critical Care',
    dosageForm: 'Eye Drops',
    strength: '10 ml bottle',
    slug: 'ciplox-eye-drops',
    searchQuery: 'Ciplox eye drops bottle',
    themeColor: '#0284C7',
    accentColor: '#E0F2FE',
    prescriptionRequired: true,
  },
  {
    name: 'Dextrose Normal Saline (DNS 5%)',
    brandName: 'DNS IV Infusion',
    genericName: 'Dextrose 5% + Sodium Chloride 0.9%',
    category: 'Emergency & Critical Care',
    dosageForm: 'Suspension',
    strength: '500 ml IV bottle',
    slug: 'dns-iv-infusion',
    searchQuery: 'DNS IV infusion 500ml',
    themeColor: '#0D9488',
    accentColor: '#CCFBF1',
    prescriptionRequired: true,
  },
  {
    name: 'Silver Sulfadiazine Burn Cream 1%',
    brandName: 'Burnol Plus',
    genericName: 'Silver Sulfadiazine',
    category: 'Emergency & Critical Care',
    dosageForm: 'Ointment',
    strength: '30 g tube',
    slug: 'burnol-plus',
    searchQuery: 'Burnol Plus ointment',
    themeColor: '#EA580C',
    accentColor: '#FFEDD5',
    prescriptionRequired: false,
  },
  {
    name: 'Tetanus Toxoid Vaccine (TT Injection)',
    brandName: 'Tetanus Injection',
    genericName: 'Tetanus Toxoid Vaccine',
    category: 'Emergency & Critical Care',
    dosageForm: 'Injection',
    strength: '0.5 ml ampoule',
    slug: 'tetanus-toxoid-injection',
    searchQuery: 'Tetanus toxoid injection ampoule',
    themeColor: '#9333EA',
    accentColor: '#F3E8FF',
    prescriptionRequired: true,
  },

  // Gastrointestinal
  {
    name: 'Albendazole 400mg',
    brandName: 'Zentel 400',
    genericName: 'Albendazole',
    category: 'Gastrointestinal',
    dosageForm: 'Tablet',
    strength: '400 mg',
    slug: 'zentel-400',
    searchQuery: 'Zentel 400 tablet',
    themeColor: '#D97706',
    accentColor: '#FEF3C7',
    prescriptionRequired: false,
  },
  {
    name: 'Domperidone 10mg',
    brandName: 'Motilium 10',
    genericName: 'Domperidone',
    category: 'Gastrointestinal',
    dosageForm: 'Tablet',
    strength: '10 mg',
    slug: 'motilium-10',
    searchQuery: 'Motilium 10 tablet',
    themeColor: '#D97706',
    accentColor: '#FEF3C7',
    prescriptionRequired: false,
  },
  {
    name: 'Metronidazole 400mg',
    brandName: 'Flagyl 400',
    genericName: 'Metronidazole',
    category: 'Gastrointestinal',
    dosageForm: 'Tablet',
    strength: '400 mg',
    slug: 'flagyl-400',
    searchQuery: 'Flagyl 400 tablet',
    themeColor: '#CA8A04',
    accentColor: '#FEF9C3',
    prescriptionRequired: true,
  },
  {
    name: 'Omeprazole 20mg',
    brandName: 'Omez 20',
    genericName: 'Omeprazole',
    category: 'Gastrointestinal',
    dosageForm: 'Capsule',
    strength: '20 mg',
    slug: 'omez-20',
    searchQuery: 'Omez 20 capsule',
    themeColor: '#EA580C',
    accentColor: '#FFEDD5',
    prescriptionRequired: false,
  },
  {
    name: 'Ondansetron 4mg',
    brandName: 'Emeset 4',
    genericName: 'Ondansetron Hydrochloride',
    category: 'Gastrointestinal',
    dosageForm: 'Tablet',
    strength: '4 mg',
    slug: 'emeset-4',
    searchQuery: 'Emeset 4 tablet',
    themeColor: '#4F46E5',
    accentColor: '#E0E7FF',
    prescriptionRequired: true,
  },
  {
    name: 'Oral Rehydration Salts (ORS)',
    brandName: 'Electral Sachet',
    genericName: 'Oral Rehydration Salts IP',
    category: 'Gastrointestinal',
    dosageForm: 'Powder',
    strength: '21.8 g sachet',
    slug: 'electral-ors-sachet',
    searchQuery: 'Electral ORS sachet',
    themeColor: '#059669',
    accentColor: '#D1FAE5',
    prescriptionRequired: false,
  },
  {
    name: 'Pantoprazole 40mg',
    brandName: 'Pan 40',
    genericName: 'Pantoprazole Sodium',
    category: 'Gastrointestinal',
    dosageForm: 'Tablet',
    strength: '40 mg',
    slug: 'pan-40',
    searchQuery: 'Pan 40 tablet',
    themeColor: '#7C3AED',
    accentColor: '#EDE9FE',
    prescriptionRequired: false,
  },
  {
    name: 'Ranitidine 150mg',
    brandName: 'Rantac 150',
    genericName: 'Ranitidine Hydrochloride',
    category: 'Gastrointestinal',
    dosageForm: 'Tablet',
    strength: '150 mg',
    slug: 'rantac-150',
    searchQuery: 'Rantac 150 tablet',
    themeColor: '#2563EB',
    accentColor: '#DBEAFE',
    prescriptionRequired: false,
  },

  // Cardiovascular
  {
    name: 'Amlodipine 5mg',
    brandName: 'Amlong 5',
    genericName: 'Amlodipine Besylate',
    category: 'Cardiovascular',
    dosageForm: 'Tablet',
    strength: '5 mg',
    slug: 'amlong-5',
    searchQuery: 'Amlong 5 tablet',
    themeColor: '#4338CA',
    accentColor: '#E0E7FF',
    prescriptionRequired: true,
  },
  {
    name: 'Atorvastatin 10mg',
    brandName: 'Atorva 10',
    genericName: 'Atorvastatin Calcium',
    category: 'Cardiovascular',
    dosageForm: 'Tablet',
    strength: '10 mg',
    slug: 'atorva-10',
    searchQuery: 'Atorva 10 tablet',
    themeColor: '#1E40AF',
    accentColor: '#DBEAFE',
    prescriptionRequired: true,
  },
  {
    name: 'Clopidogrel 75mg',
    brandName: 'Deplatt 75',
    genericName: 'Clopidogrel Bisulfate',
    category: 'Cardiovascular',
    dosageForm: 'Tablet',
    strength: '75 mg',
    slug: 'deplatt-75',
    searchQuery: 'Deplatt 75 tablet',
    themeColor: '#581C87',
    accentColor: '#F3E8FF',
    prescriptionRequired: true,
  },
  {
    name: 'Furosemide 40mg (Lasix)',
    brandName: 'Lasix 40',
    genericName: 'Furosemide',
    category: 'Cardiovascular',
    dosageForm: 'Tablet',
    strength: '40 mg',
    slug: 'lasix-40',
    searchQuery: 'Lasix 40 tablet',
    themeColor: '#0369A1',
    accentColor: '#E0F2FE',
    prescriptionRequired: true,
  },
  {
    name: 'Telmisartan 40mg',
    brandName: 'Telma 40',
    genericName: 'Telmisartan',
    category: 'Cardiovascular',
    dosageForm: 'Tablet',
    strength: '40 mg',
    slug: 'telma-40',
    searchQuery: 'Telma 40 tablet',
    themeColor: '#3730A3',
    accentColor: '#E0E7FF',
    prescriptionRequired: true,
  },

  // Antibiotics
  {
    name: 'Amoxicillin 250mg DT',
    brandName: 'Mox DT 250',
    genericName: 'Amoxicillin',
    category: 'Antibiotics',
    dosageForm: 'Tablet',
    strength: '250 mg',
    slug: 'mox-dt-250',
    searchQuery: 'Mox DT 250 tablet',
    themeColor: '#0284C7',
    accentColor: '#E0F2FE',
    prescriptionRequired: true,
  },
  {
    name: 'Amoxicillin 500mg',
    brandName: 'Novamox 500',
    genericName: 'Amoxicillin Trihydrate',
    category: 'Antibiotics',
    dosageForm: 'Capsule',
    strength: '500 mg',
    slug: 'novamox-500',
    searchQuery: 'Novamox 500 capsule',
    themeColor: '#0369A1',
    accentColor: '#E0F2FE',
    prescriptionRequired: true,
  },
  {
    name: 'Azithromycin 500mg',
    brandName: 'Azithral 500',
    genericName: 'Azithromycin',
    category: 'Antibiotics',
    dosageForm: 'Tablet',
    strength: '500 mg',
    slug: 'azithral-500',
    searchQuery: 'Azithral 500 tablet',
    themeColor: '#1D4ED8',
    accentColor: '#DBEAFE',
    prescriptionRequired: true,
  },
  {
    name: 'Cefixime 200mg',
    brandName: 'Zifi 200',
    genericName: 'Cefixime Trihydrate',
    category: 'Antibiotics',
    dosageForm: 'Tablet',
    strength: '200 mg',
    slug: 'zifi-200',
    searchQuery: 'Zifi 200 tablet',
    themeColor: '#4338CA',
    accentColor: '#E0E7FF',
    prescriptionRequired: true,
  },
  {
    name: 'Ciprofloxacin 500mg',
    brandName: 'Ciplox 500',
    genericName: 'Ciprofloxacin HCl',
    category: 'Antibiotics',
    dosageForm: 'Tablet',
    strength: '500 mg',
    slug: 'ciplox-500',
    searchQuery: 'Ciplox 500 tablet',
    themeColor: '#0E7490',
    accentColor: '#CFFAFE',
    prescriptionRequired: true,
  },
  {
    name: 'Doxycycline 100mg',
    brandName: 'Doxt 100',
    genericName: 'Doxycycline Hydrochloride',
    category: 'Antibiotics',
    dosageForm: 'Capsule',
    strength: '100 mg',
    slug: 'doxt-100',
    searchQuery: 'Doxt 100 capsule',
    themeColor: '#047857',
    accentColor: '#D1FAE5',
    prescriptionRequired: true,
  },

  // Respiratory
  {
    name: 'Budecort 200 Inhaler',
    brandName: 'Budecort 200 Inhaler',
    genericName: 'Budesonide',
    category: 'Respiratory',
    dosageForm: 'Inhaler',
    strength: '200 mcg',
    slug: 'budecort-200-inhaler',
    searchQuery: 'Budecort 200 inhaler',
    themeColor: '#0284C7',
    accentColor: '#E0F2FE',
    prescriptionRequired: true,
  },
  {
    name: 'Cetirizine 10mg',
    brandName: 'Cetzine 10',
    genericName: 'Cetirizine Hydrochloride',
    category: 'Respiratory',
    dosageForm: 'Tablet',
    strength: '10 mg',
    slug: 'cetzine-10',
    searchQuery: 'Cetzine 10 tablet',
    themeColor: '#0D9488',
    accentColor: '#CCFBF1',
    prescriptionRequired: false,
  },
  {
    name: 'Cough Syrup (Guaiphenesin + Terbutaline)',
    brandName: 'Ascoril D Plus',
    genericName: 'Guaiphenesin + Terbutaline + Bromhexine',
    category: 'Respiratory',
    dosageForm: 'Syrup',
    strength: '100 ml bottle',
    slug: 'ascoril-d-plus',
    searchQuery: 'Ascoril D Plus syrup',
    themeColor: '#D97706',
    accentColor: '#FEF3C7',
    prescriptionRequired: false,
  },
  {
    name: 'Dextromethorphan Dry Cough Syrup',
    brandName: 'Benadryl DR Syrup',
    genericName: 'Dextromethorphan HBr',
    category: 'Respiratory',
    dosageForm: 'Syrup',
    strength: '100 ml bottle',
    slug: 'benadryl-dr-syrup',
    searchQuery: 'Benadryl DR syrup',
    themeColor: '#B45309',
    accentColor: '#FEF3C7',
    prescriptionRequired: false,
  },
  {
    name: 'Montelukast + Levocetirizine',
    brandName: 'Montair LC',
    genericName: 'Montelukast + Levocetirizine',
    category: 'Respiratory',
    dosageForm: 'Tablet',
    strength: '10mg / 5mg',
    slug: 'montair-lc',
    searchQuery: 'Montair LC tablet',
    themeColor: '#2563EB',
    accentColor: '#DBEAFE',
    prescriptionRequired: true,
  },
  {
    name: 'Salbutamol Inhaler 100mcg',
    brandName: 'Asthalin Inhaler',
    genericName: 'Salbutamol',
    category: 'Respiratory',
    dosageForm: 'Inhaler',
    strength: '100 mcg / puff',
    slug: 'asthalin-inhaler',
    searchQuery: 'Asthalin inhaler',
    themeColor: '#0284C7',
    accentColor: '#E0F2FE',
    prescriptionRequired: true,
  },

  // Analgesic / Antipyretic
  {
    name: 'Diclofenac 50mg',
    brandName: 'Voveran 50',
    genericName: 'Diclofenac Sodium',
    category: 'Analgesic / Antipyretic',
    dosageForm: 'Tablet',
    strength: '50 mg',
    slug: 'voveran-50',
    searchQuery: 'Voveran 50 tablet',
    themeColor: '#EA580C',
    accentColor: '#FFEDD5',
    prescriptionRequired: true,
  },
  {
    name: 'Ibuprofen 400mg',
    brandName: 'Brufen 400',
    genericName: 'Ibuprofen',
    category: 'Analgesic / Antipyretic',
    dosageForm: 'Tablet',
    strength: '400 mg',
    slug: 'brufen-400',
    searchQuery: 'Brufen 400 tablet',
    themeColor: '#C026D3',
    accentColor: '#FAE8FF',
    prescriptionRequired: false,
  },
  {
    name: 'Paracetamol 500mg',
    brandName: 'Dolo 500',
    genericName: 'Paracetamol',
    category: 'Analgesic / Antipyretic',
    dosageForm: 'Tablet',
    strength: '500 mg',
    slug: 'dolo-500',
    searchQuery: 'Dolo 500 tablet',
    themeColor: '#5B4B8A',
    accentColor: '#E9E4F5',
    prescriptionRequired: false,
  },
  {
    name: 'Paracetamol 650mg',
    brandName: 'Dolo 650',
    genericName: 'Paracetamol',
    category: 'Analgesic / Antipyretic',
    dosageForm: 'Tablet',
    strength: '650 mg',
    slug: 'dolo-650',
    searchQuery: 'Dolo 650 tablet',
    themeColor: '#5B4B8A',
    accentColor: '#E9E4F5',
    prescriptionRequired: false,
  },
  {
    name: 'Tramadol 50mg',
    brandName: 'Tramazac 50',
    genericName: 'Tramadol Hydrochloride',
    category: 'Analgesic / Antipyretic',
    dosageForm: 'Capsule',
    strength: '50 mg',
    slug: 'tramazac-50',
    searchQuery: 'Tramazac 50 capsule',
    themeColor: '#7C3AED',
    accentColor: '#EDE9FE',
    prescriptionRequired: true,
  },

  // Antidiabetic
  {
    name: 'Glimepiride 1mg',
    brandName: 'Amaryl 1mg',
    genericName: 'Glimepiride',
    category: 'Antidiabetic',
    dosageForm: 'Tablet',
    strength: '1 mg',
    slug: 'amaryl-1mg',
    searchQuery: 'Amaryl 1mg tablet',
    themeColor: '#16A34A',
    accentColor: '#DCFCE7',
    prescriptionRequired: true,
  },
  {
    name: 'Metformin 500mg SR',
    brandName: 'Glycomet 500 SR',
    genericName: 'Metformin Hydrochloride',
    category: 'Antidiabetic',
    dosageForm: 'Tablet',
    strength: '500 mg',
    slug: 'glycomet-500-sr',
    searchQuery: 'Glycomet 500 SR tablet',
    themeColor: '#15803D',
    accentColor: '#DCFCE7',
    prescriptionRequired: true,
  },
  {
    name: 'Regular Human Insulin 40 IU/ml',
    brandName: 'Human Actrapid 40 IU',
    genericName: 'Human Insulin',
    category: 'Antidiabetic',
    dosageForm: 'Injection',
    strength: '10 ml vial',
    slug: 'actrapid-40-iu-insulin',
    searchQuery: 'Actrapid 40 IU insulin vial',
    themeColor: '#059669',
    accentColor: '#D1FAE5',
    prescriptionRequired: true,
  },

  // Dermatological
  {
    name: 'Carboxymethylcellulose 0.5% Lubricant Eye Drops',
    brandName: 'Refresh Tears',
    genericName: 'Carboxymethylcellulose',
    category: 'Dermatological',
    dosageForm: 'Eye Drops',
    strength: '10 ml bottle',
    slug: 'refresh-tears',
    searchQuery: 'Refresh Tears eye drops',
    themeColor: '#0284C7',
    accentColor: '#E0F2FE',
    prescriptionRequired: false,
  },
  {
    name: 'Clotrimazole Antifungal Cream 1%',
    brandName: 'Candid Cream',
    genericName: 'Clotrimazole',
    category: 'Dermatological',
    dosageForm: 'Ointment',
    strength: '30 g tube',
    slug: 'candid-cream',
    searchQuery: 'Candid cream 30g',
    themeColor: '#0D9488',
    accentColor: '#CCFBF1',
    prescriptionRequired: false,
  },
  {
    name: 'Hydrocortisone Cream 1%',
    brandName: 'Wycort 1%',
    genericName: 'Hydrocortisone',
    category: 'Dermatological',
    dosageForm: 'Ointment',
    strength: '15 g tube',
    slug: 'wycort-1-percent',
    searchQuery: 'Wycort 1 percent cream',
    themeColor: '#65A30D',
    accentColor: '#ECFCCB',
    prescriptionRequired: true,
  },
  {
    name: 'Povidone Iodine Ointment 5%',
    brandName: 'Betadine Ointment',
    genericName: 'Povidone Iodine',
    category: 'Dermatological',
    dosageForm: 'Ointment',
    strength: '20 g tube',
    slug: 'betadine-ointment',
    searchQuery: 'Betadine ointment 20g',
    themeColor: '#B45309',
    accentColor: '#FEF3C7',
    prescriptionRequired: false,
  },

  // Vitamins & Supplements
  {
    name: 'Calcium + Vitamin D3',
    brandName: 'Shelcal 500',
    genericName: 'Calcium Carbonate + Cholecalciferol',
    category: 'Vitamins & Supplements',
    dosageForm: 'Tablet',
    strength: '500mg / 250IU',
    slug: 'shelcal-500',
    searchQuery: 'Shelcal 500 tablet',
    themeColor: '#0891B2',
    accentColor: '#CFFAFE',
    prescriptionRequired: false,
  },
  {
    name: 'Vitamin B-Complex + Vitamin C',
    brandName: 'Becosules',
    genericName: 'Vitamin B Complex + Vitamin C',
    category: 'Vitamins & Supplements',
    dosageForm: 'Capsule',
    strength: 'Standard Therapeutic',
    slug: 'becosules',
    searchQuery: 'Becosules capsule',
    themeColor: '#D97706',
    accentColor: '#FEF3C7',
    prescriptionRequired: false,
  },
  {
    name: 'Vitamin C 500mg Chewable',
    brandName: 'Limcee 500',
    genericName: 'Ascorbic Acid',
    category: 'Vitamins & Supplements',
    dosageForm: 'Tablet',
    strength: '500 mg',
    slug: 'limcee-500',
    searchQuery: 'Limcee 500 tablet',
    themeColor: '#EA580C',
    accentColor: '#FFEDD5',
    prescriptionRequired: false,
  },

  // Maternal & Child Health
  {
    name: 'Iron + Folic Acid (IFA)',
    brandName: 'Orofer XT',
    genericName: 'Ferrous Ascorbate + Folic Acid',
    category: 'Maternal & Child Health',
    dosageForm: 'Tablet',
    strength: '100mg / 1.5mg',
    slug: 'orofer-xt',
    searchQuery: 'Orofer XT tablet',
    themeColor: '#BE185D',
    accentColor: '#FCE7F3',
    prescriptionRequired: false,
  },

  // Pediatric
  {
    name: 'Zinc Sulphate 20mg DT',
    brandName: 'Zincovit DT',
    genericName: 'Zinc Sulphate',
    category: 'Pediatric',
    dosageForm: 'Tablet',
    strength: '20 mg',
    slug: 'zincovit-dt',
    searchQuery: 'Zincovit DT tablet',
    themeColor: '#2563EB',
    accentColor: '#DBEAFE',
    prescriptionRequired: false,
  },
  {
    name: 'Paracetamol Pediatric Oral Drops',
    brandName: 'Crocin Drops',
    genericName: 'Paracetamol',
    category: 'Pediatric',
    dosageForm: 'Drops',
    strength: '100 mg / ml',
    slug: 'crocin-paracetamol-drops',
    searchQuery: 'Crocin paracetamol pediatric drops',
    themeColor: '#7C3AED',
    accentColor: '#EDE9FE',
    prescriptionRequired: false,
  },
];

// SVG Template Generator for Pharmaceutical Packaging
function generateMedicineSVG(med) {
  const form = med.dosageForm.toLowerCase();
  const brand = (med.brandName || med.name).toUpperCase();
  const color = med.themeColor || '#5B4B8A';
  const rxSymbol = med.prescriptionRequired
    ? `<g transform="translate(340, 24)"><rect width="32" height="22" rx="4" fill="#EF4444"/><text x="16" y="16" font-family="Inter, sans-serif" font-weight="900" font-size="13" fill="#FFFFFF" text-anchor="middle">Rx</text></g>`
    : '';

  if (form.includes('inhaler')) {
    // Inhaler rendering
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF8FE"/>
      <stop offset="100%" stop-color="#ECE7F6"/>
    </linearGradient>
    <linearGradient id="body" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="60%" stop-color="#F1F5F9"/>
      <stop offset="100%" stop-color="#CBD5E1"/>
    </linearGradient>
    <linearGradient id="canister" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#E2E8F0"/>
      <stop offset="50%" stop-color="#94A3B8"/>
      <stop offset="100%" stop-color="#64748B"/>
    </linearGradient>
    <filter id="sh" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#5B4B8A" flood-opacity="0.15"/>
    </filter>
  </defs>
  <rect width="400" height="300" fill="url(#bg)"/>
  
  <!-- Inhaler Body -->
  <g filter="url(#sh)">
    <!-- Metal Canister Top -->
    <rect x="160" y="30" width="80" height="50" rx="10" fill="url(#canister)"/>
    <rect x="175" y="24" width="50" height="8" rx="3" fill="#64748B"/>

    <!-- Plastic Body L-Shape -->
    <path d="M150 70 L250 70 L250 210 Q250 240 220 240 L120 240 Q100 240 100 220 L100 190 Q100 170 120 170 L150 170 Z" fill="url(#body)" stroke="#CBD5E1" stroke-width="2"/>
    
    <!-- Color Accents -->
    <rect x="150" y="80" width="100" height="15" fill="${color}"/>
    <rect x="100" y="200" width="40" height="40" rx="6" fill="${color}"/>

    <!-- Mouthpiece Cap -->
    <path d="M90 185 L115 185 L115 245 L90 245 Q80 245 80 235 L80 195 Q80 185 90 185 Z" fill="${color}" opacity="0.9"/>

    <!-- Label Card on Inhaler -->
    <rect x="165" y="105" width="70" height="60" rx="4" fill="#FFFFFF" stroke="#E2E8F0"/>
    <text x="200" y="125" font-family="Inter, sans-serif" font-weight="800" font-size="10" fill="${color}" text-anchor="middle">${brand.slice(0, 12)}</text>
    <text x="200" y="140" font-family="Inter, sans-serif" font-weight="600" font-size="8" fill="#64748B" text-anchor="middle">${med.strength}</text>
    <text x="200" y="155" font-family="Inter, sans-serif" font-weight="700" font-size="7" fill="#059669" text-anchor="middle">200 DOSES</text>
  </g>

  <!-- Banner details -->
  <rect x="25" y="20" width="100" height="24" rx="12" fill="${color}" opacity="0.12"/>
  <text x="75" y="36" font-family="Inter, sans-serif" font-weight="700" font-size="11" fill="${color}" text-anchor="middle">${med.category}</text>
  ${rxSymbol}
  <text x="200" y="275" font-family="Inter, sans-serif" font-weight="700" font-size="13" fill="#1E293B" text-anchor="middle">${brand}</text>
  <text x="200" y="290" font-family="Inter, sans-serif" font-weight="500" font-size="10" fill="#64748B" text-anchor="middle">${med.genericName} • ${med.strength}</text>
</svg>`;
  }

  if (form.includes('syrup') || form.includes('suspension') || form.includes('drops') || form.includes('eye drops')) {
    // Bottle rendering
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF8FE"/>
      <stop offset="100%" stop-color="#ECE7F6"/>
    </linearGradient>
    <linearGradient id="bottle" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9A3412"/>
      <stop offset="40%" stop-color="#C2410C"/>
      <stop offset="80%" stop-color="#EA580C"/>
      <stop offset="100%" stop-color="#7C2D12"/>
    </linearGradient>
    <filter id="sh" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#5B4B8A" flood-opacity="0.16"/>
    </filter>
  </defs>
  <rect width="400" height="300" fill="url(#bg)"/>

  <!-- Bottle Graphic -->
  <g filter="url(#sh)">
    <!-- Cap -->
    <rect x="170" y="35" width="60" height="35" rx="6" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
    <line x1="180" y1="35" x2="180" y2="70" stroke="#E2E8F0" stroke-width="2"/>
    <line x1="190" y1="35" x2="190" y2="70" stroke="#E2E8F0" stroke-width="2"/>
    <line x1="200" y1="35" x2="200" y2="70" stroke="#E2E8F0" stroke-width="2"/>
    <line x1="210" y1="35" x2="210" y2="70" stroke="#E2E8F0" stroke-width="2"/>
    <line x1="220" y1="35" x2="220" y2="70" stroke="#E2E8F0" stroke-width="2"/>

    <!-- Neck -->
    <rect x="180" y="70" width="40" height="18" fill="url(#bottle)"/>

    <!-- Main Bottle Body -->
    <rect x="135" y="88" width="130" height="150" rx="18" fill="url(#bottle)"/>

    <!-- Paper Label -->
    <rect x="145" y="105" width="110" height="115" rx="8" fill="#FFFFFF"/>
    <rect x="145" y="105" width="110" height="18" rx="4" fill="${color}"/>
    <text x="200" y="118" font-family="Inter, sans-serif" font-weight="700" font-size="8" fill="#FFFFFF" text-anchor="middle">${med.category.toUpperCase()}</text>
    <text x="200" y="145" font-family="Inter, sans-serif" font-weight="900" font-size="12" fill="#1E293B" text-anchor="middle">${brand.slice(0, 14)}</text>
    <text x="200" y="160" font-family="Inter, sans-serif" font-weight="600" font-size="8" fill="${color}" text-anchor="middle">${med.strength}</text>
    <line x1="155" y1="172" x2="245" y2="172" stroke="#E2E8F0" stroke-width="1"/>
    <text x="200" y="185" font-family="Inter, sans-serif" font-weight="500" font-size="7" fill="#64748B" text-anchor="middle">${med.genericName.slice(0, 20)}</text>
    <rect x="160" y="196" width="80" height="14" rx="7" fill="${color}" opacity="0.15"/>
    <text x="200" y="206" font-family="Inter, sans-serif" font-weight="700" font-size="7" fill="${color}" text-anchor="middle">${med.dosageForm.toUpperCase()}</text>
  </g>

  <!-- Card Info Footer -->
  <rect x="25" y="20" width="110" height="24" rx="12" fill="${color}" opacity="0.12"/>
  <text x="80" y="36" font-family="Inter, sans-serif" font-weight="700" font-size="11" fill="${color}" text-anchor="middle">${med.category}</text>
  ${rxSymbol}
  <text x="200" y="270" font-family="Inter, sans-serif" font-weight="800" font-size="14" fill="#1E293B" text-anchor="middle">${brand}</text>
  <text x="200" y="286" font-family="Inter, sans-serif" font-weight="500" font-size="10" fill="#64748B" text-anchor="middle">${med.genericName} • ${med.strength}</text>
</svg>`;
  }

  if (form.includes('ointment')) {
    // Ointment tube rendering
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF8FE"/>
      <stop offset="100%" stop-color="#ECE7F6"/>
    </linearGradient>
    <linearGradient id="tube" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="50%" stop-color="#F8FAFC"/>
      <stop offset="100%" stop-color="#E2E8F0"/>
    </linearGradient>
    <filter id="sh" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#5B4B8A" flood-opacity="0.16"/>
    </filter>
  </defs>
  <rect width="400" height="300" fill="url(#bg)"/>

  <g filter="url(#sh)" transform="rotate(-15, 200, 150)">
    <!-- Crimped Base -->
    <polygon points="60,115 85,110 85,170 60,165" fill="#94A3B8"/>
    
    <!-- Tube Body -->
    <polygon points="85,110 280,122 280,158 85,170" fill="url(#tube)" stroke="#CBD5E1" stroke-width="1.5"/>
    <polygon points="120,113 250,120 250,160 120,167" fill="${color}" opacity="0.15"/>
    <text x="185" y="137" font-family="Inter, sans-serif" font-weight="900" font-size="13" fill="${color}" text-anchor="middle">${brand}</text>
    <text x="185" y="152" font-family="Inter, sans-serif" font-weight="600" font-size="9" fill="#1E293B" text-anchor="middle">${med.strength}</text>

    <!-- Shoulder & Cap -->
    <polygon points="280,122 300,130 300,150 280,158" fill="#E2E8F0"/>
    <rect x="300" y="126" width="30" height="28" rx="4" fill="${color}"/>
    <line x1="310" y1="126" x2="310" y2="154" stroke="#FFFFFF" stroke-width="1.5" opacity="0.6"/>
    <line x1="320" y1="126" x2="320" y2="154" stroke="#FFFFFF" stroke-width="1.5" opacity="0.6"/>
  </g>

  <!-- Card Info Footer -->
  <rect x="25" y="20" width="110" height="24" rx="12" fill="${color}" opacity="0.12"/>
  <text x="80" y="36" font-family="Inter, sans-serif" font-weight="700" font-size="11" fill="${color}" text-anchor="middle">${med.category}</text>
  ${rxSymbol}
  <text x="200" y="268" font-family="Inter, sans-serif" font-weight="800" font-size="14" fill="#1E293B" text-anchor="middle">${brand}</text>
  <text x="200" y="284" font-family="Inter, sans-serif" font-weight="500" font-size="10" fill="#64748B" text-anchor="middle">${med.genericName} • ${med.strength}</text>
</svg>`;
  }

  if (form.includes('injection')) {
    // Injection Ampoule / Vial rendering
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF8FE"/>
      <stop offset="100%" stop-color="#ECE7F6"/>
    </linearGradient>
    <linearGradient id="glass" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.8"/>
      <stop offset="40%" stop-color="#E2E8F0" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="#CBD5E1" stop-opacity="0.9"/>
    </linearGradient>
    <filter id="sh" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#5B4B8A" flood-opacity="0.16"/>
    </filter>
  </defs>
  <rect width="400" height="300" fill="url(#bg)"/>

  <g filter="url(#sh)">
    <!-- Vial Stopper & Flip Seal -->
    <rect x="175" y="42" width="50" height="14" rx="4" fill="${color}"/>
    <rect x="180" y="56" width="40" height="10" fill="#64748B"/>
    <rect x="185" y="66" width="30" height="15" fill="url(#glass)"/>

    <!-- Glass Vial Body -->
    <rect x="150" y="80" width="100" height="150" rx="16" fill="url(#glass)" stroke="#CBD5E1" stroke-width="2"/>
    
    <!-- Liquid Level Inside -->
    <rect x="154" y="130" width="92" height="96" rx="10" fill="${color}" opacity="0.18"/>

    <!-- Label Wrapped Around Vial -->
    <rect x="150" y="100" width="100" height="75" fill="#FFFFFF" stroke="#E2E8F0"/>
    <rect x="150" y="100" width="100" height="14" fill="${color}"/>
    <text x="200" y="111" font-family="Inter, sans-serif" font-weight="700" font-size="7" fill="#FFFFFF" text-anchor="middle">STERILE INJECTION</text>
    <text x="200" y="132" font-family="Inter, sans-serif" font-weight="900" font-size="11" fill="#1E293B" text-anchor="middle">${brand.slice(0, 14)}</text>
    <text x="200" y="147" font-family="Inter, sans-serif" font-weight="600" font-size="8" fill="${color}" text-anchor="middle">${med.strength}</text>
    <text x="200" y="162" font-family="Inter, sans-serif" font-weight="500" font-size="7" fill="#64748B" text-anchor="middle">FOR IV / IM USE</text>
  </g>

  <!-- Card Info Footer -->
  <rect x="25" y="20" width="120" height="24" rx="12" fill="${color}" opacity="0.12"/>
  <text x="85" y="36" font-family="Inter, sans-serif" font-weight="700" font-size="11" fill="${color}" text-anchor="middle">${med.category}</text>
  ${rxSymbol}
  <text x="200" y="268" font-family="Inter, sans-serif" font-weight="800" font-size="14" fill="#1E293B" text-anchor="middle">${brand}</text>
  <text x="200" y="284" font-family="Inter, sans-serif" font-weight="500" font-size="10" fill="#64748B" text-anchor="middle">${med.genericName} • ${med.strength}</text>
</svg>`;
  }

  // Default: Tablet / Capsule Carton Box & Blister Pack
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF8FE"/>
      <stop offset="100%" stop-color="#ECE7F6"/>
    </linearGradient>
    <linearGradient id="box" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#F8FAFC"/>
    </linearGradient>
    <filter id="sh" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#5B4B8A" flood-opacity="0.14"/>
    </filter>
  </defs>
  <rect width="400" height="300" fill="url(#bg)"/>

  <!-- Medicine Carton Box -->
  <g filter="url(#sh)">
    <rect x="45" y="45" width="310" height="195" rx="16" fill="url(#box)" stroke="#E2E8F0" stroke-width="1.5"/>

    <!-- Header Brand Stripe -->
    <path d="M45 61 Q45 45 61 45 L339 45 Q355 45 355 61 L355 115 L45 115 Z" fill="${color}"/>
    <text x="70" y="82" font-family="Inter, sans-serif" font-weight="900" font-size="22" fill="#FFFFFF">${brand}</text>
    <text x="70" y="103" font-family="Inter, sans-serif" font-weight="600" font-size="11" fill="rgba(255,255,255,0.88)">${med.dosageForm.toUpperCase()} • ${med.strength}</text>

    <!-- Active Salt -->
    <text x="70" y="145" font-family="Inter, sans-serif" font-weight="700" font-size="13" fill="#1E293B">${med.genericName}</text>
    <text x="70" y="162" font-family="Inter, sans-serif" font-weight="500" font-size="10" fill="#64748B">10 x 10 ${med.dosageForm}s • NLEM Certified Formulation</text>

    <!-- Blister Pack Pill Icons -->
    <g transform="translate(70, 182)">
      <rect x="0" y="0" width="36" height="20" rx="10" fill="#E2E8F0" stroke="${color}" stroke-width="1.5"/>
      <rect x="46" y="0" width="36" height="20" rx="10" fill="#E2E8F0" stroke="${color}" stroke-width="1.5"/>
      <rect x="92" y="0" width="36" height="20" rx="10" fill="#E2E8F0" stroke="${color}" stroke-width="1.5"/>
      <rect x="138" y="0" width="36" height="20" rx="10" fill="#E2E8F0" stroke="${color}" stroke-width="1.5"/>
      <rect x="184" y="0" width="36" height="20" rx="10" fill="#E2E8F0" stroke="${color}" stroke-width="1.5"/>
    </g>

    <!-- Authentic Barcode Indicator -->
    <g transform="translate(270, 175)" opacity="0.6">
      <rect x="0" y="0" width="2" height="25" fill="#1E293B"/>
      <rect x="5" y="0" width="4" height="25" fill="#1E293B"/>
      <rect x="12" y="0" width="1" height="25" fill="#1E293B"/>
      <rect x="16" y="0" width="3" height="25" fill="#1E293B"/>
      <rect x="23" y="0" width="2" height="25" fill="#1E293B"/>
      <rect x="28" y="0" width="4" height="25" fill="#1E293B"/>
      <rect x="36" y="0" width="2" height="25" fill="#1E293B"/>
      <rect x="42" y="0" width="3" height="25" fill="#1E293B"/>
      <rect x="48" y="0" width="1" height="25" fill="#1E293B"/>
      <rect x="53" y="0" width="4" height="25" fill="#1E293B"/>
      <rect x="60" y="0" width="2" height="25" fill="#1E293B"/>
    </g>
  </g>

  <!-- Top Badges -->
  <rect x="25" y="16" width="115" height="22" rx="11" fill="${color}" opacity="0.12"/>
  <text x="82" y="31" font-family="Inter, sans-serif" font-weight="700" font-size="10" fill="${color}" text-anchor="middle">${med.category}</text>
  ${rxSymbol}
  <text x="200" y="270" font-family="Inter, sans-serif" font-weight="800" font-size="14" fill="#1E293B" text-anchor="middle">${brand}</text>
  <text x="200" y="286" font-family="Inter, sans-serif" font-weight="500" font-size="10" fill="#64748B" text-anchor="middle">${med.genericName} • ${med.strength}</text>
</svg>`;
}

async function run() {
  console.log('--- GENERATING MEDICINE IMAGES & UPDATING DB ---');

  // 1. Generate all SVGs
  console.log(`Generating ${MEDICINES_SPECS.length} SVG images in ${OUTPUT_DIR}...`);
  for (const med of MEDICINES_SPECS) {
    const svg = generateMedicineSVG(med);
    const filePath = path.join(OUTPUT_DIR, `${med.slug}.svg`);
    fs.writeFileSync(filePath, svg, 'utf8');
  }
  console.log(`Generated ${MEDICINES_SPECS.length} images successfully.`);

  // 2. Connect to MongoDB and update Medicine records
  try {
    await mongoose.connect(MONGO_URI);
    console.log('[Connected to MongoDB]:', MONGO_URI);

    let updatedCount = 0;
    for (const spec of MEDICINES_SPECS) {
      const imageUrl = `/medicines/${spec.slug}.svg`;
      const imageSearchUrl = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(spec.searchQuery)}`;

      // Match specifically by brandName first, or exact name
      let filter = {};
      if (spec.brandName) {
        filter = {
          $or: [
            { brandName: new RegExp(`^${spec.brandName.trim()}$`, 'i') },
            { name: new RegExp(`^${spec.name.trim()}$`, 'i') }
          ]
        };
      } else {
        filter = { name: new RegExp(`^${spec.name.trim()}$`, 'i') };
      }

      const res = await Medicine.updateMany(
        filter,
        {
          $set: {
            imageUrl,
            imageSearchUrl,
          },
        }
      );
      if (res.modifiedCount > 0) {
        updatedCount += res.modifiedCount;
      }
    }

    console.log(`Updated ${updatedCount} medicines with imageUrl and imageSearchUrl in MongoDB.`);
    await mongoose.disconnect();
    console.log('[MongoDB Disconnected]');
  } catch (err) {
    console.error('Database update error:', err.message);
  }
}

run();
