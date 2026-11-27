# RuralMed Connect – Smart Rural Medicine Distribution Ecosystem

> **Tagline:** *"Connecting Healthcare. Delivering Medicines. Empowering Rural Communities."*
> **Category:** Smart Healthcare Accessibility and Medicine Distribution Network
> **Geographical Focus:** Rural & Semi-Urban Odisha (Khordha, Puri, Cuttack districts)

---

## 1. Project Vision & Architecture

**RuralMed Connect** is not a conventional e-pharmacy. It is a centralized digital distribution ecosystem engineered to solve critical essential medicine accessibility barriers in rural and semi-urban India. The platform directly bridges patients, doctors, independent local pharmacies, wholesale suppliers, delivery partners, and health administrators into a synchronized, transparent, and resilient network.

```
       +-------------------------------------------------------------+
       |               RURALMED CONNECT CENTRAL HUB                 |
       +-------------------------------------------------------------+
                                      |
         +----------------------------+----------------------------+
         |                            |                            |
  [PATIENT PORTAL]            [DOCTOR BRIDGE]             [PHARMACY HUB]
  • Smart Medicine Finder     • Search Patient Village    • Batch FEFO Inventory
  • Nearby Pharmacy Locator   • Direct Phone Call Bridge  • Doctor Inquiry Center
  • Digital Rx Upload         • Tamper-Evident QR Rx      • Stockout Alerts
  • Shared Village Delivery   • Clinical Shortage Report  • Wholesale Restock
         |                            |                            |
         +----------------------------+----------------------------+
                                      |
         +----------------------------+----------------------------+
         |                            |                            |
  [DELIVERY PARTNERS]         [MEDICINE SUPPLIERS]       [ADMIN CONTROL DESK]
  • Village Route Bundling    • Wholesale Distribution   • License Verification
  • Proof-of-Delivery OTP     • Automated Replenishment  • Shortage Heatmap
  • Milestone Lifecycle       • Regional Demand Trends   • Tamper-Proof Audit
```

---

## 2. The 9 Core Architectural Innovations

### Innovation 1: Centralized Local Pharmacy Stock Network
- Real-time stock visibility across independent rural pharmacies.
- **Stock Freshness Indicators:** "Stock Verified Fresh" (< 15 mins), "Recent Stock" (< 1 hr), "Reported Today", or "Availability Unconfirmed".
- Prevents wasted travel over rural dirt roads to out-of-stock dispensaries.

### Innovation 2: Doctor-to-Pharmacy Network
- Direct telephone calling links (`tel:`) and real-time Socket.IO chat between doctors and pharmacists.
- **Patient Location Search Engine:** Enables doctors in semi-urban clinics to search medicine stock directly in the patient's remote home village or PIN code.

### Innovation 3: Medicine Availability Request Network
- When a life-saving medicine is unavailable locally, users can broadcast a structured inquiry across a 30 km radius.
- Nearby rural pharmacies and distributors review and submit availability responses with unit pricing.
- Requesters can accept the best offer with 1-click conversion to an order.

### Innovation 4: AI Medicine Demand Forecasting
- Python FastAPI microservice utilizing a **Random Forest Regressor** trained on historical rural dispensing, seasonal indices (Monsoon, Winter, Summer), and outbreak statistics.
- Predicts next month's demand, flags stockout risks ("Critical", "High", "Moderate", "Low"), and calculates recommended replenishment buffers with 20% safety stock.
- Includes a resilient local heuristic fallback if the ML microservice is ever offline.

### Innovation 5: Smart Pharmacy Matching Engine
- Multi-factor algorithmic ranking: Evaluates confirmed stock availability (35%), proximity to user (30%), inventory freshness (15%), and verification/open status (20%).
- Provides human-understandable recommendation rationales (e.g. *"Recommended because this pharmacy has confirmed stock, is nearby (2.4 km away), and is currently open."*).

### Innovation 6: Village-Based Shared Delivery
- Clustering algorithm that groups compatible delivery assignments heading to proximate rural villages (e.g. Pipili ↔ Delanga route).
- Drastically lowers rural last-mile transit costs (saving ~20% to 40% fuel/courier cost) without promising unrealistic instant delivery.

### Innovation 7: Geographical Medicine Shortage Analysis & Heatmap
- Live reporting of unavailable medicines by doctors, pharmacists, and patients.
- Interactive OpenStreetMap displaying hotspot circles colored by severity (*Critical Life-Saving*, *High*, *Moderate*) to help health administrators coordinate supply interventions.

### Innovation 8: Prescription OCR & Clinical Entity Extraction
- Assistive NLP parser identifying candidate medicines, strengths, dosages, and durations from uploaded clinical notes.
- Strictly adheres to clinical safety: All extracted items mandate licensed pharmacist verification before dispensing.

### Innovation 9: Offline-Assisted Medicine Requests
- Resilient local queue backed by IndexedDB (`localforage`).
- Allows users in intermittent rural connectivity blackouts to draft inquiries locally, automatically synchronizing with the central server the moment connection restores.

---

## 3. Custom Lavender Theme Tokens

The entire user interface strictly follows the required lavender theme palette:

| Element | Color Hex | Usage |
|---|---|---|
| **Primary** | `#5B4B8A` | Header, active tabs, main buttons (text: `#FFFFFF`, contrast >= 4.5:1) |
| **Secondary** | `#9C8FC7` | Icons, borders, highlights |
| **Tint** | `#E9E4F5` | Search bar, cards, chips, hover states |
| **Background** | `#FAF8FE` | Main application background |
| **Accent** | `#A7D3A6` | Call-to-action buttons, promo highlights (text: `#24203A`) |
| **Text** | `#24203A` | Dark Charcoal primary body text |
| **In Stock** | `#2E9E6B` | Confirmed stock status (with visible text label) |
| **Low Stock** | `#F5A623` | Below threshold status (with visible text label) |
| **Out of Stock** | `#C9402F` | Unavailable status (with visible text label) |
| **Info** | `#1565C0` | Information badges and status alerts |

---

## 4. Technology Stack

- **Frontend:** React 18, Vite, React Router DOM v6, Tailwind CSS, Lucide React, Axios, Recharts, Leaflet, React-Leaflet, React i18next (English, Hindi, Odia), LocalForage (IndexedDB).
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), Socket.IO, JWT Auth, bcryptjs, Multer, PDFKit, QRCode, Helmet, Morgan.
- **AI/ML Microservice:** Python 3.14, FastAPI, Uvicorn, Scikit-Learn, Pandas, NumPy, Pydantic.

---

## 5. Demonstration Credentials

All demo accounts use the standard password: **`password123`**. A **1-Click Quick Login Bar** is available at the very top of the application for instant role switching during hackathon presentations.

| Role | Email Address | Password | Profile Details |
|---|---|---|---|
| **Administrator** | `admin@ruralmed.org` | `password123` | Dr. Debabrata Samal (Health Administrator) |
| **Patient** | `patient@ruralmed.org` | `password123` | Aruna Kumar Nayak (Pipili, Puri) |
| **Doctor** | `doctor@ruralmed.org` | `password123` | Dr. Biswaranjan Mohapatra (MBBS, MD - Reg: OR-MCI-21408) |
| **Pharmacy** | `pharmacy@ruralmed.org` | `password123` | Shree Jagannath Medical Hall (Kailash Pradhan - DL-20-OD-10492) |
| **Delivery Partner** | `delivery@ruralmed.org` | `password123` | Jitendra Samantaray (Motorcycle - Pipili & Delanga route) |
| **Medicine Supplier** | `supplier@ruralmed.org` | `password123` | Utkal Pharmaceuticals & Wholesale Logistics (Bhubaneswar) |

---

## 6. Installation & Execution Guide

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** running locally on port `27017`
- **Python 3.10+** (with pip)

### Step 1: Clone and Install Dependencies

```bash
# Clone the repository
cd avishkaar

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Step 2: Seed the Database
Run the idempotent seed script to generate 50 essential medicines, 10 rural pharmacies with batch inventories, 5 verified doctors, 5 delivery partners, 5 suppliers, orders, prescriptions with QR codes, and shortage heatmap reports:

```bash
cd ../server
npm run seed
```

### Step 3: Run the Application

#### Option A: Run Server and Client Concurrently
From the root directory:
```bash
npm run dev
```

#### Option B: Run in Separate Terminals
**Terminal 1 (Backend Server on port 5000):**
```bash
cd server
npm run dev
```

**Terminal 2 (Frontend Client on port 5173):**
```bash
cd client
npm run dev
```

**Terminal 3 (Python AI/ML Microservice on port 8000 - Optional):**
```bash
cd ml-service
python -m uvicorn main:app --reload --port 8000
```
*(Note: If the Python service is not started, the Node backend will automatically and seamlessly utilize its built-in resilient heuristic model without throwing errors).*

### Step 4: Run Automated Integration Test Suite
To verify all APIs, role authentications, matching algorithms, and shortage heatmap endpoints:

```bash
cd server
node scripts/testEcosystem.js
```

---

## 7. Key API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register with role-specific professional details |
| `POST` | `/api/auth/login` | JWT authentication & role profile resolution |
| `GET` | `/api/medicines/search` | Full-text medicine search with category/dosage filters |
| `GET` | `/api/medicines/:id/availability` | Smart Pharmacy Matching Engine with ranked stock |
| `GET` | `/api/pharmacies/nearby` | OpenStreetMap pharmacy locator with village/PIN filters |
| `POST` | `/api/prescriptions/digital` | Doctor creates digital Rx with tamper-evident QR & PDF |
| `POST` | `/api/prescriptions/verify-qr` | Pharmacist verifies prescription authenticity |
| `POST` | `/api/medicine-requests` | Broadcast availability request across 30km radius |
| `POST` | `/api/orders` | Place order with FEFO inventory reservation |
| `GET` | `/api/orders/available-deliveries`| Village-Based Shared Delivery bundled routes |
| `POST` | `/api/orders/:id/verify-otp` | Finalize delivery with 4-digit recipient OTP |
| `POST` | `/api/suppliers/stock-requests` | Pharmacy places bulk replenishment order |
| `POST` | `/api/ai/predict-demand` | AI seasonal demand forecasting & stockout risk |
| `GET` | `/api/shortages/heatmap` | Aggregated shortage hotspots for geospatial map |
| `GET` | `/api/admin/verifications` | Review doctor, pharmacy & supplier license documents |
| `GET` | `/api/admin/audit-logs` | Platform-wide tamper-evident audit log stream |

---

## 8. License & Acknowledgments
Built with dedication for empowering rural healthcare delivery and medicine accessibility across India.
