# REVIVE INDIA — Dill Se Desh Tak

**SortSmart AI Waste Classifier • Upcycle Studio • Eco Swap / SortSmart B2B • Civic Cleanup & Vouchers**

A mobile-first, zero-build-dependency web application designed for citizens, RWAs, campuses, makers, municipalities/panchayats, and B2B industrial recyclers across India.

---

## Core Modules & Features

### 1. Waste Classification — **SortSmart** (Green Theme)
- **Multi-Modal Inputs:** Live webcam/mobile camera capture (`Use Camera`), drag-and-drop or file picker (`Upload Photo`), Snap-and-Sort brand/item text lookup (`Lookup`), and **4 instant Sample Items** (Greasy Pizza Box, Plastic Water Bottle, Paper Coffee Cup, Aluminum Foil).
- **AI Vision + Rule-Engine Analysis:**
  - Works out of the box using the built-in rule-aware analyzer ([ai-engine.js](js/ai-engine.js)).
  - Optionally connects to **Google Gemini Vision API** (`gemini-2.0-flash`) via the **⚙️ AI Key** settings modal (stored in browser `localStorage`).
  - Returns structured classification details: `item_name`, `condition_detected`, `bin_category` (`Compost`, `Recycle`, `Landfill`, `Special Drop-off`), `confidence`, `prep_steps` (3-Second Prep Before Toss), `why_reason`, and `contamination_warning`.
  - **Ambiguous Item Follow-Up (< 70% confidence):** Prompts a quick clarifying question to refine the bin verdict dynamically.
- **Hyper-Local "Bin Rules" Engine:**
  - Presets: *General (Google Maps) / Standard Municipal Rules*, *Apartment / Campus*, *Office / Cafe*, *Strict Municipal*, *Zero-Waste Campus*, *Wet/Dry Segregation*, and *Custom City / Custom Rules* (custom text overrides).
  - Includes an **Active Rules** drawer showing what each bin accepts under the active profile.
- **Tricky Items Challenge:** 5-question interactive quiz (Thermal Receipt Paper, Chip Bag, Soiled Paper Napkin, Broken Ceramic Mug, Rinsed Takeout Tub) with prep tips, common-mistake explanations, and a final Sorting Accuracy Score.
- **Session Impact Strip:** Tracks `Items Scanned`, `Contamination Prevented`, `Est. CO₂ Saved (kg)`, and `Unique Waste Dex` progress.

### 2. Phone OTP Verification & 50-Item **Waste Dex** Vouchers
- **Login Modal:** Mobile number + 6-digit OTP verification (**Demo Mode OTP:** `123456`) enforcing 1 account per phone number in `localStorage`.
- **50-Category Waste Dex:** Tracks unique physical waste items (`X / 50`). Includes an anti-fraud physical-object check (plus a testable *"Test Anti-Fraud (Photo of screen)"* toggle).
- **My Vouchers Drawer:** Unlocks tiered QR/code vouchers at **10**, **25**, and **50** unique items with an anti-fraud verification badge.

### 3. **Upcycle Studio** (Blue Theme)
- Launch directly from the navigation menu or via **"Don't throw it away, upcycle it!"** right on any SortSmart scan result.
- Creative project ideas across plastic bottles, old keyboards, cardboard/pizza boxes, glass jars, metal cans, old clothes, paper cups, and broken electronics—each listing difficulty, estimated time, and common household/waste materials & tools.
- **Step-by-Step Tutorial View:**
  - Labelled SVG step diagrams ([svg-illustrations.js](js/svg-illustrations.js)) and safety tips.
  - **Hands-Free Voice-Over Guide** using browser Web Speech API (`speechSynthesis`) with **Play**, **Previous**, **Next**, and **Replay** controls.
  - **"Show Us Your Creation"** photo upload awarding **+50 Bonus Eco Points**.

### 4. **Eco Swap & SortSmart B2B** (Orange Theme)
- **Role Toggle:** Switch instantly between **Buyer / Recycler** and **Seller / Generator** views (OTP verified via Demo OTP `123456`).
- **Live Mandi Rate Ticker:** Indicative rates across *Delhi NCR*, *Mumbai-Pune*, *Kolkata-Howrah*, *Bengaluru*, and *Ahmedabad*.
- **Seller Flow:** Upload bulk lot media for simulated **AI Quality Grading** (grade, contamination %, purity score, suggested ₹/kg range) and publish fixed-price or 24h/48h auction lots with GST/E-Way/CPCB EPR flags.
- **Buyer Flow:** Filterable bulk deal feed (category, cluster, MOQ, search, `AI Purity > 90%`), Flipkart-style **Add to Cart**, **Inspect / Bid** side drawer with truck freight estimator, **Buy Now**, and **Counter-Bid**.
- **My Deals & Compliance:** 4-stage escrow/logistics tracker and one-click printable **Digital Manifest, GST Summary & CPCB EPR Transfer Certificate**.

### 5. Civic Action, Directory, Blog & AI Help Desk
- **Drop-Off & Pickup Directory + Cleanup Check-Ins:** Filter hubs by city/pin code, view schematic hub map, log dumping hotspots with photos, and advance cleanup milestones.
- **Blog, Tips & Mythbusters:** Explains tricky everyday items like greasy pizza boxes, PE-lined coffee cups, and shredded paper.
- **Contact Us & Municipality / Panchayat Complaint Form:** File civic complaints with a generated ticket ID (`REV-CIV-...`).
- **Call Nearby Municipality Button:** Header action button opening quick-dial (`tel:`) civic helplines including All-India Swachhata `1969`.
- **AI Help Desk:** Floating assistant widget guiding new users across all sections.

---

## Project Structure

```text
revive 2/
├── index.html                  # App shell, navigation, modals, and drawers
├── serve.ps1                   # Zero-dependency PowerShell local web server
├── README.md                   # Project documentation
├── css/
│   └── styles.css              # Responsive Green / Blue / Orange eco-tech UI
└── js/
    ├── app.js                  # State management, routing, OTP auth & vouchers
    ├── data-core.js            # Rules, 50-item Waste Dex, quiz, upcycle & B2B data
    ├── svg-illustrations.js    # Sample thumbnails, step diagrams & QR SVGs
    ├── ai-engine.js            # Built-in analyzer, rule overrides & Gemini Vision API
    ├── scanner.js              # SortSmart camera/upload/lookup, quiz & Waste Dex UI
    ├── upcycle.js              # Upcycle Studio projects, diagrams & voice guide
    ├── ecoswap.js              # Eco Swap B2B seller/buyer marketplace & deals
    └── community.js            # Home, About, Drop-off, Blog, Complaints & Help Desk
```

---

## How to Run Locally

### Option 1: PowerShell Local Server (Recommended)
Run from the project folder in Windows PowerShell:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "d:\revive 2\serve.ps1" -Port 8080
```

Then open **http://localhost:8080/** in your browser.

### Option 2: Direct Browser Open
Open `index.html` directly in Chrome, Edge, or any modern mobile/desktop browser. *(Note: Live webcam capture requires `http://localhost` or `https://` in most browsers; sample items and photo uploads work in both modes.)*

---

## Quick Demo Guide
- **OTP Verification:** Click **Login / Vouchers** (or trigger a B2B Seller/Buyer action), enter any 10-digit number, and enter **`123456`**.
- **Optional Live Vision AI:** Click **⚙️ AI Key** in the Waste Classification section to save a Google Gemini API key locally in your browser.
