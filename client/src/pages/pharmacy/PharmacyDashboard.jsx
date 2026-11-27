import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import {
  Building2,
  Package,
  AlertTriangle,
  Clock,
  PlusCircle,
  ShoppingBag,
  Sparkles,
  QrCode,
  CheckCircle,
  Truck,
  Layers,
  Send,
  Cpu,
  RefreshCw,
  Search,
  Check,
  Receipt,
  Printer,
  Navigation,
  MapPin,
  FileText
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const PharmacyDashboard = () => {
  const { user } = useAuth();

  const [inventory, setInventory] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [stockRequests, setStockRequests] = useState([]);
  const [medicinesList, setMedicinesList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active tab
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory', 'orders', 'requests', 'suppliers', 'ai'

  // Add Batch Modal
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchForm, setBatchForm] = useState({
    medicineId: '',
    batchNumber: '',
    manufacturer: 'Odisha Formulations Ltd',
    expiryDate: '',
    purchasePrice: 40,
    sellingPrice: 55,
    quantity: 100,
  });

  // Verify QR Modal
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrInput, setQrInput] = useState('');
  const [verifiedRxResult, setVerifiedRxResult] = useState(null);

  // AI Demand Predictor state (Innovation 4)
  const [aiMedName, setAiMedName] = useState('Paracetamol 650mg');
  const [aiSeason, setAiSeason] = useState('Monsoon');
  const [aiCurrentStock, setAiCurrentStock] = useState(20);
  const [aiPastDispensed, setAiPastDispensed] = useState(150);
  const [aiPrediction, setAiPrediction] = useState(null);
  const [predicting, setPredicting] = useState(false);

  // Stock replenishment modal
  const [restockModalOpen, setRestockModalOpen] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [restockMedId, setRestockMedId] = useState('');
  const [restockQty, setRestockQty] = useState(100);

  // POS Invoicing state
  const [invoices, setInvoices] = useState([]);
  const [billingForm, setBillingForm] = useState({
    buyerName: 'Walk-in Patient',
    buyerMobile: '',
    paymentMethod: 'UPI',
    items: [],
  });
  const [posMedId, setPosMedId] = useState('');
  const [posQty, setPosQty] = useState(1);
  const [viewInvoice, setViewInvoice] = useState(null);

  // Unregistered Shop Availability Search state
  const [availabilityTasks, setAvailabilityTasks] = useState([]);
  const [deliveryPartners, setDeliveryPartners] = useState([]);
  const [searchTaskModalOpen, setSearchTaskModalOpen] = useState(false);
  const [searchTaskForm, setSearchTaskForm] = useState({
    medicineName: 'Artesunate + Lumefantrine (ACT)',
    requiredQuantity: 5,
    deliveryPartnerId: '',
  });

  const fetchPharmacyData = async () => {
    setLoading(true);
    try {
      const [invRes, metricRes, ordersRes, reqsRes, suppRes, stkRes, medsRes, invcRes, tasksRes, dpRes] = await Promise.all([
        api.get('/inventory'),
        api.get('/inventory/dashboard-metrics'),
        api.get('/orders'),
        api.get('/medicine-requests'),
        api.get('/suppliers'),
        api.get('/suppliers/stock-requests'),
        api.get('/medicines/search?limit=60'),
        api.get('/pos/invoices'),
        api.get('/availability-searches'),
        api.get('/orders/available-deliveries').catch(() => ({ data: { success: false } })),
      ]);

      if (invRes.data.success) setInventory(invRes.data.data);
      if (metricRes.data.success) setMetrics(metricRes.data.metrics);
      if (ordersRes.data.success) setOrders(ordersRes.data.orders);
      if (reqsRes.data.success) setRequests(reqsRes.data.data);
      if (suppRes.data.success) setSuppliers(suppRes.data.suppliers);
      if (stkRes.data.success) setStockRequests(stkRes.data.stockRequests);
      if (invcRes.data.success) setInvoices(invcRes.data.invoices || []);
      if (tasksRes.data.success) setAvailabilityTasks(tasksRes.data.tasks || []);
      if (dpRes.data?.routes) {
        // extract delivery partner profiles
      }
      if (medsRes.data.success) {
        setMedicinesList(medsRes.data.data);
        if (medsRes.data.data.length > 0) {
          setBatchForm((f) => ({ ...f, medicineId: medsRes.data.data[0]._id }));
          setRestockMedId(medsRes.data.data[0]._id);
          setPosMedId(medsRes.data.data[0]._id);
        }
      }
    } catch (err) {
      console.error('Pharmacy dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPharmacyData();
  }, []);

  // Add Batch
  const handleAddBatchSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/inventory/batches', batchForm);
      if (res.data.success) {
        alert('Batch successfully added to inventory!');
        setBatchModalOpen(false);
        fetchPharmacyData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add batch');
    }
  };

  // Order status update
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        fetchPharmacyData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order');
    }
  };

  // Respond to availability inquiry
  const handleRespondToRequest = async (requestId, status, qty, price) => {
    try {
      const res = await api.post(`/medicine-requests/${requestId}/respond`, {
        responseStatus: status,
        availableQuantity: qty,
        unitPrice: price,
        responseNote: 'Stock verified in rural pharmacy inventory.',
      });
      if (res.data.success) {
        alert('Availability response submitted to requester!');
        fetchPharmacyData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Response failed');
    }
  };

  // Run AI Demand Prediction (Innovation 4)
  const handleRunAiPrediction = async (e) => {
    e.preventDefault();
    setPredicting(true);
    try {
      const res = await api.post('/ai/predict-demand', {
        medicineName: aiMedName,
        currentStock: Number(aiCurrentStock),
        past30dDispensed: Number(aiPastDispensed),
        season: aiSeason,
        shortageIncidentsCount: 2,
      });

      if (res.data.success) {
        setAiPrediction(res.data.prediction);
      }
    } catch (err) {
      alert('AI prediction service unavailable');
    } finally {
      setPredicting(false);
    }
  };

  // Verify Prescription QR Authenticity
  const handleVerifyQR = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/prescriptions/verify-qr', { qrText: qrInput });
      if (res.data.success) {
        setVerifiedRxResult(res.data.prescription);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Prescription QR invalid');
    }
  };

  // Create Stock replenishment request
  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    try {
      const targetMed = medicinesList.find((m) => m._id === restockMedId);
      const res = await api.post('/suppliers/stock-requests', {
        supplierId: selectedSupplierId || suppliers[0]?._id,
        items: [{
          medicine: restockMedId,
          medicineName: targetMed?.name || 'Essential Medicine',
          requestedQuantity: restockQty,
          wholesaleUnitPrice: Math.round((targetMed?.standardPriceMRP || 50) * 0.7),
          totalPrice: Math.round((targetMed?.standardPriceMRP || 50) * 0.7) * restockQty,
        }],
        totalAmount: Math.round((targetMed?.standardPriceMRP || 50) * 0.7) * restockQty,
        notes: 'Rural seasonal replenishment request.',
      });

      if (res.data.success) {
        alert('Stock replenishment request sent to wholesale supplier!');
        setRestockModalOpen(false);
        fetchPharmacyData();
      }
    } catch (err) {
      alert('Failed to place replenishment request');
    }
  };

  // Confirm Wholesale stock receipt
  const handleConfirmStockDelivery = async (reqId) => {
    try {
      const res = await api.post(`/suppliers/stock-requests/${reqId}/confirm-receipt`);
      if (res.data.success) {
        alert(res.data.message);
        fetchPharmacyData();
      }
    } catch (err) {
      alert('Failed to confirm stock delivery');
    }
  };

  // Add Item to POS Cart
  const handleAddItemToPOS = () => {
    if (!posMedId) return;
    const med = medicinesList.find((m) => m._id === posMedId);
    if (!med) return;

    // Check pharmacy inventory selling price or MRP
    const invItem = inventory.find((i) => i.medicine?._id === posMedId);
    const unitPrice = invItem ? invItem.sellingPrice || med.standardPriceMRP : med.standardPriceMRP;

    setBillingForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          medicineId: med._id,
          medicineName: med.name,
          quantity: parseInt(posQty, 10),
          unitPrice,
          taxPercent: 12,
          discountPercent: 0,
        },
      ],
    }));
  };

  // Complete POS Sale and Deduct Batch
  const handleCreatePOSInvoice = async (e) => {
    e.preventDefault();
    if (billingForm.items.length === 0) {
      alert('Please add at least one medicine item to the bill.');
      return;
    }
    try {
      const res = await api.post('/pos/invoices', billingForm);
      if (res.data.success) {
        setViewInvoice(res.data.invoice);
        setBillingForm({
          buyerName: 'Walk-in Patient',
          buyerMobile: '',
          paymentMethod: 'UPI',
          items: [],
        });
        fetchPharmacyData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error generating invoice');
    }
  };

  // Create Availability Search Task for Delivery Partner
  const handleCreateSearchTask = async (e) => {
    e.preventDefault();
    try {
      // Find a delivery partner or use default
      const res = await api.post('/availability-searches', {
        medicineName: searchTaskForm.medicineName,
        requiredQuantity: searchTaskForm.requiredQuantity,
        deliveryPartnerId: '66a500000000000000000004', // default Jitendra delivery partner or first partner
      });
      if (res.data.success) {
        alert(res.data.message);
        setSearchTaskModalOpen(false);
        fetchPharmacyData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error assigning search task');
    }
  };

  // Chart data for stock status breakdown
  const chartData = [
    { name: 'In Stock', count: inventory.filter((i) => i.stockStatus === 'In Stock').length, fill: '#2E9E6B' },
    { name: 'Low Stock', count: inventory.filter((i) => i.stockStatus === 'Low Stock').length, fill: '#F5A623' },
    { name: 'Out of Stock', count: inventory.filter((i) => i.stockStatus === 'Out of Stock').length, fill: '#C9402F' },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8FE] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#5B4B8A] to-[#7361A6] text-white p-6 sm:p-8 rounded-3xl shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-white/15 text-[#A7D3A6] text-xs font-bold uppercase tracking-wider">
              Rural Pharmacy Hub • Form 20/21 Licensed
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              {user?.profile?.pharmacyName || `${user?.name} Pharmacy`}
            </h1>
            <p className="text-xs sm:text-sm text-[#E9E4F5] max-w-xl">
              Centralized batch-level inventory control, FEFO dispensing safety, doctor-to-pharmacy communication, and AI demand forecasting.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
            <button
              onClick={() => setBatchModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#A7D3A6] text-[#24203A] font-bold text-xs hover:bg-[#95C794] transition-all shadow-sm flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Medicine Batch</span>
            </button>
            <button
              onClick={() => setQrModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 text-white font-semibold text-xs transition-all border border-white/20 flex items-center gap-1.5"
            >
              <QrCode className="w-4 h-4" />
              <span>Verify Rx QR</span>
            </button>
          </div>
        </div>

        {/* Overview Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-1">
            <p className="text-xs text-[#6B657F]">Total Stocked Medicines</p>
            <p className="text-2xl font-extrabold text-[#5B4B8A]">{inventory.length}</p>
            <p className="text-[11px] text-[#2E9E6B]">FEFO Batch Managed</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-1">
            <p className="text-xs text-[#6B657F]">Low Stock Alerts</p>
            <p className="text-2xl font-extrabold text-[#F5A623]">{metrics?.lowStockCount || 0}</p>
            <p className="text-[11px] text-gray-500">Below threshold (15)</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-1">
            <p className="text-xs text-[#6B657F]">Expiring Soon (60 Days)</p>
            <p className="text-2xl font-extrabold text-[#C9402F]">{metrics?.expiringBatchesCount || 0}</p>
            <p className="text-[11px] text-red-600 font-medium">Prevent dispensing</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-1">
            <p className="text-xs text-[#6B657F]">Pending Patient Orders</p>
            <p className="text-2xl font-extrabold text-[#5B4B8A]">
              {orders.filter((o) => o.status === 'Submitted' || o.status === 'Awaiting Pharmacy Review').length}
            </p>
            <p className="text-[11px] text-[#5B4B8A]">Awaiting packing</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white p-2 rounded-2xl border border-[#E9E4F5] shadow-soft flex flex-wrap gap-2">
          {[
            { id: 'inventory', label: 'Batch Inventory', icon: Package },
            { id: 'pos', label: `Billing & POS (${invoices.length})`, icon: Receipt },
            { id: 'orders', label: `Patient Orders (${orders.length})`, icon: ShoppingBag },
            { id: 'requests', label: `Doctor Inquiries (${requests.length})`, icon: Sparkles },
            { id: 'suppliers', label: `Wholesale Supplies (${stockRequests.length})`, icon: Layers },
            { id: 'external_search', label: `Nearby Shop Discovery (${availabilityTasks.length})`, icon: Navigation },
            { id: 'ai', label: 'AI Demand Forecaster', icon: Cpu },
          ].map((t) => {
            const Icon = t.icon;
            const isSelected = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-[#5B4B8A] text-white shadow-sm'
                    : 'text-[#24203A] hover:bg-[#E9E4F5]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-[#A7D3A6]' : 'text-[#5B4B8A]'}`} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: BATCH INVENTORY MANAGEMENT */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E9E4F5] gap-2">
                <div>
                  <h3 className="font-bold text-base text-[#24203A]">Batch-Level Inventory Records</h3>
                  <p className="text-xs text-[#6B657F]">
                    Dispensary concurrency controls prevent overselling. Batches sorted FEFO (First Expiry First Out).
                  </p>
                </div>
                <button onClick={() => setBatchModalOpen(true)} className="btn-primary text-xs">
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Medicine Batch</span>
                </button>
              </div>

              {loading ? (
                <div className="text-center py-8 text-xs text-gray-500">Loading inventory records...</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-[#E9E4F5] rounded-xl overflow-hidden">
                    <thead className="bg-[#E9E4F5] text-[#24203A]">
                      <tr>
                        <th className="p-3">Medicine & Salt</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Total Qty</th>
                        <th className="p-3">Active Batches</th>
                        <th className="p-3">Selling Price</th>
                        <th className="p-3">Stock Status</th>
                        <th className="p-3">Last Updated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E9E4F5] bg-[#FAF8FE]">
                      {inventory.map((inv) => (
                        <tr key={inv._id} className="hover:bg-white transition-colors">
                          <td className="p-3 font-semibold text-[#24203A]">
                            {inv.medicine?.name}
                            <p className="text-[10px] text-gray-500 font-normal">
                              {inv.medicine?.genericName} • {inv.medicine?.strength}
                            </p>
                          </td>
                          <td className="p-3">{inv.medicine?.category}</td>
                          <td className="p-3 font-bold text-sm text-[#5B4B8A]">
                            {inv.totalAvailableQuantity} units
                          </td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded bg-white border border-[#E9E4F5] text-[11px] font-semibold text-[#5B4B8A]">
                              {inv.batchCount || 1} Batch(es)
                            </span>
                          </td>
                          <td className="p-3 font-bold text-[#2E9E6B]">₹{inv.sellingPrice}</td>
                          <td className="p-3">
                            <StatusBadge status={inv.stockStatus} />
                          </td>
                          <td className="p-3 text-[11px] text-gray-500">
                            {new Date(inv.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Inventory Distribution Chart */}
            <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
              <h3 className="font-bold text-base text-[#24203A]">Stock Health Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E9E4F5" />
                    <XAxis dataKey="name" tick={{ fill: '#24203A', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#6B657F', fontSize: 12 }} />
                    <Tooltip cursor={{ fill: '#FAF8FE' }} />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDER MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5]">
              <h3 className="font-bold text-base text-[#24203A]">Patient Orders Fulfillment</h3>
              <span className="text-xs text-[#6B657F]">{orders.length} total orders</span>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-500">No customer orders received yet.</div>
            ) : (
              <div className="space-y-4">
                {orders.map((ord) => (
                  <div key={ord._id} className="p-5 rounded-2xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#E9E4F5]">
                      <div>
                        <span className="font-bold text-sm text-[#5B4B8A]">{ord.orderNumber}</span>
                        <p className="text-xs text-[#24203A] font-semibold mt-0.5">
                          Patient: {ord.patient?.name} ({ord.deliveryAddress?.village}, {ord.deliveryAddress?.district})
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={ord.status} />
                        <span className="text-sm font-extrabold text-[#24203A]">₹{ord.totalAmount}</span>
                      </div>
                    </div>

                    <div className="text-xs text-[#24203A] space-y-1">
                      {ord.items?.map((it, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>{it.medicineName} x {it.quantity}</span>
                          <span className="font-medium">₹{it.totalPrice}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-[#E9E4F5] flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="text-[#6B657F]">
                        Delivery Partner: <strong>{ord.deliveryPartner ? 'Assigned' : 'Awaiting Assignment'}</strong>
                      </span>

                      {/* Action buttons based on lifecycle */}
                      <div className="flex items-center gap-2">
                        {ord.status === 'Submitted' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(ord._id, 'Accepted')}
                            className="px-3 py-1.5 rounded-lg bg-[#2E9E6B] text-white font-bold text-xs hover:bg-[#25855A]"
                          >
                            Accept Order & Allocate Stock
                          </button>
                        )}
                        {ord.status === 'Accepted' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(ord._id, 'Ready for Pickup')}
                            className="btn-primary text-xs py-1.5"
                          >
                            Mark Ready for Pickup
                          </button>
                        )}
                        {ord.status !== 'Delivered' && ord.status !== 'Cancelled' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(ord._id, 'Cancelled')}
                            className="px-3 py-1.5 rounded-lg bg-red-100 text-red-700 font-semibold text-xs hover:bg-red-200"
                          >
                            Reject Order
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: POINT OF SALE (POS) BILLING SYSTEM */}
        {activeTab === 'pos' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* POS Billing Terminal */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E9E4F5] p-6 shadow-soft space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-[#E9E4F5]">
                  <div>
                    <h3 className="text-base font-bold text-[#24203A] flex items-center gap-2">
                      <Receipt className="w-5 h-5 text-[#5B4B8A]" />
                      <span>Pharmacy Point of Sale (POS) Counter</span>
                    </h3>
                    <p className="text-xs text-[#6B657F]">
                      Instant in-store billing with automatic FEFO batch stock deduction and 12% GST calculation.
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#EAF8E8] text-[#2E9E6B]">
                    Terminal Active
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#24203A]">Patient / Customer Name</label>
                    <input
                      type="text"
                      value={billingForm.buyerName}
                      onChange={(e) => setBillingForm({ ...billingForm, buyerName: e.target.value })}
                      className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] text-xs text-[#24203A]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#24203A]">Customer Phone (Optional)</label>
                    <input
                      type="text"
                      value={billingForm.buyerMobile}
                      onChange={(e) => setBillingForm({ ...billingForm, buyerMobile: e.target.value })}
                      placeholder="9437198270"
                      className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] text-xs text-[#24203A]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#24203A]">Payment Method</label>
                    <select
                      value={billingForm.paymentMethod}
                      onChange={(e) => setBillingForm({ ...billingForm, paymentMethod: e.target.value })}
                      className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5] text-xs text-[#24203A]"
                    >
                      <option value="UPI">UPI (PhonePe, GPay, Paytm)</option>
                      <option value="Cash">Cash</option>
                      <option value="Card">Debit / Credit Card</option>
                    </select>
                  </div>
                </div>

                {/* Add Item row */}
                <div className="p-3 bg-[#FAF8FE] border border-[#E9E4F5] rounded-xl flex flex-wrap gap-2 items-end">
                  <div className="flex-1 min-w-[200px]">
                    <label className="text-[11px] font-bold text-[#5B4B8A]">Select Medicine</label>
                    <select
                      value={posMedId}
                      onChange={(e) => setPosMedId(e.target.value)}
                      className="w-full mt-1 p-2 rounded-lg border border-[#E9E4F5] bg-white text-xs"
                    >
                      <option value="">Choose medicine...</option>
                      {medicinesList.map((m) => (
                        <option key={m._id} value={m._id}>
                          {m.name} ({m.dosageForm}) - MRP ₹{m.standardPriceMRP}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-24">
                    <label className="text-[11px] font-bold text-[#5B4B8A]">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={posQty}
                      onChange={(e) => setPosQty(e.target.value)}
                      className="w-full mt-1 p-2 rounded-lg border border-[#E9E4F5] bg-white text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddItemToPOS}
                    className="px-4 py-2 rounded-lg bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73] transition-all flex items-center gap-1.5"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>

                {/* Items in cart */}
                {billingForm.items.length === 0 ? (
                  <div className="p-8 text-center text-xs text-gray-400 border border-dashed rounded-xl">
                    No items added yet. Select medicine above and click "Add Item".
                  </div>
                ) : (
                  <div className="border border-[#E9E4F5] rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FAF8FE] text-[#6B657F]">
                        <tr>
                          <th className="p-2.5">Medicine</th>
                          <th className="p-2.5">Qty</th>
                          <th className="p-2.5">Rate</th>
                          <th className="p-2.5">GST (12%)</th>
                          <th className="p-2.5 text-right">Line Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E9E4F5]">
                        {billingForm.items.map((it, idx) => (
                          <tr key={idx}>
                            <td className="p-2.5 font-bold text-[#24203A]">{it.medicineName}</td>
                            <td className="p-2.5">{it.quantity}</td>
                            <td className="p-2.5">₹{it.unitPrice}</td>
                            <td className="p-2.5">{it.taxPercent}%</td>
                            <td className="p-2.5 text-right font-bold text-[#2E9E6B]">
                              ₹{Math.round(it.quantity * it.unitPrice * 1.12)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="flex justify-between items-center pt-2">
                  <div className="text-xs text-[#6B657F]">
                    Total Items: <strong>{billingForm.items.length}</strong>
                  </div>
                  <button
                    onClick={handleCreatePOSInvoice}
                    disabled={billingForm.items.length === 0}
                    className="px-6 py-2.5 rounded-xl bg-[#2E9E6B] text-white text-xs font-bold hover:bg-[#25855A] transition-all shadow-sm disabled:opacity-50 flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Generate Invoice & Deduct Stock</span>
                  </button>
                </div>
              </div>

              {/* Invoices History */}
              <div className="bg-white rounded-2xl border border-[#E9E4F5] p-6 shadow-soft space-y-4">
                <h4 className="font-bold text-sm text-[#24203A] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#5B4B8A]" />
                  <span>Recent Tax Invoices</span>
                </h4>
                <div className="space-y-2 max-h-[450px] overflow-y-auto">
                  {invoices.map((inv) => (
                    <div
                      key={inv._id}
                      className="p-3 rounded-xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-1 text-xs hover:border-[#5B4B8A] transition-all"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-mono font-bold text-[#5B4B8A]">{inv.invoiceNumber}</span>
                        <span className="font-extrabold text-[#2E9E6B]">₹{inv.grandTotal}</span>
                      </div>
                      <p className="text-[#24203A] font-semibold">{inv.buyerName}</p>
                      <div className="flex justify-between items-center pt-1 text-[11px] text-[#6B657F]">
                        <span>{new Date(inv.createdAt).toLocaleDateString()}</span>
                        <button
                          onClick={() => setViewInvoice(inv)}
                          className="text-[#5B4B8A] font-bold hover:underline flex items-center gap-0.5"
                        >
                          <Printer className="w-3 h-3" />
                          <span>View Receipt</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: UNREGISTERED SHOP DISCOVERY */}
        {activeTab === 'external_search' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-[#E9E4F5] p-6 shadow-soft space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E9E4F5] gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#24203A] flex items-center gap-2">
                    <Navigation className="w-5 h-5 text-[#5B4B8A]" />
                    <span>Unregistered Shop Physical Availability Searches</span>
                  </h3>
                  <p className="text-xs text-[#6B657F]">
                    When life-saving medicine is unavailable in platform inventory, dispatch delivery partners to verify nearby local stores.
                  </p>
                </div>
                <button
                  onClick={() => setSearchTaskModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73] transition-all flex items-center gap-2 flex-shrink-0"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Assign Search Task</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {availabilityTasks.map((task) => (
                  <div
                    key={task._id}
                    className="p-5 rounded-2xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-3"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-mono text-xs font-bold text-[#5B4B8A]">{task.searchNumber}</span>
                        <h4 className="font-extrabold text-sm text-[#24203A] mt-0.5">{task.medicineName}</h4>
                      </div>
                      <StatusBadge status={task.status} />
                    </div>

                    <div className="text-xs text-[#6B657F] space-y-1">
                      <p>Assigned Partner: <strong className="text-[#24203A]">{task.deliveryPartnerUser?.name || 'Jitendra Samantaray'}</strong></p>
                      <p className="flex items-center gap-1 text-[#2E9E6B] font-semibold">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Live Location: Lat {task.deliveryPartnerLocation?.lat}, Lng {task.deliveryPartnerLocation?.lng}</span>
                      </p>
                    </div>

                    <div className="border-t border-[#E9E4F5] pt-2 space-y-1.5">
                      <p className="text-[11px] font-bold text-[#24203A]">Shops Verified by Delivery Partner:</p>
                      {task.targetShops.map((shop, sIdx) => (
                        <div key={sIdx} className="p-2 rounded-lg bg-white border border-[#E9E4F5] text-xs flex justify-between items-center">
                          <div>
                            <p className="font-bold text-[#24203A]">{shop.shopName}</p>
                            <p className="text-[10px] text-gray-500">{shop.shopAddress} {shop.notes && `• ${shop.notes}`}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            shop.status === 'Verified Available'
                              ? 'bg-[#EAF8E8] text-[#2E9E6B]'
                              : shop.status === 'Not Available'
                              ? 'bg-red-50 text-red-600'
                              : 'bg-yellow-50 text-yellow-700'
                          }`}>
                            {shop.status} {shop.availableQuantity > 0 && `(${shop.availableQuantity} units @ ₹${shop.priceReported})`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PRINTABLE POS RECEIPT MODAL */}
        {viewInvoice && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white text-[#24203A] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
              <div className="border-b pb-4 flex justify-between items-start">
                <div>
                  <h3 className="font-extrabold text-base text-[#5B4B8A]">{viewInvoice.sellerName}</h3>
                  <p className="text-[11px] text-gray-500">Drug Licence Form 20/21 • GST: {viewInvoice.sellerGst}</p>
                  <p className="text-[11px] text-gray-500">Khordha / Puri Rural Circle, Odisha</p>
                </div>
                <div className="text-right">
                  <span className="font-mono text-xs font-bold text-[#5B4B8A]">{viewInvoice.invoiceNumber}</span>
                  <p className="text-[11px] text-gray-400 mt-0.5">{new Date(viewInvoice.createdAt).toLocaleString()}</p>
                </div>
              </div>

              <div className="text-xs space-y-1">
                <p><strong>Customer:</strong> {viewInvoice.buyerName} {viewInvoice.buyerMobile && `(${viewInvoice.buyerMobile})`}</p>
                <p><strong>Payment Method:</strong> {viewInvoice.paymentMethod} (Status: {viewInvoice.paymentStatus})</p>
              </div>

              <table className="w-full text-xs text-left border-t border-b py-2">
                <thead>
                  <tr className="text-gray-500">
                    <th className="py-1">Item</th>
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
                  <span>Print Receipt</span>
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

        {/* ASSIGN SEARCH TASK MODAL */}
        {searchTaskModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-[#E9E4F5] shadow-card">
              <h3 className="text-base font-bold text-[#24203A]">Assign Unregistered Shop Physical Check</h3>
              <form onSubmit={handleCreateSearchTask} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-[#24203A]">Medicine Name</label>
                  <input
                    type="text"
                    value={searchTaskForm.medicineName}
                    onChange={(e) => setSearchTaskForm({ ...searchTaskForm, medicineName: e.target.value })}
                    className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5]"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#24203A]">Quantity to Check</label>
                  <input
                    type="number"
                    value={searchTaskForm.requiredQuantity}
                    onChange={(e) => setSearchTaskForm({ ...searchTaskForm, requiredQuantity: e.target.value })}
                    className="w-full mt-1 p-2 rounded-xl border border-[#E9E4F5]"
                    required
                  />
                </div>
                <p className="text-[11px] text-[#6B657F]">
                  Task will be distributed to nearby active delivery partner (Jitendra Samantaray) with 3 local unregistered stores to check.
                </p>
                <div className="flex justify-end gap-2 pt-2 border-t">
                  <button
                    type="button"
                    onClick={() => setSearchTaskModalOpen(false)}
                    className="px-4 py-2 text-gray-500 font-semibold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-[#5B4B8A] text-white font-bold">
                    Dispatch Task
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: DOCTOR STRUCTURED INQUIRIES (Innovation 2 & 3) */}
        {activeTab === 'requests' && (
          <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5]">
              <div>
                <h3 className="font-bold text-base text-[#24203A]">
                  Doctor & Patient Medicine Inquiries
                </h3>
                <p className="text-xs text-[#6B657F]">
                  Confirm stock directly with rural medical doctors to save patient travel time.
                </p>
              </div>
            </div>

            {requests.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-500">No pending medicine requests.</div>
            ) : (
              <div className="space-y-4">
                {requests.map((req) => (
                  <div key={req._id} className="p-5 rounded-2xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-bold text-xs text-[#5B4B8A]">{req.requestNumber}</span>
                        <h4 className="font-bold text-sm text-[#24203A] mt-0.5">
                          {req.medicineName} (Need {req.requiredQuantity} units)
                        </h4>
                        <p className="text-xs text-[#6B657F]">
                          From: <strong>{req.requester?.name}</strong> ({req.requesterRole}) • {req.patientLocation?.village}
                        </p>
                        {req.notes && (
                          <p className="text-xs text-[#24203A] italic bg-white p-2 rounded-lg mt-1 border border-[#E9E4F5]">
                            "{req.notes}"
                          </p>
                        )}
                      </div>
                      <StatusBadge status={req.status} />
                    </div>

                    <div className="pt-2 border-t border-[#E9E4F5] flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-gray-500">Respond with availability:</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleRespondToRequest(req._id, 'Available', req.requiredQuantity, 85)}
                          className="px-3 py-1.5 rounded-lg bg-[#2E9E6B] text-white font-bold text-xs hover:bg-[#25855A]"
                        >
                          Confirm Available
                        </button>
                        <button
                          onClick={() => handleRespondToRequest(req._id, 'Out of Stock', 0, 0)}
                          className="px-3 py-1.5 rounded-lg bg-red-100 text-red-700 font-semibold text-xs hover:bg-red-200"
                        >
                          Out of Stock
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: WHOLESALE SUPPLIES (Phase 5) */}
        {activeTab === 'suppliers' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5]">
                <div>
                  <h3 className="font-bold text-base text-[#24203A]">Wholesale Replenishment Orders</h3>
                  <p className="text-xs text-[#6B657F]">
                    Order medicine batches in bulk directly from verified pharmaceutical distributors in Odisha.
                  </p>
                </div>
                <button onClick={() => setRestockModalOpen(true)} className="btn-accent text-xs">
                  <PlusCircle className="w-4 h-4" />
                  <span>New Wholesale Restock Order</span>
                </button>
              </div>

              {stockRequests.length === 0 ? (
                <div className="text-center py-8 text-xs text-gray-500">
                  No replenishment orders placed yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {stockRequests.map((stk) => (
                    <div key={stk._id} className="p-4 rounded-xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-xs text-[#5B4B8A]">{stk.requestNumber}</span>
                          <h4 className="font-bold text-sm text-[#24203A]">
                            Supplier: {stk.supplier?.companyName}
                          </h4>
                        </div>
                        <StatusBadge status={stk.status} />
                      </div>

                      <div className="text-xs text-[#6B657F]">
                        {stk.items?.map((it, i) => (
                          <span key={i}>
                            {it.medicineName} x {it.requestedQuantity} units (@ ₹{it.wholesaleUnitPrice})
                          </span>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-[#E9E4F5] flex items-center justify-between text-xs">
                        <span className="font-extrabold text-[#24203A]">Total Amount: ₹{stk.totalAmount}</span>
                        {stk.status === 'Dispatched' && (
                          <button
                            onClick={() => handleConfirmStockDelivery(stk._id)}
                            className="px-3 py-1.5 rounded-lg bg-[#2E9E6B] text-white font-bold hover:bg-[#25855A] flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Confirm Receipt & Auto-Create Batches</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: AI MEDICINE DEMAND FORECASTING (Innovation 4) */}
        {activeTab === 'ai' && (
          <div className="bg-white p-6 rounded-2xl border-2 border-[#5B4B8A] shadow-card space-y-6">
            <div>
              <span className="text-xs font-bold text-[#E9E4F5] bg-[#5B4B8A] px-2.5 py-1 rounded-full uppercase tracking-wider">
                Innovation 4: Python FastAPI ML Microservice
              </span>
              <h3 className="text-xl font-extrabold text-[#24203A] mt-2">
                Predictive Medicine Demand & Stockout Prevention
              </h3>
              <p className="text-xs text-[#6B657F]">
                Machine learning model trained on seasonal epidemiology, historical dispensing rates, and regional disease trends.
              </p>
            </div>

            <form onSubmit={handleRunAiPrediction} className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[#24203A] mb-1">Target Medicine</label>
                <select
                  value={aiMedName}
                  onChange={(e) => setAiMedName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A]"
                >
                  <option value="Paracetamol 650mg">Paracetamol 650mg</option>
                  <option value="Amoxicillin 500mg">Amoxicillin 500mg</option>
                  <option value="Artesunate + Lumefantrine (ACT)">Artesunate + Lumefantrine (ACT)</option>
                  <option value="Oral Rehydration Salts (ORS)">Oral Rehydration Salts (ORS)</option>
                  <option value="Metformin 500mg SR">Metformin 500mg SR</option>
                  <option value="Salbutamol Inhaler 100mcg">Salbutamol Inhaler 100mcg</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#24203A] mb-1">Current Stock (units)</label>
                <input
                  type="number"
                  value={aiCurrentStock}
                  onChange={(e) => setAiCurrentStock(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#24203A] mb-1">Past 30-Day Dispensed</label>
                <input
                  type="number"
                  value={aiPastDispensed}
                  onChange={(e) => setAiPastDispensed(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#24203A] mb-1">Season</label>
                <select
                  value={aiSeason}
                  onChange={(e) => setAiSeason(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                >
                  <option value="Monsoon">Monsoon (High malaria & waterborne risk)</option>
                  <option value="Winter">Winter (High respiratory & asthma risk)</option>
                  <option value="Summer">Summer (High gastrointestinal risk)</option>
                </select>
              </div>

              <div className="sm:col-span-4 flex justify-end">
                <button type="submit" disabled={predicting} className="btn-accent text-xs">
                  <Cpu className="w-4 h-4" />
                  <span>{predicting ? 'Running Random Forest Model...' : 'Run Demand Forecast'}</span>
                </button>
              </div>
            </form>

            {/* Prediction Output Card */}
            {aiPrediction && (
              <div className="p-6 bg-[#FAF8FE] border border-[#9C8FC7] rounded-2xl space-y-4 animate-scale-up">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-base text-[#5B4B8A]">
                    Forecast Results for {aiPrediction.medicine_name}
                  </h4>
                  <StatusBadge status={aiPrediction.shortage_risk === 'Critical' || aiPrediction.shortage_risk === 'High' ? 'Out of Stock' : 'In Stock'} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                  <div className="p-3 bg-white rounded-xl border border-[#E9E4F5]">
                    <span className="text-gray-500">Predicted Demand (Next Month)</span>
                    <p className="text-xl font-extrabold text-[#5B4B8A] mt-1">
                      {aiPrediction.predicted_demand_next_month} units
                    </p>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#E9E4F5]">
                    <span className="text-gray-500">Stockout Risk Level</span>
                    <p className="text-xl font-extrabold text-[#C9402F] mt-1">
                      {aiPrediction.shortage_risk}
                    </p>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#E9E4F5]">
                    <span className="text-gray-500">Suggested Replenishment</span>
                    <p className="text-xl font-extrabold text-[#2E9E6B] mt-1">
                      +{aiPrediction.suggested_replenishment_quantity} units
                    </p>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#E9E4F5]">
                    <span className="text-gray-500">Model Confidence</span>
                    <p className="text-xl font-extrabold text-[#5B4B8A] mt-1">
                      {Math.round(aiPrediction.confidence_score * 100)}%
                    </p>
                  </div>
                </div>

                <p className="text-[11px] text-[#6B657F] italic border-t border-[#E9E4F5] pt-2">
                  {aiPrediction.advisory_disclaimer}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Add Batch Modal */}
        {batchModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-dropdown border border-[#E9E4F5]">
              <div className="flex items-center justify-between pb-2 border-b border-[#E9E4F5]">
                <h3 className="font-bold text-base text-[#24203A] flex items-center gap-1.5">
                  <Package className="w-5 h-5 text-[#5B4B8A]" />
                  <span>Add Medicine Batch</span>
                </h3>
                <button onClick={() => setBatchModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
              </div>

              <form onSubmit={handleAddBatchSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Select Medicine</label>
                  <select
                    value={batchForm.medicineId}
                    onChange={(e) => setBatchForm({ ...batchForm, medicineId: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A]"
                  >
                    {medicinesList.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name} ({m.genericName})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#24203A] mb-1">Batch Number</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. BAT-2026-91"
                      value={batchForm.batchNumber}
                      onChange={(e) => setBatchForm({ ...batchForm, batchNumber: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#24203A] mb-1">Expiry Date</label>
                    <input
                      type="date"
                      required
                      value={batchForm.expiryDate}
                      onChange={(e) => setBatchForm({ ...batchForm, expiryDate: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-[#24203A] mb-1">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={batchForm.quantity}
                      onChange={(e) => setBatchForm({ ...batchForm, quantity: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#24203A] mb-1">Purchase Price</label>
                    <input
                      type="number"
                      value={batchForm.purchasePrice}
                      onChange={(e) => setBatchForm({ ...batchForm, purchasePrice: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#24203A] mb-1">Selling Price</label>
                    <input
                      type="number"
                      value={batchForm.sellingPrice}
                      onChange={(e) => setBatchForm({ ...batchForm, sellingPrice: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E9E4F5]">
                  <button type="button" onClick={() => setBatchModalOpen(false)} className="px-4 py-2 rounded-xl text-gray-600 font-semibold">
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary text-xs">
                    <span>Add to Inventory</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Prescription QR Verification Modal */}
        {qrModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-dropdown border border-[#E9E4F5]">
              <div className="flex items-center justify-between pb-2 border-b border-[#E9E4F5]">
                <h3 className="font-bold text-base text-[#24203A] flex items-center gap-1.5">
                  <QrCode className="w-5 h-5 text-[#5B4B8A]" />
                  <span>Verify Prescription QR Authenticity</span>
                </h3>
                <button onClick={() => setQrModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
              </div>

              <form onSubmit={handleVerifyQR} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Scan or Paste Prescription ID</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. RX-DEMO-PIPI-01"
                    value={qrInput}
                    onChange={(e) => setQrInput(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                  />
                </div>
                <button type="submit" className="w-full btn-primary text-xs">
                  Validate Authenticity
                </button>
              </form>

              {verifiedRxResult && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-green-700 font-bold">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Prescription Verified Authentic</span>
                  </div>
                  <p>Patient: <strong>{verifiedRxResult.patientDetails?.name}</strong></p>
                  <p>Doctor: <strong>Dr. {verifiedRxResult.doctor?.qualification}</strong> (Reg: {verifiedRxResult.doctor?.registrationNumber})</p>
                  <p>Diagnosis: {verifiedRxResult.diagnosis}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Restock Order Modal */}
        {restockModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-dropdown border border-[#E9E4F5]">
              <div className="flex items-center justify-between pb-2 border-b border-[#E9E4F5]">
                <h3 className="font-bold text-base text-[#24203A]">Place Wholesale Stock Order</h3>
                <button onClick={() => setRestockModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
              </div>

              <form onSubmit={handleRestockSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Wholesale Supplier</label>
                  <select
                    value={selectedSupplierId}
                    onChange={(e) => setSelectedSupplierId(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                  >
                    {suppliers.map((s) => (
                      <option key={s._id} value={s._id}>{s.companyName}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Select Medicine</label>
                  <select
                    value={restockMedId}
                    onChange={(e) => setRestockMedId(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                  >
                    {medicinesList.map((m) => (
                      <option key={m._id} value={m._id}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Restock Quantity (units)</label>
                  <input
                    type="number"
                    min="10"
                    value={restockQty}
                    onChange={(e) => setRestockQty(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E9E4F5]">
                  <button type="button" onClick={() => setRestockModalOpen(false)} className="px-4 py-2 rounded-xl text-gray-600 font-semibold">
                    Cancel
                  </button>
                  <button type="submit" className="btn-accent text-xs">
                    Place Wholesale Order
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

export default PharmacyDashboard;
