const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const QRCode = require('qrcode');

dotenv.config({ path: '../.env' });

const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Pharmacy = require('../models/Pharmacy');
const DeliveryPartner = require('../models/DeliveryPartner');
const Supplier = require('../models/Supplier');
const Medicine = require('../models/Medicine');
const MedicineBatch = require('../models/MedicineBatch');
const Inventory = require('../models/Inventory');
const Prescription = require('../models/Prescription');
const Order = require('../models/Order');
const MedicineRequest = require('../models/MedicineRequest');
const StockRequest = require('../models/StockRequest');
const ShortageReport = require('../models/ShortageReport');
const DemandPrediction = require('../models/DemandPrediction');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const Appointment = require('../models/Appointment');
const Invoice = require('../models/Invoice');
const SupplyChainInventory = require('../models/SupplyChainInventory');
const SupplyChainOrder = require('../models/SupplyChainOrder');
const AvailabilitySearch = require('../models/AvailabilitySearch');
const Wholesaler = require('../models/Wholesaler');
const Distributor = require('../models/Distributor');
const Manufacturer = require('../models/Manufacturer');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ruralmed_connect';

// Realistic Odisha Coordinates & Locations
const ODISHA_LOCATIONS = [
  { village: 'Pipili', district: 'Puri', pincode: '752104', lat: 20.1167, lng: 85.8333, full: 'Near Applique Market, Pipili, Puri' },
  { village: 'Jatni', district: 'Khordha', pincode: '752050', lat: 20.1608, lng: 85.7067, full: 'Station Bazaar, Jatni, Khordha' },
  { village: 'Balipatna', district: 'Khordha', pincode: '752102', lat: 20.1833, lng: 85.9500, full: 'Block Office Road, Balipatna, Khordha' },
  { village: 'Nimapada', district: 'Puri', pincode: '752106', lat: 20.0667, lng: 86.0167, full: 'Hospital Chowk, Nimapada, Puri' },
  { village: 'Begunia', district: 'Khordha', pincode: '752062', lat: 20.2100, lng: 85.4600, full: 'Main Market, Begunia, Khordha' },
  { village: 'Delanga', district: 'Puri', pincode: '752015', lat: 20.0833, lng: 85.7667, full: 'Near Delanga Station, Puri' },
  { village: 'Salipur', district: 'Cuttack', pincode: '754202', lat: 20.4833, lng: 86.0167, full: 'College Road, Salipur, Cuttack' },
  { village: 'Niali', district: 'Cuttack', pincode: '754004', lat: 20.1430, lng: 86.0600, full: 'Madhabananda Temple Road, Niali, Cuttack' },
  { village: 'Bolagarh', district: 'Khordha', pincode: '752066', lat: 20.1800, lng: 85.2800, full: 'Block Square, Bolagarh, Khordha' },
  { village: 'Satyabadi (Sakhigopal)', district: 'Puri', pincode: '752014', lat: 19.9500, lng: 85.8333, full: 'Temple Road, Sakhigopal, Puri' },
  { village: 'Athagarh', district: 'Cuttack', pincode: '754029', lat: 20.5333, lng: 85.7333, full: 'Rani Mahal Square, Athagarh, Cuttack' },
  { village: 'Tangi', district: 'Khordha', pincode: '752023', lat: 19.9167, lng: 85.4000, full: 'National Highway 16, Tangi, Khordha' },
];

// 50+ Real Essential Medicines Catalog
const MEDICINES_DATA = [
  { name: 'Paracetamol 500mg', genericName: 'Paracetamol', brandName: 'Dolo 500', category: 'Analgesic / Antipyretic', dosageForm: 'Tablet', strength: '500 mg', prescriptionRequired: false, isEssential: true, standardPriceMRP: 22, description: 'Relieves mild to moderate pain and reduces high fever.' },
  { name: 'Paracetamol 650mg', genericName: 'Paracetamol', brandName: 'Dolo 650', category: 'Analgesic / Antipyretic', dosageForm: 'Tablet', strength: '650 mg', prescriptionRequired: false, isEssential: true, standardPriceMRP: 32, description: 'High potency antipyretic for persistent viral and seasonal fevers.' },
  { name: 'Amoxicillin 500mg', genericName: 'Amoxicillin Trihydrate', brandName: 'Novamox 500', category: 'Antibiotics', dosageForm: 'Capsule', strength: '500 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 85, description: 'Broad-spectrum antibiotic for bacterial ear, nose, throat and chest infections.' },
  { name: 'Amoxicillin 250mg DT', genericName: 'Amoxicillin', brandName: 'Mox DT 250', category: 'Pediatric', dosageForm: 'Tablet', strength: '250 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 48, description: 'Dispersible antibiotic tablet formulated for pediatric bacterial infections.' },
  { name: 'Azithromycin 500mg', genericName: 'Azithromycin', brandName: 'Azithral 500', category: 'Antibiotics', dosageForm: 'Tablet', strength: '500 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 125, description: 'Macrolide antibiotic for upper and lower respiratory tract infections.' },
  { name: 'Ciprofloxacin 500mg', genericName: 'Ciprofloxacin HCl', brandName: 'Ciplox 500', category: 'Antibiotics', dosageForm: 'Tablet', strength: '500 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 45, description: 'Fluoroquinolone antibiotic for urinary tract, skin, and gastrointestinal infections.' },
  { name: 'Metformin 500mg SR', genericName: 'Metformin Hydrochloride', brandName: 'Glycomet 500 SR', category: 'Antidiabetic', dosageForm: 'Tablet', strength: '500 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 42, description: 'First-line sustained release medicine for management of Type 2 diabetes.' },
  { name: 'Glimepiride 1mg', genericName: 'Glimepiride', brandName: 'Amaryl 1mg', category: 'Antidiabetic', dosageForm: 'Tablet', strength: '1 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 55, description: 'Sulfonylurea oral hypoglycemic agent for glycemic control.' },
  { name: 'Amlodipine 5mg', genericName: 'Amlodipine Besylate', brandName: 'Amlong 5', category: 'Cardiovascular', dosageForm: 'Tablet', strength: '5 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 30, description: 'Calcium channel blocker for hypertension and chronic stable angina.' },
  { name: 'Telmisartan 40mg', genericName: 'Telmisartan', brandName: 'Telma 40', category: 'Cardiovascular', dosageForm: 'Tablet', strength: '40 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 90, description: 'Angiotensin receptor blocker for primary hypertension and cardiovascular risk reduction.' },
  { name: 'Atorvastatin 10mg', genericName: 'Atorvastatin Calcium', brandName: 'Atorva 10', category: 'Cardiovascular', dosageForm: 'Tablet', strength: '10 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 75, description: 'Statin lipid-lowering medication for preventing coronary artery disease.' },
  { name: 'Salbutamol Inhaler 100mcg', genericName: 'Salbutamol', brandName: 'Asthalin Inhaler', category: 'Respiratory', dosageForm: 'Inhaler', strength: '100 mcg / puff', prescriptionRequired: true, isEssential: true, standardPriceMRP: 145, description: 'Fast-acting bronchodilator for acute asthma and bronchospasm attacks.' },
  { name: 'Budecort 200 Inhaler', genericName: 'Budesonide', brandName: 'Budecort 200', category: 'Respiratory', dosageForm: 'Inhaler', strength: '200 mcg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 280, description: 'Inhaled corticosteroid for prophylactic treatment of persistent bronchial asthma.' },
  { name: 'Cetirizine 10mg', genericName: 'Cetirizine Hydrochloride', brandName: 'Cetzine 10', category: 'Respiratory', dosageForm: 'Tablet', strength: '10 mg', prescriptionRequired: false, isEssential: true, standardPriceMRP: 20, description: 'Second-generation antihistamine for seasonal rhinitis, urticaria and allergies.' },
  { name: 'Montelukast + Levocetirizine', genericName: 'Montelukast + Levocetirizine', brandName: 'Montair LC', category: 'Respiratory', dosageForm: 'Tablet', strength: '10mg / 5mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 160, description: 'Combination therapy for chronic allergic rhinitis and asthma prophylaxis.' },
  { name: 'Oral Rehydration Salts (ORS)', genericName: 'Oral Rehydration Salts IP', brandName: 'Electral Sachet', category: 'Gastrointestinal', dosageForm: 'Powder', strength: '21.8 g sachet', prescriptionRequired: false, isEssential: true, standardPriceMRP: 22, description: 'WHO-formula electrolyte replacement for acute diarrhea and dehydration prevention.' },
  { name: 'Pantoprazole 40mg', genericName: 'Pantoprazole Sodium', brandName: 'Pan 40', category: 'Gastrointestinal', dosageForm: 'Tablet', strength: '40 mg', prescriptionRequired: false, isEssential: true, standardPriceMRP: 95, description: 'Proton pump inhibitor for gastroesophageal reflux disease (GERD) and peptic ulcers.' },
  { name: 'Omeprazole 20mg', genericName: 'Omeprazole', brandName: 'Omez 20', category: 'Gastrointestinal', dosageForm: 'Capsule', strength: '20 mg', prescriptionRequired: false, isEssential: true, standardPriceMRP: 60, description: 'Acid reducer for heartburn, acid indigestion and hyperacidity relief.' },
  { name: 'Ondansetron 4mg', genericName: 'Ondansetron Hydrochloride', brandName: 'Emeset 4', category: 'Gastrointestinal', dosageForm: 'Tablet', strength: '4 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 52, description: 'Serotonin 5-HT3 receptor antagonist antiemetic preventing nausea and vomiting.' },
  { name: 'Domperidone 10mg', genericName: 'Domperidone', brandName: 'Motilium 10', category: 'Gastrointestinal', dosageForm: 'Tablet', strength: '10 mg', prescriptionRequired: false, isEssential: true, standardPriceMRP: 35, description: 'Prokinetic medicine for treating gastrointestinal motility disorders and bloating.' },
  { name: 'Ibuprofen 400mg', genericName: 'Ibuprofen', brandName: 'Brufen 400', category: 'Analgesic / Antipyretic', dosageForm: 'Tablet', strength: '400 mg', prescriptionRequired: false, isEssential: true, standardPriceMRP: 28, description: 'Nonsteroidal anti-inflammatory drug (NSAID) for muscle ache, arthritis and toothache.' },
  { name: 'Diclofenac 50mg', genericName: 'Diclofenac Sodium', brandName: 'Voveran 50', category: 'Analgesic / Antipyretic', dosageForm: 'Tablet', strength: '50 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 45, description: 'Potent anti-inflammatory for acute musculoskeletal pain and orthopedic trauma.' },
  { name: 'Zinc Sulphate 20mg DT', genericName: 'Zinc Sulphate', brandName: 'Zincovit DT', category: 'Pediatric', dosageForm: 'Tablet', strength: '20 mg', prescriptionRequired: false, isEssential: true, standardPriceMRP: 35, description: 'Adjunct zinc supplementation alongside ORS for pediatric diarrheal episodes.' },
  { name: 'Paracetamol Pediatric Oral Drops', genericName: 'Paracetamol', brandName: 'Crocin Drops', category: 'Pediatric', dosageForm: 'Drops', strength: '100 mg / ml', prescriptionRequired: false, isEssential: true, standardPriceMRP: 40, description: 'Accurately calibrated infant drops for fever and post-vaccination discomfort.' },
  { name: 'Albendazole 400mg', genericName: 'Albendazole', brandName: 'Zentel 400', category: 'Gastrointestinal', dosageForm: 'Tablet', strength: '400 mg', prescriptionRequired: false, isEssential: true, standardPriceMRP: 12, description: 'Single-dose broad-spectrum anti-helminthic for intestinal deworming.' },
  { name: 'Iron + Folic Acid (IFA)', genericName: 'Ferrous Ascorbate + Folic Acid', brandName: 'Orofer XT', category: 'Maternal & Child Health', dosageForm: 'Tablet', strength: '100mg / 1.5mg', prescriptionRequired: false, isEssential: true, standardPriceMRP: 180, description: 'Essential prenatal hematinic supplement preventing nutritional maternal anemia.' },
  { name: 'Calcium + Vitamin D3', genericName: 'Calcium Carbonate + Cholecalciferol', brandName: 'Shelcal 500', category: 'Vitamins & Supplements', dosageForm: 'Tablet', strength: '500mg / 250IU', prescriptionRequired: false, isEssential: true, standardPriceMRP: 110, description: 'Bone mineralizer for pregnancy, lactation, osteoporosis and calcium deficiency.' },
  { name: 'Vitamin B-Complex + Vitamin C', genericName: 'Vitamin B Complex + Vitamin C', brandName: 'Becosules', category: 'Vitamins & Supplements', dosageForm: 'Capsule', strength: 'Standard Therapeutic', prescriptionRequired: false, isEssential: true, standardPriceMRP: 55, description: 'Essential water-soluble vitamins for stamina, mouth ulcers and tissue repair.' },
  { name: 'Vitamin C 500mg Chewable', genericName: 'Ascorbic Acid', brandName: 'Limcee 500', category: 'Vitamins & Supplements', dosageForm: 'Tablet', strength: '500 mg', prescriptionRequired: false, isEssential: true, standardPriceMRP: 25, description: 'Immune booster and antioxidant for tissue healing and capillary health.' },
  { name: 'Cough Syrup (Guaiphenesin + Terbutaline)', genericName: 'Guaiphenesin + Terbutaline + Bromhexine', brandName: 'Ascoril D Plus', category: 'Respiratory', dosageForm: 'Syrup', strength: '100 ml bottle', prescriptionRequired: false, isEssential: true, standardPriceMRP: 95, description: 'Expectorant mucolytic bronchodilator for productive chest cough.' },
  { name: 'Dextromethorphan Dry Cough Syrup', genericName: 'Dextromethorphan HBr', brandName: 'Benadryl DR', category: 'Respiratory', dosageForm: 'Syrup', strength: '100 ml bottle', prescriptionRequired: false, isEssential: true, standardPriceMRP: 105, description: 'Antitussive cough suppressant for dry non-productive irritating throat cough.' },
  { name: 'Povidone Iodine Ointment 5%', genericName: 'Povidone Iodine', brandName: 'Betadine Ointment', category: 'Dermatological', dosageForm: 'Ointment', strength: '20 g tube', prescriptionRequired: false, isEssential: true, standardPriceMRP: 65, description: 'Topical microbicidal antiseptic for cuts, burns, wounds and rural farm abrasions.' },
  { name: 'Silver Sulfadiazine Burn Cream 1%', genericName: 'Silver Sulfadiazine', brandName: 'Burnol Plus', category: 'Emergency & Critical Care', dosageForm: 'Ointment', strength: '30 g tube', prescriptionRequired: false, isEssential: true, standardPriceMRP: 55, description: 'Topical antimicrobial agent for prevention and treatment of wound sepsis in burns.' },
  { name: 'Clotrimazole Antifungal Cream 1%', genericName: 'Clotrimazole', brandName: 'Candid Cream', category: 'Dermatological', dosageForm: 'Ointment', strength: '30 g tube', prescriptionRequired: false, isEssential: true, standardPriceMRP: 85, description: 'Broad-spectrum imidazole antifungal for tinea pedis, cruris and fungal rashes.' },
  { name: 'Hydrocortisone Cream 1%', genericName: 'Hydrocortisone', brandName: 'Wycort 1%', category: 'Dermatological', dosageForm: 'Ointment', strength: '15 g tube', prescriptionRequired: true, isEssential: true, standardPriceMRP: 45, description: 'Mild topical corticosteroid for inflammatory dermatitis, eczema and insect bites.' },
  { name: 'Ciprofloxacin Eye/Ear Drops 0.3%', genericName: 'Ciprofloxacin', brandName: 'Ciplox Eye Drops', category: 'Emergency & Critical Care', dosageForm: 'Eye Drops', strength: '10 ml bottle', prescriptionRequired: true, isEssential: true, standardPriceMRP: 20, description: 'Antibacterial solution for conjunctivitis, corneal ulcers and external ear infections.' },
  { name: 'Carboxymethylcellulose 0.5% Lubricant Eye Drops', genericName: 'Carboxymethylcellulose', brandName: 'Refresh Tears', category: 'Dermatological', dosageForm: 'Eye Drops', strength: '10 ml bottle', prescriptionRequired: false, isEssential: true, standardPriceMRP: 140, description: 'Soothing artificial tears for dry eyes caused by dust, sun and screen fatigue.' },
  { name: 'Tetanus Toxoid Vaccine (TT Injection)', genericName: 'Tetanus Toxoid Vaccine', brandName: 'Tetanus Injection', category: 'Emergency & Critical Care', dosageForm: 'Injection', strength: '0.5 ml ampoule', prescriptionRequired: true, isEssential: true, standardPriceMRP: 15, storageConditions: 'Cold storage 2-8°C. Do not freeze.', description: 'Active immunization against tetanus infection following rusty metal or soil injuries.' },
  { name: 'Adrenaline Injection (1:1000)', genericName: 'Epinephrine', brandName: 'Adrenaline 1mg/ml', category: 'Emergency & Critical Care', dosageForm: 'Injection', strength: '1 mg / ml', prescriptionRequired: true, isEssential: true, standardPriceMRP: 35, description: 'Life-saving emergency sympathomimetic for anaphylactic shock and cardiac arrest.' },
  { name: 'Dextrose Normal Saline (DNS 5%)', genericName: 'Dextrose 5% + Sodium Chloride 0.9%', brandName: 'DNS IV Infusion', category: 'Emergency & Critical Care', dosageForm: 'Suspension', strength: '500 ml IV bottle', prescriptionRequired: true, isEssential: true, standardPriceMRP: 45, description: 'Intravenous fluid replacement for fluid loss, hypovolemia and hypoglycemia.' },
  { name: 'Regular Human Insulin 40 IU/ml', genericName: 'Human Insulin', brandName: 'Human Actrapid 40 IU', category: 'Antidiabetic', dosageForm: 'Injection', strength: '10 ml vial', prescriptionRequired: true, isEssential: true, standardPriceMRP: 175, storageConditions: 'Refrigerate at 2-8°C. Protect from sunlight.', description: 'Short-acting human insulin for acute and ongoing glycemic management.' },
  { name: 'Atropine Sulphate Injection', genericName: 'Atropine Sulphate', brandName: 'Atropine 0.6mg/ml', category: 'Emergency & Critical Care', dosageForm: 'Injection', strength: '1 ml ampoule', prescriptionRequired: true, isEssential: true, standardPriceMRP: 18, description: 'Antidote for organophosphate pesticide poisoning commonly encountered in rural agriculture.' },
  { name: 'Cefixime 200mg', genericName: 'Cefixime Trihydrate', brandName: 'Zifi 200', category: 'Antibiotics', dosageForm: 'Tablet', strength: '200 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 110, description: 'Third-generation cephalosporin antibiotic for typhoid fever, bronchitis and gonorrhea.' },
  { name: 'Doxycycline 100mg', genericName: 'Doxycycline Hydrochloride', brandName: 'Doxt 100', category: 'Antibiotics', dosageForm: 'Capsule', strength: '100 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 35, description: 'Tetracycline antibiotic for scrub typhus, leptospirosis and malaria prophylaxis in Odisha.' },
  { name: 'Artesunate + Lumefantrine (ACT)', genericName: 'Artesunate + Lumefantrine', brandName: 'Falcinil Plus', category: 'Emergency & Critical Care', dosageForm: 'Tablet', strength: '80mg / 480mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 140, description: 'First-line artemisinin-based combination therapy for falciparum malaria prevalent in Odisha.' },
  { name: 'Metronidazole 400mg', genericName: 'Metronidazole', brandName: 'Flagyl 400', category: 'Gastrointestinal', dosageForm: 'Tablet', strength: '400 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 24, description: 'Nitroimidazole antiprotozoal for amoebic dysentery, giardiasis and anaerobic infections.' },
  { name: 'Ranitidine 150mg', genericName: 'Ranitidine Hydrochloride', brandName: 'Rantac 150', category: 'Gastrointestinal', dosageForm: 'Tablet', strength: '150 mg', prescriptionRequired: false, isEssential: true, standardPriceMRP: 28, description: 'H2-receptor antagonist reducing stomach acid for gastritis relief.' },
  { name: 'Tramadol 50mg', genericName: 'Tramadol Hydrochloride', brandName: 'Tramazac 50', category: 'Analgesic / Antipyretic', dosageForm: 'Capsule', strength: '50 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 60, description: 'Centrally acting opioid analgesic for moderate to severe post-operative and trauma pain.' },
  { name: 'Clopidogrel 75mg', genericName: 'Clopidogrel Bisulfate', brandName: 'Deplatt 75', category: 'Cardiovascular', dosageForm: 'Tablet', strength: '75 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 98, description: 'Antiplatelet agent preventing myocardial infarction and stroke recurrence.' },
  { name: 'Furosemide 40mg (Lasix)', genericName: 'Furosemide', brandName: 'Lasix 40', category: 'Cardiovascular', dosageForm: 'Tablet', strength: '40 mg', prescriptionRequired: true, isEssential: true, standardPriceMRP: 18, description: 'Loop diuretic treating fluid retention (edema) in heart failure and renal disease.' },
];

async function seedDatabase() {
  console.log('--- STARTING RURALMED CONNECT SEEDING PROCESS ---');
  try {
    await mongoose.connect(MONGO_URI);
    console.log('[Connected to MongoDB]:', MONGO_URI);

    // Clear existing collections safely
    console.log('Clearing old collections...');
    await Promise.all([
      User.deleteMany({}),
      Doctor.deleteMany({}),
      Pharmacy.deleteMany({}),
      DeliveryPartner.deleteMany({}),
      Supplier.deleteMany({}),
      Medicine.deleteMany({}),
      MedicineBatch.deleteMany({}),
      Inventory.deleteMany({}),
      Prescription.deleteMany({}),
      Order.deleteMany({}),
      MedicineRequest.deleteMany({}),
      StockRequest.deleteMany({}),
      ShortageReport.deleteMany({}),
      DemandPrediction.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({}),
      Notification.deleteMany({}),
      AuditLog.deleteMany({}),
      Appointment.deleteMany({}),
      Invoice.deleteMany({}),
      SupplyChainInventory.deleteMany({}),
      SupplyChainOrder.deleteMany({}),
      AvailabilitySearch.deleteMany({}),
      Wholesaler.deleteMany({}),
      Distributor.deleteMany({}),
      Manufacturer.deleteMany({}),
    ]);
    console.log('Cleared existing collections.');

    // 1. Create Medicines Master Catalog
    console.log('Seeding medicines master catalogue with packaging images & search links...');
    const enrichedMedicines = MEDICINES_DATA.map(med => {
      const slug = (med.brandName || med.name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const q = encodeURIComponent(`${med.brandName || med.name} ${med.dosageForm} packaging`);
      return {
        ...med,
        imageUrl: med.imageUrl || `/medicines/${slug}.svg`,
        imageSearchUrl: med.imageSearchUrl || `https://www.google.com/search?tbm=isch&q=${q}`
      };
    });
    const createdMedicines = await Medicine.insertMany(enrichedMedicines);
    console.log(`Created ${createdMedicines.length} essential medicines in catalogue.`);

    // 2. Create Administrator Account
    console.log('Creating Admin account...');
    const adminUser = await User.create({
      name: 'Dr. Debabrata Samal (Admin)',
      email: 'admin@ruralmed.org',
      mobile: '9861012345',
      password: 'password123',
      role: 'admin',
      address: {
        village: 'Saheed Nagar',
        district: 'Khordha',
        state: 'Odisha',
        pincode: '751007',
        fullAddress: 'Plot 42, Janpath Road, Saheed Nagar, Bhubaneswar',
        location: { type: 'Point', coordinates: [85.8450, 20.2980] },
      },
      verificationStatus: 'verified',
    });

    // 3. Create 5 Verified Doctors
    console.log('Creating 5 verified Doctors...');
    const doctorsData = [
      { name: 'Dr. Biswaranjan Mohapatra', email: 'doctor@ruralmed.org', spec: 'General Physician', qual: 'MBBS, MD', reg: 'OR-MCI-21408', clinic: 'Pipili Rural Health Clinic', locIdx: 0, fee: 150 },
      { name: 'Dr. Priyadarshini Rout', email: 'dr.priya@ruralmed.org', spec: 'Pediatrician', qual: 'MBBS, DCH', reg: 'OR-MCI-19342', clinic: 'Jatni Child Care Center', locIdx: 1, fee: 200 },
      { name: 'Dr. Subhashree Dash', email: 'dr.subhashree@ruralmed.org', spec: 'Gynecologist & Obstetrician', qual: 'MBBS, MS (OBG)', reg: 'OR-MCI-24510', clinic: 'Maa Tarini Maternity Clinic, Balipatna', locIdx: 2, fee: 250 },
      { name: 'Dr. Manoj Kumar Sahoo', email: 'dr.manoj@ruralmed.org', spec: 'General Medicine & Diabetes', qual: 'MBBS, C.Diab', reg: 'OR-MCI-18239', clinic: 'Nimapada Family Clinic', locIdx: 3, fee: 150 },
      { name: 'Dr. Alok Chandra Nayak', email: 'dr.alok@ruralmed.org', spec: 'Emergency Medicine', qual: 'MBBS, MEM', reg: 'OR-MCI-31204', clinic: 'Begunia Community First Aid Center', locIdx: 4, fee: 100 },
    ];

    const createdDoctors = [];
    for (const d of doctorsData) {
      const loc = ODISHA_LOCATIONS[d.locIdx];
      const u = await User.create({
        name: d.name,
        email: d.email,
        mobile: '9437' + Math.floor(100000 + Math.random() * 900000),
        password: 'password123',
        role: 'doctor',
        address: {
          village: loc.village,
          district: loc.district,
          state: 'Odisha',
          pincode: loc.pincode,
          fullAddress: loc.full,
          location: { type: 'Point', coordinates: [loc.lng, loc.lat] },
        },
        verificationStatus: 'verified',
      });

      const profile = await Doctor.create({
        user: u._id,
        registrationNumber: d.reg,
        qualification: d.qual,
        specialization: d.spec,
        clinicName: d.clinic,
        clinicAddress: loc.full,
        availableHours: '08:30 - 13:00, 16:30 - 20:30',
        consultationFee: d.fee,
        totalPrescriptions: 24,
      });

      createdDoctors.push({ user: u, profile });
    }
    console.log(`Created ${createdDoctors.length} doctors.`);

    // 4. Create 10 Local Pharmacies
    console.log('Creating 10 local Pharmacies...');
    const pharmacyNames = [
      { name: 'Shree Jagannath Medical Hall', pharmacist: 'Kailash Chandra Pradhan', dl: 'DL-20-OD-10492', locIdx: 0, phone: '9438011223', email: 'pharmacy@ruralmed.org' },
      { name: 'Maa Mangala Pharma Care', pharmacist: 'Debasish Mishra', dl: 'DL-21-OD-14839', locIdx: 1, phone: '9438022334', email: 'mangala.pharma@ruralmed.org' },
      { name: 'Balipatna Jan Aushadhi Kendra', pharmacist: 'Suryakanta Behera', dl: 'DL-20-OD-23910', locIdx: 2, phone: '9438033445', email: 'balipatna.pharma@ruralmed.org' },
      { name: 'Nimapada Central Medicine Store', pharmacist: 'Rameshwar Patra', dl: 'DL-21-OD-45920', locIdx: 3, phone: '9438044556', email: 'nimapada.pharma@ruralmed.org' },
      { name: 'Begunia Gramin Medico', pharmacist: 'Chitta Ranjan Jena', dl: 'DL-20-OD-38291', locIdx: 4, phone: '9438055667', email: 'begunia.pharma@ruralmed.org' },
      { name: 'Delanga Day & Night Chemist', pharmacist: 'Pradeep Mohanty', dl: 'DL-21-OD-59281', locIdx: 5, phone: '9438066778', email: 'delanga.pharma@ruralmed.org' },
      { name: 'Salipur Lifeline Druggists', pharmacist: 'Tapas Kumar Das', dl: 'DL-20-OD-90182', locIdx: 6, phone: '9438077889', email: 'salipur.pharma@ruralmed.org' },
      { name: 'Niali Prachi Valley Pharmacy', pharmacist: 'Gyanaranjan Lenka', dl: 'DL-21-OD-72819', locIdx: 7, phone: '9438088990', email: 'niali.pharma@ruralmed.org' },
      { name: 'Bolagarh Seva Medicine Agency', pharmacist: 'Bipin Bihari Sutar', dl: 'DL-20-OD-62910', locIdx: 8, phone: '9438099001', email: 'bolagarh.pharma@ruralmed.org' },
      { name: 'Satyabadi Health Point', pharmacist: 'Sudarshan Padhi', dl: 'DL-21-OD-81920', locIdx: 9, phone: '9438100112', email: 'satyabadi.pharma@ruralmed.org' },
    ];

    const createdPharmacies = [];
    for (const p of pharmacyNames) {
      const loc = ODISHA_LOCATIONS[p.locIdx];
      const u = await User.create({
        name: p.pharmacist,
        email: p.email,
        mobile: p.phone,
        password: 'password123',
        role: 'pharmacy',
        address: {
          village: loc.village,
          district: loc.district,
          state: 'Odisha',
          pincode: loc.pincode,
          fullAddress: loc.full,
          location: { type: 'Point', coordinates: [loc.lng, loc.lat] },
        },
        verificationStatus: 'verified',
      });

      const profile = await Pharmacy.create({
        user: u._id,
        pharmacyName: p.name,
        drugLicenceNumber: p.dl,
        pharmacistName: p.pharmacist,
        operatingHours: '07:30 - 22:00',
        isOpen: true,
        contactNumber: p.phone,
        rating: 4.8,
        totalOrdersCompleted: 15,
        lastInventoryUpdate: new Date(Date.now() - (Math.random() * 3600000 * 2)), // 0-2 hours ago
      });

      createdPharmacies.push({ user: u, profile });
    }
    console.log(`Created ${createdPharmacies.length} pharmacies.`);

    // 5. Stock Inventories & Batches for each Pharmacy
    console.log('Stocking pharmacy inventories with realistic batches...');
    for (const pharm of createdPharmacies) {
      // Each pharmacy stocks 30-40 random medicines from catalogue
      const sampleCount = 35;
      const shuffled = [...createdMedicines].sort(() => 0.5 - Math.random()).slice(0, sampleCount);

      for (const med of shuffled) {
        const qty = Math.floor(Math.random() * 80); // some will be low or out of stock
        const sellingPrice = Math.round(med.standardPriceMRP * (0.9 + Math.random() * 0.15));
        const purchasePrice = Math.round(sellingPrice * 0.75);

        // Expiry between 3 months and 2 years from now
        const exp = new Date();
        exp.setDate(exp.getDate() + Math.floor(90 + Math.random() * 600));

        const batch = await MedicineBatch.create({
          medicine: med._id,
          pharmacy: pharm.profile._id,
          batchNumber: 'BAT-' + Math.floor(1000 + Math.random() * 9000),
          manufacturer: 'Odisha Formulations / Sun Pharma',
          expiryDate: exp,
          purchasePrice,
          sellingPrice,
          initialQuantity: qty + 20,
          currentQuantity: qty,
        });

        const status = qty <= 0 ? 'Out of Stock' : (qty <= 15 ? 'Low Stock' : 'In Stock');

        await Inventory.create({
          pharmacy: pharm.profile._id,
          medicine: med._id,
          totalAvailableQuantity: qty,
          minimumStockThreshold: 15,
          stockStatus: status,
          sellingPrice,
          lastUpdated: new Date(Date.now() - Math.floor(Math.random() * 1800000)), // up to 30 mins ago
        });
      }
    }
    console.log('Pharmacy inventories stocked.');

    // 6. Create 5 Delivery Partners
    console.log('Creating 5 Delivery Partners...');
    const deliveryData = [
      { name: 'Jitendra Samantaray', email: 'delivery@ruralmed.org', vehicle: 'Motorcycle', areas: ['Pipili', 'Delanga', 'Nimapada'], locIdx: 0 },
      { name: 'Manas Kumar Barik', email: 'manas.delivery@ruralmed.org', vehicle: 'Scooter', areas: ['Jatni', 'Begunia', 'Khordha Rural'], locIdx: 1 },
      { name: 'Balaram Sethi', email: 'balaram.delivery@ruralmed.org', vehicle: 'Motorcycle', areas: ['Balipatna', 'Niali'], locIdx: 2 },
      { name: 'Ranjan Mahapatra', email: 'ranjan.delivery@ruralmed.org', vehicle: 'Electric Bike', areas: ['Salipur', 'Athagarh', 'Choudwar'], locIdx: 6 },
      { name: 'Dhiren Swain', email: 'dhiren.delivery@ruralmed.org', vehicle: 'Motorcycle', areas: ['Satyabadi', 'Puri Rural'], locIdx: 9 },
    ];

    const createdDelivery = [];
    for (const d of deliveryData) {
      const loc = ODISHA_LOCATIONS[d.locIdx];
      const u = await User.create({
        name: d.name,
        email: d.email,
        mobile: '9937' + Math.floor(100000 + Math.random() * 900000),
        password: 'password123',
        role: 'delivery',
        address: {
          village: loc.village,
          district: loc.district,
          state: 'Odisha',
          pincode: loc.pincode,
          fullAddress: loc.full,
          location: { type: 'Point', coordinates: [loc.lng, loc.lat] },
        },
        verificationStatus: 'verified',
      });

      const profile = await DeliveryPartner.create({
        user: u._id,
        vehicleType: d.vehicle,
        drivingLicence: 'DL-OD-2022-' + Math.floor(10000 + Math.random() * 90000),
        serviceAreas: d.areas,
        isAvailable: true,
        currentDeliveriesCount: 0,
        maxCapacity: 5,
        totalDeliveriesCompleted: 28,
      });

      createdDelivery.push({ user: u, profile });
    }
    console.log(`Created ${createdDelivery.length} delivery partners.`);

    // 7. Create 5 Medicine Suppliers / Wholesale Distributors
    console.log('Creating 5 Medicine Suppliers...');
    const suppliersData = [
      { name: 'Utkal Pharmaceuticals & Wholesale Logistics', email: 'supplier@ruralmed.org', reg: 'GSTIN21AABCU9012F1Z4', loc: 'Mancheswar Industrial Estate, Bhubaneswar', categories: ['Antibiotics', 'Emergency & Critical Care', 'Cardiovascular'] },
      { name: 'Kalinga Medilink Distributors', email: 'kalinga.supplier@ruralmed.org', reg: 'GSTIN21BBBCK8271G1Z8', loc: 'Jagatpur Industrial Area, Cuttack', categories: ['Analgesic / Antipyretic', 'Gastrointestinal', 'Pediatric'] },
      { name: 'Konark Health Supplies Wholesale', email: 'konark.supplier@ruralmed.org', reg: 'GSTIN21CCCKP4910H1Z2', loc: 'Puri Bypass Road, Pipili', categories: ['Vitamins & Supplements', 'Dermatological', 'Maternal & Child Health'] },
      { name: 'Odisha Essential Drug Depot', email: 'depot.supplier@ruralmed.org', reg: 'GSTIN21DDDEE1029J1Z9', loc: 'Rasulgarh Warehouse Complex, Bhubaneswar', categories: ['Antidiabetic', 'Respiratory', 'Antibiotics'] },
      { name: 'Puri District Pharma Wholesale', email: 'puridist.supplier@ruralmed.org', reg: 'GSTIN21EEEEF5819K1Z5', loc: 'VIP Road, Puri', categories: ['Emergency & Critical Care', 'Analgesic / Antipyretic'] },
    ];

    const createdSuppliers = [];
    for (const s of suppliersData) {
      const u = await User.create({
        name: s.name,
        email: s.email,
        mobile: '9124' + Math.floor(100000 + Math.random() * 900000),
        password: 'password123',
        role: 'supplier',
        address: {
          village: 'Industrial Sector',
          district: 'Khordha',
          state: 'Odisha',
          pincode: '751010',
          fullAddress: s.loc,
          location: { type: 'Point', coordinates: [85.8700, 20.3150] },
        },
        verificationStatus: 'verified',
      });

      const profile = await Supplier.create({
        user: u._id,
        companyName: s.name,
        businessRegNumber: s.reg,
        supplierLicence: 'WHL-OD-MCI-' + Math.floor(10000 + Math.random() * 90000),
        categoriesSupplied: s.categories,
        warehouseAddress: s.loc,
        minimumOrderValue: 2000,
        deliveryTimeDays: 2,
        activeContracts: 8,
      });

      createdSuppliers.push({ user: u, profile });
    }
    console.log(`Created ${createdSuppliers.length} suppliers.`);

    // Also create Wholesaler profile for primary supplier
    const primarySupplierUser = createdSuppliers[0].user;
    await Wholesaler.create({
      user: primarySupplierUser._id,
      companyName: 'Utkal Pharmaceuticals & Wholesale Logistics',
      businessRegNumber: 'GSTIN21AABCU9012F1Z4',
      wholesaleLicence: 'WHL-OD-MCI-8812',
      gstNumber: '21AABCU9012F1Z4',
      categoriesSupplied: ['Antibiotics', 'Emergency & Critical Care', 'Cardiovascular', 'Analgesic / Antipyretic'],
      warehouseAddress: 'Mancheswar Industrial Estate, Sector B, Bhubaneswar',
      minimumOrderValue: 2000,
      deliveryTimeDays: 2,
      activeContracts: 14,
    });

    // Also create a dedicated Wholesaler User alias
    const wholesalerUser = await User.create({
      name: 'Utkal Pharma Wholesale Depot',
      email: 'wholesaler@ruralmed.org',
      mobile: '9124881200',
      password: 'password123',
      role: 'wholesaler',
      address: {
        village: 'Industrial Estate',
        district: 'Khordha',
        state: 'Odisha',
        pincode: '751010',
        fullAddress: 'Plot 108, Mancheswar Industrial Estate, Bhubaneswar',
        location: { type: 'Point', coordinates: [85.8720, 20.3160] },
      },
      verificationStatus: 'verified',
    });

    await Wholesaler.create({
      user: wholesalerUser._id,
      companyName: 'Utkal Pharma Wholesale Depot',
      businessRegNumber: 'GSTIN21AABCU9012F1Z4',
      wholesaleLicence: 'WHL-OD-MCI-8812',
      gstNumber: '21AABCU9012F1Z4',
      categoriesSupplied: ['Antibiotics', 'Emergency & Critical Care', 'Cardiovascular', 'Analgesic / Antipyretic'],
      warehouseAddress: 'Plot 108, Mancheswar Industrial Estate, Bhubaneswar',
      minimumOrderValue: 2000,
      deliveryTimeDays: 2,
      activeContracts: 14,
    });

    // 7B. Create 1 Regional Distributor
    console.log('Creating Regional Distributor...');
    const distributorUser = await User.create({
      name: 'Eastern India Pharma Distributors Ltd',
      email: 'distributor@ruralmed.org',
      mobile: '9437198273',
      password: 'password123',
      role: 'distributor',
      address: {
        village: 'Jagatpur Industrial Area',
        district: 'Cuttack',
        state: 'Odisha',
        pincode: '754021',
        fullAddress: 'Warehouse 14, Jagatpur Industrial Estate, Cuttack',
        location: { type: 'Point', coordinates: [85.9100, 20.5100] },
      },
      verificationStatus: 'verified',
    });

    await Distributor.create({
      user: distributorUser._id,
      companyName: 'Eastern India Pharma Distributors Ltd',
      distributorLicence: 'DIS-OD-MCI-4829',
      gstNumber: '21DISBB4829K1Z1',
      regionalCoverage: ['Khordha', 'Puri', 'Cuttack', 'Ganjam', 'Balasore'],
      warehouseAddress: 'Warehouse 14, Jagatpur Industrial Estate, Cuttack',
      coldChainCapable: true,
      minimumOrderValue: 10000,
      dispatchLeadTimeDays: 1,
    });

    // 7C. Create 1 National / Regional Pharmaceutical Manufacturer
    console.log('Creating Pharmaceutical Manufacturer...');
    const manufacturerUser = await User.create({
      name: 'Odisha Formulations & Life Sciences Ltd',
      email: 'manufacturer@ruralmed.org',
      mobile: '9861298102',
      password: 'password123',
      role: 'manufacturer',
      address: {
        village: 'IDCO Pharma Park',
        district: 'Khordha',
        state: 'Odisha',
        pincode: '752054',
        fullAddress: 'Plot 4-8, Biotech & Pharma Park, Andharua, Bhubaneswar',
        location: { type: 'Point', coordinates: [85.7600, 20.3500] },
      },
      verificationStatus: 'verified',
    });

    await Manufacturer.create({
      user: manufacturerUser._id,
      companyName: 'Odisha Formulations & Life Sciences Ltd',
      mfgLicenceNumber: 'MFG-OD-2019-9812',
      gstNumber: '21MFGCC1928L1Z9',
      plantAddress: 'Plot 4-8, Biotech & Pharma Park, Andharua, Bhubaneswar',
      gmpCertified: true,
      majorCategories: ['Antibiotics', 'Analgesic / Antipyretic', 'Cardiovascular', 'Antidiabetic'],
      monthlyProductionCapacity: '10,000,000 units',
    });

    // Seed Multi-tier SupplyChainInventory batches
    console.log('Stocking Manufacturer, Distributor, and Wholesaler inventories...');
    for (let i = 0; i < 20; i++) {
      const med = createdMedicines[i];
      const basePrice = med.standardPriceMRP * 0.45;

      // Manufacturer Stock
      await SupplyChainInventory.create({
        ownerRole: 'manufacturer',
        owner: manufacturerUser._id,
        medicine: med._id,
        batchNumber: `MFG-26-${1000 + i}`,
        manufacturingDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        expiryDate: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000), // 2 yrs
        purchasePrice: Math.round(basePrice * 0.7),
        sellingPrice: Math.round(basePrice),
        availableQuantity: 5000 + i * 200,
        minimumStockThreshold: 1000,
        stockStatus: 'In Stock',
        locationZone: 'Central Silo Zone 1',
      });

      // Distributor Stock
      await SupplyChainInventory.create({
        ownerRole: 'distributor',
        owner: distributorUser._id,
        medicine: med._id,
        batchNumber: `DST-26-${2000 + i}`,
        manufacturingDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
        expiryDate: new Date(Date.now() + 650 * 24 * 60 * 60 * 1000),
        purchasePrice: Math.round(basePrice),
        sellingPrice: Math.round(basePrice * 1.15),
        availableQuantity: 1200 + i * 80,
        minimumStockThreshold: 300,
        stockStatus: 'In Stock',
        locationZone: 'Rack C, Shelf 4',
      });

      // Wholesaler Stock (for both supplierUser and wholesalerUser)
      for (const wOwner of [primarySupplierUser._id, wholesalerUser._id]) {
        await SupplyChainInventory.create({
          ownerRole: 'wholesaler',
          owner: wOwner,
          medicine: med._id,
          batchNumber: `WHL-26-${3000 + i}`,
          manufacturingDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          expiryDate: new Date(Date.now() + 550 * 24 * 60 * 60 * 1000),
          purchasePrice: Math.round(basePrice * 1.15),
          sellingPrice: Math.round(basePrice * 1.3),
          availableQuantity: 400 + i * 30,
          minimumStockThreshold: 100,
          stockStatus: 'In Stock',
          locationZone: 'Aisle 2, Bin 12',
        });
      }
    }

    // 8. Create 10 Patients
    console.log('Creating 10 Patients...');
    const patientsData = [
      { name: 'Aruna Kumar Nayak', email: 'patient@ruralmed.org', village: 'Pipili', dist: 'Puri', pin: '752104', lat: 20.1180, lng: 85.8340 },
      { name: 'Pratima Jena', email: 'pratima.patient@ruralmed.org', village: 'Jatni', dist: 'Khordha', pin: '752050', lat: 20.1620, lng: 85.7080 },
      { name: 'Santosh Kumar Behera', email: 'santosh.patient@ruralmed.org', village: 'Balipatna', dist: 'Khordha', pin: '752102', lat: 20.1840, lng: 85.9520 },
      { name: 'Minati Sahoo', email: 'minati.patient@ruralmed.org', village: 'Nimapada', dist: 'Puri', pin: '752106', lat: 20.0680, lng: 86.0180 },
      { name: 'Trilochan Mohanty', email: 'trilochan.patient@ruralmed.org', village: 'Begunia', dist: 'Khordha', pin: '752062', lat: 20.2120, lng: 85.4620 },
      { name: 'Kalyani Das', email: 'kalyani.patient@ruralmed.org', village: 'Delanga', dist: 'Puri', pin: '752015', lat: 20.0850, lng: 85.7680 },
      { name: 'Gopal Chandra Lenka', email: 'gopal.patient@ruralmed.org', village: 'Salipur', dist: 'Cuttack', pin: '754202', lat: 20.4850, lng: 86.0180 },
      { name: 'Basanti Dei', email: 'basanti.patient@ruralmed.org', village: 'Niali', dist: 'Cuttack', pin: '754004', lat: 20.1450, lng: 86.0620 },
      { name: 'Sudhanshu Padhi', email: 'sudhanshu.patient@ruralmed.org', village: 'Bolagarh', dist: 'Khordha', pin: '752066', lat: 20.1820, lng: 85.2820 },
      { name: 'Manorama Rout', email: 'manorama.patient@ruralmed.org', village: 'Satyabadi', dist: 'Puri', pin: '752014', lat: 19.9520, lng: 85.8350 },
    ];

    const createdPatients = [];
    for (const p of patientsData) {
      const u = await User.create({
        name: p.name,
        email: p.email,
        mobile: '9861' + Math.floor(100000 + Math.random() * 900000),
        password: 'password123',
        role: 'patient',
        address: {
          village: p.village,
          district: p.dist,
          state: 'Odisha',
          pincode: p.pin,
          fullAddress: `${p.village} Gram, Post Office Road, Dist ${p.dist}`,
          location: { type: 'Point', coordinates: [p.lng, p.lat] },
        },
        verificationStatus: 'verified',
      });
      createdPatients.push(u);
    }
    console.log(`Created ${createdPatients.length} patients.`);

    // 9. Create Sample Digital Prescriptions with QR Code
    console.log('Generating digital prescriptions with QR verification...');
    const patient1 = createdPatients[0];
    const doctor1 = createdDoctors[0];

    const rxPayload = JSON.stringify({
      rxId: 'RX-DEMO-PIPI-01',
      docReg: doctor1.profile.registrationNumber,
      patient: patient1.name,
      medCount: 3,
      platform: 'RuralMed-Connect-Odisha',
    });
    const qrData = await QRCode.toDataURL(rxPayload);

    const prescription1 = await Prescription.create({
      prescriptionId: 'RX-DEMO-PIPI-01',
      patient: patient1._id,
      doctor: doctor1.profile._id,
      patientDetails: {
        name: patient1.name,
        age: 46,
        gender: 'Male',
        village: 'Pipili',
        district: 'Puri',
        mobile: patient1.mobile,
      },
      diagnosis: 'Acute Bronchitis & Viral Febrile Illness',
      items: [
        { medicineName: 'Amoxicillin 500mg', genericName: 'Amoxicillin', strength: '500 mg', dosage: '1 Capsule', frequency: '1-0-1 (Twice daily after meals)', duration: '7 days', quantity: 14, instructions: 'Complete full course with warm water.' },
        { medicineName: 'Paracetamol 650mg', genericName: 'Paracetamol', strength: '650 mg', dosage: '1 Tablet', frequency: 'As needed for fever (max 3/day)', duration: '5 days', quantity: 10, instructions: 'Take only when fever exceeds 100°F.' },
        { medicineName: 'Cough Syrup (Guaiphenesin + Terbutaline)', genericName: 'Guaiphenesin + Terbutaline', strength: '100 ml bottle', dosage: '10 ml', frequency: 'Three times daily', duration: '5 days', quantity: 1, instructions: 'Do not drink cold water immediately after syrup.' },
      ],
      qrCodeData: qrData,
      isDigital: true,
      verificationStatus: 'verified',
      notes: 'Advised rest and steam inhalation twice daily.',
    });

    // 10. Create Sample Orders across Different Milestones
    console.log('Creating sample orders and shared village deliveries...');
    const pharmacy1 = createdPharmacies[0];
    const delivery1 = createdDelivery[0];

    // Order 1: Delivered
    await Order.create({
      orderNumber: 'RMC-OD-2026-001',
      patient: patient1._id,
      pharmacy: pharmacy1.profile._id,
      prescription: prescription1._id,
      items: [
        { medicineName: 'Amoxicillin 500mg', medicine: createdMedicines[2]._id, quantity: 14, unitPrice: 85, totalPrice: 85 },
        { medicineName: 'Paracetamol 650mg', medicine: createdMedicines[1]._id, quantity: 10, unitPrice: 32, totalPrice: 32 },
      ],
      totalAmount: 117,
      orderType: 'delivery',
      deliveryAddress: {
        village: 'Pipili',
        district: 'Puri',
        pincode: '752104',
        fullAddress: 'Ward 4, Near Jagannath Temple, Pipili',
        contactMobile: patient1.mobile,
        coordinates: [85.8340, 20.1180],
      },
      status: 'Delivered',
      deliveryPartner: delivery1.profile._id,
      deliveryOtp: '4829',
      paymentStatus: 'Completed',
      milestones: [
        { status: 'Submitted', timestamp: new Date(Date.now() - 7200000), note: 'Order submitted by patient' },
        { status: 'Accepted', timestamp: new Date(Date.now() - 6000000), note: 'Prescription reviewed & order packed' },
        { status: 'Delivery Assigned', timestamp: new Date(Date.now() - 4800000), note: 'Assigned to Jitendra Samantaray' },
        { status: 'Medicine Collected', timestamp: new Date(Date.now() - 3600000), note: 'Collected from Shree Jagannath Medical Hall' },
        { status: 'Delivered', timestamp: new Date(Date.now() - 1800000), note: 'Delivered successfully with OTP 4829' },
      ],
    });

    // Order 2: Out for Delivery (Compatible with Village-based shared delivery bundling!)
    await Order.create({
      orderNumber: 'RMC-OD-2026-002',
      patient: createdPatients[5]._id, // Delanga (near Pipili)
      pharmacy: pharmacy1.profile._id,
      items: [
        { medicineName: 'Oral Rehydration Salts (ORS)', medicine: createdMedicines[15]._id, quantity: 5, unitPrice: 22, totalPrice: 110 },
        { medicineName: 'Zinc Sulphate 20mg DT', medicine: createdMedicines[22]._id, quantity: 10, unitPrice: 35, totalPrice: 35 },
      ],
      totalAmount: 145,
      orderType: 'delivery',
      deliveryAddress: {
        village: 'Delanga',
        district: 'Puri',
        pincode: '752015',
        fullAddress: 'School Chowk, Delanga Gram',
        contactMobile: createdPatients[5].mobile,
        coordinates: [85.7680, 20.0850],
      },
      status: 'Out for Delivery',
      deliveryPartner: delivery1.profile._id,
      deliveryOtp: '7134',
      sharedDeliveryGroup: 'VILLAGE-ROUTE-PIPILI-DELANGA',
      milestones: [
        { status: 'Submitted', timestamp: new Date(Date.now() - 3600000), note: 'Order submitted' },
        { status: 'Accepted', timestamp: new Date(Date.now() - 2400000), note: 'Packed at pharmacy' },
        { status: 'Delivery Assigned', timestamp: new Date(Date.now() - 1800000), note: 'Grouped in shared village bundle' },
        { status: 'Out for Delivery', timestamp: new Date(Date.now() - 600000), note: 'En route to Delanga destination' },
      ],
    });

    // Order 3: Ready for pickup / Available for partner pickup
    await Order.create({
      orderNumber: 'RMC-OD-2026-003',
      patient: createdPatients[1]._id,
      pharmacy: createdPharmacies[1].profile._id, // Jatni
      items: [
        { medicineName: 'Metformin 500mg SR', medicine: createdMedicines[6]._id, quantity: 30, unitPrice: 42, totalPrice: 126 },
        { medicineName: 'Amlodipine 5mg', medicine: createdMedicines[8]._id, quantity: 30, unitPrice: 30, totalPrice: 90 },
      ],
      totalAmount: 216,
      orderType: 'delivery',
      deliveryAddress: {
        village: 'Jatni',
        district: 'Khordha',
        pincode: '752050',
        fullAddress: 'Railway Colony, Jatni',
        contactMobile: createdPatients[1].mobile,
        coordinates: [85.7080, 20.1620],
      },
      status: 'Ready for Pickup',
      deliveryOtp: '8912',
      milestones: [
        { status: 'Submitted', timestamp: new Date(Date.now() - 1800000), note: 'Order submitted' },
        { status: 'Accepted', timestamp: new Date(Date.now() - 900000), note: 'Prescription verified' },
        { status: 'Ready for Pickup', timestamp: new Date(Date.now() - 300000), note: 'Medicine packet sealed and awaiting courier' },
      ],
    });

    // 11. Create Sample Medicine Availability Requests (Innovation 3)
    console.log('Creating sample medicine availability requests...');
    await MedicineRequest.create({
      requestNumber: 'REQ-DEMO-001',
      requester: doctor1.user._id,
      requesterRole: 'doctor',
      medicineName: 'Artesunate + Lumefantrine (ACT)',
      genericName: 'Artesunate + Lumefantrine',
      strength: '80mg / 480mg',
      dosageForm: 'Tablet',
      requiredQuantity: 6,
      urgency: 'Critical Emergency',
      patientLocation: {
        village: 'Pipili',
        district: 'Puri',
        pincode: '752104',
        coordinates: [85.8340, 20.1180],
      },
      isBroadcast: true,
      broadcastRadiusKm: 25,
      status: 'Confirmed Available',
      notes: 'Patient showing high peripheral smear positive for Plasmodium Falciparum. Immediate antimalarial required.',
      responses: [
        {
          pharmacy: pharmacy1.profile._id,
          responseStatus: 'Available',
          availableQuantity: 12,
          unitPrice: 140,
          responseNote: 'Stock ready for immediate pickup or dispatch.',
          respondedAt: new Date(Date.now() - 1200000),
        },
      ],
    });

    // 12. Create Sample Shortage Reports (Innovation 7)
    console.log('Seeding geographical shortage reports for heatmap...');
    const shortagesData = [
      { med: 'Artesunate + Lumefantrine (ACT)', village: 'Begunia', dist: 'Khordha', pin: '752062', lat: 20.2100, lng: 85.4600, severity: 'Critical Life-Saving', freq: 'Severe Chronic', unmet: 85 },
      { med: 'Regular Human Insulin 40 IU/ml', village: 'Nimapada', dist: 'Puri', pin: '752106', lat: 20.0667, lng: 86.0167, severity: 'High', freq: 'Frequent', unmet: 40 },
      { med: 'Salbutamol Inhaler 100mcg', village: 'Salipur', dist: 'Cuttack', pin: '754202', lat: 20.4833, lng: 86.0167, severity: 'High', freq: 'Occasional', unmet: 35 },
      { med: 'Adrenaline Injection (1:1000)', village: 'Bolagarh', dist: 'Khordha', pin: '752066', lat: 20.1800, lng: 85.2800, severity: 'Critical Life-Saving', freq: 'Severe Chronic', unmet: 25 },
      { med: 'Iron + Folic Acid (IFA)', village: 'Niali', dist: 'Cuttack', pin: '754004', lat: 20.1430, lng: 86.0600, severity: 'Moderate', freq: 'Frequent', unmet: 120 },
      { med: 'Amoxicillin 250mg DT', village: 'Delanga', dist: 'Puri', pin: '752015', lat: 20.0833, lng: 85.7667, severity: 'Moderate', freq: 'Occasional', unmet: 60 },
    ];

    for (const sh of shortagesData) {
      await ShortageReport.create({
        reportedBy: doctor1.user._id,
        reporterRole: 'doctor',
        medicineName: sh.med,
        location: {
          village: sh.village,
          district: sh.dist,
          pincode: sh.pin,
          coordinates: [sh.lng, sh.lat],
        },
        frequency: sh.freq,
        severity: sh.severity,
        estimatedUnmetDemand: sh.unmet,
        status: 'Reported',
      });
    }

    // 13. Create Sample Wholesale Stock Requests (Phase 5)
    console.log('Seeding wholesale stock replenishment requests...');
    await StockRequest.create({
      requestNumber: 'STK-WH-2026-001',
      pharmacy: pharmacy1.profile._id,
      supplier: createdSuppliers[0].profile._id,
      items: [
        { medicine: createdMedicines[2]._id, medicineName: 'Amoxicillin 500mg', requestedQuantity: 100, wholesaleUnitPrice: 62, totalPrice: 6200 },
        { medicine: createdMedicines[1]._id, medicineName: 'Paracetamol 650mg', requestedQuantity: 200, wholesaleUnitPrice: 24, totalPrice: 4800 },
      ],
      totalAmount: 11000,
      status: 'Dispatched',
      dispatchInfo: {
        trackingNumber: 'UTKAL-LOG-8812',
        dispatchedAt: new Date(Date.now() - 86400000),
        estimatedArrival: new Date(Date.now() + 86400000),
        vehicleDetails: 'Mahindra Bolero Pickup (OD-02-AK-9812)',
      },
      notes: 'Monsoon seasonal restocking for Pipili rural cluster.',
    });

    // 13B. Create Sample Appointments (Doctor-Patient)
    console.log('Seeding doctor-patient appointments...');
    await Appointment.create({
      appointmentNumber: 'APT-OD-2026-101',
      patient: patient1._id,
      doctor: doctor1.profile._id,
      doctorUser: doctor1.user._id,
      appointmentDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // in 2 days
      preferredTimeSlot: '10:30 AM - 11:30 AM',
      confirmedTimeSlot: '10:30 AM - 11:30 AM',
      status: 'Confirmed',
      symptoms: 'Seasonal persistent bronchial cough, chest congestion, fatigue',
      consultationFee: 150,
      notes: 'Please bring prior chest X-ray reports.',
    });

    // 13C. Create Sample POS Invoice (Integrated Billing)
    console.log('Seeding pharmacy POS billing invoices...');
    await Invoice.create({
      invoiceNumber: 'INV-PHARM-2026-001',
      sellerRole: 'pharmacy',
      sellerId: pharmacy1.user._id,
      sellerName: pharmacy1.profile.pharmacyName,
      sellerGst: '21AABCR8901F1Z2',
      buyerRole: 'walk-in',
      buyerName: 'Rabindra Kumar Rout',
      buyerMobile: '9437198271',
      items: [
        {
          medicine: createdMedicines[1]._id,
          medicineName: 'Paracetamol 650mg (Dolo 650)',
          batchNumber: 'BAT-4819',
          quantity: 2,
          unitPrice: 32,
          taxPercent: 12,
          taxAmount: 7.68,
          discountPercent: 0,
          totalAmount: 71.68,
        },
        {
          medicine: createdMedicines[28]._id,
          medicineName: 'Vitamin C 500mg Chewable (Limcee)',
          batchNumber: 'BAT-5921',
          quantity: 1,
          unitPrice: 25,
          taxPercent: 12,
          taxAmount: 3.0,
          discountPercent: 5,
          totalAmount: 26.6,
        },
      ],
      subtotal: 89.0,
      totalTax: 10.68,
      totalDiscount: 1.4,
      grandTotal: 98.28,
      paymentMethod: 'UPI',
      paymentStatus: 'Paid',
      notes: 'In-store counter dispensing with electronic GST receipt.',
    });

    // 13D. Create Sample Unregistered Shop Availability Search Task
    console.log('Seeding unregistered shop availability search tasks...');
    await AvailabilitySearch.create({
      searchNumber: 'SRC-PIP-2026-01',
      pharmacy: pharmacy1.profile._id,
      pharmacyUser: pharmacy1.user._id,
      medicineName: 'Artesunate + Lumefantrine (ACT)',
      requiredQuantity: 5,
      deliveryPartner: createdDelivery[0].profile._id,
      deliveryPartnerUser: createdDelivery[0].user._id,
      targetShops: [
        {
          shopName: 'Maa Mangala Medical Store (Unregistered)',
          shopAddress: 'Pipili Bypass Chowk',
          contactPhone: '9437291823',
          status: 'Verified Available',
          availableQuantity: 4,
          priceReported: 145,
          verifiedAt: new Date(Date.now() - 3600000),
          notes: 'Shop has 4 strips in blister packaging. Verified physically.',
        },
        {
          shopName: 'Biswanath Pharma Store',
          shopAddress: 'Near Block Colony',
          contactPhone: '9861234918',
          status: 'Not Available',
          availableQuantity: 0,
          verifiedAt: new Date(Date.now() - 1800000),
          notes: 'Out of stock since 3 days.',
        },
      ],
      status: 'In Progress',
      deliveryPartnerLocation: {
        lat: 20.1170,
        lng: 85.8335,
        lastUpdated: new Date(),
      },
      summaryNotes: 'Physical search assigned to confirm emergency malaria stock in Pipili village periphery.',
    });

    // 13E. Create Sample B2B Supply Chain Orders
    console.log('Seeding multi-tier B2B supply chain orders...');
    await SupplyChainOrder.create({
      orderNumber: 'SCO-WHL-DST-001',
      buyerRole: 'wholesaler',
      buyer: wholesalerUser._id,
      buyerName: wholesalerUser.name,
      sellerRole: 'distributor',
      seller: distributorUser._id,
      sellerName: distributorUser.name,
      items: [
        {
          medicine: createdMedicines[2]._id,
          medicineName: 'Amoxicillin 500mg',
          batchNumber: 'DST-26-2002',
          quantity: 500,
          unitPrice: 42,
          totalPrice: 21000,
        },
      ],
      totalAmount: 21000,
      status: 'Dispatched',
      trackingNumber: 'TRK-EAST-9812',
      notes: 'Replenishing regional wholesale depot.',
    });

    await SupplyChainOrder.create({
      orderNumber: 'SCO-DST-MFG-001',
      buyerRole: 'distributor',
      buyer: distributorUser._id,
      buyerName: distributorUser.name,
      sellerRole: 'manufacturer',
      seller: manufacturerUser._id,
      sellerName: manufacturerUser.name,
      items: [
        {
          medicine: createdMedicines[0]._id,
          medicineName: 'Paracetamol 500mg',
          batchNumber: 'MFG-26-1000',
          quantity: 5000,
          unitPrice: 10,
          totalPrice: 50000,
        },
      ],
      totalAmount: 50000,
      status: 'Accepted',
      notes: 'Direct plant manufacturing procurement contract.',
    });
    console.log('Seeding conversation between Doctor and Pharmacist...');
    const conversation = await Conversation.create({
      participants: [doctor1.user._id, pharmacy1.user._id],
      lastMessageText: 'Hello Kailash, confirming that your pharmacy has stocked Amoxicillin 500mg capsules for patient Aruna.',
      lastMessageAt: new Date(),
    });

    await Message.create({
      conversation: conversation._id,
      sender: doctor1.user._id,
      recipient: pharmacy1.user._id,
      content: 'Namaskar Kailash Babu, I have a patient Aruna Nayak with acute chest infection. Can you verify if you have 14 capsules of Amoxicillin 500mg?',
    });

    await Message.create({
      conversation: conversation._id,
      sender: pharmacy1.user._id,
      recipient: doctor1.user._id,
      content: 'Namaskar Doctor Sir. Yes, Novamox 500mg is freshly in stock with batch BAT-4819 valid till Dec 2027. We will keep it reserved.',
    });

    // Notifications
    await Notification.create({
      recipient: patient1._id,
      title: 'Welcome to RuralMed Connect!',
      message: 'Find nearby pharmacies, compare medicine prices, and request affordable home delivery.',
      type: 'system',
      link: '/patient/medicines',
    });

    await Notification.create({
      recipient: doctor1.user._id,
      title: 'Doctor Network Active',
      message: 'You are now connected with 10 independent rural pharmacies across Khordha, Puri & Cuttack.',
      type: 'system',
      link: '/doctor/pharmacies',
    });

    console.log('--- SEEDING COMPLETED SUCCESSFULLY ---');
    console.log('--------------------------------------------------');
    console.log('DEMO LOGIN CREDENTIALS (PASSWORD: password123):');
    console.log('1. Admin:             admin@ruralmed.org');
    console.log('2. Patient:           patient@ruralmed.org');
    console.log('3. Doctor:            doctor@ruralmed.org');
    console.log('4. Pharmacy:          pharmacy@ruralmed.org');
    console.log('5. Delivery Partner:  delivery@ruralmed.org');
    console.log('6. Wholesaler:        wholesaler@ruralmed.org (or supplier@ruralmed.org)');
    console.log('7. Distributor:       distributor@ruralmed.org');
    console.log('8. Manufacturer:      manufacturer@ruralmed.org');
    console.log('--------------------------------------------------');

    process.exit(0);
  } catch (err) {
    console.error('Seeding Error:', err);
    process.exit(1);
  }
}

seedDatabase();
