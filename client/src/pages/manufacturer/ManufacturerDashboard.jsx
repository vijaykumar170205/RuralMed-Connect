import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import {
  Building2,
  Package,
  PlusCircle,
  Truck,
  CheckCircle,
  Clock,
  ShieldCheck,
  TrendingUp,
  Cpu,
  Layers,
  ArrowRight
} from 'lucide-react';

const ManufacturerDashboard = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory', 'orders', 'traceability'
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState({ incoming: [], outgoing: [] });
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Production Run Modal
  const [productionModalOpen, setProductionModalOpen] = useState(false);
  const [productionForm, setProductionForm] = useState({
    medicineId: '',
    batchNumber: '',
    manufacturingDate: new Date().toISOString().split('T')[0],
    expiryDate: '',
    purchasePrice: 8,
    sellingPrice: 15,
    quantity: 10000,
    minimumStockThreshold: 1000,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invRes, ordersRes, medRes] = await Promise.all([
        api.get('/supply-chain/inventory'),
        api.get('/supply-chain/orders'),
        api.get('/medicines/search?limit=50'),
      ]);

      if (invRes.data.success) setInventory(invRes.data.inventory);
      if (ordersRes.data.success) {
        setOrders({
          incoming: ordersRes.data.incoming || [],
          outgoing: ordersRes.data.outgoing || [],
        });
      }
      if (medRes.data.success) setMedicines(medRes.data.data || []);
    } catch (err) {
      console.error('Manufacturer fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStartProductionRun = async (e) => {
    e.preventDefault();
    if (!productionForm.medicineId || !productionForm.expiryDate) {
      alert('Please fill all required manufacturing fields.');
      return;
    }
    try {
      const res = await api.post('/supply-chain/inventory/batches', productionForm);
      if (res.data.success) {
        setProductionModalOpen(false);
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error recording production batch');
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      const trackingNumber = status === 'Dispatched' ? `MFG-PLANT-${Math.floor(10000 + Math.random() * 90000)}` : '';
      const res = await api.put(`/supply-chain/orders/${orderId}/status`, { status, trackingNumber });
      if (res.data.success) {
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating order status');
    }
  };

  const totalFinishedStock = inventory.reduce((sum, i) => sum + i.availableQuantity, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Profile */}
      <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl p-6 border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#E9E4F5] dark:bg-[#2B2342] text-[#5B4B8A] dark:text-[#A7D3A6] flex items-center justify-center font-bold text-xl">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-[#24203A] dark:text-white">
                {user?.name || 'Odisha Formulations & Life Sciences Ltd'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EAF8E8] text-[#2E9E6B]">
                GMP Certified Plant
              </span>
            </div>
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] mt-1">
              Mfg Licence: MFG-OD-2019-9812 • Plot 4-8, Biotech & Pharma Park, Andharua, Bhubaneswar
            </p>
          </div>
        </div>

        <button
          onClick={() => setProductionModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73] transition-all flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Manufacturing Lot</span>
        </button>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
          <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] font-medium">Finished Goods Inventory</p>
          <p className="text-2xl font-extrabold text-[#24203A] dark:text-white mt-1">{totalFinishedStock.toLocaleString()} units</p>
          <p className="text-[11px] text-[#2E9E6B] font-semibold mt-1">Ready for supply-chain dispatch</p>
        </div>
        <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
          <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] font-medium">Distributor Procurement Orders</p>
          <p className="text-2xl font-extrabold text-[#5B4B8A] dark:text-[#A7D3A6] mt-1">{orders.incoming.length}</p>
          <p className="text-[11px] text-[#6B657F] dark:text-[#A8A1C0] mt-1">Active factory contracts</p>
        </div>
        <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
          <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] font-medium">Monthly Production Capacity</p>
          <p className="text-2xl font-extrabold text-[#24203A] dark:text-white mt-1">10,000,000</p>
          <p className="text-[11px] text-[#2E9E6B] font-semibold mt-1">Units / Month</p>
        </div>
        <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
          <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] font-medium">Quality Release Audits</p>
          <p className="text-2xl font-extrabold text-[#2E9E6B] mt-1">Pass (100%)</p>
          <p className="text-[11px] text-[#2E9E6B] font-semibold mt-1">WHO-GMP & IP Verified</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#E9E4F5] dark:border-[#322B4A] gap-2 overflow-x-auto">
        {[
          { id: 'inventory', label: 'Manufacturing Lots & Inventory', icon: Package },
          { id: 'orders', label: `Distributor Orders (${orders.incoming.length})`, icon: Truck },
          { id: 'traceability', label: 'Supply Chain Batch Traceability', icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
                isActive
                  ? 'border-[#5B4B8A] text-[#5B4B8A] dark:border-[#A7D3A6] dark:text-[#A7D3A6]'
                  : 'border-transparent text-[#6B657F] dark:text-[#A8A1C0] hover:text-[#24203A] dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PRODUCTION BATCHES */}
      {activeTab === 'inventory' && (
        <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft overflow-hidden">
          <div className="p-4 border-b border-[#E9E4F5] dark:border-[#322B4A] flex justify-between items-center">
            <h3 className="text-sm font-bold text-[#24203A] dark:text-white">Pharmaceutical Factory Lots (Finished Goods)</h3>
            <span className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">{inventory.length} production runs</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8FE] dark:bg-[#14111E] text-[#6B657F] dark:text-[#A8A1C0] uppercase font-bold border-b border-[#E9E4F5] dark:border-[#322B4A]">
                <tr>
                  <th className="py-3 px-4">Medicine</th>
                  <th className="py-3 px-4">Batch Number</th>
                  <th className="py-3 px-4">Mfg Date</th>
                  <th className="py-3 px-4">Expiry Date</th>
                  <th className="py-3 px-4">Finished Stock</th>
                  <th className="py-3 px-4">Ex-Factory Price</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E4F5] dark:divide-[#322B4A]">
                {inventory.map((inv) => (
                  <tr key={inv._id} className="hover:bg-[#FAF8FE] dark:hover:bg-[#251F38] transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#24203A] dark:text-white">
                      {inv.medicine?.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#5B4B8A] dark:text-[#A7D3A6]">{inv.batchNumber}</td>
                    <td className="py-3.5 px-4 text-[#6B657F] dark:text-[#A8A1C0]">
                      {new Date(inv.manufacturingDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-[#6B657F] dark:text-[#A8A1C0]">
                      {new Date(inv.expiryDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#24203A] dark:text-white">{inv.availableQuantity.toLocaleString()} units</td>
                    <td className="py-3.5 px-4 font-bold text-[#2E9E6B]">₹{inv.sellingPrice}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={inv.stockStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: DISTRIBUTOR PROCUREMENT ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.incoming.length === 0 ? (
            <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl p-12 text-center border border-[#E9E4F5] dark:border-[#322B4A]">
              <CheckCircle className="w-12 h-12 text-[#2E9E6B] mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#24203A] dark:text-white">All Factory Orders Dispatched</h3>
            </div>
          ) : (
            orders.incoming.map((ord) => (
              <div
                key={ord._id}
                className="bg-white dark:bg-[#1E1A2D] rounded-2xl p-5 border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#5B4B8A] dark:text-[#A7D3A6]">{ord.orderNumber}</span>
                    <StatusBadge status={ord.status} />
                  </div>
                  <h4 className="text-sm font-bold text-[#24203A] dark:text-white">
                    Distributor: {ord.buyerName}
                  </h4>
                  <div className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">
                    {ord.items.map((it) => `${it.medicineName} (${it.quantity.toLocaleString()} units @ ₹${it.unitPrice})`).join(' • ')}
                  </div>
                  <p className="text-xs font-extrabold text-[#2E9E6B]">Total Ex-Factory Value: ₹{ord.totalAmount.toLocaleString()}</p>
                </div>

                <div className="flex items-center gap-2">
                  {ord.status === 'Pending' && (
                    <button
                      onClick={() => handleUpdateOrderStatus(ord._id, 'Accepted')}
                      className="px-3 py-1.5 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73]"
                    >
                      Accept Procurement
                    </button>
                  )}
                  {ord.status === 'Accepted' && (
                    <button
                      onClick={() => handleUpdateOrderStatus(ord._id, 'Dispatched')}
                      className="px-3 py-1.5 rounded-xl bg-[#2E9E6B] text-white text-xs font-bold hover:bg-[#25855A] flex items-center gap-1"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Dispatch from Plant</span>
                    </button>
                  )}
                  {ord.status === 'Dispatched' && (
                    <button
                      onClick={() => handleUpdateOrderStatus(ord._id, 'Delivered')}
                      className="px-3 py-1.5 rounded-xl bg-[#A7D3A6] text-[#24203A] text-xs font-bold"
                    >
                      Confirm Distributor Receipt
                    </button>
                  )}
                  {ord.status === 'Delivered' && (
                    <span className="text-xs font-bold text-[#2E9E6B] flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Delivered & Synchronized
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: TRACEABILITY */}
      {activeTab === 'traceability' && (
        <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl p-6 border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft space-y-4">
          <h3 className="text-base font-bold text-[#24203A] dark:text-white">Batch Traceability Across the Supply Chain</h3>
          <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">
            Every batch produced is digitally tracked from plant synthesis to regional distributor, wholesale depot, rural pharmacy, and final patient dispensing.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4">
            <div className="p-4 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-[#FAF8FE] dark:bg-[#251F38] text-center space-y-2">
              <span className="text-xs font-bold text-[#5B4B8A] dark:text-[#A7D3A6]">1. Manufacturer</span>
              <p className="text-xs font-extrabold text-[#24203A] dark:text-white">Batch Synthesized</p>
              <p className="text-[11px] text-[#6B657F] dark:text-[#A8A1C0]">CoA & Chemical Purity Verified</p>
            </div>
            <div className="p-4 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-[#FAF8FE] dark:bg-[#251F38] text-center space-y-2">
              <span className="text-xs font-bold text-[#5B4B8A] dark:text-[#A7D3A6]">2. Distributor</span>
              <p className="text-xs font-extrabold text-[#24203A] dark:text-white">Cold Chain Logistics</p>
              <p className="text-[11px] text-[#6B657F] dark:text-[#A8A1C0]">Regional Hub Stored (2-8°C)</p>
            </div>
            <div className="p-4 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-[#FAF8FE] dark:bg-[#251F38] text-center space-y-2">
              <span className="text-xs font-bold text-[#5B4B8A] dark:text-[#A7D3A6]">3. Wholesaler</span>
              <p className="text-xs font-extrabold text-[#24203A] dark:text-white">Wholesale Depot</p>
              <p className="text-[11px] text-[#6B657F] dark:text-[#A8A1C0]">Sub-distributed to Pharmacies</p>
            </div>
            <div className="p-4 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-[#FAF8FE] dark:bg-[#251F38] text-center space-y-2">
              <span className="text-xs font-bold text-[#2E9E6B]">4. Rural Pharmacy</span>
              <p className="text-xs font-extrabold text-[#24203A] dark:text-white">Patient Dispensed</p>
              <p className="text-[11px] text-[#2E9E6B] font-semibold">QR Prescription Validated</p>
            </div>
          </div>
        </div>
      )}

      {/* NEW PRODUCTION RUN MODAL */}
      {productionModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl max-w-md w-full p-6 border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-4">
            <h3 className="text-base font-bold text-[#24203A] dark:text-white">Record New Manufacturing Production Lot</h3>
            <form onSubmit={handleStartProductionRun} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#24203A] dark:text-white">Formulation / Medicine</label>
                <select
                  value={productionForm.medicineId}
                  onChange={(e) => setProductionForm({ ...productionForm, medicineId: e.target.value })}
                  className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                  required
                >
                  <option value="">Select Formulation</option>
                  {medicines.map((m) => (
                    <option key={m._id} value={m._id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#24203A] dark:text-white">Batch Lot Number</label>
                  <input
                    type="text"
                    value={productionForm.batchNumber}
                    onChange={(e) => setProductionForm({ ...productionForm, batchNumber: e.target.value })}
                    placeholder="MFG-26-4401"
                    className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#24203A] dark:text-white">Expiry Date</label>
                  <input
                    type="date"
                    value={productionForm.expiryDate}
                    onChange={(e) => setProductionForm({ ...productionForm, expiryDate: e.target.value })}
                    className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#24203A] dark:text-white">Finished Batch Units</label>
                  <input
                    type="number"
                    value={productionForm.quantity}
                    onChange={(e) => setProductionForm({ ...productionForm, quantity: e.target.value })}
                    className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#24203A] dark:text-white">Ex-Factory Unit Price</label>
                  <input
                    type="number"
                    value={productionForm.sellingPrice}
                    onChange={(e) => setProductionForm({ ...productionForm, sellingPrice: e.target.value })}
                    className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setProductionModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-500 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73]"
                >
                  Authorize Batch Release
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManufacturerDashboard;
