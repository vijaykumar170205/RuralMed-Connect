import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import {
  Layers,
  Building2,
  Package,
  PlusCircle,
  Truck,
  CheckCircle,
  Receipt,
  ArrowRight,
  TrendingUp,
  Snowflake,
  ShieldCheck,
  Search
} from 'lucide-react';

const DistributorDashboard = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory', 'orders', 'procure', 'invoices'
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState({ incoming: [], outgoing: [] });
  const [invoices, setInvoices] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Batch Modal
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchForm, setBatchForm] = useState({
    medicineId: '',
    batchNumber: '',
    manufacturingDate: '',
    expiryDate: '',
    purchasePrice: 20,
    sellingPrice: 30,
    quantity: 2000,
    minimumStockThreshold: 300,
  });

  // Procure from Manufacturer Modal
  const [procureModalOpen, setProcureModalOpen] = useState(false);
  const [selectedMfgId, setSelectedMfgId] = useState('');
  const [procureMedId, setProcureMedId] = useState('');
  const [procureQty, setProcureQty] = useState(5000);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invRes, ordersRes, invcRes, medRes, mfgRes] = await Promise.all([
        api.get('/supply-chain/inventory'),
        api.get('/supply-chain/orders'),
        api.get('/pos/invoices'),
        api.get('/medicines/search?limit=50'),
        api.get('/supply-chain/partners?role=manufacturer'),
      ]);

      if (invRes.data.success) setInventory(invRes.data.inventory);
      if (ordersRes.data.success) {
        setOrders({
          incoming: ordersRes.data.incoming || [],
          outgoing: ordersRes.data.outgoing || [],
        });
      }
      if (invcRes.data.success) setInvoices(invcRes.data.invoices || []);
      if (medRes.data.success) setMedicines(medRes.data.data || []);
      if (mfgRes.data.success) setManufacturers(mfgRes.data.partners || []);
    } catch (err) {
      console.error('Distributor fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddBatch = async (e) => {
    e.preventDefault();
    if (!batchForm.medicineId || !batchForm.expiryDate) {
      alert('Please fill all required fields');
      return;
    }
    try {
      const res = await api.post('/supply-chain/inventory/batches', batchForm);
      if (res.data.success) {
        setBatchModalOpen(false);
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding batch');
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      const trackingNumber = status === 'Dispatched' ? `DST-LOG-${Math.floor(10000 + Math.random() * 90000)}` : '';
      const res = await api.put(`/supply-chain/orders/${orderId}/status`, { status, trackingNumber });
      if (res.data.success) {
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating order');
    }
  };

  const handleProcureFromManufacturer = async (e) => {
    e.preventDefault();
    if (!selectedMfgId || !procureMedId) {
      alert('Please select manufacturer and medicine.');
      return;
    }
    const med = medicines.find((m) => m._id === procureMedId);
    try {
      const res = await api.post('/supply-chain/orders', {
        sellerId: selectedMfgId,
        items: [
          {
            medicineId: med._id,
            medicineName: med.name,
            quantity: procureQty,
            unitPrice: Math.round(med.standardPriceMRP * 0.4),
          },
        ],
        notes: 'Bulk regional procurement contract from licensed pharmaceutical manufacturer.',
      });
      if (res.data.success) {
        alert(res.data.message);
        setProcureModalOpen(false);
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error ordering from manufacturer');
    }
  };

  const totalStockUnits = inventory.reduce((sum, i) => sum + i.availableQuantity, 0);

  return (
    <div className="min-h-screen bg-[#FAF8FE] dark:bg-[#14111E] py-8 px-4 sm:px-6 lg:px-8 text-[#24203A] dark:text-[#F3F0FA] transition-colors duration-200">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Welcome Header Banner */}
        <div className="bg-gradient-to-r from-[#5B4B8A] to-[#7361A6] dark:from-[#3D325C] dark:to-[#554680] text-white p-6 sm:p-8 rounded-3xl shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6 border border-transparent dark:border-[#322B4A]">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-white/15 text-[#A7D3A6] text-xs font-bold uppercase tracking-wider">
              Regional Distributor Console • Cold Chain Certified (2-8°C)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              {user?.name || 'Eastern India Pharma Distributors Ltd'}
            </h1>
            <p className="text-xs sm:text-sm text-[#E9E4F5] dark:text-[#D1C9E6] max-w-xl">
              Licence: DIS-OD-MCI-4829 • GST: 21DISBB4829K1Z1. Managing multi-district pharmaceutical inventory, cold chain logistics, and direct manufacturer procurement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <button
              onClick={() => setProcureModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 text-white font-semibold text-xs transition-all border border-white/20 flex items-center gap-1.5"
            >
              <Building2 className="w-4 h-4" />
              <span>Order from Manufacturer</span>
            </button>
            <button
              onClick={() => setBatchModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#A7D3A6] text-[#24203A] font-bold text-xs hover:bg-[#95C794] transition-all shadow-sm flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Inbound Batch</span>
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] font-medium">Regional Hub Inventory</p>
            <p className="text-2xl font-extrabold text-[#24203A] dark:text-white mt-1">{totalStockUnits.toLocaleString()} units</p>
            <p className="text-[11px] text-[#2E9E6B] font-semibold mt-1">Sufficient for 5 coastal districts</p>
          </div>
          <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] font-medium">Wholesaler Orders</p>
            <p className="text-2xl font-extrabold text-[#5B4B8A] dark:text-[#A7D3A6] mt-1">{orders.incoming.length}</p>
            <p className="text-[11px] text-[#6B657F] dark:text-[#A8A1C0] mt-1">Pending dispatch to depots</p>
          </div>
          <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] font-medium">Manufacturer Contracts</p>
            <p className="text-2xl font-extrabold text-[#24203A] dark:text-white mt-1">{orders.outgoing.length}</p>
            <p className="text-[11px] text-[#2E9E6B] font-semibold mt-1">Direct pharma plant pipeline</p>
          </div>
          <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] font-medium">Quality Compliance</p>
            <p className="text-2xl font-extrabold text-[#2E9E6B] mt-1">100%</p>
            <p className="text-[11px] text-[#2E9E6B] font-semibold mt-1">Schedule M & CDSCO</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white dark:bg-[#1E1A2D] p-2 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft flex flex-wrap gap-2">
          {[
            { id: 'inventory', label: 'Regional Inventory', icon: Package },
            { id: 'orders', label: `Wholesaler Orders (${orders.incoming.length})`, icon: Truck },
            { id: 'procure', label: 'Manufacturer Procurement', icon: Building2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#5B4B8A] text-white shadow-sm'
                    : 'text-[#24203A] dark:text-[#E9E4F5] hover:bg-[#E9E4F5] dark:hover:bg-[#251F3A]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#A7D3A6]' : 'text-[#5B4B8A] dark:text-[#B1A5DB]'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

      {/* TAB 1: INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft overflow-hidden">
          <div className="p-4 border-b border-[#E9E4F5] dark:border-[#322B4A] flex justify-between items-center">
            <h3 className="text-sm font-bold text-[#24203A] dark:text-white">Regional Warehouse Stock Lots</h3>
            <span className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">{inventory.length} active lots</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8FE] dark:bg-[#14111E] text-[#6B657F] dark:text-[#A8A1C0] uppercase font-bold border-b border-[#E9E4F5] dark:border-[#322B4A]">
                <tr>
                  <th className="py-3 px-4">Medicine</th>
                  <th className="py-3 px-4">Batch Number</th>
                  <th className="py-3 px-4">Expiry Date</th>
                  <th className="py-3 px-4">Available Qty</th>
                  <th className="py-3 px-4">Distributor Rate</th>
                  <th className="py-3 px-4">Warehouse Zone</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E4F5] dark:divide-[#322B4A]">
                {inventory.map((inv) => (
                  <tr key={inv._id} className="hover:bg-[#FAF8FE] dark:hover:bg-[#251F38] transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#24203A] dark:text-white">
                      {inv.medicine?.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#5B4B8A] dark:text-[#A7D3A6]">{inv.batchNumber}</td>
                    <td className="py-3.5 px-4 text-[#6B657F] dark:text-[#A8A1C0]">
                      {new Date(inv.expiryDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#24203A] dark:text-white">{inv.availableQuantity} units</td>
                    <td className="py-3.5 px-4 font-bold text-[#2E9E6B]">₹{inv.sellingPrice}</td>
                    <td className="py-3.5 px-4 text-gray-500">{inv.locationZone || 'Zone B-4'}</td>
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

      {/* TAB 2: WHOLESALER ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.incoming.length === 0 ? (
            <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl p-12 text-center border border-[#E9E4F5] dark:border-[#322B4A]">
              <CheckCircle className="w-12 h-12 text-[#2E9E6B] mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#24203A] dark:text-white">All Wholesaler Orders Up to Date</h3>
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
                    Wholesaler: {ord.buyerName}
                  </h4>
                  <div className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">
                    {ord.items.map((it) => `${it.medicineName} (${it.quantity} units @ ₹${it.unitPrice})`).join(' • ')}
                  </div>
                  <p className="text-xs font-extrabold text-[#2E9E6B]">Total: ₹{ord.totalAmount}</p>
                </div>

                <div className="flex items-center gap-2">
                  {ord.status === 'Pending' && (
                    <button
                      onClick={() => handleUpdateOrderStatus(ord._id, 'Accepted')}
                      className="px-3 py-1.5 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73]"
                    >
                      Accept Bulk Order
                    </button>
                  )}
                  {ord.status === 'Accepted' && (
                    <button
                      onClick={() => handleUpdateOrderStatus(ord._id, 'Dispatched')}
                      className="px-3 py-1.5 rounded-xl bg-[#2E9E6B] text-white text-xs font-bold hover:bg-[#25855A] flex items-center gap-1"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Dispatch from Hub</span>
                    </button>
                  )}
                  {ord.status === 'Dispatched' && (
                    <button
                      onClick={() => handleUpdateOrderStatus(ord._id, 'Delivered')}
                      className="px-3 py-1.5 rounded-xl bg-[#A7D3A6] text-[#24203A] text-xs font-bold"
                    >
                      Confirm Wholesaler Delivery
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

      {/* TAB 3: MANUFACTURER PROCUREMENT */}
      {activeTab === 'procure' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl p-6 border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
            <h3 className="text-base font-bold text-[#24203A] dark:text-white">Certified Pharmaceutical Manufacturers</h3>
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] mt-1 mb-4">
              Contract direct factory batch production with GMP-certified pharmaceutical manufacturing facilities.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {manufacturers.map((m) => (
                <div key={m._id} className="p-4 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-[#FAF8FE] dark:bg-[#251F38] space-y-2">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-sm text-[#24203A] dark:text-white">{m.name}</h4>
                    <span className="text-[10px] bg-[#EAF8E8] text-[#2E9E6B] font-bold px-2 py-0.5 rounded-full">WHO-GMP</span>
                  </div>
                  <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">{m.address?.fullAddress || 'Andharua Pharma Park, Bhubaneswar'}</p>
                  <p className="text-xs font-semibold text-[#5B4B8A] dark:text-[#A7D3A6]">Mobile: {m.mobile}</p>
                  <button
                    onClick={() => {
                      setSelectedMfgId(m._id);
                      setProcureModalOpen(true);
                    }}
                    className="w-full mt-2 py-2 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73] transition-all flex items-center justify-center gap-2"
                  >
                    <span>Procure Bulk Production Lots</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ADD BATCH MODAL */}
      {batchModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl max-w-md w-full p-6 border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-4">
            <h3 className="text-base font-bold text-[#24203A] dark:text-white">Add Distributor Stock Lot</h3>
            <form onSubmit={handleAddBatch} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#24203A] dark:text-white">Medicine</label>
                <select
                  value={batchForm.medicineId}
                  onChange={(e) => setBatchForm({ ...batchForm, medicineId: e.target.value })}
                  className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                  required
                >
                  <option value="">Select Medicine</option>
                  {medicines.map((m) => (
                    <option key={m._id} value={m._id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#24203A] dark:text-white">Batch Number</label>
                  <input
                    type="text"
                    value={batchForm.batchNumber}
                    onChange={(e) => setBatchForm({ ...batchForm, batchNumber: e.target.value })}
                    placeholder="DST-26-9012"
                    className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#24203A] dark:text-white">Expiry Date</label>
                  <input
                    type="date"
                    value={batchForm.expiryDate}
                    onChange={(e) => setBatchForm({ ...batchForm, expiryDate: e.target.value })}
                    className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#24203A] dark:text-white">Quantity</label>
                  <input
                    type="number"
                    value={batchForm.quantity}
                    onChange={(e) => setBatchForm({ ...batchForm, quantity: e.target.value })}
                    className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#24203A] dark:text-white">Wholesale Selling Rate</label>
                  <input
                    type="number"
                    value={batchForm.sellingPrice}
                    onChange={(e) => setBatchForm({ ...batchForm, sellingPrice: e.target.value })}
                    className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setBatchModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-500 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73]"
                >
                  Save Inbound Lot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROCURE MODAL */}
      {procureModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl max-w-md w-full p-6 border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-4">
            <h3 className="text-base font-bold text-[#24203A] dark:text-white">Submit Procurement Order to Manufacturer</h3>
            <form onSubmit={handleProcureFromManufacturer} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#24203A] dark:text-white">Manufacturer</label>
                <select
                  value={selectedMfgId}
                  onChange={(e) => setSelectedMfgId(e.target.value)}
                  className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                  required
                >
                  <option value="">Select Manufacturer</option>
                  {manufacturers.map((m) => (
                    <option key={m._id} value={m._id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#24203A] dark:text-white">Medicine</label>
                <select
                  value={procureMedId}
                  onChange={(e) => setProcureMedId(e.target.value)}
                  className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                  required
                >
                  <option value="">Select Medicine</option>
                  {medicines.map((m) => (
                    <option key={m._id} value={m._id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#24203A] dark:text-white">Bulk Production Quantity</label>
                <input
                  type="number"
                  value={procureQty}
                  onChange={(e) => setProcureQty(e.target.value)}
                  className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setProcureModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-500 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73]"
                >
                  Send Procurement Order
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

export default DistributorDashboard;
