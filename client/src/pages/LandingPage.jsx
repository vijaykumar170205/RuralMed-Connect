import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Pill,
  Search,
  MapPin,
  HeartPulse,
  Truck,
  Building2,
  ShieldCheck,
  PhoneCall,
  Sparkles,
  CheckCircle,
  Flame,
  ArrowRight,
  TrendingUp,
  Cpu,
  WifiOff,
  Clock,
  Layers,
  ChevronRight
} from 'lucide-react';
import CapsuleScene from '../components/CapsuleScene';

const LandingPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/medicines?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const ROLE_CARDS = [
    {
      title: 'Patient',
      desc: 'Find verified medicines nearby, compare prices across local pharmacies, and get affordable village delivery.',
      icon: Pill,
      path: '/patient',
      accentColor: '#5B4B8A',
      features: ['Real-time stock freshness', 'Price comparison', 'Prescription upload', 'OTP delivery tracking'],
    },
    {
      title: 'Doctor',
      desc: 'Search medicine availability near patient villages, direct phone bridge to pharmacists, and digital Rx generation.',
      icon: HeartPulse,
      path: '/doctor',
      accentColor: '#5B4B8A',
      features: ['Search by patient PIN/village', 'Direct phone link to pharmacy', 'QR-validated digital Rx', 'Report shortages'],
    },
    {
      title: 'Pharmacy',
      desc: 'Centralized batch inventory management, low-stock & expiry alerts, and direct wholesale replenishment.',
      icon: Building2,
      path: '/pharmacy',
      accentColor: '#5B4B8A',
      features: ['Batch-level FEFO inventory', 'Doctor structured inquiries', 'Expiry & stock alerts', 'Supplier stock orders'],
    },
    {
      title: 'Delivery Partner',
      desc: 'Village-based shared delivery algorithm grouping compatible orders heading to nearby rural villages.',
      icon: Truck,
      path: '/delivery',
      accentColor: '#5B4B8A',
      features: ['Village shared route bundling', 'Milestone tracking', 'Proof-of-delivery OTP', 'Turn-by-turn navigation'],
    },
    {
      title: 'Medicine Supplier',
      desc: 'Wholesale catalogue distribution, bulk pharmacy orders fulfillment, and regional rural demand analytics.',
      icon: Layers,
      path: '/supplier',
      accentColor: '#5B4B8A',
      features: ['Wholesale catalogue management', 'Automated restock requests', 'Dispatch tracking', 'Demand trends'],
    },
    {
      title: 'Administrator',
      desc: 'Platform supervision, professional license verification desk, shortage heatmap, and system audit logs.',
      icon: ShieldCheck,
      path: '/admin',
      accentColor: '#5B4B8A',
      features: ['Doctor & Pharmacy verification', 'Medicine master catalogue', 'Live shortage heatmap', 'Audit log explorer'],
    },
  ];

  const INNOVATIONS = [
    {
      num: '01',
      title: 'Centralized Local Stock Network',
      desc: 'Transparent real-time inventory visibility across independent rural pharmacies with live freshness indicators.',
      icon: Clock,
    },
    {
      num: '02',
      title: 'Doctor-to-Pharmacy Network',
      desc: 'Direct telephone calling links, real-time messaging, and structured medicine inquiry workflows.',
      icon: PhoneCall,
    },
    {
      num: '03',
      title: 'Medicine Availability Request Network',
      desc: 'Broadcast mechanism when life-saving medicines are out of stock, alerting nearby pharmacies & suppliers.',
      icon: Sparkles,
    },
    {
      num: '04',
      title: 'AI Medicine Demand Forecasting',
      desc: 'Machine learning regression modeling seasonal trends, past dispensing, and disease outbreaks to prevent stockouts.',
      icon: Cpu,
    },
    {
      num: '05',
      title: 'Smart Pharmacy Matching Engine',
      desc: 'Multi-factor ranking evaluating stock, proximity, pricing, and operating status with clear recommendation rationale.',
      icon: TrendingUp,
    },
    {
      num: '06',
      title: 'Village-Based Shared Delivery',
      desc: 'Routing algorithm bundling compatible deliveries across proximate rural villages to drastically cut transit costs.',
      icon: Truck,
    },
    {
      num: '07',
      title: 'Ayurveda & Herbal Ecosystem',
      desc: 'Authentic Ayush-certified classical Ayurvedic medicines, rasayanas, and single-herb extracts with direct village delivery.',
      icon: Sparkles,
    },
    {
      num: '08',
      title: 'Prescription OCR Assistance',
      desc: 'Assistive clinical entity parser extracting medicines and dosages for mandatory human pharmacist verification.',
      icon: ShieldCheck,
    },
    {
      num: '09',
      title: 'Offline-Assisted Requests',
      desc: 'IndexedDB resilient local queue enabling patients and doctors to draft requests even in complete connectivity blackouts.',
      icon: WifiOff,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8FE] dark:bg-[#13111C] transition-colors duration-200">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#5B4B8A] via-[#5B4B8A] to-[#4A3C73] text-white pt-16 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />

        {/* 3D Animated Hero Capsule & Floating Medicine Scene - pointer-events: none ensures search bar & buttons are never blocked */}
        <div 
          className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
          style={{ pointerEvents: 'none' }}
        >
          <CapsuleScene className="w-full h-full" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[#A7D3A6] text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Digital Rural Medicine Distribution Ecosystem</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Connecting Healthcare. <br />
            <span className="text-[#A7D3A6]">Delivering Medicines.</span> <br />
            Empowering Rural.
          </h1>

          {/* Quick Medicine Finder Search Box on Hero */}
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-2xl mx-auto bg-white dark:bg-[#1E1A2D] p-2 rounded-2xl shadow-dropdown flex flex-col sm:flex-row items-center gap-2 border border-[#E9E4F5] dark:border-[#322B4A]"
          >
            <div className="flex items-center gap-2 px-3 py-2 w-full text-[#24203A] dark:text-white">
              <Search className="w-5 h-5 text-[#5B4B8A] dark:text-[#A7D3A6]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search essential medicine, generic, or brand name (e.g. Paracetamol, Novamox, Insulin)..."
                className="w-full bg-transparent text-sm focus:outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500 text-[#24203A] dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#A7D3A6] text-[#24203A] font-bold text-sm hover:bg-[#95C794] transition-all flex items-center justify-center gap-2 flex-shrink-0 shadow-sm"
            >
              <span>{t('actions.search')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto pt-6 border-t border-white/15 text-left">
            <div>
              <p className="text-2xl font-extrabold text-[#A7D3A6]">50+</p>
              <p className="text-xs text-[#E9E4F5]">Essential NLEM Medicines</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-[#A7D3A6]">10</p>
              <p className="text-xs text-[#E9E4F5]">Independent Rural Pharmacies</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-[#A7D3A6]">5</p>
              <p className="text-xs text-[#E9E4F5]">Verified Primary Doctors</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-[#A7D3A6]">100%</p>
              <p className="text-xs text-[#E9E4F5]">Stock Freshness Transparency</p>
            </div>
          </div>
        </div>
      </section>

      {/* Six Ecosystem Roles Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center space-y-2 mb-12">
          <span className="text-xs font-bold text-[#5B4B8A] dark:text-[#A7D3A6] uppercase tracking-wider bg-[#E9E4F5] dark:bg-[#2A2340] px-3 py-1 rounded-full">
            Six Independent Portals
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#24203A] dark:text-white">
            Built for Every Rural Healthcare Stakeholder
          </h2>
          <p className="text-sm text-[#6B657F] dark:text-[#A8A1C0] max-w-xl mx-auto">
            Each role receives a tailored, secure dashboard with dedicated operational tools and role-based permissions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ROLE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white dark:bg-[#1E1A2D] rounded-2xl p-6 border border-[#E9E4F5] dark:border-[#322B4A] hover:border-[#9C8FC7] shadow-soft hover:shadow-card transition-all flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#E9E4F5] dark:bg-[#2A2340] text-[#5B4B8A] dark:text-[#A7D3A6] flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#24203A] dark:text-white">{card.title} Dashboard</h3>
                    <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] mt-1 leading-relaxed">{card.desc}</p>
                  </div>
                  <ul className="space-y-2 pt-2 border-t border-[#E9E4F5] dark:border-[#322B4A]">
                    {card.features.map((f) => (
                      <li key={f} className="text-xs text-[#24203A] dark:text-[#E2DCF0] flex items-center gap-2">
                        <CheckCircle className="w-3.5 h-3.5 text-[#2E9E6B] flex-shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6">
                  <Link
                    to={card.path}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#E9E4F5] dark:bg-[#2A2340] hover:bg-[#5B4B8A] dark:hover:bg-[#5B4B8A] text-[#5B4B8A] dark:text-[#A7D3A6] hover:text-white dark:hover:text-white font-semibold text-xs transition-all flex items-center justify-center gap-2"
                  >
                    <span>Open {card.title} Portal</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Nine Core Innovations Grid */}
      <section className="bg-white dark:bg-[#181427] border-y border-[#E9E4F5] dark:border-[#322B4A] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-[#5B4B8A] dark:text-[#A7D3A6] uppercase tracking-wider bg-[#E9E4F5] dark:bg-[#2A2340] px-3 py-1 rounded-full">
              Architectural Highlights
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#24203A] dark:text-white">
              9 Core Innovations Driving Medicine Accessibility
            </h2>
            <p className="text-sm text-[#6B657F] dark:text-[#A8A1C0] max-w-xl mx-auto">
              Engineered with real database persistence, intelligent algorithms, and offline resilience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {INNOVATIONS.map((inv) => {
              const Icon = inv.icon;
              return (
                <div
                  key={inv.num}
                  className="bg-[#FAF8FE] dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] hover:border-[#9C8FC7] transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-extrabold text-[#9C8FC7]">{inv.num}</span>
                    <div className="w-8 h-8 rounded-lg bg-[#E9E4F5] dark:bg-[#2A2340] text-[#5B4B8A] dark:text-[#A7D3A6] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h4 className="font-bold text-sm text-[#24203A] dark:text-white mb-1.5">{inv.title}</h4>
                  <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] leading-relaxed">{inv.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Public Action CTA */}
      <section className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="bg-[#5B4B8A] text-white rounded-3xl p-8 sm:p-12 shadow-card space-y-6">
          <h2 className="text-2xl sm:text-4xl font-extrabold">
            Ready to Explore the Rural Medicine Network?
          </h2>
          <p className="text-sm sm:text-base text-[#E9E4F5] max-w-xl mx-auto">
            Test real-time medicine search, interactive pharmacy mapping, doctor-pharmacy chat, and village-based shared delivery workflows right now.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/medicines"
              className="px-6 py-3 rounded-xl bg-[#A7D3A6] text-[#24203A] font-bold text-sm hover:bg-[#95C794] transition-all shadow-sm"
            >
              Search Medicine Network
            </Link>
            <Link
              to="/ayurveda"
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-all border border-white/20 flex items-center gap-1.5"
            >
              <span>Explore Ayurveda Store</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
