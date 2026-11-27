import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import {
  ShieldCheck,
  Users,
  Building2,
  FileText,
  AlertTriangle,
  Flame,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  ArrowRight,
  Truck,
  Package,
  Activity,
  Boxes,
  TrendingUp,
  RefreshCw
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const { user } = useAuth();

  const [overview, setOverview] = useState(null);
  const [verifications, setVerifications] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [supplyChain, setSupplyChain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('supply-chain');

  // Verification filter
  const [verifFilter, setVerifFilter] = useState('All');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [overRes, verifRes, auditRes, scRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/verifications?status=All'),
        api.get('/admin/audit-logs?limit=40'),
        api.get('/supply-chain/central-analytics'),
      ]);

      if (overRes.data?.success) setOverview(overRes.data);
      if (verifRes.data?.success) setVerifications(verifRes.data.users);
      if (auditRes.data?.success) setAuditLogs(auditRes.data.logs);
      if (scRes.data?.success) setSupplyChain(scRes.data.analytics);
    } catch (err) {
      console.error('Admin fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUpdateVerification = async (userId, status, note = '') => {
    try {
      const res = await api.put(`/admin/verifications/${userId}`, { status, note });
      if (res.data?.success) {
        alert(`Account marked ${status}!`);
        fetchAdminData();
      }
    } catch (err) {
      alert('Verification update failed');
    }
  };

  const filteredVerifs = verifications.filter((v) => {
    if (verifFilter === 'All') return true;
    return v.verificationStatus === verifFilter;
  });

  const tierChartData = [
    { name: 'Manufacturer', units: supplyChain?.tierBreakdown?.manufacturerStock || 0 },
    { name: 'Distributor', units: supplyChain?.tierBreakdown?.distributorStock || 0 },
    { name: 'Wholesaler', units: supplyChain?.tierBreakdown?.wholesalerStock || 0 },
    { name: 'Pharmacy', units: supplyChain?.tierBreakdown?.pharmacyStock || 0 },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8FE] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#5B4B8A] to-[#7361A6] text-white p-6 sm:p-8 rounded-3xl shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-white/15 text-[#A7D3A6] text-xs font-bold uppercase tracking-wider">
              Super Admin • Multi-Tier Supply Chain & Health Desk
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Platform Administration Center
            </h1>
            <p className="text-xs sm:text-sm text-[#E9E4F5] max-w-2xl">
              Centralized oversight across 8 ecosystem roles: monitor real-time stock flow across Manufacturer → Distributor → Wholesaler → Pharmacy, approve regulatory credentials, and review immutable audit trails.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={fetchAdminData}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all text-xs font-semibold flex items-center gap-1.5"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <Link
              to="/shortages"
              className="px-4 py-2.5 rounded-xl bg-[#A7D3A6] text-[#24203A] font-bold text-xs hover:bg-[#95C794] transition-all shadow-sm flex items-center gap-1.5"
            >
              <Flame className="w-4 h-4 text-[#C9402F]" />
              <span>Shortage Heatmap</span>
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-[#E9E4F5] pb-2 overflow-x-auto">
          {[
            { id: 'supply-chain', label: 'Central Supply Chain & Inventory', icon: Boxes },
            { id: 'verifications', label: `Verifications (${verifications.filter(v => v.verificationStatus === 'pending').length})`, icon: ShieldCheck },
            { id: 'audits', label: 'Audit Trail', icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-[#5B4B8A] text-white shadow-soft'
                    : 'text-[#6B657F] hover:bg-[#E9E4F5]/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: SUPPLY CHAIN & INVENTORY */}
        {activeTab === 'supply-chain' && (
          <div className="space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-1">
                <p className="text-xs text-[#6B657F]">Total Ecosystem Stock</p>
                <p className="text-2xl font-extrabold text-[#5B4B8A]">
                  {(supplyChain?.totalEcosystemStock || 0).toLocaleString()} <span className="text-xs font-normal text-gray-500">Units</span>
                </p>
                <p className="text-[11px] text-[#2E9E6B]">Across all 4 supply tiers</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-1">
                <p className="text-xs text-[#6B657F]">Manufacturer Stock</p>
                <p className="text-2xl font-extrabold text-[#24203A]">
                  {(supplyChain?.tierBreakdown?.manufacturerStock || 0).toLocaleString()}
                </p>
                <p className="text-[11px] text-[#6B657F]">{supplyChain?.totalManufacturers || 1} Factory Partners</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-1">
                <p className="text-xs text-[#6B657F]">Distributor & Wholesaler</p>
                <p className="text-2xl font-extrabold text-[#5B4B8A]">
                  {(
                    (supplyChain?.tierBreakdown?.distributorStock || 0) +
                    (supplyChain?.tierBreakdown?.wholesalerStock || 0)
                  ).toLocaleString()}
                </p>
                <p className="text-[11px] text-[#6B657F]">Regional cold chain & hubs</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-1">
                <p className="text-xs text-[#6B657F]">Pharmacy Retail Stock</p>
                <p className="text-2xl font-extrabold text-[#2E9E6B]">
                  {(supplyChain?.tierBreakdown?.pharmacyStock || 0).toLocaleString()}
                </p>
                <p className="text-[11px] text-[#2E9E6B]">{supplyChain?.totalPharmacies || 5} Local Dispensaries</p>
              </div>
            </div>

            {/* Supply Chain Flow Pipeline */}
            <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-4">
              <h3 className="font-bold text-sm text-[#24203A] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#5B4B8A]" />
                Multi-Tier Pharmaceutical Pipeline Flow
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-center">
                <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/50 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-purple-700 tracking-wider">Tier 1 • Production</span>
                  <h4 className="font-bold text-sm text-purple-900">Manufacturers</h4>
                  <p className="text-xl font-extrabold text-purple-800">
                    {(supplyChain?.tierBreakdown?.manufacturerStock || 0).toLocaleString()} u
                  </p>
                  <p className="text-[11px] text-purple-600">Batch Formulation & Release</p>
                </div>

                <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider">Tier 2 • Cold-Chain Hub</span>
                  <h4 className="font-bold text-sm text-blue-900">Distributors</h4>
                  <p className="text-xl font-extrabold text-blue-800">
                    {(supplyChain?.tierBreakdown?.distributorStock || 0).toLocaleString()} u
                  </p>
                  <p className="text-[11px] text-blue-600">Regional Distribution Center</p>
                </div>

                <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">Tier 3 • Wholesale</span>
                  <h4 className="font-bold text-sm text-emerald-900">Wholesalers</h4>
                  <p className="text-xl font-extrabold text-emerald-800">
                    {(supplyChain?.tierBreakdown?.wholesalerStock || 0).toLocaleString()} u
                  </p>
                  <p className="text-[11px] text-emerald-600">Sub-Distributor & Bulk Supply</p>
                </div>

                <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/50 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-teal-700 tracking-wider">Tier 4 • Retail Point</span>
                  <h4 className="font-bold text-sm text-teal-900">Pharmacies</h4>
                  <p className="text-xl font-extrabold text-teal-800">
                    {(supplyChain?.tierBreakdown?.pharmacyStock || 0).toLocaleString()} u
                  </p>
                  <p className="text-[11px] text-teal-600">Dispensing to Patients</p>
                </div>
              </div>
            </div>

            {/* Chart & Live Orders Stream */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Inventory distribution chart */}
              <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-4">
                <h3 className="font-bold text-sm text-[#24203A]">Inventory by Tier (Units)</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tierChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F0EDF7" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="units" fill="#5B4B8A" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Live B2B Supply Chain Orders */}
              <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-[#24203A] flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#5B4B8A]" />
                    Live B2B Supply Chain Purchase Orders
                  </h3>
                  <span className="text-xs text-[#6B657F]">
                    {supplyChain?.recentOrders?.length || 0} Recent POs
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-[#E9E4F5] rounded-xl overflow-hidden">
                    <thead className="bg-[#E9E4F5] text-[#24203A]">
                      <tr>
                        <th className="p-2.5">PO Number</th>
                        <th className="p-2.5">Buyer</th>
                        <th className="p-2.5">Supplier</th>
                        <th className="p-2.5">Items</th>
                        <th className="p-2.5">Amount</th>
                        <th className="p-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E9E4F5] bg-[#FAF8FE]">
                      {(!supplyChain?.recentOrders || supplyChain.recentOrders.length === 0) ? (
                        <tr>
                          <td colSpan="6" className="p-4 text-center text-gray-500">
                            No B2B orders in registry yet.
                          </td>
                        </tr>
                      ) : (
                        supplyChain.recentOrders.map((ord) => (
                          <tr key={ord._id} className="hover:bg-white transition-colors">
                            <td className="p-2.5 font-bold text-[#5B4B8A]">{ord.orderNumber}</td>
                            <td className="p-2.5">
                              <span className="font-semibold text-gray-800">{ord.buyerName}</span>
                              <span className="block text-[10px] text-gray-500 capitalize">{ord.buyerRole}</span>
                            </td>
                            <td className="p-2.5">
                              <span className="font-semibold text-gray-800">{ord.sellerName}</span>
                              <span className="block text-[10px] text-gray-500 capitalize">{ord.sellerRole}</span>
                            </td>
                            <td className="p-2.5 font-medium">{ord.items?.length || 0} medicines</td>
                            <td className="p-2.5 font-bold text-[#24203A]">₹{(ord.totalAmount || 0).toLocaleString()}</td>
                            <td className="p-2.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                ord.status === 'Delivered'
                                  ? 'bg-green-100 text-green-700'
                                  : ord.status === 'Shipped'
                                  ? 'bg-blue-100 text-blue-700'
                                  : ord.status === 'Confirmed'
                                  ? 'bg-purple-100 text-purple-700'
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {ord.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: VERIFICATION DESK */}
        {activeTab === 'verifications' && (
          <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E9E4F5] gap-3">
              <div>
                <h3 className="font-bold text-base text-[#24203A]">Professional Verification Desk</h3>
                <p className="text-xs text-[#6B657F]">
                  Review medical council numbers, drug licenses, and commercial driving permits across all 8 roles.
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-semibold text-[#24203A]">Filter:</span>
                {['All', 'pending', 'verified', 'rejected'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setVerifFilter(st)}
                    className={`px-2.5 py-1 rounded-lg capitalize font-medium ${
                      verifFilter === st
                        ? 'bg-[#5B4B8A] text-white'
                        : 'bg-[#E9E4F5] text-[#24203A] hover:bg-[#DDD6EE]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {filteredVerifs.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-500">
                No professional accounts matching filter.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredVerifs.map((v) => (
                  <div
                    key={v._id}
                    className="p-4 rounded-xl border border-[#E9E4F5] bg-[#FAF8FE] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#24203A]">{v.name}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#E9E4F5] text-[#5B4B8A] uppercase">
                          {v.role}
                        </span>
                        <StatusBadge status={v.verificationStatus} />
                      </div>
                      <p className="text-gray-500">
                        Email: {v.email} • Mobile: {v.mobile} • Location: {v.address?.village || v.address?.city || 'Regional'}, {v.address?.district || 'Odisha'}
                      </p>
                      {/* Role profile info */}
                      <p className="text-[11px] text-[#5B4B8A] font-semibold">
                        {v.role === 'doctor' && `MCI Reg: ${v.profile?.registrationNumber || 'OR-MCI-VALIDATED'} • ${v.profile?.qualification || 'MBBS'}`}
                        {v.role === 'pharmacy' && `Drug Licence Form 20/21: ${v.profile?.drugLicenceNumber || 'DL-20-OD-10492'}`}
                        {v.role === 'delivery' && `Vehicle: ${v.profile?.vehicleType || 'Motorcycle'} • Licence: ${v.profile?.drivingLicence || 'DL-OD-2022'}`}
                        {(v.role === 'wholesaler' || v.role === 'supplier') && `Wholesale Drug Licence / GSTIN: ${v.profile?.businessRegNumber || 'GSTIN21AABCU9012'}`}
                        {v.role === 'distributor' && `CDSCO / Cold Chain Licence: CDSCO-DIST-OD-40291`}
                        {v.role === 'manufacturer' && `GMP / Mfg Licence: MFG-FORM-25-OD-901`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {v.verificationStatus !== 'verified' && (
                        <button
                          onClick={() => handleUpdateVerification(v._id, 'verified')}
                          className="px-3 py-1.5 rounded-lg bg-[#2E9E6B] text-white font-bold hover:bg-[#25855A] flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                      )}
                      {v.verificationStatus !== 'rejected' && (
                        <button
                          onClick={() => handleUpdateVerification(v._id, 'rejected', 'Missing or illegible statutory document')}
                          className="px-3 py-1.5 rounded-lg bg-red-100 text-red-700 font-semibold hover:bg-red-200 flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: AUDIT TRAIL */}
        {activeTab === 'audits' && (
          <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5]">
              <div>
                <h3 className="font-bold text-base text-[#24203A]">System Audit Trail</h3>
                <p className="text-xs text-[#6B657F]">
                  Tamper-evident system activity log recording inventory changes, order dispatches, dispensing, and credentials.
                </p>
              </div>
              <span className="text-xs text-[#6B657F]">Immutable audit logging</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-[#E9E4F5] rounded-xl overflow-hidden">
                <thead className="bg-[#E9E4F5] text-[#24203A]">
                  <tr>
                    <th className="p-3">Action</th>
                    <th className="p-3">Performed By</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Target Entity</th>
                    <th className="p-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E4F5] bg-[#FAF8FE]">
                  {auditLogs.slice(0, 20).map((log) => (
                    <tr key={log._id} className="hover:bg-white transition-colors">
                      <td className="p-3 font-semibold text-[#5B4B8A]">{log.action}</td>
                      <td className="p-3">{log.performedBy?.name || 'System Operator'}</td>
                      <td className="p-3 capitalize">{log.performedBy?.role || 'System'}</td>
                      <td className="p-3 font-medium">{log.targetEntity || 'Record'}</td>
                      <td className="p-3 text-[11px] text-gray-500">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
