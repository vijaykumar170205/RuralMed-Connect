import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import {
  MapPin,
  Search,
  Clock,
  ShieldCheck,
  Building2,
  Navigation,
  MessageSquare,
  Sparkles,
  Compass
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Custom Dark Blue Map Marker Icon
const darkBlueIcon = new L.DivIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #0F294D; width: 34px; height: 34px; border-radius: 50%; border: 3px solid #38BDF8; box-shadow: 0 4px 12px rgba(15,41,77,0.45); display: flex; align-items: center; justify-content: center; color: #38BDF8;">
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
  </div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 34],
  popupAnchor: [0, -34],
});

const ODISHA_VILLAGES = [
  'All Villages',
  'Pipili',
  'Jatni',
  'Balipatna',
  'Nimapada',
  'Begunia',
  'Delanga',
  'Salipur',
  'Niali',
  'Bolagarh',
  'Satyabadi',
];

const PharmacyLocatorPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVillage, setSelectedVillage] = useState('All Villages');
  const [searchPincode, setSearchPincode] = useState('');
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);

  // Map center defaults to Bhubaneswar / Khordha / Puri region
  const defaultCenter = [20.1500, 85.8200];

  useEffect(() => {
    const fetchPharmacies = async () => {
      setLoading(true);
      try {
        const params = {
          radius: 40,
        };
        if (selectedVillage !== 'All Villages') params.village = selectedVillage;
        if (searchPincode.trim()) params.pincode = searchPincode.trim();

        const res = await api.get('/pharmacies/nearby', { params });
        if (res.data.success) {
          setPharmacies(res.data.pharmacies);
        }
      } catch (err) {
        console.error('Failed to load pharmacies:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPharmacies();
  }, [selectedVillage, searchPincode]);

  const handleStartChat = async (pharm) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await api.post('/chat/conversations', {
        recipientId: pharm.user?._id || pharm.id,
      });
      if (res.data.success) {
        navigate(`/${user.role}`);
      }
    } catch (e) {
      navigate(`/${user.role}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F7FF] dark:bg-[#0A121E] text-[#0A192F] dark:text-[#E2E8F0] transition-colors duration-200">
      {/* Top Banner / Hero - Dark Blue Theme matching Ayurveda header part box */}
      <section className="bg-gradient-to-br from-[#0A192F] via-[#0F294D] to-[#1E3A8A] text-white pt-10 pb-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden shadow-lg">
        {/* Subtle Ambient Decorative Glows */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-[#38BDF8]/15 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-[#38BDF8] text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-xs">
            <Sparkles className="w-4 h-4 text-[#38BDF8]" />
            <span>Interactive OpenStreetMap • Live Batch Stock & Verified Chemist Directory</span>
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Rural Pharmacy <span className="text-[#38BDF8]">Locator</span>
            </h1>
            <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
              Locate verified independent pharmacies, community chemists, and FEFO medicine stock across Khordha, Puri &amp; Cuttack rural districts with live navigation and direct chemist chat.
            </p>
          </div>

          {/* Quick Trust Highlights matching Ayurveda header layout */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-4xl">
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center gap-2.5">
              <span className="text-xl">🏥</span>
              <div className="text-xs">
                <p className="font-bold text-white">Licensed Chemists</p>
                <p className="text-[11px] text-[#38BDF8]">Drug control verified</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center gap-2.5">
              <span className="text-xl">🗺️</span>
              <div className="text-xs">
                <p className="font-bold text-white">Live OpenStreetMap</p>
                <p className="text-[11px] text-[#38BDF8]">Real-time GPS coordinates</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center gap-2.5">
              <span className="text-xl">🚚</span>
              <div className="text-xs">
                <p className="font-bold text-white">Village Delivery</p>
                <p className="text-[11px] text-[#38BDF8]">Direct dispensing & pickup</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center gap-2.5">
              <span className="text-xl">💬</span>
              <div className="text-xs">
                <p className="font-bold text-white">Direct Chemist Chat</p>
                <p className="text-[11px] text-[#38BDF8]">Rx verification & queries</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Search & Location Filter Bar */}
        <div className="bg-white dark:bg-[#0F1E36] p-4 sm:p-5 rounded-3xl border border-[#BAE6FD]/60 dark:border-[#1E3A8A] shadow-soft space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#0F294D] dark:bg-[#1E3A8A] text-[#38BDF8] flex items-center justify-center font-bold shadow-xs">
                <Compass className="w-5 h-5 text-[#38BDF8]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0A192F] dark:text-white">Odisha District Network</h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400">Filter licensed dispensaries across Khordha, Puri & Cuttack</p>
              </div>
            </div>

            {/* Village Selector & Pincode Filter */}
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={selectedVillage}
                onChange={(e) => setSelectedVillage(e.target.value)}
                className="px-3.5 py-2.5 bg-[#F0F7FF] dark:bg-[#0A121E] border border-[#BAE6FD] dark:border-[#1E3A8A] rounded-xl text-xs font-semibold text-[#0A192F] dark:text-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
              >
                {ODISHA_VILLAGES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>

              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder="PIN (e.g. 752104)"
                  value={searchPincode}
                  onChange={(e) => setSearchPincode(e.target.value)}
                  className="w-36 pl-8 pr-3 py-2.5 bg-[#F0F7FF] dark:bg-[#0A121E] border border-[#BAE6FD] dark:border-[#1E3A8A] rounded-xl text-xs text-[#0A192F] dark:text-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Map and Pharmacy List Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Leaflet Map Pane */}
          <div className="lg:col-span-2 h-[550px] bg-white dark:bg-[#0F1E36] rounded-3xl border border-[#BAE6FD]/60 dark:border-[#1E3A8A] shadow-card overflow-hidden relative">
            <MapContainer
              center={defaultCenter}
              zoom={10}
              scrollWheelZoom={false}
              className="w-full h-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {pharmacies.map((pharm) => {
                const coords = [pharm.address.coordinates[1], pharm.address.coordinates[0]];
                return (
                  <Marker
                    key={pharm.id}
                    position={coords}
                    icon={darkBlueIcon}
                    eventHandlers={{
                      click: () => setSelectedPharmacy(pharm),
                    }}
                  >
                    <Popup>
                      <div className="p-1 space-y-1.5 text-xs text-[#0A192F]">
                        <h4 className="font-bold text-[#0F294D]">{pharm.pharmacyName}</h4>
                        <p className="text-[11px] text-gray-600">{pharm.address.fullAddress}</p>
                        <p className="text-[11px] text-gray-600">Hours: {pharm.operatingHours}</p>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>

          {/* Pharmacies List Pane */}
          <div className="bg-white dark:bg-[#0F1E36] rounded-3xl border border-[#BAE6FD]/60 dark:border-[#1E3A8A] shadow-card p-5 h-[550px] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0] dark:border-[#1E3A8A]">
              <h3 className="font-bold text-sm text-[#0A192F] dark:text-white">
                Nearby Pharmacies ({pharmacies.length})
              </h3>
              <span className="text-[11px] text-[#0284C7] dark:text-[#38BDF8] font-bold uppercase tracking-wider">
                Odisha Sector
              </span>
            </div>

            {loading ? (
              <div className="text-center py-12 text-xs text-gray-500">
                Finding pharmacies...
              </div>
            ) : pharmacies.length === 0 ? (
              <div className="text-center py-12 text-xs text-gray-500">
                No registered pharmacies found for this location filter.
              </div>
            ) : (
              <div className="space-y-3">
                {pharmacies.map((pharm) => {
                  const isSelected = selectedPharmacy?.id === pharm.id;
                  return (
                    <div
                      key={pharm.id}
                      onClick={() => setSelectedPharmacy(pharm)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                        isSelected
                          ? 'border-[#0284C7] bg-[#F0F7FF] dark:bg-[#132A4A] ring-2 ring-[#38BDF8]'
                          : 'border-[#E2E8F0] dark:border-[#1E3A8A] hover:border-[#38BDF8] bg-white dark:bg-[#0D1B2A]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-bold text-sm text-[#0A192F] dark:text-white">
                            {pharm.pharmacyName}
                          </h4>
                          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                            Pharmacist: <span className="font-medium text-[#0A192F] dark:text-slate-200">{pharm.pharmacistName}</span>
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EAF7EE] text-[#1F7A4D] border border-[#2E9E6B]/30 flex-shrink-0">
                          {pharm.isOpen ? 'Open Now' : 'Closed'}
                        </span>
                      </div>

                      <div className="text-xs text-[#64748B] dark:text-slate-400 space-y-1">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8] flex-shrink-0" />
                          <span>{pharm.address.village}, {pharm.address.district} ({pharm.distanceKm} km away)</span>
                        </p>
                        <p className="flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-slate-400">
                          <Clock className="w-3 h-3 text-gray-400" />
                          <span>{pharm.operatingHours}</span>
                        </p>
                        <p className="text-[10px] text-gray-400">
                          Licence: {pharm.drugLicenceNumber}
                        </p>
                      </div>

                      {/* Action buttons */}
                      <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#1E3A8A] flex items-center justify-end gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartChat(pharm);
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#0F294D] to-[#1E3A8A] hover:from-[#1E3A8A] hover:to-[#0284C7] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#38BDF8]" />
                          <span>Chat with Pharmacy</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PharmacyLocatorPage;
