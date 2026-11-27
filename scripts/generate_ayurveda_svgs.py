import os

products = [
    {
        "id": "dabur-chyawanprash",
        "name": "DABUR CHYAWANPRASH",
        "type": "AWALEHA • 1 KG",
        "brand": "Dabur India Ltd",
        "salt": "Amalaki, Guduchi, Kesar, 40+ Herbs",
        "badge": "IMMUNITY & RASAYANA",
        "color1": "#8B3A14",
        "color2": "#D97706",
        "itemShape": "jar"
    },
    {
        "id": "himalaya-ashwagandha",
        "name": "HIMALAYA ASHWAGANDHA",
        "type": "PURE HERBS • 60 TABLETS",
        "brand": "Himalaya Wellness",
        "salt": "Withania somnifera Extract (250mg)",
        "badge": "STRESS & VITALITY",
        "color1": "#0D5C3A",
        "color2": "#10B981",
        "itemShape": "bottle"
    },
    {
        "id": "dabur-triphala-churna",
        "name": "DABUR TRIPHALA CHURNA",
        "type": "HERBAL POWDER • 500 G",
        "brand": "Dabur India Ltd",
        "salt": "Amalaki, Haritaki, Bibhitaki (1:1:1)",
        "badge": "DIGESTIVE & COLON DETOX",
        "color1": "#654321",
        "color2": "#B45309",
        "itemShape": "jar"
    },
    {
        "id": "baidyanath-giloy-ghanvati",
        "name": "BAIDYANATH GILOY GHANVATI",
        "type": "AYURVEDIC TABLETS • 60S",
        "brand": "Shree Baidyanath",
        "salt": "Tinospora cordifolia Concentrated Extract",
        "badge": "PLATELET & FEVER DEFENSE",
        "color1": "#1E5E3A",
        "color2": "#059669",
        "itemShape": "bottle"
    },
    {
        "id": "patanjali-tulsi-drops",
        "name": "PATANJALI PANCH TULSI",
        "type": "CONCENTRATED DROPS • 30 ML",
        "brand": "Patanjali Ayurved",
        "salt": "Shyam, Ram, Shwet, Van & Nimbu Tulsi",
        "badge": "RESPIRATORY & IMMUNITY",
        "color1": "#15803D",
        "color2": "#4ADE80",
        "itemShape": "dropper"
    },
    {
        "id": "himalaya-liv52-ds",
        "name": "HIMALAYA LIV.52 DS",
        "type": "DOUBLE STRENGTH • 60 TABLETS",
        "brand": "Himalaya Wellness",
        "salt": "Himsra (Capparis spinosa) & Kasani",
        "badge": "HEPATIC DETOX & LIVER CARE",
        "color1": "#B91C1C",
        "color2": "#F59E0B",
        "itemShape": "bottle"
    },
    {
        "id": "dabur-honitus-syrup",
        "name": "DABUR HONITUS SYRUP",
        "type": "AYURVEDIC COUGH SYRUP • 100 ML",
        "brand": "Dabur India Ltd",
        "salt": "Tulsi, Mulethi, Banapsha & Pure Honey",
        "badge": "NON-DROWSY THROAT SOOTHER",
        "color1": "#B45309",
        "color2": "#FBBF24",
        "itemShape": "syrup"
    },
    {
        "id": "himalaya-brahmi",
        "name": "HIMALAYA BRAHMI",
        "type": "MIND AGILITY • 60 TABLETS",
        "brand": "Himalaya Wellness",
        "salt": "Bacopa monnieri Whole Plant Extract",
        "badge": "COGNITIVE & MEMORY TONIC",
        "color1": "#1E3A8A",
        "color2": "#3B82F6",
        "itemShape": "bottle"
    },
    {
        "id": "dabur-shilajit-gold",
        "name": "DABUR SHILAJIT GOLD",
        "type": "PREMIUM CAPSULES • 20S",
        "brand": "Dabur India Ltd",
        "salt": "Shuddha Shilajit, Kesar, Swarna Bhasma",
        "badge": "CELLULAR ENERGY & STAMINA",
        "color1": "#78350F",
        "color2": "#D97706",
        "itemShape": "box"
    },
    {
        "id": "kottakkal-mahanarayana-tailam",
        "name": "KOTTAKKAL MAHANARAYANA",
        "type": "CLASSICAL TAILAM • 200 ML",
        "brand": "Arya Vaidya Sala Kottakkal",
        "salt": "Classical Tailam for Vata & Joints",
        "badge": "JOINT & MUSCLE MOBILITY",
        "color1": "#701A75",
        "color2": "#A21CAF",
        "itemShape": "bottle"
    },
    {
        "id": "kottakkal-kumkumadi-tailam",
        "name": "KUMKUMADI TAILAM",
        "type": "RADIANCE ELIXIR • 10 ML",
        "brand": "Arya Vaidya Sala Kottakkal",
        "salt": "Kashmiri Kesar, Chandana, Manjistha",
        "badge": "AYUSH HERBAL SKINCARE",
        "color1": "#BE185D",
        "color2": "#F472B6",
        "itemShape": "dropper"
    },
    {
        "id": "baidyanath-shankhpushpi",
        "name": "BAIDYANATH SHANKHPUSHPI",
        "type": "BRAIN TONIC SYRUP • 450 ML",
        "brand": "Shree Baidyanath",
        "salt": "Convolvulus pluricaulis & Brahmi",
        "badge": "FOCUS & CALM RELIEF",
        "color1": "#1D4ED8",
        "color2": "#60A5FA",
        "itemShape": "syrup"
    },
    {
        "id": "zandu-pancharishta",
        "name": "ZANDU PANCHARISHTA",
        "type": "DIGESTIVE ARISHTA • 650 ML",
        "brand": "Zandu Healthcare",
        "salt": "35 Fermented Potent Herbs & Draksha",
        "badge": "ACIDITY & DIGESTION BOOST",
        "color1": "#92400E",
        "color2": "#D97706",
        "itemShape": "syrup"
    },
    {
        "id": "zandu-ortho-vedic-oil",
        "name": "ZANDU ORTHO VEDIC OIL",
        "type": "JOINT MOBILITY OIL • 120 ML",
        "brand": "Zandu Healthcare",
        "salt": "Mahanarayan, Mahamash & Gandhapura",
        "badge": "RAPID PAIN COMFORT",
        "color1": "#991B1B",
        "color2": "#EF4444",
        "itemShape": "bottle"
    },
    {
        "id": "baidyanath-mahabhringraj-tel",
        "name": "BAIDYANATH MAHABHRINGRAJ",
        "type": "MEDICATED HAIR OIL • 200 ML",
        "brand": "Shree Baidyanath",
        "salt": "Eclipta alba (Bhringraj), Til Tel & Amla",
        "badge": "HAIR FOLLICLE NOURISHMENT",
        "color1": "#064E3B",
        "color2": "#10B981",
        "itemShape": "bottle"
    },
    {
        "id": "dabur-neem-tablets",
        "name": "DABUR NEEM TABLETS",
        "type": "HERBAL PURIFIER • 60 TABLETS",
        "brand": "Dabur India Ltd",
        "salt": "Azadirachta indica (Neem leaf extract)",
        "badge": "BLOOD PURIFIER & GLOW",
        "color1": "#166534",
        "color2": "#22C55E",
        "itemShape": "bottle"
    }
]

out_dir = r"client\public\ayurveda"
os.makedirs(out_dir, exist_ok=True)

for p in products:
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF8FE"/>
      <stop offset="100%" stop-color="#EBE5F5"/>
    </linearGradient>
    <linearGradient id="gradHeader" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{p['color1']}"/>
      <stop offset="100%" stop-color="{p['color2']}"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#5B4B8A" flood-opacity="0.12"/>
    </filter>
  </defs>

  <rect width="400" height="300" fill="url(#bg)"/>

  <!-- Main Product Container -->
  <g filter="url(#shadow)">
    <rect x="45" y="35" width="310" height="230" rx="20" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>

    <!-- Header Gradient Banner -->
    <path d="M45 55 Q45 35 65 35 L335 35 Q355 35 355 55 L355 125 L45 125 Z" fill="url(#gradHeader)"/>

    <!-- Ayush Herbal Stamp -->
    <g transform="translate(305, 50)">
      <circle cx="20" cy="20" r="18" fill="#FFFFFF" opacity="0.95"/>
      <path d="M20 10 C15 15, 12 22, 20 28 C28 22, 25 15, 20 10 Z" fill="{p['color1']}"/>
      <path d="M20 18 L20 28" stroke="#FFFFFF" stroke-width="1.5"/>
    </g>

    <!-- Product Titles -->
    <text x="68" y="75" font-family="Inter, sans-serif" font-weight="900" font-size="18" fill="#FFFFFF">{p['name']}</text>
    <text x="68" y="98" font-family="Inter, sans-serif" font-weight="700" font-size="11" fill="rgba(255,255,255,0.92)" letter-spacing="1">{p['type']}</text>
    <text x="68" y="116" font-family="Inter, sans-serif" font-weight="600" font-size="9" fill="rgba(255,255,255,0.75)">Mfr: {p['brand']}</text>

    <!-- Composition & Salt Info -->
    <text x="68" y="155" font-family="Inter, sans-serif" font-weight="700" font-size="13" fill="#1E293B">Classical Ayurvedic Composition</text>
    <text x="68" y="174" font-family="Inter, sans-serif" font-weight="500" font-size="11" fill="#475569">{p['salt']}</text>

    <!-- Badge Pills -->
    <rect x="68" y="195" width="220" height="24" rx="12" fill="#F0FDF4" stroke="#86EFAC" stroke-width="1"/>
    <text x="78" y="211" font-family="Inter, sans-serif" font-weight="700" font-size="10" fill="#15803D">🌿 {p['badge']}</text>

    <!-- Bottom Footer Guarantee -->
    <line x1="68" y1="235" x2="332" y2="235" stroke="#F1F5F9" stroke-width="1.5"/>
    <text x="68" y="250" font-family="Inter, sans-serif" font-weight="600" font-size="9" fill="#94A3B8">100% HERBAL • AYUSH CERTIFIED • TAMPER-EVIDENT SEAL</text>
  </g>
</svg>'''

    file_path = os.path.join(out_dir, f"{p['id']}.svg")
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(svg)

print(f"Generated {len(products)} Ayurvedic SVGs in {out_dir}")
