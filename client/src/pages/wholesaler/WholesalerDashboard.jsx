import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import {
  Layers,
  Building2,
  Package,
  PlusCircle,
  Clock,
  CheckCircle,
  Truck,
  TrendingUp,
  Receipt,
  AlertTriangle,
  ArrowRight,
  Search,
  Printer,
  ShoppingBag,
  Send,
  FileText
} from 'lucide-react';

const WholesalerDashboard = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory', 'orders', 'billing', 'replenish'
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState({ incoming: [], outgoing: [] });
  const [invoices, setInvoices] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [distributors, setDistributors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Batch Modal
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchForm, setBatchForm] = useState({
    medicineId: '',
    batchNumber: '',
    manufacturingDate: '',
    expiryDate: '',
    purchasePrice: 30,
    sellingPrice: 42,
    quantity: 500,
    minimumStockThreshold: 100,
  });

  // POS Billing Modal
  const [billingModalOpen, setBillingModalOpen] = useState(false);
  const [billingForm, setBillingForm] = useState({
    buyerName: 'Maa Tarini Rural Pharmacy, Pipili',
    buyerMobile: '9437198270',
    buyerRole: 'pharmacy',
    paymentMethod: 'UPI',
    items: [],
  });
  const [selectedMedId, setSelectedMedId] = useState('');
  const [selectedQty, setSelectedQty] = useState(50);
  const [viewInvoice, setViewInvoice] = useState(null);

  // Replenish from Distributor Modal
  const [replenishModalOpen, setReplenishModalOpen] = useState(false);
  const [selectedDistributorId, setSelectedDistributorId] = useState('');
  const [replenishMedId, setReplenishMedId] = useState('');
  const [replenishQty, setReplenishQty] = useState(200);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invRes, ordersRes, invcRes, medRes, distRes] = await Promise.all([
        api.get('/supply-chain/inventory'),
        api.get('/supply-chain/orders'),
        api.get('/pos/invoices'),
        api.get('/medicines/search?limit=50'),
        api.get('/supply-chain/partners?role=distributor'),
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
      if (distRes.data.success) setDistributors(distRes.data.partners || []);
    } catch (err) {
      console.error('Wholesaler fetch error:', err);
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
      alert('Please select medicine and expiry date.');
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

  const handleAddItemToBill = () => {
    if (!selectedMedId) return;
    const med = medicines.find((m) => m._id === selectedMedId);
    if (!med) return;

    // Check available wholesaler stock
    const stockItem = inventory.find((i) => i.medicine?._id === selectedMedId);
    const available = stockItem ? stockItem.availableQuantity : 1000;

    const unitPrice = stockItem ? stockItem.sellingPrice || Math.round(med.standardPriceMRP * 0.75) : Math.round(med.standardPriceMRP * 0.75);

    setBillingForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          medicineId: med._id,
          medicineName: med.name,
          quantity: parseInt(selectedQty, 10),
          unitPrice,
          taxPercent: 12,
          discountPercent: 0,
        },
      ],
    }));
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (billingForm.items.length === 0) {
      alert('Please add at least one medicine item.');
      return;
    }
    try {
      const res = await api.post('/pos/invoices', billingForm);
      if (res.data.success) {
        setViewInvoice(res.data.invoice);
        setBillingModalOpen(false);
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error generating invoice');
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      const trackingNumber = status === 'Dispatched' ? `WHL-TRK-${Math.floor(10000 + Math.random() * 90000)}` : '';
      const res = await api.put(`/supply-chain/orders/${orderId}/status`, { status, trackingNumber });
      if (res.data.success) {
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating order');
    }
  };

  const handleReplenishOrder = async (e) => {
    e.preventDefault();
    if (!selectedDistributorId || !replenishMedId) {
      alert('Please select distributor and medicine.');
      return;
    }
    const med = medicines.find((m) => m._id === replenishMedId);
    try {
      const res = await api.post('/supply-chain/orders', {
        sellerId: selectedDistributorId,
        items: [
          {
            medicineId: med._id,
            medicineName: med.name,
            quantity: replenishQty,
            unitPrice: Math.round(med.standardPriceMRP * 0.55),
          },
        ],
        notes: 'Low stock replenishment order to authorized regional distributor.',
      });
      if (res.data.success) {
        alert(res.data.message);
        setReplenishModalOpen(false);
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting replenishment order');
    }
  };

  const lowStockCount = inventory.filter((i) => i.availableQuantity <= i.minimumStockThreshold).length;
  const totalStockUnits = inventory.reduce((sum, i) => sum + i.availableQuantity, 0);

  return (
    <div className="min-h-screen bg-[#FAF8FE] dark:bg-[#14111E] py-8 px-4 sm:px-6 lg:px-8 text-[#24203A] dark:text-[#F3F0FA] transition-colors duration-200">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Welcome Banner */}
        <div className="bg-gradient-to-r from-[#5B4B8A] to-[#7361A6] dark:from-[#3D325C] dark:to-[#554680] text-white p-6 sm:p-8 rounded-3xl shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6 border border-transparent dark:border-[#322B4A]">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-white/15 text-[#A7D3A6] text-xs font-bold uppercase tracking-wider">
              Wholesaler Depot • B2B Pharma Stockist
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              {user?.name || 'Utkal Pharmaceuticals Wholesale'}
            </h1>
            <p className="text-xs sm:text-sm text-[#E9E4F5] dark:text-[#D1C9E6] max-w-xl">
              Licence: WHL-OD-MCI-8812 • GST: 21AABCU9012F1Z4 • Mancheswar Industrial Estate, Bhubaneswar. Real-time batch FEFO stock, B2B invoicing, and bulk replenishment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <button
              onClick={() => setBillingModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 text-white font-semibold text-xs transition-all border border-white/20 flex items-center gap-1.5"
            >
              <Receipt className="w-4 h-4" />
              <span>Generate B2B Bill</span>
            </button>
            <button
              onClick={() => setBatchModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#A7D3A6] text-[#24203A] font-bold text-xs hover:bg-[#95C794] transition-all shadow-sm flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Batch</span>
            </button>
          </div>
        </div>

        {/* KPI Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] font-medium">Total Wholesale Units</p>
            <p className="text-2xl font-extrabold text-[#24203A] dark:text-white mt-1">{totalStockUnits.toLocaleString()}</p>
            <p className="text-[11px] text-[#2E9E6B] font-semibold mt-1">Across 20 essential batches</p>
          </div>
          <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] font-medium">Low Stock Batches</p>
            <p className="text-2xl font-extrabold text-[#D97706] mt-1">{lowStockCount}</p>
            <p className="text-[11px] text-[#D97706] font-semibold mt-1">Below minimum threshold</p>
          </div>
          <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] font-medium">Incoming Pharmacy Orders</p>
            <p className="text-2xl font-extrabold text-[#5B4B8A] dark:text-[#A7D3A6] mt-1">{orders.incoming.length}</p>
            <p className="text-[11px] text-[#6B657F] dark:text-[#A8A1C0] mt-1">Awaiting dispatch</p>
          </div>
          <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] font-medium">B2B Invoices Issued</p>
            <p className="text-2xl font-extrabold text-[#24203A] dark:text-white mt-1">{invoices.length}</p>
            <p className="text-[11px] text-[#2E9E6B] font-semibold mt-1">Electronic GST billing</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white dark:bg-[#1E1A2D] p-2 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft flex flex-wrap gap-2">
          {[
            { id: 'inventory', label: 'Wholesale Inventory', icon: Package },
            { id: 'orders', label: `Pharmacy Orders (${orders.incoming.length})`, icon: ShoppingBag },
            { id: 'billing', label: `Invoices & Billing (${invoices.length})`, icon: Receipt },
            { id: 'replenish', label: 'Distributor Replenishment', icon: Truck },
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
            <h3 className="text-sm font-bold text-[#24203A] dark:text-white">Wholesale Stock with FEFO & Expiry Tracking</h3>
            <span className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">{inventory.length} distinct batches in warehouse</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8FE] dark:bg-[#14111E] text-[#6B657F] dark:text-[#A8A1C0] uppercase font-bold border-b border-[#E9E4F5] dark:border-[#322B4A]">
                <tr>
                  <th className="py-3 px-4">Medicine</th>
                  <th className="py-3 px-4">Batch No.</th>
                  <th className="py-3 px-4">Expiry Date</th>
                  <th className="py-3 px-4">Available Qty</th>
                  <th className="py-3 px-4">Wholesale Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E4F5] dark:divide-[#322B4A]">
                {inventory.map((inv) => (
                  <tr key={inv._id} className="hover:bg-[#FAF8FE] dark:hover:bg-[#251F38] transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#24203A] dark:text-white">
                      {inv.medicine?.name || 'Essential Medicine'}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#5B4B8A] dark:text-[#A7D3A6]">{inv.batchNumber}</td>
                    <td className="py-3.5 px-4 text-[#6B657F] dark:text-[#A8A1C0]">
                      {new Date(inv.expiryDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#24203A] dark:text-white">
                      {inv.availableQuantity} units
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#2E9E6B]">₹{inv.sellingPrice}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={inv.stockStatus} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {inv.availableQuantity <= inv.minimumStockThreshold ? (
                        <button
                          onClick={() => {
                            setReplenishMedId(inv.medicine?._id);
                            setReplenishModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#D97706]/10 text-[#D97706] hover:bg-[#D97706] hover:text-white text-[11px] font-bold transition-all"
                        >
                          Replenish
                        </button>
                      ) : (
                        <span className="text-[11px] text-gray-400">Optimal</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: INCOMING PHARMACY ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.incoming.length === 0 ? (
            <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl p-12 text-center border border-[#E9E4F5] dark:border-[#322B4A]">
              <CheckCircle className="w-12 h-12 text-[#2E9E6B] mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#24203A] dark:text-white">All Pharmacy Orders Dispatched</h3>
              <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] mt-1">
                New bulk purchase requests from independent rural pharmacies will appear here in real time.
              </p>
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
                    Buyer: {ord.buyerName} ({ord.buyerRole})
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
                      className="px-3 py-1.5 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73] transition-all"
                    >
                      Accept Order
                    </button>
                  )}
                  {ord.status === 'Accepted' && (
                    <button
                      onClick={() => handleUpdateOrderStatus(ord._id, 'Dispatched')}
                      className="px-3 py-1.5 rounded-xl bg-[#2E9E6B] text-white text-xs font-bold hover:bg-[#25855A] transition-all flex items-center gap-1"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Dispatch Stock</span>
                    </button>
                  )}
                  {ord.status === 'Dispatched' && (
                    <button
                      onClick={() => handleUpdateOrderStatus(ord._id, 'Delivered')}
                      className="px-3 py-1.5 rounded-xl bg-[#A7D3A6] text-[#24203A] text-xs font-bold hover:bg-[#95C794] transition-all"
                    >
                      Confirm Delivery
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

      {/* TAB 3: BILLING & INVOICES */}
      {activeTab === 'billing' && (
        <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft overflow-hidden">
          <div className="p-4 border-b border-[#E9E4F5] dark:border-[#322B4A] flex justify-between items-center">
            <h3 className="text-sm font-bold text-[#24203A] dark:text-white">Wholesale Electronic Tax Invoices (GST Compliant)</h3>
            <button
              onClick={() => setBillingModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73] transition-all flex items-center gap-1"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Create Invoice</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8FE] dark:bg-[#14111E] text-[#6B657F] dark:text-[#A8A1C0] uppercase font-bold border-b border-[#E9E4F5] dark:border-[#322B4A]">
                <tr>
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Billed To</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Subtotal</th>
                  <th className="py-3 px-4">GST (12%)</th>
                  <th className="py-3 px-4">Grand Total</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E4F5] dark:divide-[#322B4A]">
                {invoices.map((inv) => (
                  <tr key={inv._id} className="hover:bg-[#FAF8FE] dark:hover:bg-[#251F38] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#5B4B8A] dark:text-[#A7D3A6]">{inv.invoiceNumber}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#24203A] dark:text-white">{inv.buyerName}</td>
                    <td className="py-3.5 px-4 text-[#6B657F] dark:text-[#A8A1C0]">{new Date(inv.createdAt).toLocaleDateString()}</td>
                    <td className="py-3.5 px-4">₹{inv.subtotal}</td>
                    <td className="py-3.5 px-4">₹{inv.totalTax}</td>
                    <td className="py-3.5 px-4 font-bold text-[#2E9E6B]">₹{inv.grandTotal}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EAF8E8] text-[#2E9E6B]">
                        {inv.paymentMethod} • {inv.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setViewInvoice(inv)}
                        className="px-2.5 py-1 rounded-lg bg-[#E9E4F5] dark:bg-[#322B4A] text-[#5B4B8A] dark:text-[#A7D3A6] hover:bg-[#5B4B8A] hover:text-white text-xs font-bold transition-all flex items-center gap-1 ml-auto"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: DISTRIBUTOR REPLENISHMENT */}
      {activeTab === 'replenish' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl p-6 border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft">
            <h3 className="text-base font-bold text-[#24203A] dark:text-white">Authorized Regional Distributors</h3>
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] mt-1 mb-4">
              Procure bulk replenishment directly from regional pharmaceutical distributors covering Coastal & Central Odisha.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {distributors.map((d) => (
                <div key={d._id} className="p-4 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-[#FAF8FE] dark:bg-[#251F38] space-y-2">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-sm text-[#24203A] dark:text-white">{d.name}</h4>
                    <span className="text-[10px] bg-[#EAF8E8] text-[#2E9E6B] font-bold px-2 py-0.5 rounded-full">Active</span>
                  </div>
                  <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">{d.address?.fullAddress || 'Cuttack Industrial Zone'}</p>
                  <p className="text-xs font-semibold text-[#5B4B8A] dark:text-[#A7D3A6]">Mobile: {d.mobile}</p>
                  <button
                    onClick={() => {
                      setSelectedDistributorId(d._id);
                      setReplenishModalOpen(true);
                    }}
                    className="w-full mt-2 py-2 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73] transition-all flex items-center justify-center gap-2"
                  >
                    <span>Order Stock from Distributor</span>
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
          <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl max-w-lg w-full p-6 border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-4">
            <h3 className="text-base font-bold text-[#24203A] dark:text-white">Add New Medicine Batch</h3>
            <form onSubmit={handleAddBatch} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#24203A] dark:text-white">Medicine</label>
                <select
                  value={batchForm.medicineId}
                  onChange={(e) => setBatchForm({ ...batchForm, medicineId: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                  required
                >
                  <option value="">Select Medicine</option>
                  {medicines.map((m) => (
                    <option key={m._id} value={m._id}>{m.name} ({m.dosageForm})</option>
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
                    placeholder="WHL-26-8812"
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

              <div className="grid grid-cols-3 gap-3">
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
                  <label className="text-xs font-semibold text-[#24203A] dark:text-white">Purchase Price</label>
                  <input
                    type="number"
                    value={batchForm.purchasePrice}
                    onChange={(e) => setBatchForm({ ...batchForm, purchasePrice: e.target.value })}
                    className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#24203A] dark:text-white">Wholesale Price</label>
                  <input
                    type="number"
                    value={batchForm.sellingPrice}
                    onChange={(e) => setBatchForm({ ...batchForm, sellingPrice: e.target.value })}
                    className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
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
                  Save Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POS BILLING MODAL */}
      {billingModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl max-w-xl w-full p-6 border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-4">
            <h3 className="text-base font-bold text-[#24203A] dark:text-white">Wholesale Invoicing & Stock Deduction (POS)</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#24203A] dark:text-white">Buyer (Pharmacy / Store)</label>
                <input
                  type="text"
                  value={billingForm.buyerName}
                  onChange={(e) => setBillingForm({ ...billingForm, buyerName: e.target.value })}
                  className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#24203A] dark:text-white">Buyer Contact Phone</label>
                <input
                  type="text"
                  value={billingForm.buyerMobile}
                  onChange={(e) => setBillingForm({ ...billingForm, buyerMobile: e.target.value })}
                  className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                />
              </div>
            </div>

            {/* Add Item Row */}
            <div className="p-3 rounded-xl bg-[#FAF8FE] dark:bg-[#251F38] border border-[#E9E4F5] dark:border-[#322B4A] space-y-2">
              <p className="text-xs font-bold text-[#5B4B8A] dark:text-[#A7D3A6]">Add Medicine to Invoice:</p>
              <div className="flex gap-2">
                <select
                  value={selectedMedId}
                  onChange={(e) => setSelectedMedId(e.target.value)}
                  className="flex-1 p-2 rounded-lg border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                >
                  <option value="">Choose medicine</option>
                  {medicines.map((m) => (
                    <option key={m._id} value={m._id}>{m.name}</option>
                  ))}
                </select>
                <input
                  type="number"
                  value={selectedQty}
                  onChange={(e) => setSelectedQty(e.target.value)}
                  placeholder="Qty"
                  className="w-20 p-2 rounded-lg border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleAddItemToBill}
                  className="px-3 py-2 rounded-lg bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73]"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Items Table */}
            {billingForm.items.length > 0 && (
              <div className="border border-[#E9E4F5] dark:border-[#322B4A] rounded-xl overflow-hidden max-h-40 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8FE] dark:bg-[#14111E] text-[#6B657F]">
                    <tr>
                      <th className="p-2">Item</th>
                      <th className="p-2">Qty</th>
                      <th className="p-2">Rate</th>
                      <th className="p-2">GST</th>
                      <th className="p-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9E4F5] dark:divide-[#322B4A]">
                    {billingForm.items.map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-2 font-semibold">{it.medicineName}</td>
                        <td className="p-2">{it.quantity}</td>
                        <td className="p-2">₹{it.unitPrice}</td>
                        <td className="p-2">{it.taxPercent}%</td>
                        <td className="p-2 text-right font-bold">₹{Math.round(it.quantity * it.unitPrice * 1.12)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setBillingModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-500 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateInvoice}
                className="px-5 py-2 rounded-xl bg-[#2E9E6B] text-white text-xs font-bold hover:bg-[#25855A]"
              >
                Confirm Bill & Deduct Stock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW INVOICE MODAL (PRINTABLE RECEIPT) */}
      {viewInvoice && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white text-[#24203A] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 print:p-0">
            <div className="border-b pb-4 flex justify-between items-start">
              <div>
                <h3 className="font-extrabold text-base text-[#5B4B8A]">{viewInvoice.sellerName}</h3>
                <p className="text-[11px] text-gray-500">GSTIN: {viewInvoice.sellerGst} • Form 20B/21B Wholesale</p>
                <p className="text-[11px] text-gray-500">Bhubaneswar, Odisha</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-xs font-bold text-[#5B4B8A]">{viewInvoice.invoiceNumber}</span>
                <p className="text-[11px] text-gray-400 mt-0.5">{new Date(viewInvoice.createdAt).toLocaleString()}</p>
              </div>
            </div>

            <div className="text-xs space-y-1">
              <p><strong>Billed To:</strong> {viewInvoice.buyerName}</p>
              {viewInvoice.buyerMobile && <p><strong>Contact:</strong> {viewInvoice.buyerMobile}</p>}
              <p><strong>Payment Method:</strong> {viewInvoice.paymentMethod} (Status: {viewInvoice.paymentStatus})</p>
            </div>

            <table className="w-full text-xs text-left border-t border-b py-2">
              <thead>
                <tr className="text-gray-500">
                  <th className="py-1">Medicine</th>
                  <th className="py-1">Batch</th>
                  <th className="py-1">Qty</th>
                  <th className="py-1">Rate</th>
                  <th className="py-1 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {viewInvoice.items?.map((it, idx) => (
                  <tr key={idx}>
                    <td className="py-1.5 font-medium">{it.medicineName}</td>
                    <td className="py-1.5 font-mono text-[10px] text-gray-500">{it.batchNumber}</td>
                    <td className="py-1.5">{it.quantity}</td>
                    <td className="py-1.5">₹{it.unitPrice}</td>
                    <td className="py-1.5 text-right font-bold">₹{it.totalAmount}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="text-xs space-y-1 text-right">
              <p>Subtotal: ₹{viewInvoice.subtotal}</p>
              <p>GST (12%): ₹{viewInvoice.totalTax}</p>
              <p className="text-sm font-extrabold text-[#5B4B8A] border-t pt-1">Grand Total: ₹{viewInvoice.grandTotal}</p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>
              <button
                onClick={() => setViewInvoice(null)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-semibold hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REPLENISH MODAL */}
      {replenishModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E1A2D] rounded-2xl max-w-md w-full p-6 border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-4">
            <h3 className="text-base font-bold text-[#24203A] dark:text-white">Order Stock from Regional Distributor</h3>
            <form onSubmit={handleReplenishOrder} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#24203A] dark:text-white">Authorized Distributor</label>
                <select
                  value={selectedDistributorId}
                  onChange={(e) => setSelectedDistributorId(e.target.value)}
                  className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                  required
                >
                  <option value="">Select Distributor</option>
                  {distributors.map((d) => (
                    <option key={d._id} value={d._id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#24203A] dark:text-white">Medicine to Replenish</label>
                <select
                  value={replenishMedId}
                  onChange={(e) => setReplenishMedId(e.target.value)}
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
                <label className="text-xs font-semibold text-[#24203A] dark:text-white">Quantity Needed</label>
                <input
                  type="number"
                  value={replenishQty}
                  onChange={(e) => setReplenishQty(e.target.value)}
                  className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-transparent text-xs text-[#24203A] dark:text-white"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setReplenishModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-500 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73]"
                >
                  Submit Order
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

export default WholesalerDashboard;
