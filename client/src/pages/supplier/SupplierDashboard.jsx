import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import {
  Layers,
  Building2,
  PackageCheck,
  Truck,
  TrendingUp,
  CheckCircle,
  Clock,
  ArrowRight
} from 'lucide-react';

const SupplierDashboard = () => {
  const { user } = useAuth();

  const [stockRequests, setStockRequests] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dispatch modal
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [selectedReqId, setSelectedReqId] = useState(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [vehicleDetails, setVehicleDetails] = useState('Mahindra Bolero Pickup (OD-02-AK-9812)');

  const fetchSupplierData = async () => {
    setLoading(true);
    try {
      const [stkRes, medsRes] = await Promise.all([
        api.get('/suppliers/stock-requests'),
        api.get('/medicines/search?limit=30'),
      ]);

      if (stkRes.data.success) setStockRequests(stkRes.data.stockRequests);
      if (medsRes.data.success) setMedicines(medsRes.data.data);
    } catch (err) {
      console.error('Supplier fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSupplierData();
  }, []);

  const handleUpdateStatus = async (status) => {
    try {
      const res = await api.put(`/suppliers/stock-requests/${selectedReqId}/status`, {
        status,
        dispatchInfo: {
          trackingNumber: trackingNumber || `UTKAL-LOG-${Math.floor(1000 + Math.random() * 9000)}`,
          dispatchedAt: new Date(),
          estimatedArrival: new Date(Date.now() + 86400000 * 2),
          vehicleDetails,
        },
      });

      if (res.data.success) {
        alert(`Order marked ${status}!`);
        setDispatchModalOpen(false);
        fetchSupplierData();
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const pendingRequests = stockRequests.filter((s) => s.status === 'Pending');
  const dispatchedRequests = stockRequests.filter((s) => s.status === 'Dispatched');
  const deliveredRequests = stockRequests.filter((s) => s.status === 'Delivered');

  return (
    <div className="min-h-screen bg-[#FAF8FE] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#5B4B8A] to-[#7361A6] text-white p-6 sm:p-8 rounded-3xl shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-white/15 text-[#A7D3A6] text-xs font-bold uppercase tracking-wider">
              Wholesale Distributor Hub • GST Verified
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              {user?.profile?.companyName || `${user?.name} Wholesale Logistics`}
            </h1>
            <p className="text-xs sm:text-sm text-[#E9E4F5] max-w-xl">
              Fulfill bulk medicine replenishment requests from independent rural pharmacies, manage wholesale logistics, and analyze regional demand.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 bg-white/10 p-4 rounded-2xl border border-white/20 text-xs">
            <div>
              <p className="text-[#A7D3A6] font-extrabold text-xl">{stockRequests.length}</p>
              <p className="text-gray-200">Total Inquiries</p>
            </div>
            <div>
              <p className="text-white font-extrabold text-xl">{deliveredRequests.length}</p>
              <p className="text-gray-200">Fulfilled Orders</p>
            </div>
          </div>
        </div>

        {/* Incoming Pharmacy Replenishment Requests */}
        <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5]">
            <h3 className="font-bold text-base text-[#24203A]">
              Incoming Pharmacy Restock Requests ({stockRequests.length})
            </h3>
            <span className="text-xs text-[#6B657F]">Wholesale fulfillment</span>
          </div>

          {stockRequests.length === 0 ? (
            <div className="text-center py-8 text-xs text-gray-500">
              No wholesale replenishment requests received yet.
            </div>
          ) : (
            <div className="space-y-4">
              {stockRequests.map((stk) => (
                <div
                  key={stk._id}
                  className="p-5 rounded-2xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#E9E4F5]">
                    <div>
                      <span className="font-bold text-sm text-[#5B4B8A]">{stk.requestNumber}</span>
                      <h4 className="font-bold text-sm text-[#24203A] mt-0.5">
                        Client: {stk.pharmacy?.pharmacyName} ({stk.pharmacy?.pharmacistName})
                      </h4>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={stk.status} />
                      <span className="text-sm font-extrabold text-[#24203A]">
                        ₹{stk.totalAmount}
                      </span>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="text-xs text-[#24203A] space-y-1">
                    {stk.items?.map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{it.medicineName} x {it.requestedQuantity} units</span>
                        <span className="font-medium">₹{it.totalPrice}</span>
                      </div>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-[#E9E4F5] flex items-center justify-between text-xs">
                    <span className="text-gray-500">
                      Payment Mode: <strong>Wholesale Credit / Bank Wire</strong>
                    </span>

                    <div className="flex items-center gap-2">
                      {stk.status === 'Pending' && (
                        <button
                          onClick={() => {
                            setSelectedReqId(stk._id);
                            setDispatchModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#5B4B8A] text-white font-bold hover:bg-[#4A3C73]"
                        >
                          Dispatch Shipment
                        </button>
                      )}
                      {stk.status === 'Dispatched' && (
                        <span className="text-[#2E9E6B] font-semibold text-xs">
                          In Transit ({stk.dispatchInfo?.trackingNumber || 'En Route'})
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Wholesale Catalogue Table */}
        <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
          <h3 className="font-bold text-base text-[#24203A]">
            Wholesale Catalog & Standard Distributor Margin
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-[#E9E4F5] rounded-xl overflow-hidden">
              <thead className="bg-[#E9E4F5] text-[#24203A]">
                <tr>
                  <th className="p-3">Medicine</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Dosage & Strength</th>
                  <th className="p-3">Standard MRP</th>
                  <th className="p-3">Wholesale Supply Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E4F5] bg-[#FAF8FE]">
                {medicines.map((m) => (
                  <tr key={m._id} className="hover:bg-white transition-colors">
                    <td className="p-3 font-semibold text-[#24203A]">{m.name}</td>
                    <td className="p-3">{m.category}</td>
                    <td className="p-3">{m.dosageForm} ({m.strength})</td>
                    <td className="p-3 font-medium">₹{m.standardPriceMRP}</td>
                    <td className="p-3 font-bold text-[#2E9E6B]">
                      ₹{Math.round(m.standardPriceMRP * 0.72)} (Bulk 28% margin)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dispatch Modal */}
        {dispatchModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-dropdown border border-[#E9E4F5]">
              <div className="flex items-center justify-between pb-2 border-b border-[#E9E4F5]">
                <h3 className="font-bold text-base text-[#24203A]">Dispatch Wholesale Stock</h3>
                <button onClick={() => setDispatchModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Logistics Tracking Number</label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="e.g. UTKAL-LOG-9921"
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Vehicle / Courier Details</label>
                  <input
                    type="text"
                    value={vehicleDetails}
                    onChange={(e) => setVehicleDetails(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E9E4F5]">
                  <button type="button" onClick={() => setDispatchModalOpen(false)} className="px-4 py-2 rounded-xl text-gray-600 font-semibold">
                    Cancel
                  </button>
                  <button
                    onClick={() => handleUpdateStatus('Dispatched')}
                    className="btn-accent text-xs"
                  >
                    Confirm Dispatch
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SupplierDashboard;
