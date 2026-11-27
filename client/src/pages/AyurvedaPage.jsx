import React, { useState, useMemo } from 'react';
import { useCart } from '../context/CartContext';
import {
  Search,
  ShoppingCart,
  Sparkles,
  Check,
  ShieldCheck,
  Plus,
  Minus,
  Star,
  Info,
  ExternalLink,
  ChevronRight,
  Filter,
  CheckCircle2,
  Heart
} from 'lucide-react';

export const AYURVEDIC_PRODUCTS = [
  {
    _id: 'ayu-dabur-chyawanprash',
    name: 'Dabur Chyawanprash Awaleha',
    brandName: 'Dabur',
    category: 'Immunity & Rasayana',
    botanicalComposition: 'Amalaki (Emblica officinalis), Guduchi, Kesar, Pipali & 40+ Classical Ayurvedic Herbs',
    benefits: ['Builds 2X immunity defense', 'Fights seasonal viral infections', 'Enhances stamina and cellular vigor'],
    dosage: '1-2 teaspoons twice daily with warm milk or water',
    standardPriceMRP: 450,
    sellingPrice: 385,
    discountPercent: 14,
    rating: 4.9,
    reviewsCount: 1420,
    packSize: '1 kg Jar',
    inStock: true,
    imageUrl: '/ayurveda/images/dabur-chyawanprash.jpg',
    fallbackSvg: '/ayurveda/dabur-chyawanprash.svg',
    referenceProductPage: 'https://www.daburinternational.com/omn/product/dabur-chyawanprash',
    verificationNote: 'Image shows a Dabur Chyawanprash 1 kg jar. Official Dabur product page verified.',
    ayushCertified: true,
    description: 'Dabur Chyawanprash is an ancient Ayurvedic formula containing more than 40 natural herbs, rich in Vitamin C derived from natural Amla, clinically proven to boost immune cell response in rural and urban climates.'
  },
  {
    _id: 'ayu-himalaya-ashwagandha',
    name: 'Himalaya Pure Ashwagandha',
    brandName: 'Himalaya',
    category: 'Immunity & Rasayana',
    botanicalComposition: 'Withania somnifera Root Extract (250mg standardized)',
    benefits: ['Lowers cortisol and manages chronic stress', 'Improves sleep quality and muscle stamina', 'Adaptogenic cellular rejuvenator'],
    dosage: '1 tablet twice daily after meals with water',
    standardPriceMRP: 210,
    sellingPrice: 180,
    discountPercent: 14,
    rating: 4.8,
    reviewsCount: 980,
    packSize: '60 Tablets',
    inStock: true,
    imageUrl: '/ayurveda/images/himalaya-ashwagandha.jpg',
    fallbackSvg: '/ayurveda/himalaya-ashwagandha.svg',
    referenceProductPage: 'https://himalayawellness.in/collections/tablets-capsules/products/ashwagandha',
    verificationNote: 'Image shows Himalaya Ashwagandha 60 tablets. Official Himalaya page confirms 60-tablet variant.',
    ayushCertified: true,
    description: 'Standardized pure herb extract of Indian Ginseng (Ashwagandha), traditionally documented in Charaka Samhita as a potent Balya herb for energy and stress mitigation.'
  },
  {
    _id: 'ayu-baidyanath-giloy-ghanvati',
    name: 'Baidyanath Giloy Ghanvati',
    brandName: 'Baidyanath',
    category: 'Immunity & Rasayana',
    botanicalComposition: 'Tinospora cordifolia (Amrita / Giloy stem concentrated ghan)',
    benefits: ['Supports platelet count during viral fevers', 'Natural antipyretic & immuno-modulator', 'Liver and metabolic support'],
    dosage: '1-2 tablets twice daily with water',
    standardPriceMRP: 145,
    sellingPrice: 125,
    discountPercent: 14,
    rating: 4.8,
    reviewsCount: 650,
    packSize: '60 Tablets',
    inStock: true,
    imageUrl: '/ayurveda/images/baidyanath-giloy-ghanvati.jpg',
    fallbackSvg: '/ayurveda/baidyanath-giloy-ghanvati.svg',
    referenceProductPage: 'https://www.baidyanathayurved.com/products/baidyanath-giloy-guduchi-ghan-bati-60-tablets',
    verificationNote: 'Product and 60-tablet pack match. Manufacturer uses name Giloy (Guduchi) Ghan Bati.',
    ayushCertified: true,
    description: 'Pure concentrated Giloy Ghanvati prepared through classical Ayurvedic aqueous extraction, vital for malaria and dengue recovery in rural communities.'
  },
  {
    _id: 'ayu-himalaya-liv52-ds',
    name: 'Himalaya Liv.52 DS Tablets',
    brandName: 'Himalaya',
    category: 'Digestive & Gut Health',
    botanicalComposition: 'Himsra (Capparis spinosa), Kasani (Cichorium intybus), Kakamachi & Arjuna',
    benefits: ['Protects hepatic parenchyma against toxins', 'Improves appetite, bile secretion and digestion', 'Restores functional liver enzyme levels'],
    dosage: '1-2 tablets twice daily before food',
    standardPriceMRP: 225,
    sellingPrice: 190,
    discountPercent: 16,
    rating: 4.9,
    reviewsCount: 2300,
    packSize: '60 Tablets',
    inStock: true,
    imageUrl: '/ayurveda/images/himalaya-liv52-ds.png',
    fallbackSvg: '/ayurveda/himalaya-liv52-ds.svg',
    referenceProductPage: 'https://himalayawellness.in/collections/tablets-capsules/products/liv-52-ds',
    verificationNote: 'Product match: Liv.52 DS, 60 tablets. Official Himalaya product page verified.',
    ayushCertified: true,
    description: 'Double-strength formulation of the world famous Liv.52, backed by hundreds of clinical trials for liver hepatoprotection and toxin clearance.'
  },
  {
    _id: 'ayu-himalaya-brahmi',
    name: 'Himalaya Brahmi Cognitive Care',
    brandName: 'Himalaya',
    category: 'Mind & Memory',
    botanicalComposition: 'Bacopa monnieri whole plant extract (250mg)',
    benefits: ['Sharpens memory retention and recall speed', 'Calms nervous restlessness and anxiety', 'Nourishes brain neurons and mental clarity'],
    dosage: '1 tablet twice daily after meals',
    standardPriceMRP: 200,
    sellingPrice: 175,
    discountPercent: 13,
    rating: 4.8,
    reviewsCount: 540,
    packSize: '60 Tablets',
    inStock: true,
    imageUrl: '/ayurveda/images/himalaya-brahmi.jpg',
    fallbackSvg: '/ayurveda/himalaya-brahmi.svg',
    referenceProductPage: 'https://himalayawellness.in/collections/stress-sleep-mind',
    verificationNote: 'Himalaya Brahmi 60 tablets, marketed as Brahmi / Mind Wellness.',
    ayushCertified: true,
    description: 'Renowned Medhya Rasayana (nootropic herb) utilized in traditional Indian medicine to elevate alertness, study concentration, and cognitive longevity.'
  },
  {
    _id: 'ayu-dabur-shilajit-gold',
    name: 'Dabur Shilajit Gold Capsules',
    brandName: 'Dabur',
    category: 'Immunity & Rasayana',
    botanicalComposition: 'Shuddha Shilajit, Kesar, Ashwagandha, Safed Musli & 24K Swarna Bhasma',
    benefits: ['Rejuvenates cellular ATP production', 'Combats chronic fatigue and physical weakness', 'Natural vigor and vitality booster'],
    dosage: '1 capsule twice a day with warm milk',
    standardPriceMRP: 580,
    sellingPrice: 499,
    discountPercent: 14,
    rating: 4.9,
    reviewsCount: 1680,
    packSize: '20 Capsules',
    inStock: true,
    imageUrl: '/ayurveda/images/dabur-shilajit-gold.jpg',
    fallbackSvg: '/ayurveda/dabur-shilajit-gold.svg',
    referenceProductPage: 'https://www.dabur.com/our-brand/shilajit',
    verificationNote: 'Dabur Shilajit Gold official pack packaging.',
    ayushCertified: true,
    description: 'Premium classical rejuvenation compound enriched with mineral-rich Himalayan Shilajit and micro-refined Swarna Bhasma for deep vitality.'
  },
  {
    _id: 'ayu-kottakkal-mahanarayana-tailam',
    name: 'Kottakkal Mahanarayana Tailam',
    brandName: 'Kottakkal Arya Vaidya Sala',
    category: 'Pain & Joint Care',
    botanicalComposition: 'Bilva, Ashwagandha, Bala, Atibala, Rasna, Shatavari processed in pure Sesame Oil',
    benefits: ['Alleviates osteoarthritic joint stiffness', 'Relieves lumbar and neck muscular spasm', 'Soothes inflamed nerves and sciatica'],
    dosage: 'Apply lukewarm oil over affected joints and gently massage for 15 mins',
    standardPriceMRP: 240,
    sellingPrice: 210,
    discountPercent: 13,
    rating: 4.9,
    reviewsCount: 760,
    packSize: '200 ml Bottle',
    inStock: true,
    imageUrl: '/ayurveda/images/kottakkal-mahanarayana-tailam.jpg',
    fallbackSvg: '/ayurveda/kottakkal-mahanarayana-tailam.svg',
    referenceProductPage: 'https://item.rakuten.co.jp/tirakita/id-cosme-288/',
    verificationNote: 'Image label identifies Kottakkal Arya Vaidya Sala Mahanarayana Tailam 200 ml.',
    ayushCertified: true,
    description: 'Authentic Kerala Ayurvedic classical oil from the century-old Arya Vaidya Sala Kottakkal, the gold standard for arthritic joint mobility and Vata management.'
  },
  {
    _id: 'ayu-kottakkal-kumkumadi-tailam',
    name: 'Kottakkal Kumkumadi Tailam',
    brandName: 'Kottakkal Arya Vaidya Sala',
    category: 'Skin & Hair Vitality',
    botanicalComposition: 'Kashmiri Kesar (Saffron stigma), Chandana, Manjistha, Padmaka, Lodhra & Goat Milk',
    benefits: ['Fades dark spots, hyperpigmentation & blemishes', 'Restores natural facial glow and radiance', 'Deep skin cell repair and anti-aging hydration'],
    dosage: 'Apply 3-5 drops on clean face at bedtime and massage gently',
    standardPriceMRP: 395,
    sellingPrice: 340,
    discountPercent: 14,
    rating: 4.9,
    reviewsCount: 1320,
    packSize: '10 ml Dropper',
    inStock: true,
    imageUrl: '/ayurveda/images/kottakkal-kumkumadi-tailam.jpg',
    fallbackSvg: '/ayurveda/kottakkal-kumkumadi-tailam.svg',
    referenceProductPage: 'https://www.netmeds.com/product/kottakkal-arya-vaidya-sala-kunkumadi-tailam-10-ml-m3po6r-8618261',
    verificationNote: 'Product and 10 ml size match for Kottakkal Arya Vaidya Sala Kumkumadi Tailam.',
    ayushCertified: true,
    description: 'The miracle beauty oil of Ayurveda formulated from pure saffron stigmata according to the Ashtanga Hridaya, renowned for luminous skin restoration.'
  },
  {
    _id: 'ayu-baidyanath-shankhpushpi',
    name: 'Baidyanath Shankhpushpi Syrup',
    brandName: 'Baidyanath',
    category: 'Mind & Memory',
    botanicalComposition: 'Convolvulus pluricaulis (Shankhpushpi) with Brahmi and Shankhavali',
    benefits: ['Enhances memory recall and study retention', 'Reduces exam tension and mental burnout', 'Promotes sound, peaceful sleep'],
    dosage: '2-3 teaspoons twice daily with water',
    standardPriceMRP: 175,
    sellingPrice: 150,
    discountPercent: 14,
    rating: 4.7,
    reviewsCount: 610,
    packSize: '450 ml Bottle',
    inStock: true,
    imageUrl: '/ayurveda/images/baidyanath-shankhpushpi.jpg',
    fallbackSvg: '/ayurveda/baidyanath-shankhpushpi.svg',
    referenceProductPage: 'https://baidyanath.co.in/products/shankhpushpi-syrup',
    verificationNote: 'Image shows the Baidyanath Shankhpushpi 450 ml pack.',
    ayushCertified: true,
    description: 'Traditional herbal intellect-promoting syrup, helping rural students and working elders retain mental sharpness, concentration, and peaceful rest.'
  },
  {
    _id: 'ayu-zandu-pancharishta',
    name: 'Zandu Pancharishta Digestive Tonic',
    brandName: 'Zandu',
    category: 'Digestive & Gut Health',
    botanicalComposition: '35 Potent Fermented Herbs including Draksha, Kumari, Dashmoola, Ashwagandha & Shatavari',
    benefits: ['Builds digestive fire (Agni) from the roots', 'Relieves chronic gas, bloating, and acidity', 'Improves nutrient absorption in weak digestion'],
    dosage: '30ml mixed with equal amount of water, twice daily after principal meals',
    standardPriceMRP: 200,
    sellingPrice: 175,
    discountPercent: 13,
    rating: 4.8,
    reviewsCount: 1850,
    packSize: '650 ml Bottle',
    inStock: true,
    imageUrl: '/ayurveda/images/zandu-pancharishta.jpg',
    fallbackSvg: '/ayurveda/zandu-pancharishta.svg',
    referenceProductPage: 'https://zanducare.com/products/zandu-pancharishta-650ml',
    verificationNote: 'Product and 650 ml size match. Official Zandu product page verified.',
    ayushCertified: true,
    description: 'Complete Ayurvedic digestive tonic clinically demonstrated to address 7 chronic digestive issues including indigestion, gas, heavy stomach, and hyperacidity.'
  },
  {
    _id: 'ayu-zandu-ortho-vedic-oil',
    name: 'Zandu Ortho Vedic Knee & Joint Oil',
    brandName: 'Zandu',
    category: 'Pain & Joint Care',
    botanicalComposition: 'Mahanarayan Taila, Mahamash Taila, Vishgarbha Taila & Gandhapura Oil',
    benefits: ['Provides visible relief in knee and back stiffness within 7 days', 'Improves synovial fluid mobility', 'Non-sticky and deeply penetrating formulation'],
    dosage: 'Gently spread 5ml on painful joints 2 times daily. Do not rub vigorously.',
    standardPriceMRP: 260,
    sellingPrice: 220,
    discountPercent: 15,
    rating: 4.7,
    reviewsCount: 940,
    packSize: '120 ml Bottle',
    inStock: true,
    imageUrl: '/ayurveda/images/zandu-ortho-vedic-oil.jpg',
    fallbackSvg: '/ayurveda/zandu-ortho-vedic-oil.svg',
    referenceProductPage: 'https://zanducare.com/products/zandu-ortho-vedic-oil',
    verificationNote: 'Product match: Zandu Ortho Vedic Knee & Joint Oil.',
    ayushCertified: true,
    description: 'Fortified multi-taila blend combining centuries-old anti-inflammatory botanicals designed specifically for senior rural citizens with degenerative knee discomfort.'
  },
  {
    _id: 'ayu-baidyanath-mahabhringraj-tel',
    name: 'Baidyanath Mahabhringraj Tel',
    brandName: 'Baidyanath',
    category: 'Skin & Hair Vitality',
    botanicalComposition: 'Eclipta alba (Bhringraj extract), Manjistha, Padmakasth, Lodhra, Amla, Sesame Oil',
    benefits: ['Controls premature hair fall and thinning', 'Prevents early greying and nourishes hair roots', 'Relieves tension headaches when massaged at night'],
    dosage: 'Massage into scalp and hair roots 2-3 times a week before sleeping or bathing',
    standardPriceMRP: 250,
    sellingPrice: 215,
    discountPercent: 14,
    rating: 4.8,
    reviewsCount: 1100,
    packSize: '200 ml Bottle',
    inStock: true,
    imageUrl: '/ayurveda/images/baidyanath-mahabhringraj-tel.jpg',
    fallbackSvg: '/ayurveda/baidyanath-mahabhringraj-tel.svg',
    referenceProductPage: 'https://www.baidyanathayurved.com/products/mahabhringraj-ayurvedic-hair-oil',
    verificationNote: 'Product and 200 ml size match. Official Baidyanath pure ayurvedic hair oil.',
    ayushCertified: true,
    description: 'Classical medicated Keshya formulation made from pure Bhringraj (the King of Herbs for hair) to nourish hair follicles and cool the cranial nerves.'
  },
  {
    _id: 'ayu-dabur-neem-tablets',
    name: 'Dabur Neem Blood Purifier',
    brandName: 'Dabur',
    category: 'Skin & Hair Vitality',
    botanicalComposition: 'Azadirachta indica (Neem leaf extract standardized, 250mg)',
    benefits: ['Natural systemic blood detoxifier', 'Prevents recurring acne, boils, and skin blemishes', 'Supports healthy fasting glucose metabolism'],
    dosage: '1 tablet twice a day with water after meals',
    standardPriceMRP: 170,
    sellingPrice: 145,
    discountPercent: 15,
    rating: 4.7,
    reviewsCount: 780,
    packSize: '60 Tablets',
    inStock: true,
    imageUrl: '/ayurveda/images/dabur-neem-tablets.jpg',
    fallbackSvg: '/ayurveda/dabur-neem-tablets.svg',
    referenceProductPage: 'https://www.apollopharmacy.in/otc/dabur-neem-skin-wellness-tablets-60-s',
    verificationNote: 'Dabur Neem Skin Wellness / Blood Purifier 60 tablets.',
    ayushCertified: true,
    description: 'Pure Neem tablets providing concentrated therapeutic bio-actives of neem leaves to purify systemic circulation and promote unblemished skin vitality.'
  }
];

const CATEGORIES = [
  'All',
  'Immunity & Rasayana',
  'Digestive & Gut Health',
  'Mind & Memory',
  'Pain & Joint Care',
  'Skin & Hair Vitality'
];

const BRANDS = ['All Brands', 'Dabur', 'Himalaya', 'Baidyanath', 'Kottakkal Arya Vaidya Sala', 'Zandu'];

const AyurvedaPage = () => {
  const { addToCart, setIsCartOpen } = useCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All Brands');
  const [sortBy, setSortBy] = useState('popular');
  const [quantities, setQuantities] = useState({});
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [justAddedId, setJustAddedId] = useState(null);

  const getQty = (id) => quantities[id] || 1;
  const setQty = (id, delta) => {
    setQuantities((prev) => {
      const current = prev[id] || 1;
      const next = Math.max(1, Math.min(20, current + delta));
      return { ...prev, [id]: next };
    });
  };

  const handleAddToCart = (product, openDrawer = false) => {
    const qty = getQty(product._id);
    addToCart(
      {
        _id: product._id,
        name: product.name,
        brandName: product.brandName,
        category: product.category,
        strength: product.packSize,
        standardPriceMRP: product.standardPriceMRP,
        sellingPrice: product.sellingPrice,
        imageUrl: product.imageUrl,
      },
      qty
    );

    setJustAddedId(product._id);
    setTimeout(() => setJustAddedId(null), 1800);

    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    return AYURVEDIC_PRODUCTS.filter((prod) => {
      const matchesCategory = selectedCategory === 'All' || prod.category === selectedCategory;
      const matchesBrand = selectedBrand === 'All Brands' || prod.brandName === selectedBrand;
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        prod.brandName.toLowerCase().includes(q) ||
        prod.botanicalComposition.toLowerCase().includes(q) ||
        prod.benefits.some((b) => b.toLowerCase().includes(q)) ||
        prod.category.toLowerCase().includes(q);

      return matchesCategory && matchesBrand && matchesQuery;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.sellingPrice - b.sellingPrice;
      if (sortBy === 'price-high') return b.sellingPrice - a.sellingPrice;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.reviewsCount - a.reviewsCount;
    });
  }, [searchQuery, selectedCategory, selectedBrand, sortBy]);

  return (
    <div className="min-h-screen bg-[#FAF8FE] dark:bg-[#14111E] text-[#24203A] dark:text-[#F3F0FA] transition-colors duration-200">
      {/* Top Banner / Hero */}
      <section className="bg-gradient-to-br from-[#1E5E3A] via-[#2D734B] to-[#5B4B8A] text-white pt-10 pb-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden shadow-lg">
        {/* Subtle Decorative Elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-[#A7D3A6]/15 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 text-[#A7D3A6] text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-xs">
            <Sparkles className="w-4 h-4 text-[#A7D3A6]" />
            <span>Ayush Certified Classical Ayurvedic Formulations</span>
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Ayurveda & Herbal <span className="text-[#A7D3A6]">Wellness Store</span>
            </h1>
            <p className="text-sm sm:text-base text-[#E9E4F5] leading-relaxed">
              Timeless Ayurvedic remedies, pure single-herb extracts, classical rasayanas, and medicated oils from India's most trusted pharmacies (Dabur, Himalaya, Baidyanath, Kottakkal Arya Vaidya Sala) delivered to your village doorstep.
            </p>
          </div>

          {/* Quick Trust Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-4xl">
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center gap-2.5">
              <span className="text-xl">🌿</span>
              <div className="text-xs">
                <p className="font-bold text-white">100% Herbal</p>
                <p className="text-[11px] text-[#A7D3A6]">Natural active plants</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center gap-2.5">
              <span className="text-xl">🏛️</span>
              <div className="text-xs">
                <p className="font-bold text-white">Ayush Certified</p>
                <p className="text-[11px] text-[#A7D3A6]">Ministry compliant</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center gap-2.5">
              <span className="text-xl">🚚</span>
              <div className="text-xs">
                <p className="font-bold text-white">Village Delivery</p>
                <p className="text-[11px] text-[#A7D3A6]">Shared route network</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center gap-2.5">
              <span className="text-xl">🏷️</span>
              <div className="text-xs">
                <p className="font-bold text-white">Direct MRP Discount</p>
                <p className="text-[11px] text-[#A7D3A6]">Affordable rural care</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Catalog Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Search & Filter Controls Bar */}
        <div className="bg-white dark:bg-[#1E1A2D] p-4 sm:p-5 rounded-3xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="md:col-span-6 relative">
              <Search className="w-5 h-5 text-[#5B4B8A] dark:text-[#A7D3A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by medicine name, herb (Ashwagandha, Tulsi, Giloy, Kesar) or ailment..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-sm text-[#24203A] dark:text-white placeholder-[#8E85A8] focus:outline-none focus:border-[#5B4B8A] dark:focus:border-[#A7D3A6] transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-white text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Brand Filter */}
            <div className="md:col-span-3">
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-xs font-semibold text-[#24203A] dark:text-white focus:outline-none focus:border-[#5B4B8A] cursor-pointer"
              >
                {BRANDS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-xs font-semibold text-[#24203A] dark:text-white focus:outline-none focus:border-[#5B4B8A] cursor-pointer"
              >
                <option value="popular">Most Popular & Reviews</option>
                <option value="rating">Highest Rated</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap font-bold transition-all flex items-center gap-1.5 ${
                  selectedCategory === cat
                    ? 'bg-[#1E5E3A] dark:bg-[#2D734B] text-white shadow-sm'
                    : 'bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#6B657F] dark:text-[#A8A1C0] hover:bg-[#E9E4F5] dark:hover:bg-[#251F38]'
                }`}
              >
                {cat === 'All' ? '🌿 All Ayurveda' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results Counter & Quick Cart Drawer Trigger */}
        <div className="flex items-center justify-between text-xs text-[#6B657F] dark:text-[#A8A1C0] px-1">
          <p>
            Showing <strong className="text-[#24203A] dark:text-white">{filteredProducts.length}</strong> authentic Ayurvedic formulations
            {selectedCategory !== 'All' && <span> in <em>{selectedCategory}</em></span>}
          </p>

          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-1.5 font-bold text-[#1E5E3A] dark:text-[#A7D3A6] hover:underline"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Open Medicine Cart Drawer ↗</span>
          </button>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white dark:bg-[#1E1A2D] rounded-3xl p-12 text-center border border-[#E9E4F5] dark:border-[#322B4A] space-y-3">
            <span className="text-4xl block">🔍</span>
            <h3 className="font-bold text-base text-[#24203A] dark:text-white">No Ayurvedic products found</h3>
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] max-w-md mx-auto">
              We couldn't find any products matching your search criteria. Try clearing filters or searching for key herbs like Ashwagandha, Giloy, Amla, or Brahmi.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedBrand('All Brands');
              }}
              className="px-4 py-2 rounded-xl bg-[#1E5E3A] text-white text-xs font-bold hover:bg-[#15462B]"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((prod) => {
              const qty = getQty(prod._id);
              const isJustAdded = justAddedId === prod._id;

              return (
                <div
                  key={prod._id}
                  className="group bg-white dark:bg-[#1E1A2D] rounded-3xl border border-[#E9E4F5] dark:border-[#322B4A] hover:border-[#1E5E3A] dark:hover:border-[#A7D3A6] transition-all duration-200 shadow-soft hover:shadow-card flex flex-col justify-between overflow-hidden"
                >
                  {/* Top Image & Header */}
                  <div>
                    <div className="relative w-full h-48 bg-[#FAF8FE] dark:bg-[#14111E] border-b border-[#E9E4F5] dark:border-[#322B4A] flex items-center justify-center p-3 overflow-hidden">
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = prod.fallbackSvg || `/ayurveda/${prod._id.replace('ayu-', '')}.svg`;
                        }}
                      />

                      {/* Brand Tag Top-Left */}
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#1E5E3A] text-white shadow-xs">
                        {prod.brandName}
                      </span>

                      {/* Discount Badge Top-Right */}
                      <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-600 text-white shadow-xs">
                        {prod.discountPercent}% OFF
                      </span>

                      {/* Pack Size Bottom-Left */}
                      <span className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded text-[10px] font-bold bg-white/95 dark:bg-[#1E1A2D]/95 text-[#6B657F] dark:text-[#C5BFD9] border border-[#E9E4F5] dark:border-[#322B4A] shadow-xs">
                        {prod.packSize}
                      </span>

                      {/* Ayush Certified Stamp Bottom-Right */}
                      <span className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#EAF8E8] dark:bg-[#1B3624] text-[#1E5E3A] dark:text-[#A7D3A6] border border-[#2E9E6B]/30 flex items-center gap-1 shadow-xs">
                        <span>✓</span> Ayush Certified
                      </span>
                    </div>

                    {/* Content Details */}
                    <div className="p-4 space-y-2.5">
                      {/* Rating & Category */}
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[11px] font-semibold text-[#1E5E3A] dark:text-[#A7D3A6] bg-[#EAF8E8] dark:bg-[#1C2C22] px-2 py-0.5 rounded-md">
                          {prod.category}
                        </span>
                        <div className="flex items-center gap-1 text-amber-500 font-bold text-[11px]">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{prod.rating}</span>
                          <span className="text-gray-400 font-normal">({prod.reviewsCount})</span>
                        </div>
                      </div>

                      {/* Title */}
                      <h3
                        onClick={() => setSelectedProduct(prod)}
                        className="font-bold text-sm sm:text-base text-[#24203A] dark:text-white line-clamp-1 group-hover:text-[#1E5E3A] dark:group-hover:text-[#A7D3A6] transition-colors cursor-pointer"
                        title={prod.name}
                      >
                        {prod.name}
                      </h3>

                      {/* Composition */}
                      <p className="text-[11px] text-[#6B657F] dark:text-[#A8A1C0] line-clamp-2 leading-relaxed">
                        <strong className="text-[#24203A] dark:text-white">Active Herbs: </strong>
                        {prod.botanicalComposition}
                      </p>

                      {/* Key Benefits Bullets */}
                      <div className="pt-1 space-y-1">
                        {prod.benefits.slice(0, 2).map((b, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 text-[11px] text-[#1E5E3A] dark:text-[#A7D3A6]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1E5E3A] dark:bg-[#A7D3A6] flex-shrink-0" />
                            <span className="truncate">{b}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Pricing & Cart Action Section */}
                  <div className="p-4 pt-0 space-y-3">
                    <div className="flex items-baseline justify-between pt-2 border-t border-[#E9E4F5] dark:border-[#322B4A]">
                      <div>
                        <span className="text-lg font-black text-[#1E5E3A] dark:text-[#A7D3A6]">
                          ₹{prod.sellingPrice}
                        </span>
                        <span className="text-xs text-gray-400 line-through ml-1.5">
                          ₹{prod.standardPriceMRP}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#2E9E6B] font-bold">In Stock • Village Delivery</span>
                    </div>

                    {/* Stepper + Add to Cart */}
                    <div className="flex items-center gap-2">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-[#E9E4F5] dark:border-[#322B4A] rounded-xl bg-[#FAF8FE] dark:bg-[#14111E] px-1 py-1">
                        <button
                          type="button"
                          onClick={() => setQty(prod._id, -1)}
                          className="w-6 h-6 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-[#1E5E3A] dark:hover:text-white"
                          title="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-[#24203A] dark:text-white">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(prod._id, 1)}
                          className="w-6 h-6 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-[#1E5E3A] dark:hover:text-white"
                          title="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        type="button"
                        onClick={() => handleAddToCart(prod, true)}
                        className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 ${
                          isJustAdded
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#1E5E3A] hover:bg-[#15462B] dark:bg-[#A7D3A6] dark:hover:bg-[#95C794] text-white dark:text-[#14111E]'
                        }`}
                      >
                        {isJustAdded ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Added!</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Informative Ayurvedic Philosophy Section */}
        <section className="mt-12 bg-white dark:bg-[#1E1A2D] rounded-3xl p-6 sm:p-8 border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-6">
          <div className="flex items-center gap-2.5 text-[#1E5E3A] dark:text-[#A7D3A6]">
            <Sparkles className="w-6 h-6" />
            <h2 className="text-xl font-extrabold text-[#24203A] dark:text-white">
              The 3 Doshas & Holistic Rural Wellness
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#6B657F] dark:text-[#A8A1C0] leading-relaxed">
            Ayurveda views human health as the harmonious equilibrium between three biological forces (Doshas): <strong>Vata</strong> (wind/nervous transmission), <strong>Pitta</strong> (metabolism & bile transformation), and <strong>Kapha</strong> (structure, fluids, and cellular stability). When seasonal shifts or stress cause an imbalance, classical Rasayanas like Chyawanprash, Ashwagandha, and Giloy restore vitality at the root level.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-[#F0FDF4] dark:bg-[#172E21] border border-[#86EFAC]/40 space-y-2">
              <span className="text-2xl">💨</span>
              <h4 className="font-bold text-sm text-[#166534] dark:text-emerald-300">Vata Dosha (Mobility & Nerves)</h4>
              <p className="text-xs text-[#166534]/90 dark:text-emerald-200/80 leading-relaxed">
                Governs joint lubrication, nervous impulses, and circulation. Balanced by warm herbal oils (Mahanarayana Tailam) and Ashwagandha.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FEF3C7] dark:bg-[#2B2313] border border-[#FDE68A]/40 space-y-2">
              <span className="text-2xl">🔥</span>
              <h4 className="font-bold text-sm text-[#92400E] dark:text-amber-300">Pitta Dosha (Digestion & Liver)</h4>
              <p className="text-xs text-[#92400E]/90 dark:text-amber-200/80 leading-relaxed">
                Governs enzymes, bile, and cellular vision. Balanced by cooling liver tonics (Liv.52 DS), Amla, and Shankhpushpi.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#EDE9FE] dark:bg-[#231A38] border border-[#DDD6FE]/40 space-y-2">
              <span className="text-2xl">💧</span>
              <h4 className="font-bold text-sm text-[#5B4B8A] dark:text-[#C5BFD9]">Kapha Dosha (Immunity & Lungs)</h4>
              <p className="text-xs text-[#5B4B8A]/90 dark:text-[#C5BFD9]/80 leading-relaxed">
                Governs mucous linings, strength, and immunity. Cleared by bio-active purifying botanicals like Giloy, Amla, and Neem.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E1A2D] rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-dropdown border border-[#E9E4F5] dark:border-[#322B4A] animate-scale-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-[#E9E4F5] dark:border-[#322B4A]">
              <div>
                <span className="text-[10px] font-bold text-[#1E5E3A] dark:text-[#A7D3A6] bg-[#EAF8E8] dark:bg-[#1C2C22] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {selectedProduct.brandName} • {selectedProduct.category}
                </span>
                <h3 className="font-bold text-lg text-[#24203A] dark:text-white mt-1">
                  {selectedProduct.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="w-8 h-8 rounded-full bg-gray-100 dark:bg-[#14111E] flex items-center justify-center text-gray-500 hover:text-gray-700 dark:hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
              <img
                src={selectedProduct.imageUrl}
                alt={selectedProduct.name}
                className="w-36 h-36 object-contain rounded-2xl bg-[#FAF8FE] dark:bg-[#14111E] p-2 border border-[#E9E4F5] dark:border-[#322B4A] flex-shrink-0"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = selectedProduct.fallbackSvg || `/ayurveda/${selectedProduct._id.replace('ayu-', '')}.svg`;
                }}
              />

              <div className="space-y-2 text-xs flex-1">
                <p className="text-[#6B657F] dark:text-[#A8A1C0] leading-relaxed">
                  {selectedProduct.description}
                </p>

                <div className="p-3 rounded-xl bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] space-y-1">
                  <p className="font-bold text-[#24203A] dark:text-white">Classical Formulation:</p>
                  <p className="text-[#6B657F] dark:text-[#A8A1C0]">{selectedProduct.botanicalComposition}</p>
                </div>

                <div className="p-3 rounded-xl bg-[#F0FDF4] dark:bg-[#162B1F] border border-[#86EFAC]/30 space-y-1">
                  <p className="font-bold text-[#166534] dark:text-emerald-300">Recommended Dosage:</p>
                  <p className="text-[#166534]/90 dark:text-emerald-200/80">{selectedProduct.dosage}</p>
                </div>

                {selectedProduct.referenceProductPage && (
                  <div className="pt-1 flex items-center justify-between">
                    <a
                      href={selectedProduct.referenceProductPage}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E5E3A] dark:text-[#A7D3A6] hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Official Manufacturer Product Page ↗</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-[#E9E4F5] dark:border-[#322B4A]">
              <div>
                <span className="text-xl font-extrabold text-[#1E5E3A] dark:text-[#A7D3A6]">
                  ₹{selectedProduct.sellingPrice}
                </span>
                <span className="text-xs text-gray-400 line-through ml-2">
                  ₹{selectedProduct.standardPriceMRP}
                </span>
                <span className="text-xs text-emerald-600 font-bold ml-1.5">
                  ({selectedProduct.discountPercent}% OFF)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-semibold hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleAddToCart(selectedProduct, true);
                    setSelectedProduct(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#1E5E3A] hover:bg-[#15462B] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart & Checkout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AyurvedaPage;
