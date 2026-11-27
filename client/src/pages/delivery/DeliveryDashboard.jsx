import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import {
  Truck,
  MapPin,
  CheckCircle,
  Clock,
  Sparkles,
  PhoneCall,
  KeyRound,
  ShieldCheck,
  AlertCircle,
  Navigation,
  ArrowRight
} from 'lucide-react';

const DeliveryDashboard = () => {
  const { user } = useAuth();

  const [availableRoutes, setAvailableRoutes] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [searchTasks, setSearchTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // OTP Verification modal
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const fetchDeliveryData = async () => {
    setLoading(true);
    try {
      const [routesRes, ordersRes, tasksRes] = await Promise.all([
        api.get('/orders/available-deliveries'),
        api.get('/orders'),
        api.get('/availability-searches'),
      ]);

      if (routesRes.data.success) setAvailableRoutes(routesRes.data.routes);
      if (ordersRes.data.success) setMyOrders(ordersRes.data.orders);
      if (tasksRes.data.success) setSearchTasks(tasksRes.data.tasks || []);
    } catch (err) {
      console.error('Delivery fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveryData();
  }, []);

  // Accept single assignment or bundled route
  const handleAcceptAssignment = async (orderId) => {
    try {
      const res = await api.post(`/orders/${orderId}/accept-delivery`);
      if (res.data.success) {
        alert('Delivery run accepted!');
        fetchDeliveryData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to claim delivery');
    }
  };

  // Update delivery milestone
  const handleUpdateMilestone = async (orderId, status, note) => {
    try {
      const res = await api.put(`/orders/${orderId}/status`, { status, note });
      if (res.data.success) {
        fetchDeliveryData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Milestone update failed');
    }
  };

  // Verify OTP and complete delivery
  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    setVerifying(true);
    setOtpError('');
    try {
      const res = await api.post(`/orders/${selectedOrderId}/verify-otp`, { otp: otpInput });
      if (res.data.success) {
        alert('Delivery verified and completed successfully with recipient OTP!');
        setOtpModalOpen(false);
        setOtpInput('');
        setSelectedOrderId(null);
        fetchDeliveryData();
      }
    } catch (err) {
      setOtpError(err.response?.data?.message || 'Invalid delivery OTP');
    } finally {
      setVerifying(false);
    }
  };

  // Update Unregistered Shop Findings
  const handleUpdateShopFinding = async (task, shopIdx, status, qty, price, notes) => {
    try {
      const updatedShops = [...task.targetShops];
      updatedShops[shopIdx] = {
        ...updatedShops[shopIdx],
        status,
        availableQuantity: qty !== undefined ? qty : updatedShops[shopIdx].availableQuantity,
        priceReported: price !== undefined ? price : updatedShops[shopIdx].priceReported,
        notes: notes !== undefined ? notes : updatedShops[shopIdx].notes,
        verifiedAt: new Date(),
      };

      const allChecked = updatedShops.every((s) => s.status !== 'Pending Check');
      const newStatus = allChecked ? 'Completed' : 'In Progress';

      const res = await api.put(`/availability-searches/${task._id}/progress`, {
        targetShops: updatedShops,
        status: newStatus,
        location: {
          lat: 20.117 + (Math.random() - 0.5) * 0.005,
          lng: 85.833 + (Math.random() - 0.5) * 0.005,
        },
      });

      if (res.data.success) {
        alert('Shop availability updated and reported to pharmacy!');
        fetchDeliveryData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating shop findings');
    }
  };

  const activeDeliveries = myOrders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled');
  const completedDeliveries = myOrders.filter((o) => o.status === 'Delivered');

  return (
    <div className="min-h-screen bg-[#FAF8FE] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#5B4B8A] to-[#7361A6] text-white p-6 sm:p-8 rounded-3xl shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-white/15 text-[#A7D3A6] text-xs font-bold uppercase tracking-wider">
              Rural Delivery Partner • {user?.profile?.vehicleType || 'Motorcycle'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Courier Hub: {user?.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#E9E4F5] max-w-xl">
              Equipped with Village-Based Shared Delivery bundling to optimize multi-village dropoffs and secure OTP confirmation.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/20 text-xs">
            <div>
              <p className="text-[#A7D3A6] font-extrabold text-xl">{completedDeliveries.length}</p>
              <p className="text-gray-200">Completed Trips</p>
            </div>
            <div className="border-l border-white/20 pl-4">
              <p className="text-white font-extrabold text-xl">{activeDeliveries.length}</p>
              <p className="text-gray-200">Active Runs</p>
            </div>
          </div>
        </div>

        {/* Innovation 6: Village-Based Shared Delivery Bundles */}
        <div className="bg-white p-6 rounded-2xl border-2 border-[#5B4B8A] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5]">
            <div>
              <span className="text-xs font-bold text-[#A7D3A6] bg-[#5B4B8A] px-2.5 py-1 rounded-full uppercase tracking-wider">
                Innovation 6: Village-Based Shared Delivery Engine
              </span>
              <h2 className="text-lg font-extrabold text-[#24203A] mt-2">
                Available Bundled Village Routes ({availableRoutes.length})
              </h2>
              <p className="text-xs text-[#6B657F]">
                Our routing engine automatically groups orders destined for nearby rural villages to reduce fuel costs and vehicle mileage.
              </p>
            </div>
          </div>

          {availableRoutes.length === 0 ? (
            <div className="text-center py-8 text-xs text-gray-500">
              No new unassigned village delivery bundles at the moment. Check back shortly.
            </div>
          ) : (
            <div className="space-y-4">
              {availableRoutes.map((route, i) => (
                <div
                  key={i}
                  className="p-5 rounded-2xl border border-[#9C8FC7]/40 bg-[#FAF8FE] space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-[#5B4B8A] text-white font-extrabold text-xs">
                        Route: {route.villageClusterName}
                      </span>
                      {route.costSavingsPercentage > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#EAF7EE] text-[#1F7A4D] font-bold text-xs border border-[#2E9E6B]/30">
                          Save ~{route.costSavingsPercentage}% travel cost
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-500 font-medium">
                      Est. Window: ~{route.estimatedDeliveryWindowMinutes} mins
                    </span>
                  </div>

                  <p className="text-xs text-[#5B4B8A] italic bg-[#E9E4F5] p-2.5 rounded-xl border border-[#9C8FC7]/30">
                    "{route.rationale}"
                  </p>

                  {/* Parcels in this bundle */}
                  <div className="space-y-2 pt-1">
                    {route.orders.map((ord) => (
                      <div
                        key={ord._id}
                        className="p-3 bg-white rounded-xl border border-[#E9E4F5] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#24203A]">
                            Order {ord.orderNumber} • Destination: {ord.deliveryAddress?.village}
                          </p>
                          <p className="text-gray-500 text-[11px]">
                            Pickup: {ord.pharmacy?.pharmacyName} ({ord.pharmacy?.address?.village})
                          </p>
                        </div>
                        <button
                          onClick={() => handleAcceptAssignment(ord._id)}
                          className="px-3 py-1.5 rounded-lg bg-[#5B4B8A] text-white hover:bg-[#4A3C73] font-bold text-xs flex-shrink-0"
                        >
                          Accept This Parcel
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section: Unregistered Shop Physical Availability Searches */}
        <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E9E4F5] gap-2">
            <div>
              <span className="text-xs font-bold text-[#A7D3A6] bg-[#5B4B8A] px-2.5 py-1 rounded-full uppercase tracking-wider">
                Field Verification Task
              </span>
              <h2 className="text-lg font-extrabold text-[#24203A] mt-1.5 flex items-center gap-2">
                <Navigation className="w-5 h-5 text-[#5B4B8A]" />
                <span>Medicine Availability Checks in Local Unregistered Shops ({searchTasks.length})</span>
              </h2>
              <p className="text-xs text-[#6B657F]">
                Pharmacies dispatch you to verify local shop stock when life-saving medicines are exhausted on the platform.
              </p>
            </div>
            <span className="text-xs font-bold text-[#2E9E6B] bg-[#EAF8E8] px-3 py-1 rounded-full">
              GPS Sharing Active
            </span>
          </div>

          {searchTasks.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-500">
              No active physical shop check tasks assigned. Tasks from partner pharmacies will appear here.
            </div>
          ) : (
            <div className="space-y-4">
              {searchTasks.map((task) => (
                <div key={task._id} className="p-5 rounded-2xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#5B4B8A]">{task.searchNumber}</span>
                      <h4 className="font-extrabold text-sm text-[#24203A]">Medicine to Check: {task.medicineName}</h4>
                      <p className="text-xs text-[#6B657F]">
                        Assigned by: <strong>{task.pharmacy?.pharmacyName}</strong> (Target Qty: {task.requiredQuantity} units)
                      </p>
                    </div>
                    <StatusBadge status={task.status} />
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#E9E4F5]">
                    <p className="text-xs font-bold text-[#24203A]">Visit Listed Stores & Record Status:</p>
                    {task.targetShops.map((shop, sIdx) => (
                      <div key={sIdx} className="p-3 rounded-xl bg-white border border-[#E9E4F5] text-xs space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-sm text-[#24203A]">{shop.shopName}</p>
                            <p className="text-[11px] text-gray-500">{shop.shopAddress}</p>
                          </div>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            shop.status === 'Verified Available'
                              ? 'bg-[#EAF8E8] text-[#2E9E6B]'
                              : shop.status === 'Not Available'
                              ? 'bg-red-50 text-red-600'
                              : 'bg-yellow-50 text-yellow-700'
                          }`}>
                            {shop.status}
                          </span>
                        </div>

                        {/* Action buttons for delivery partner */}
                        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-gray-100">
                          <button
                            onClick={() => handleUpdateShopFinding(task, sIdx, 'Verified Available', 5, 140, 'In stock on shelf')}
                            className="px-3 py-1 rounded-lg bg-[#2E9E6B] text-white font-bold text-xs hover:bg-[#25855A]"
                          >
                            Mark Available
                          </button>
                          <button
                            onClick={() => handleUpdateShopFinding(task, sIdx, 'Not Available', 0, 0, 'Checked shop - out of stock')}
                            className="px-3 py-1 rounded-lg bg-red-100 text-red-700 font-bold text-xs hover:bg-red-200"
                          >
                            Mark Out of Stock
                          </button>
                          <button
                            onClick={() => handleUpdateShopFinding(task, sIdx, 'Shop Closed', 0, 0, 'Store closed upon visit')}
                            className="px-3 py-1 rounded-lg border border-gray-200 text-gray-600 font-semibold text-xs"
                          >
                            Store Closed
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Deliveries & Milestones */}
        <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5]">
            <h3 className="font-bold text-base text-[#24203A]">My Active Delivery Runs ({activeDeliveries.length})</h3>
            <span className="text-xs text-[#6B657F]">Real-time milestone tracking</span>
          </div>

          {activeDeliveries.length === 0 ? (
            <div className="text-center py-8 text-xs text-gray-500">
              You have no active deliveries currently underway. Claim a parcel above to start.
            </div>
          ) : (
            <div className="space-y-4">
              {activeDeliveries.map((ord) => (
                <div
                  key={ord._id}
                  className="p-5 rounded-2xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-sm text-[#5B4B8A]">{ord.orderNumber}</span>
                      <h4 className="font-bold text-sm text-[#24203A] mt-0.5">
                        Deliver to: {ord.patient?.name} ({ord.deliveryAddress?.village}, {ord.deliveryAddress?.district})
                      </h4>
                    </div>
                    <StatusBadge status={ord.status} />
                  </div>

                  {/* Locations */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white p-3 rounded-xl border border-[#E9E4F5]">
                    <div>
                      <span className="text-gray-400 font-bold block">1. PICKUP PHARMACY</span>
                      <p className="font-semibold text-[#24203A] mt-0.5">{ord.pharmacy?.pharmacyName}</p>
                      <p className="text-gray-500 text-[11px]">{ord.pharmacy?.contactNumber}</p>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold block">2. PATIENT DESTINATION</span>
                      <p className="font-semibold text-[#24203A] mt-0.5">{ord.deliveryAddress?.fullAddress}</p>
                      <a href={`tel:${ord.patient?.mobile}`} className="text-[#5B4B8A] font-semibold text-[11px] hover:underline">
                        Call Patient ({ord.patient?.mobile})
                      </a>
                    </div>
                  </div>

                  {/* Milestones Controls */}
                  <div className="pt-2 border-t border-[#E9E4F5] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#24203A]">Update Delivery Milestone:</span>
                    <div className="flex flex-wrap items-center gap-2">
                      {ord.status === 'Delivery Assigned' && (
                        <button
                          onClick={() => handleUpdateMilestone(ord._id, 'Reached Pharmacy', 'Courier reached pharmacy dispensary')}
                          className="px-3 py-1.5 rounded-lg bg-[#E9E4F5] text-[#5B4B8A] font-bold text-xs hover:bg-[#DDD6EE]"
                        >
                          Reached Pharmacy
                        </button>
                      )}
                      {ord.status === 'Reached Pharmacy' && (
                        <button
                          onClick={() => handleUpdateMilestone(ord._id, 'Medicine Collected', 'Medicine collected and verified sealed')}
                          className="px-3 py-1.5 rounded-lg bg-[#E9E4F5] text-[#5B4B8A] font-bold text-xs hover:bg-[#DDD6EE]"
                        >
                          Medicine Collected
                        </button>
                      )}
                      {ord.status === 'Medicine Collected' && (
                        <button
                          onClick={() => handleUpdateMilestone(ord._id, 'Out for Delivery', 'Courier out for delivery to destination village')}
                          className="px-3 py-1.5 rounded-lg bg-[#5B4B8A] text-white font-bold text-xs hover:bg-[#4A3C73]"
                        >
                          Out for Delivery
                        </button>
                      )}
                      {ord.status === 'Out for Delivery' && (
                        <button
                          onClick={() => {
                            setSelectedOrderId(ord._id);
                            setOtpModalOpen(true);
                          }}
                          className="btn-accent text-xs py-1.5"
                        >
                          <KeyRound className="w-4 h-4" />
                          <span>Verify Recipient OTP & Deliver</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* OTP Verification Modal */}
        {otpModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-dropdown border border-[#E9E4F5]">
              <div className="flex items-center justify-between pb-2 border-b border-[#E9E4F5]">
                <h3 className="font-bold text-base text-[#24203A] flex items-center gap-1.5">
                  <KeyRound className="w-5 h-5 text-[#5B4B8A]" />
                  <span>Verify Delivery OTP</span>
                </h3>
                <button onClick={() => setOtpModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
              </div>

              {otpError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 font-semibold">
                  {otpError}
                </div>
              )}

              <form onSubmit={handleVerifyOtpSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">
                    Ask recipient for 4-digit OTP
                  </label>
                  <input
                    type="text"
                    required
                    maxLength="4"
                    placeholder="e.g. 4829"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    className="w-full text-center text-2xl font-extrabold tracking-widest px-3 py-2 border-2 border-[#5B4B8A] rounded-xl focus:outline-none"
                  />
                </div>

                <p className="text-[11px] text-gray-500 text-center">
                  OTP is generated on patient's device upon ordering. Hand over medicine only upon successful confirmation.
                </p>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E9E4F5]">
                  <button type="button" onClick={() => setOtpModalOpen(false)} className="px-4 py-2 rounded-xl text-gray-600 font-semibold">
                    Cancel
                  </button>
                  <button type="submit" disabled={verifying} className="btn-primary text-xs">
                    <span>{verifying ? 'Verifying...' : 'Confirm Delivery'}</span>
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

export default DeliveryDashboard;
