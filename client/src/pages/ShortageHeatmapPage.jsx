import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import api from '../services/api';
import {
  Flame,
  AlertTriangle,
  MapPin,
  PlusCircle,
  Building2,
  CheckCircle,
  ShieldAlert,
  Send
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ShortageHeatmapPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  // Shortage report form
  const [reportForm, setReportForm] = useState({
    medicineName: '',
    category: 'Essential Medicines',
    village: user?.address?.village || 'Pipili',
    district: user?.address?.district || 'Puri',
    pincode: user?.address?.pincode || '752104',
    frequency: 'Frequent',
    severity: 'High',
    estimatedUnmetDemand: 50,
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchHeatmap = async () => {
    try {
      const res = await api.get('/shortages/heatmap');
      if (res.data.success) {
        setHotspots(res.data.hotspots);
      }
    } catch (err) {
      console.error('Heatmap fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHeatmap();
  }, []);

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    setSubmitting(true);
    setSuccessMsg('');
    try {
      const res = await api.post('/shortages', reportForm);
      if (res.data.success) {
        setSuccessMsg('Medicine shortage reported and registered in health network database.');
        fetchHeatmap();
        setTimeout(() => {
          setReportModalOpen(false);
          setSuccessMsg('');
        }, 2000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to report shortage');
    } finally {
      setSubmitting(false);
    }
  };

  const getMarkerColor = (severity) => {
    if (severity === 'Critical Life-Saving') return '#C9402F'; // Out of stock / danger red
    if (severity === 'High') return '#F5A623'; // Amber
    return '#1565C0'; // Info blue
  };

  return (
    <div className="min-h-screen bg-[#FAF8FE] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#C9402F] bg-red-50 border border-red-200 px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 w-max">
                <Flame className="w-3.5 h-3.5 text-[#C9402F]" />
                Innovation 7: Public Shortage Heatmap
              </span>
              <h1 className="text-2xl font-extrabold text-[#24203A] mt-2">
                Geographical Medicine Shortage Analysis
              </h1>
              <p className="text-xs text-[#6B657F]">
                Real-time regional shortage patterns aggregated by village and district across Odisha.
              </p>
            </div>

            <button
              onClick={() => {
                if (!user) navigate('/login');
                else setReportModalOpen(true);
              }}
              className="btn-accent text-xs flex-shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report Medicine Shortage</span>
            </button>
          </div>

          {/* Quick Hotspot Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 bg-[#FAF8FE] rounded-xl border border-[#E9E4F5]">
              <p className="text-xs text-[#6B657F]">Monitored Hotspots</p>
              <p className="text-xl font-extrabold text-[#5B4B8A]">{hotspots.length} Villages</p>
            </div>
            <div className="p-3 bg-[#FAF8FE] rounded-xl border border-[#E9E4F5]">
              <p className="text-xs text-[#6B657F]">Critical Shortage Alert Level</p>
              <p className="text-xl font-extrabold text-[#C9402F]">
                {hotspots.filter((h) => h.highestSeverity === 'Critical Life-Saving').length} High-Risk Zones
              </p>
            </div>
            <div className="p-3 bg-[#FAF8FE] rounded-xl border border-[#E9E4F5]">
              <p className="text-xs text-[#6B657F]">Primary Region</p>
              <p className="text-xl font-extrabold text-[#2E9E6B]">Odisha Health Cluster</p>
            </div>
          </div>
        </div>

        {/* Heatmap Map Container */}
        <div className="h-[600px] bg-white rounded-2xl border border-[#E9E4F5] shadow-card overflow-hidden relative">
          <MapContainer
            center={[20.1800, 85.8300]}
            zoom={9}
            scrollWheelZoom={false}
            className="w-full h-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {hotspots.map((spot, index) => {
              const coords = [spot.coordinates[1], spot.coordinates[0]];
              const color = getMarkerColor(spot.highestSeverity);
              const radius = Math.min(35, 16 + spot.totalReports * 4);

              return (
                <CircleMarker
                  key={index}
                  center={coords}
                  radius={radius}
                  pathOptions={{
                    fillColor: color,
                    fillOpacity: 0.5,
                    color: color,
                    weight: 2,
                  }}
                >
                  <Popup>
                    <div className="p-1 space-y-1.5 text-xs text-[#24203A]">
                      <h4 className="font-bold text-[#5B4B8A]">{spot.village}, {spot.district}</h4>
                      <p className="text-[11px] font-semibold text-red-600">
                        Severity: {spot.highestSeverity}
                      </p>
                      <p className="text-[11px] text-gray-600">
                        Total Reports: {spot.totalReports} (Est Unmet: ~{spot.unmetDemandTotal} units)
                      </p>
                      <div className="pt-1">
                        <p className="text-[10px] font-bold text-[#24203A]">Unavailable Medicines:</p>
                        <p className="text-[10px] text-gray-700 italic">
                          {spot.medicines.slice(0, 4).join(', ')}
                        </p>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>

        {/* Shortage Hotspot Cards Table */}
        <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
          <h3 className="font-bold text-base text-[#24203A]">
            Current Shortage Reports by Village Cluster
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hotspots.map((h, i) => (
              <div
                key={i}
                className="p-4 rounded-xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-2 hover:border-[#9C8FC7] transition-all"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-[#24203A]">{h.village}</h4>
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: `${getMarkerColor(h.highestSeverity)}15`,
                      color: getMarkerColor(h.highestSeverity),
                      border: `1px solid ${getMarkerColor(h.highestSeverity)}40`,
                    }}
                  >
                    {h.highestSeverity}
                  </span>
                </div>
                <p className="text-xs text-[#6B657F]">
                  District: <span className="font-medium text-[#24203A]">{h.district}</span> (PIN: {h.pincode})
                </p>
                <p className="text-xs text-[#6B657F]">
                  Reported Out of Stock: <span className="font-semibold text-[#24203A]">{h.medicines.join(', ')}</span>
                </p>
                <p className="text-[11px] text-gray-500">
                  Unmet Rural Demand: ~{h.unmetDemandTotal} units across {h.totalReports} incident reports
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Report Modal */}
        {reportModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-dropdown border border-[#E9E4F5]">
              <div className="flex items-center justify-between pb-2 border-b border-[#E9E4F5]">
                <h3 className="font-bold text-base text-[#24203A] flex items-center gap-1.5">
                  <ShieldAlert className="w-5 h-5 text-[#C9402F]" />
                  <span>Report Essential Medicine Shortage</span>
                </h3>
                <button
                  onClick={() => setReportModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 text-lg"
                >
                  ✕
                </button>
              </div>

              {successMsg && (
                <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-xs text-green-700 font-semibold flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>{successMsg}</span>
                </div>
              )}

              <form onSubmit={handleReportSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Medicine Name</label>
                  <input
                    type="text"
                    required
                    value={reportForm.medicineName}
                    onChange={(e) => setReportForm({ ...reportForm, medicineName: e.target.value })}
                    placeholder="e.g. Artesunate + Lumefantrine, Insulin, Salbutamol"
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#24203A] mb-1">Village</label>
                    <input
                      type="text"
                      required
                      value={reportForm.village}
                      onChange={(e) => setReportForm({ ...reportForm, village: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#24203A] mb-1">District</label>
                    <input
                      type="text"
                      required
                      value={reportForm.district}
                      onChange={(e) => setReportForm({ ...reportForm, district: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#24203A] mb-1">Shortage Frequency</label>
                    <select
                      value={reportForm.frequency}
                      onChange={(e) => setReportForm({ ...reportForm, frequency: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A]"
                    >
                      <option value="First time">First time</option>
                      <option value="Occasional">Occasional</option>
                      <option value="Frequent">Frequent</option>
                      <option value="Severe Chronic">Severe Chronic</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#24203A] mb-1">Severity Priority</label>
                    <select
                      value={reportForm.severity}
                      onChange={(e) => setReportForm({ ...reportForm, severity: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A]"
                    >
                      <option value="Moderate">Moderate</option>
                      <option value="High">High</option>
                      <option value="Critical Life-Saving">Critical Life-Saving</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E9E4F5]">
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-accent"
                  >
                    <span>{submitting ? 'Submitting...' : 'Submit Shortage Report'}</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShortageHeatmapPage;
