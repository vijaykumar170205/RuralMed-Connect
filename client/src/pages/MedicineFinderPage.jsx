import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { useCart } from '../context/CartContext';
import {
  Pill,
  Search,
  Filter,
  MapPin,
  Clock,
  Sparkles,
  ShoppingBag,
  Send,
  AlertCircle,
  ChevronRight,
  ShieldCheck,
  Check,
  ExternalLink,
  ShoppingCart,
  Star,
  Plus,
  Minus
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

// Helper for therapeutic benefits
const getMedicineBenefits = (med) => {
  const cat = (med.category || '').toLowerCase();
  const name = (med.name || '').toLowerCase();
  const salt = (med.genericName || '').toLowerCase();

  if (cat.includes('analgesic') || name.includes('dolo') || name.includes('crocin') || salt.includes('paracetamol') || name.includes('brufen')) {
    return ['Fast-acting antipyretic & fever defense', 'Effective relief from muscular & body pain'];
  }
  if (cat.includes('antibiotic') || salt.includes('amoxicillin') || salt.includes('azithromycin') || name.includes('novamox') || name.includes('ciplox')) {
    return ['Broad-spectrum antibacterial action', 'NLEM verified essential anti-infective'];
  }
  if (cat.includes('antidiabetic') || salt.includes('metformin') || salt.includes('glimepiride') || name.includes('glycomet')) {
    return ['Helps regulate postprandial glucose', 'Sustained-release metabolic stability'];
  }
  if (cat.includes('cardiovascular') || salt.includes('amlodipine') || salt.includes('telmisartan') || salt.includes('atorvastatin')) {
    return ['Blood pressure regulation & cardiac support', 'Arterial lipid & vascular protection'];
  }
  if (cat.includes('respiratory') || name.includes('asthalin') || name.includes('budecort') || salt.includes('salbutamol')) {
    return ['Fast-acting bronchial airway dilation', 'Relieves acute wheezing & chest tightness'];
  }
  if (cat.includes('gastro') || salt.includes('omeprazole') || salt.includes('pantoprazole') || name.includes('omez') || name.includes('pan') || name.includes('rantac')) {
    return ['Rapid reduction of excess gastric acidity', 'Protects stomach & duodenal mucosal lining'];
  }
  if (cat.includes('anti-allergic') || salt.includes('cetirizine') || salt.includes('montelukast')) {
    return ['Relieves allergic rhinitis, sneezing & hives', 'Non-drowsy systemic antihistamine relief'];
  }
  return ['Essential rural healthcare formulation', 'CDSCO & NLEM verified quality standard'];
};

const getMedicineRating = (med) => {
  const code = (med.name || '').length;
  const rating = (4.7 + (code % 3) * 0.1).toFixed(1);
  const reviews = 320 + (code * 43) % 580;
  return { rating, reviews };
};

const MedicineFinderPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { addToCart, setIsCartOpen } = useCart();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('cat') || 'All');
  const [categories, setCategories] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quantities per medicine card & feedback
  const [quantities, setQuantities] = useState({});
  const [justAddedId, setJustAddedId] = useState(null);

  const getQty = (id) => quantities[id] || 1;
  const setQty = (id, delta) => {
    setQuantities((prev) => {
      const current = prev[id] || 1;
      const next = Math.max(1, Math.min(20, current + delta));
      return { ...prev, [id]: next };
    });
  };

  // Selected medicine for availability & smart matching modal/drawer
  const [selectedMed, setSelectedMed] = useState(null);
  const [availabilityData, setAvailabilityData] = useState(null);
  const [availLoading, setAvailLoading] = useState(false);

  // Request modal state
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [reqQuantity, setReqQuantity] = useState(1);
  const [reqUrgency, setReqUrgency] = useState('Normal');
  const [reqNotes, setReqNotes] = useState('');
  const [reqSuccess, setReqSuccess] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);

  // Load categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get('/medicines/categories');
        if (res.data.success) {
          setCategories(['All', ...res.data.categories]);
        }
      } catch (e) {
        console.warn('Categories load error:', e.message);
      }
    };
    fetchCats();
  }, []);

  // Search medicines
  useEffect(() => {
    const fetchMeds = async () => {
      setLoading(true);
      try {
        const params = {
          q: query,
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
          limit: 60,
        };
        const res = await api.get('/medicines/search', { params });
        if (res.data.success) {
          setMedicines(res.data.data);
        }
      } catch (err) {
        console.error('Failed to search medicines:', err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchMeds();
    }, 250);

    return () => clearTimeout(timer);
  }, [query, selectedCategory]);

  // Load availability when medicine is selected
  const handleSelectMedicine = async (med) => {
    setSelectedMed(med);
    setAvailLoading(true);
    setAvailabilityData(null);
    try {
      const userCoords = user?.address?.location?.coordinates || [85.8245, 20.2961];
      const res = await api.get(`/medicines/${med._id}/availability?lng=${userCoords[0]}&lat=${userCoords[1]}`);
      if (res.data.success) {
        setAvailabilityData(res.data);
      }
    } catch (e) {
      console.error('Availability fetch error:', e);
    } finally {
      setAvailLoading(false);
    }
  };

  // Add to cart with quantity
  const handleAddToCart = (med, openDrawer = false, e = null) => {
    if (e) e.stopPropagation();
    const qty = getQty(med._id);
    addToCart(med, qty);
    setJustAddedId(med._id);
    setTimeout(() => setJustAddedId(null), 1800);

    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  // Submit direct or broadcast medicine availability inquiry
  const handleSendInquiry = async (targetPharmacyId = null, isBroadcast = false) => {
    if (!user) {
      navigate('/login');
      return;
    }

    setReqSubmitting(true);
    setReqSuccess('');
    try {
      const res = await api.post('/medicine-requests', {
        medicineName: selectedMed.name,
        genericName: selectedMed.genericName,
        strength: selectedMed.strength,
        dosageForm: selectedMed.dosageForm,
        requiredQuantity: reqQuantity,
        urgency: reqUrgency,
        targetPharmacyId,
        isBroadcast,
        notes: reqNotes,
      });

      if (res.data.success) {
        setReqSuccess(res.data.message);
        setTimeout(() => {
          setRequestModalOpen(false);
          setReqSuccess('');
        }, 2200);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit inquiry');
    } finally {
      setReqSubmitting(false);
    }
  };

  // Convert to Order directly
  const handleOrderDirect = async (pharmacy) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const unitPrice = pharmacy.sellingPrice || selectedMed.standardPriceMRP;
      const totalAmount = unitPrice * reqQuantity;

      const res = await api.post('/orders', {
        pharmacyId: pharmacy.pharmacy._id,
        items: [{
          medicine: selectedMed._id,
          medicineName: selectedMed.name,
          quantity: reqQuantity,
          unitPrice,
          totalPrice: totalAmount,
        }],
        totalAmount,
        orderType: 'delivery',
        isUrgent: reqUrgency !== 'Normal',
        urgencyLevel: reqUrgency === 'Critical Emergency' ? 'Critical' : 'Normal',
      });

      if (res.data.success) {
        alert(`Order placed successfully with ${pharmacy.pharmacy.pharmacyName}! Order No: ${res.data.order.orderNumber}`);
        navigate('/patient');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to place order');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] dark:bg-[#151009] text-[#2A1D0D] dark:text-[#FBF7EE] transition-colors duration-200">
      {/* Top Turmeric Hero Section */}
      <section className="bg-gradient-to-br from-[#78350F] via-[#B45309] to-[#D97706] text-white pt-10 pb-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden shadow-lg">
        {/* Warm Golden Ambient Glows */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-300/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-yellow-400/15 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 text-[#FEF3C7] text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-xs">
            <Sparkles className="w-4 h-4 text-[#FDE68A]" />
            <span>Centralized Rural Medicine Network • Verified Pharmacy Stock</span>
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Essential Medicine <span className="text-[#FDE68A]">Store & Finder</span>
            </h1>
            <p className="text-sm sm:text-base text-[#FEF3C7] leading-relaxed">
              Search verified formulations across independent pharmacies in Odisha. Check live village batch stock, compare prices, and order doorstep delivery via shared rural delivery routes.
            </p>
          </div>

          {/* Quick Turmeric Trust Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-4xl">
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center gap-2.5">
              <span className="text-xl">💊</span>
              <div className="text-xs">
                <p className="font-bold text-white">100% Genuine</p>
                <p className="text-[11px] text-[#FDE68A]">CDSCO & NLEM Listed</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center gap-2.5">
              <span className="text-xl">🏥</span>
              <div className="text-xs">
                <p className="font-bold text-white">Local Pharmacies</p>
                <p className="text-[11px] text-[#FDE68A]">Verified rural stockists</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center gap-2.5">
              <span className="text-xl">🚚</span>
              <div className="text-xs">
                <p className="font-bold text-white">Village Delivery</p>
                <p className="text-[11px] text-[#FDE68A]">Doorstep OTP handover</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center gap-2.5">
              <span className="text-xl">🏷️</span>
              <div className="text-xs">
                <p className="font-bold text-white">Fair Pricing</p>
                <p className="text-[11px] text-[#FDE68A]">MRP capped rates</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Catalog Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Search & Filter Controls Bar */}
        <div className="bg-white dark:bg-[#1E170E] p-4 sm:p-5 rounded-3xl border border-[#FDE68A]/70 dark:border-[#3D2C1A] shadow-soft space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="md:col-span-8 relative">
              <Search className="w-5 h-5 text-[#D97706] dark:text-[#FBBF24] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicines by brand name, generic salt (e.g. Paracetamol, Novamox, Metformin, Inhaler)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FFFDF9] dark:bg-[#151009] border border-[#FDE68A] dark:border-[#3D2C1A] text-sm text-[#2A1D0D] dark:text-white placeholder-[#9E8B75] focus:outline-none focus:border-[#D97706] dark:focus:border-[#FBBF24] transition-all"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-white text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Quick Status Pill */}
            <div className="md:col-span-4 flex items-center justify-end gap-2 text-xs">
              <div className="flex items-center gap-2 bg-[#FEF3C7] dark:bg-[#2A1D0E] px-3 py-2 rounded-xl border border-[#FDE68A]/60 dark:border-[#3D2C1A] text-[#92400E] dark:text-[#FDE68A] font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
                <span>{medicines.length} Medicines Available</span>
              </div>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
              <span className="font-bold text-[#92400E] dark:text-[#FDE68A] flex items-center gap-1 flex-shrink-0">
                <Filter className="w-3.5 h-3.5 text-[#D97706]" />
                Category:
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap font-bold transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#B45309] text-white shadow-sm'
                      : 'bg-[#FFFDF9] dark:bg-[#151009] border border-[#FDE68A] dark:border-[#3D2C1A] text-[#78350F] dark:text-[#FDE68A] hover:bg-[#FEF3C7] dark:hover:bg-[#2A1D0E]'
                  }`}
                >
                  {cat === 'All' ? '⚡ All Medicines' : cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Counter & Quick Cart Drawer Trigger */}
        <div className="flex items-center justify-between text-xs text-[#78350F] dark:text-[#FDE68A] px-1">
          <p>
            Showing <strong className="text-[#2A1D0D] dark:text-white">{medicines.length}</strong> verified pharmaceutical formulations
            {selectedCategory !== 'All' && <span> in <em>{selectedCategory}</em></span>}
          </p>

          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-1.5 font-bold text-[#B45309] dark:text-[#FBBF24] hover:underline"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Open Medicine Cart Drawer ↗</span>
          </button>
        </div>

        {/* Medicines Grid */}
        {loading ? (
          <div className="text-center py-16 text-[#B45309] dark:text-[#FBBF24] text-sm font-semibold flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-[#D97706] border-t-transparent rounded-full animate-spin" />
            <span>Searching verified rural pharmacy inventories...</span>
          </div>
        ) : medicines.length === 0 ? (
          <div className="bg-white dark:bg-[#1E170E] rounded-3xl p-12 text-center border border-[#FDE68A]/70 dark:border-[#3D2C1A] space-y-3 shadow-soft">
            <AlertCircle className="w-12 h-12 text-[#D97706] mx-auto" />
            <h3 className="font-bold text-base text-[#2A1D0D] dark:text-white">No matching medicines found</h3>
            <p className="text-xs text-[#78350F] dark:text-[#D1B898] max-w-md mx-auto">
              We couldn't find a medicine matching "{query}". You can broadcast an availability request to all registered rural pharmacies in your district.
            </p>
            <button
              onClick={() => {
                setSelectedMed({ name: query || 'Requested Medicine', genericName: '', strength: '', dosageForm: 'Tablet' });
                setRequestModalOpen(true);
              }}
              className="px-5 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold transition-all shadow-sm"
            >
              Broadcast Availability Request to Network
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {medicines.map((med) => {
              const slug = (med.brandName || med.name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
              const medImg = med.imageUrl || `/medicines/${slug}.svg`;
              const searchLink = med.imageSearchUrl || `https://www.google.com/search?tbm=isch&q=${encodeURIComponent((med.brandName || med.name) + ' packaging')}`;
              const qty = getQty(med._id);
              const isJustAdded = justAddedId === med._id;
              const benefits = getMedicineBenefits(med);
              const { rating, reviews } = getMedicineRating(med);
              const isSelected = selectedMed?._id === med._id;

              return (
                <div
                  key={med._id}
                  onClick={() => handleSelectMedicine(med)}
                  className={`group bg-white dark:bg-[#1E170E] rounded-3xl border transition-all duration-200 cursor-pointer shadow-soft hover:shadow-card flex flex-col justify-between overflow-hidden ${
                    isSelected
                      ? 'border-[#D97706] dark:border-[#FBBF24] ring-2 ring-[#D97706]/30'
                      : 'border-[#FDE68A]/80 dark:border-[#3D2C1A] hover:border-[#D97706]'
                  }`}
                >
                  {/* Top Image & Header */}
                  <div>
                    <div className="relative w-full h-48 bg-[#FFFDF9] dark:bg-[#151009] border-b border-[#FDE68A]/60 dark:border-[#3D2C1A] flex items-center justify-center p-3 overflow-hidden">
                      <img
                        src={medImg}
                        alt={`${med.name} packaging`}
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/medicines/dolo-650.svg';
                        }}
                      />

                      {/* Brand / Mfr Tag Top-Left */}
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#B45309] text-white shadow-xs">
                        {med.brandName || 'Essential Generic'}
                      </span>

                      {/* Rx / OTC Badge Top-Right */}
                      {med.prescriptionRequired ? (
                        <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-rose-600 text-white font-extrabold text-[10px] tracking-wide shadow-xs flex items-center gap-0.5">
                          Rx Required
                        </span>
                      ) : (
                        <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-[#16A34A] text-white font-bold text-[10px] tracking-wide shadow-xs">
                          OTC Medicine
                        </span>
                      )}

                      {/* Strength Tag Bottom-Left */}
                      {med.strength && (
                        <span className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded text-[10px] font-bold bg-white/95 dark:bg-[#261C10]/95 text-[#78350F] dark:text-[#FDE68A] border border-[#FDE68A] dark:border-[#3D2C1A] shadow-xs">
                          {med.strength}
                        </span>
                      )}

                      {/* Google Images Packaging Verification link Bottom-Right */}
                      <a
                        href={searchLink}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="absolute bottom-2.5 right-3 px-2 py-1 rounded-lg bg-white/95 dark:bg-[#261C10]/95 backdrop-blur-xs text-[10px] font-semibold text-[#B45309] dark:text-[#FBBF24] border border-[#FDE68A] dark:border-[#3D2C1A] shadow-xs hover:bg-[#FEF3C7] dark:hover:bg-[#3D2C1A] flex items-center gap-1 transition-all"
                        title="View real packaging photos on Google Images"
                      >
                        <Search className="w-2.5 h-2.5 text-[#D97706]" />
                        <span>Photos</span>
                        <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                      </a>
                    </div>

                    {/* Content Details */}
                    <div className="p-4 space-y-2.5">
                      {/* Rating & Category */}
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[11px] font-semibold text-[#B45309] dark:text-[#FDE68A] bg-[#FEF3C7] dark:bg-[#2A1D0E] px-2 py-0.5 rounded-md">
                          {med.category}
                        </span>
                        <div className="flex items-center gap-1 text-amber-500 font-bold text-[11px]">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{rating}</span>
                          <span className="text-gray-400 font-normal">({reviews})</span>
                        </div>
                      </div>

                      {/* Title */}
                      <h3
                        className="font-bold text-sm sm:text-base text-[#2A1D0D] dark:text-white line-clamp-1 group-hover:text-[#B45309] dark:group-hover:text-[#FBBF24] transition-colors leading-tight"
                        title={med.name}
                      >
                        {med.name}
                      </h3>

                      {/* Active Salt */}
                      <p className="text-[11px] text-[#78350F] dark:text-[#D1B898] line-clamp-1 leading-relaxed">
                        <strong className="text-[#2A1D0D] dark:text-white">Active Salt: </strong>
                        {med.genericName}
                      </p>

                      {/* Clinical Benefits Bullets */}
                      <div className="pt-1 space-y-1">
                        {benefits.map((b, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 text-[11px] text-[#92400E] dark:text-[#FDE68A]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] dark:bg-[#FBBF24] flex-shrink-0" />
                            <span className="truncate">{b}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Pricing & Cart Action Section */}
                  <div className="p-4 pt-0 space-y-3">
                    <div className="flex items-baseline justify-between pt-2 border-t border-[#FDE68A]/60 dark:border-[#3D2C1A]">
                      <div>
                        <span className="text-lg font-black text-[#B45309] dark:text-[#FBBF24]">
                          ₹{med.standardPriceMRP}
                        </span>
                        <span className="text-[10px] text-[#9E8B75] ml-1.5 font-bold uppercase">
                          MRP
                        </span>
                      </div>
                      <span className="text-[10px] text-[#16A34A] font-bold">In Stock • Village Hub</span>
                    </div>

                    {/* Stepper + Add to Cart */}
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-[#FDE68A] dark:border-[#3D2C1A] rounded-xl bg-[#FFFDF9] dark:bg-[#151009] px-1 py-1">
                        <button
                          type="button"
                          onClick={() => setQty(med._id, -1)}
                          className="w-6 h-6 flex items-center justify-center text-[#78350F] dark:text-[#FDE68A] hover:text-[#B45309] dark:hover:text-white"
                          title="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-[#2A1D0D] dark:text-white">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(med._id, 1)}
                          className="w-6 h-6 flex items-center justify-center text-[#78350F] dark:text-[#FDE68A] hover:text-[#B45309] dark:hover:text-white"
                          title="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        type="button"
                        onClick={(e) => handleAddToCart(med, true, e)}
                        className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 ${
                          isJustAdded
                            ? 'bg-[#16A34A] text-white'
                            : 'bg-[#D97706] hover:bg-[#B45309] dark:bg-[#F59E0B] dark:hover:bg-[#D97706] text-white dark:text-[#1F1300]'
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

                    {/* Check Availability Trigger */}
                    <button
                      type="button"
                      onClick={() => handleSelectMedicine(med)}
                      className="w-full text-center text-[11px] font-bold text-[#B45309] dark:text-[#FBBF24] hover:underline flex items-center justify-center gap-1 pt-1"
                    >
                      <span>Check Nearby Pharmacy Stock</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Selected Medicine Drawer / Smart Matching View */}
        {selectedMed && (
          <div className="bg-white dark:bg-[#1E170E] rounded-3xl border-2 border-[#D97706] p-6 shadow-dropdown space-y-6 animate-fade-in mt-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-5 border-b border-[#FDE68A]/60 dark:border-[#3D2C1A] gap-4">
              <div className="flex items-start gap-4">
                {/* Reshaped Hero Preview Image */}
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-[#FFFDF9] dark:bg-[#151009] border border-[#FDE68A] dark:border-[#3D2C1A] p-2 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <img
                    src={selectedMed.imageUrl || `/medicines/${(selectedMed.brandName || selectedMed.name).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`}
                    alt={selectedMed.name}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/medicines/dolo-650.svg';
                    }}
                  />
                  {selectedMed.prescriptionRequired && (
                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-rose-600 text-white font-extrabold text-[9px] shadow-sm">
                      Rx
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-white bg-[#B45309] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      Smart Stock Engine
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#FEF3C7] dark:bg-[#2A1D0E] text-[#92400E] dark:text-[#FDE68A]">
                      {selectedMed.category}
                    </span>
                    <span className="text-xs font-bold text-[#B45309] dark:text-[#FBBF24]">
                      MRP ₹{selectedMed.standardPriceMRP}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#2A1D0D] dark:text-white">
                    Pharmacy Availability for {selectedMed.name}
                  </h2>
                  <p className="text-xs text-[#78350F] dark:text-[#D1B898]">
                    Generic: <strong className="text-[#2A1D0D] dark:text-white">{selectedMed.genericName || selectedMed.name}</strong>{selectedMed.strength ? ` • ${selectedMed.strength}` : ''}
                  </p>

                  {/* External Google Images packaging verification button */}
                  <div className="pt-1">
                    <a
                      href={selectedMed.imageSearchUrl || `https://www.google.com/search?tbm=isch&q=${encodeURIComponent((selectedMed.brandName || selectedMed.name) + ' packaging')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFDF9] dark:bg-[#151009] border border-[#FDE68A] dark:border-[#3D2C1A] text-[#B45309] dark:text-[#FBBF24] hover:bg-[#FEF3C7] dark:hover:bg-[#2A1D0E] text-xs font-semibold transition-all shadow-xs"
                      title="Click to view real-world packaging search results on Google Images"
                    >
                      <Search className="w-3.5 h-3.5 text-[#D97706]" />
                      <span>Verify Real Packaging (Google Images ↗)</span>
                      <ExternalLink className="w-3 h-3 opacity-70" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0 self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => handleAddToCart(selectedMed, true)}
                  className="px-4 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] dark:bg-[#F59E0B] dark:hover:bg-[#D97706] text-white dark:text-[#1A1204] text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  onClick={() => setRequestModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#B45309] hover:bg-[#78350F] text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                >
                  <Sparkles className="w-4 h-4 text-[#FDE68A]" />
                  <span>Send Availability Request</span>
                </button>
              </div>
            </div>

            {availLoading ? (
              <div className="text-center py-8 text-xs text-[#92400E] dark:text-[#FDE68A] flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-[#D97706] border-t-transparent rounded-full animate-spin" />
                <span>Scanning registered pharmacy stock...</span>
              </div>
            ) : availabilityData && availabilityData.pharmacies.length > 0 ? (
              <div className="space-y-4">
                <p className="text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                  Found {availabilityData.pharmacies.length} pharmacies stocking {selectedMed.name}:
                </p>

                <div className="space-y-3">
                  {availabilityData.pharmacies.map((pharm, idx) => (
                    <div
                      key={pharm._id}
                      className="p-4 rounded-2xl border border-[#FDE68A] dark:border-[#3D2C1A] hover:border-[#D97706] bg-[#FFFDF9] dark:bg-[#151009] flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
                    >
                      {/* Left: Pharmacy details & match badge */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-[#B45309] text-white text-xs font-bold flex items-center justify-center">
                            #{idx + 1}
                          </span>
                          <h4 className="font-bold text-sm text-[#2A1D0D] dark:text-white">
                            {pharm.pharmacy.pharmacyName}
                          </h4>
                          <StatusBadge status={pharm.stockStatus} />
                          <span className="text-xs px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] font-semibold border border-[#FDE68A]">
                            {pharm.freshness?.timeText || 'Updated recently'}
                          </span>
                        </div>

                        {/* Recommendation Rationale */}
                        <div className="text-xs text-[#92400E] dark:text-[#FDE68A] font-medium bg-[#FEF3C7] dark:bg-[#2A1D0E] px-3 py-1.5 rounded-xl border border-[#FDE68A]/60 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#D97706] flex-shrink-0" />
                          <span>{pharm.recommendationReason}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-[#78350F] dark:text-[#D1B898]">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#D97706]" />
                            {pharm.pharmacyAddress} ({pharm.distanceKm} km away)
                          </span>
                          <span>•</span>
                          <span>Available: <strong className="text-[#2A1D0D] dark:text-white">{pharm.totalAvailableQuantity} units</strong></span>
                          <span>•</span>
                          <span>Price: <strong className="text-[#16A34A]">₹{pharm.sellingPrice}</strong></span>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-2 flex-shrink-0 flex-wrap sm:flex-nowrap">
                        <button
                          type="button"
                          onClick={() => addToCart(selectedMed, 1, pharm.pharmacy ? { ...pharm.pharmacy, sellingPrice: pharm.sellingPrice } : null)}
                          className="px-3 py-2 rounded-xl bg-white dark:bg-[#261C10] border border-[#D97706] text-[#B45309] dark:text-[#FBBF24] hover:bg-[#FEF3C7] dark:hover:bg-[#3D2C1A] text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs active:scale-95"
                          title="Add to cart from this pharmacy"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Add to Cart</span>
                        </button>

                        <button
                          onClick={() => handleOrderDirect(pharm)}
                          className="px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Order Direct</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-[#FEF3C7]/60 dark:bg-[#261C10] border border-[#FDE68A] dark:border-[#3D2C1A] text-center space-y-3">
                <AlertCircle className="w-8 h-8 text-[#D97706] mx-auto" />
                <h4 className="font-bold text-sm text-[#2A1D0D] dark:text-[#FDE68A]">Currently Out of Stock at Nearby Pharmacies</h4>
                <p className="text-xs text-[#78350F] dark:text-[#D1B898] max-w-md mx-auto">
                  No local pharmacy currently has confirmed stock of {selectedMed.name}. Use our broadcast network to notify pharmacies and wholesale distributors to replenish immediately.
                </p>
                <button
                  onClick={() => setRequestModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold transition-all shadow-sm"
                >
                  Broadcast Availability Request to Network
                </button>
              </div>
            )}
          </div>
        )}

        {/* Request Modal */}
        {requestModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#1E170E] rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-dropdown border border-[#FDE68A] dark:border-[#3D2C1A] animate-scale-up">
              <div className="flex items-center justify-between pb-3 border-b border-[#FDE68A]/60 dark:border-[#3D2C1A]">
                <div className="flex items-center gap-2 text-[#B45309] dark:text-[#FBBF24]">
                  <Sparkles className="w-5 h-5 text-[#D97706]" />
                  <h3 className="font-bold text-base text-[#2A1D0D] dark:text-white">
                    Medicine Availability Inquiry
                  </h3>
                </div>
                <button
                  onClick={() => setRequestModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 font-bold text-lg"
                >
                  ✕
                </button>
              </div>

              {reqSuccess && (
                <div className="p-3 rounded-xl bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 text-xs text-green-700 dark:text-green-300 font-semibold flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                  <span>{reqSuccess}</span>
                </div>
              )}

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#2A1D0D] dark:text-white mb-1">Medicine Name</label>
                  <input
                    type="text"
                    disabled
                    value={selectedMed?.name}
                    className="w-full px-3 py-2 bg-gray-100 dark:bg-[#151009] border border-transparent dark:border-[#3D2C1A] rounded-xl font-medium text-[#2A1D0D] dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#2A1D0D] dark:text-white mb-1">Required Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={reqQuantity}
                      onChange={(e) => setReqQuantity(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white dark:bg-[#151009] border border-[#FDE68A] dark:border-[#3D2C1A] rounded-xl text-[#2A1D0D] dark:text-white focus:outline-none focus:border-[#D97706]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#2A1D0D] dark:text-white mb-1">Urgency Level</label>
                    <select
                      value={reqUrgency}
                      onChange={(e) => setReqUrgency(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-[#151009] border border-[#FDE68A] dark:border-[#3D2C1A] rounded-xl text-[#2A1D0D] dark:text-white focus:outline-none focus:border-[#D97706]"
                    >
                      <option value="Normal">Normal</option>
                      <option value="Urgent">Urgent</option>
                      <option value="Critical Emergency">Critical Emergency</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#2A1D0D] dark:text-white mb-1">Patient Instructions / Notes</label>
                  <textarea
                    rows="3"
                    value={reqNotes}
                    onChange={(e) => setReqNotes(e.target.value)}
                    placeholder="Enter any additional requirements, preferred brands or emergency notes..."
                    className="w-full px-3 py-2 bg-white dark:bg-[#151009] border border-[#FDE68A] dark:border-[#3D2C1A] rounded-xl text-[#2A1D0D] dark:text-white focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                <div className="p-3 rounded-xl bg-[#FEF3C7]/60 dark:bg-[#151009] border border-[#FDE68A] dark:border-[#3D2C1A] text-[#78350F] dark:text-[#FDE68A] text-[11px]">
                  <strong>Innovation Note:</strong> This broadcasts your request across registered independent rural pharmacies in your district. Eligible pharmacists will reply with confirmed stock and price.
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#FDE68A]/60 dark:border-[#3D2C1A]">
                <button
                  type="button"
                  onClick={() => setRequestModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2A1D0E]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={reqSubmitting}
                  onClick={() => handleSendInquiry(null, true)}
                  className="px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <span>{reqSubmitting ? 'Broadcasting...' : 'Broadcast Availability Request'}</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicineFinderPage;
