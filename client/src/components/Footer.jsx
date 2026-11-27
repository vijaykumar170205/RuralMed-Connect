import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-[#FAF8FE] dark:bg-[#120F1D] border-t border-[#E9E4F5] dark:border-[#322B4A] mt-16 text-xs text-[#6B657F] dark:text-[#A8A1C0] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5 text-[#5B4B8A] dark:text-[#B1A5DB] font-bold text-base">
              <div className="h-8 px-2 rounded-lg bg-[#5B4B8A] dark:bg-[#7E6EB0] flex items-center justify-center shadow-xs">
                <img src="/logo.png" alt="RuralMed Connect" className="h-5 w-auto object-contain" />
              </div>
              <span>RuralMed Connect</span>
            </div>
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] leading-relaxed">
              "Connecting Healthcare. Delivering Medicines. Empowering Rural Communities."
            </p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Pilot network active across rural Odisha districts (Khordha, Puri, Cuttack).
            </p>
          </div>

          {/* Quick Access */}
          <div>
            <h4 className="font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-3 text-sm">Ecosystem Roles</h4>
            <ul className="space-y-2">
              <li><Link to="/patient" className="hover:text-[#5B4B8A] dark:hover:text-[#A7D3A6] transition-colors">Patient Portal</Link></li>
              <li><Link to="/doctor" className="hover:text-[#5B4B8A] dark:hover:text-[#A7D3A6] transition-colors">Doctor-Pharmacy Network</Link></li>
              <li><Link to="/pharmacy" className="hover:text-[#5B4B8A] dark:hover:text-[#A7D3A6] transition-colors">Pharmacy Inventory Hub</Link></li>
              <li><Link to="/delivery" className="hover:text-[#5B4B8A] dark:hover:text-[#A7D3A6] transition-colors">Shared Village Delivery</Link></li>
              <li><Link to="/supplier" className="hover:text-[#5B4B8A] dark:hover:text-[#A7D3A6] transition-colors">Wholesale Supply Hub</Link></li>
            </ul>
          </div>

          {/* Core Innovations */}
          <div>
            <h4 className="font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-3 text-sm">Key Innovations</h4>
            <ul className="space-y-2">
              <li><Link to="/medicines" className="hover:text-[#5B4B8A] dark:hover:text-[#A7D3A6] transition-colors">Freshness Stock Visibility</Link></li>
              <li><Link to="/pharmacies" className="hover:text-[#5B4B8A] dark:hover:text-[#A7D3A6] transition-colors">Smart Matching Engine</Link></li>
              <li><Link to="/ayurveda" className="hover:text-[#5B4B8A] dark:hover:text-[#A7D3A6] transition-colors">Ayurvedic & Herbal Wellness</Link></li>
              <li><span className="text-[#5B4B8A] dark:text-[#B1A5DB]">AI Demand Forecasting</span></li>
              <li><span className="text-[#5B4B8A] dark:text-[#B1A5DB]">Offline IndexedDB Sync</span></li>
            </ul>
          </div>

          {/* Emergency Advisory */}
          <div className="bg-[#E9E4F5]/60 dark:bg-[#1E1A2D] p-4 rounded-xl border border-[#9C8FC7]/30 dark:border-[#322B4A]">
            <h4 className="font-semibold text-[#5B4B8A] dark:text-[#B1A5DB] mb-2 text-sm flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#5B4B8A] dark:text-[#A7D3A6]" />
              <span>Public Health Advisory</span>
            </h4>
            <p className="text-[11px] leading-relaxed text-[#24203A] dark:text-[#E9E4F5]">
              RuralMed Connect is a medicine accessibility and distribution network. In case of acute medical emergencies, please dial <strong>108 / 102</strong> for immediate government ambulance response.
            </p>
          </div>
        </div>

        <div className="border-t border-[#E9E4F5] dark:border-[#322B4A] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <p>© 2026 RuralMed Connect Ecosystem. Built for Smart Healthcare Accessibility.</p>
          <div className="flex items-center gap-1 text-[#5B4B8A] dark:text-[#A7D3A6]">
            <span>Empowering rural & semi-urban Odisha healthcare access</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
