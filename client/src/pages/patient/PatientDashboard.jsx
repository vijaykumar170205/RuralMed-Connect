import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import {
  Pill,
  ShoppingBag,
  Clock,
  MapPin,
  Upload,
  FileText,
  Sparkles,
  QrCode,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Truck,
  ArrowRight,
  Stethoscope,
  Plus,
  Search,
  Check
} from 'lucide-react';
import { Link } from 'react-router-dom';

const PatientDashboard = () => {
  const { user } = useAuth();

  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Request Unavailable Medicine modal
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [newRequestForm, setNewRequestForm] = useState({
    medicineName: '',
    requiredQuantity: 1,
    dosageForm: 'Tablet',
    urgency: 'Normal',
    isBroadcast: true,
    notes: '',
  });

  // Book Appointment modal
  const [aptModalOpen, setAptModalOpen] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [aptDate, setAptDate] = useState('');
  const [aptSlot, setAptSlot] = useState('10:00 AM - 11:00 AM');
  const [aptSymptoms, setAptSymptoms] = useState('');

  // Upload prescription modal
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [rxNotes, setRxNotes] = useState('');
  const [uploading, setUploading] = useState(false);

  // Refill reminders state (local storage backed)
  const [reminders, setReminders] = useState(() => {
    const saved = localStorage.getItem('ruralmed_reminders');
    return saved ? JSON.parse(saved) : [
      { id: 1, medicine: 'Metformin 500mg SR', frequency: 'Twice daily after food', nextTime: '08:30 PM', daysLeft: 4 },
      { id: 2, medicine: 'Amlodipine 5mg', frequency: 'Once daily morning', nextTime: '09:00 AM', daysLeft: 7 },
    ];
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersRes, requestsRes, rxRes, aptRes, docRes] = await Promise.all([
        api.get('/orders'),
        api.get('/medicine-requests'),
        api.get('/prescriptions/my'),
        api.get('/appointments'),
        api.get('/appointments/doctors'),
      ]);

      if (ordersRes.data.success) setOrders(ordersRes.data.orders);
      if (requestsRes.data.success) setRequests(requestsRes.data.data);
      if (rxRes.data.success) setPrescriptions(rxRes.data.prescriptions);
      if (aptRes.data.success) setAppointments(aptRes.data.appointments || []);
      if (docRes.data.success) setDoctors(docRes.data.doctors || []);
    } catch (e) {
      console.error('Patient dashboard fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUploadPrescription = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('prescription', selectedFile);
      formData.append('notes', rxNotes);
      formData.append('patientName', user?.name);

      const res = await api.post('/prescriptions/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        alert('Prescription uploaded successfully!');
        setUploadModalOpen(false);
        setSelectedFile(null);
        setRxNotes('');
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload prescription');
    } finally {
      setUploading(false);
    }
  };

  // Convert request to order
  const handleAcceptQuote = async (reqId, pharmId) => {
    try {
      const res = await api.post(`/medicine-requests/${reqId}/convert-to-order`, {
        pharmacyId: pharmId,
        deliveryType: 'delivery',
      });
      if (res.data.success) {
        alert('Order created from confirmed availability quote!');
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to convert order');
    }
  };

  // Submit Medicine Request for out of stock / unavailable items
  const handleCreateRequest = async (e) => {
    e.preventDefault();
    if (!newRequestForm.medicineName.trim()) {
      alert('Please enter medicine name');
      return;
    }
    try {
      const res = await api.post('/medicine-requests', newRequestForm);
      if (res.data.success) {
        alert(res.data.message);
        setRequestModalOpen(false);
        setNewRequestForm({
          medicineName: '',
          requiredQuantity: 1,
          dosageForm: 'Tablet',
          urgency: 'Normal',
          isBroadcast: true,
          notes: '',
        });
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit request');
    }
  };

  // Book Doctor Appointment
  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!selectedDoctorId || !aptDate) {
      alert('Please select doctor and appointment date');
      return;
    }
    try {
      const res = await api.post('/appointments', {
        doctorId: selectedDoctorId,
        appointmentDate: aptDate,
        preferredTimeSlot: aptSlot,
        symptoms: aptSymptoms,
      });
      if (res.data.success) {
        alert(res.data.message);
        setAptModalOpen(false);
        setAptSymptoms('');
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to book appointment');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8FE] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-[#5B4B8A] to-[#7361A6] text-white p-6 sm:p-8 rounded-3xl shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-white/15 text-[#A7D3A6] text-xs font-bold uppercase tracking-wider">
              Patient Portal • {user?.address?.village || 'Rural Sector'}, {user?.address?.district || 'Odisha'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Welcome back, {user?.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#E9E4F5] max-w-xl">
              Track medicine orders, check confirmed local pharmacy stock, upload prescriptions, or broadcast requests for out-of-stock medicines.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <button
              onClick={() => setRequestModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#A7D3A6] text-[#24203A] font-bold text-xs hover:bg-[#95C794] transition-all shadow-sm flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Request Medicine</span>
            </button>
            <button
              onClick={() => setAptModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-white text-[#5B4B8A] font-bold text-xs hover:bg-gray-100 transition-all shadow-sm flex items-center gap-1.5"
            >
              <Stethoscope className="w-4 h-4" />
              <span>Book Doctor</span>
            </button>
            <button
              onClick={() => setUploadModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 text-white font-semibold text-xs transition-all border border-white/20 flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Prescription</span>
            </button>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-1">
            <p className="text-xs text-[#6B657F]">Active Orders</p>
            <p className="text-2xl font-extrabold text-[#5B4B8A]">
              {orders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled').length}
            </p>
            <p className="text-[11px] text-[#2E9E6B] font-medium">Tracking via village route</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-1">
            <p className="text-xs text-[#6B657F]">Medicine Inquiries</p>
            <p className="text-2xl font-extrabold text-[#5B4B8A]">{requests.length}</p>
            <p className="text-[11px] text-[#5B4B8A] font-medium">Broadcast & direct requests</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-1">
            <p className="text-xs text-[#6B657F]">Doctor Appointments</p>
            <p className="text-2xl font-extrabold text-[#5B4B8A]">{appointments.length}</p>
            <p className="text-[11px] text-[#2E9E6B] font-medium">Booked & verified</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E9E4F5] shadow-soft space-y-1">
            <p className="text-xs text-[#6B657F]">Digital Prescriptions</p>
            <p className="text-2xl font-extrabold text-[#5B4B8A]">{prescriptions.length}</p>
            <p className="text-[11px] text-[#2E9E6B] font-medium">QR-validated authenticity</p>
          </div>
        </div>

        {/* Active Orders & Tracking Section */}
        <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#5B4B8A]" />
              <h3 className="font-bold text-base text-[#24203A]">My Medicine Orders</h3>
            </div>
            <span className="text-xs text-[#6B657F]">Total: {orders.length}</span>
          </div>

          {loading ? (
            <div className="text-center py-8 text-xs text-gray-500">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-8 text-xs text-gray-500 space-y-2">
              <p>You have not placed any medicine orders yet.</p>
              <Link to="/medicines" className="text-[#5B4B8A] font-bold hover:underline">
                Search local pharmacies to place an order
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="p-5 rounded-2xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#E9E4F5]">
                    <div>
                      <span className="font-bold text-sm text-[#5B4B8A]">{order.orderNumber}</span>
                      <p className="text-xs text-[#6B657F]">
                        Pharmacy: <strong className="text-[#24203A]">{order.pharmacy?.pharmacyName}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={order.status} />
                      <span className="text-sm font-extrabold text-[#24203A]">
                        ₹{order.totalAmount}
                      </span>
                    </div>
                  </div>

                  {/* Order items */}
                  <div className="text-xs text-[#24203A] space-y-1">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{it.medicineName} x {it.quantity}</span>
                        <span className="font-medium">₹{it.totalPrice}</span>
                      </div>
                    ))}
                  </div>

                  {/* Delivery partner & OTP alert */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs border-t border-[#E9E4F5]">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#5B4B8A]" />
                      <span>
                        Delivery to: <strong>{order.deliveryAddress?.village}, {order.deliveryAddress?.district}</strong>
                      </span>
                    </div>

                    {order.status !== 'Delivered' && order.deliveryOtp && (
                      <div className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 font-bold flex items-center gap-1.5">
                        <span>Delivery OTP:</span>
                        <span className="text-sm text-[#5B4B8A] tracking-wider font-extrabold">
                          {order.deliveryOtp}
                        </span>
                        <span className="text-[10px] text-gray-500 font-normal">(Share only upon delivery)</span>
                      </div>
                    )}
                  </div>

                  {/* Milestone timeline */}
                  {order.milestones && order.milestones.length > 0 && (
                    <div className="pt-2 text-[11px] text-[#6B657F] flex flex-wrap gap-2">
                      <span className="font-semibold text-[#5B4B8A]">Latest Event:</span>
                      <span>
                        {order.milestones[order.milestones.length - 1].note} (
                        {new Date(order.milestones[order.milestones.length - 1].timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Medicine Inquiries & Broadcast Responses (Innovation 3) */}
        <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#5B4B8A]" />
              <h3 className="font-bold text-base text-[#24203A]">
                Medicine Availability Inquiries (Innovation 3)
              </h3>
            </div>
            <span className="text-xs text-[#6B657F]">Broadcast & Direct Inquiries</span>
          </div>

          {requests.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-500">
              No active inquiries. When an essential medicine is unavailable, submit a broadcast request to nearby pharmacies.
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((req) => (
                <div
                  key={req._id}
                  className="p-4 rounded-xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-[#24203A]">
                        {req.medicineName} ({req.requiredQuantity} units)
                      </h4>
                      <p className="text-xs text-[#6B657F]">
                        {req.isBroadcast ? 'Broadcast to all pharmacies in 30km radius' : 'Direct Pharmacy Inquiry'}
                      </p>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>

                  {/* Pharmacy responses */}
                  {req.responses && req.responses.length > 0 ? (
                    <div className="pt-2 border-t border-[#E9E4F5] space-y-2">
                      <p className="text-xs font-semibold text-[#5B4B8A]">
                        Pharmacy Responses ({req.responses.length}):
                      </p>
                      {req.responses.map((resp, i) => (
                        <div
                          key={i}
                          className="p-3 bg-white rounded-xl border border-[#9C8FC7]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="font-bold text-[#24203A]">
                              {resp.pharmacy?.pharmacyName}
                            </span>
                            <span className="mx-2 text-gray-400">•</span>
                            <StatusBadge status={resp.responseStatus} />
                            <p className="text-[11px] text-gray-600 mt-0.5">
                              Available: {resp.availableQuantity} units @ ₹{resp.unitPrice}/unit
                            </p>
                          </div>

                          {req.status !== 'Closed' && resp.responseStatus === 'Available' && (
                            <button
                              onClick={() => handleAcceptQuote(req._id, resp.pharmacy._id)}
                              className="btn-accent text-xs py-1.5 px-3 flex-shrink-0"
                            >
                              <span>Accept & Order Delivery</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-[#E9E4F5] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <p className="text-xs text-gray-500 italic">
                        Inquiry active across rural pharmacy network in your district.
                      </p>
                      <div className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#EAF8E8] text-[#2E9E6B] flex items-center gap-1.5 w-fit">
                        <Clock className="w-3 h-3 animate-spin" />
                        <span>Searching for medicine in nearby shops</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Prescriptions & QR Verification View */}
        <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5]">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#5B4B8A]" />
              <h3 className="font-bold text-base text-[#24203A]">My Digital Prescriptions</h3>
            </div>
            <button
              onClick={() => setUploadModalOpen(true)}
              className="text-xs text-[#5B4B8A] font-bold hover:underline"
            >
              + Upload Paper Rx
            </button>
          </div>

          {prescriptions.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-500">
              No prescriptions found. Upload an image of your prescription or consult a connected doctor.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {prescriptions.map((rx) => (
                <div
                  key={rx._id}
                  className="p-4 rounded-xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-bold text-xs text-[#5B4B8A]">{rx.prescriptionId}</span>
                      <h4 className="font-semibold text-sm text-[#24203A] mt-0.5">
                        {rx.diagnosis}
                      </h4>
                      <p className="text-[11px] text-gray-500">
                        {new Date(rx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <StatusBadge status={rx.verificationStatus} />
                  </div>

                  <div className="text-xs text-[#24203A] space-y-1">
                    {rx.items.map((item, idx) => (
                      <p key={idx} className="font-medium">
                        • {item.medicineName} ({item.frequency || '1-0-1'})
                      </p>
                    ))}
                  </div>

                  {/* QR & Download link */}
                  <div className="pt-2 border-t border-[#E9E4F5] flex items-center justify-between">
                    {rx.qrCodeData && (
                      <div className="flex items-center gap-2 text-xs text-[#2E9E6B] font-semibold">
                        <img
                          src={rx.qrCodeData}
                          alt="Tamper-evident QR code"
                          className="w-12 h-12 border border-[#9C8FC7] rounded"
                        />
                        <span>Tamper-Evident QR Validated</span>
                      </div>
                    )}

                    {rx.generatedPdfUrl && (
                      <a
                        href={rx.generatedPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[#5B4B8A] text-white text-xs font-semibold hover:bg-[#4A3C73]"
                      >
                        Download PDF
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Nearby Doctors & Appointment Bookings Section */}
        <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E9E4F5] gap-2">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-[#5B4B8A]" />
              <div>
                <h3 className="font-bold text-base text-[#24203A]">Nearby Doctors & Medical Consultations</h3>
                <p className="text-xs text-[#6B657F]">
                  Consult registered rural physicians and specialists. Request appointments with confirmed time slots.
                </p>
              </div>
            </div>
            <button
              onClick={() => setAptModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#5B4B8A] text-white text-xs font-bold hover:bg-[#4A3C73] transition-all flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>
          </div>

          {/* Booked appointments */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#5B4B8A] uppercase tracking-wider">My Scheduled Appointments ({appointments.length})</h4>
            {appointments.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No appointments booked yet. Click "Book Appointment" to schedule one.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {appointments.map((apt) => (
                  <div key={apt._id} className="p-4 rounded-xl border border-[#E9E4F5] bg-[#FAF8FE] space-y-2 text-xs">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-mono text-[10px] text-gray-500">{apt.appointmentNumber}</span>
                        <h5 className="font-bold text-sm text-[#24203A]">{apt.doctor?.user?.name || 'Verified Doctor'}</h5>
                        <p className="text-gray-600">{apt.doctor?.specialization} • Fee: ₹{apt.consultationFee}</p>
                      </div>
                      <StatusBadge status={apt.status} />
                    </div>
                    <div className="pt-1 border-t border-[#E9E4F5] text-[11px] text-gray-600 space-y-0.5">
                      <p>Date: <strong>{new Date(apt.appointmentDate).toLocaleDateString()}</strong></p>
                      <p>Time Slot: <strong>{apt.confirmedTimeSlot || apt.preferredTimeSlot}</strong></p>
                      {apt.symptoms && <p>Symptoms: <em>{apt.symptoms}</em></p>}
                      {apt.rejectionReason && <p className="text-red-500">Reason: {apt.rejectionReason}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Doctor discovery preview */}
          <div className="pt-3 border-t border-[#E9E4F5] space-y-2">
            <h4 className="text-xs font-bold text-[#24203A] uppercase tracking-wider">Available Doctors in Network</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {doctors.slice(0, 3).map((doc) => (
                <div key={doc._id} className="p-3 rounded-xl border border-[#E9E4F5] bg-white text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-[#5B4B8A]">{doc.user?.name}</span>
                    <span className="text-[10px] bg-[#EAF8E8] text-[#2E9E6B] font-bold px-1.5 py-0.5 rounded">Verified</span>
                  </div>
                  <p className="text-gray-500 text-[11px]">{doc.qualification} • {doc.specialization}</p>
                  <p className="text-gray-600 font-semibold">{doc.clinicName}</p>
                  <p className="text-[11px] text-[#2E9E6B] font-bold">Fee: ₹{doc.consultationFee || 150} • {doc.availableHours}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Refill Reminders Widget */}
        <div className="bg-white p-6 rounded-2xl border border-[#E9E4F5] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5]">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#5B4B8A]" />
              <h3 className="font-bold text-base text-[#24203A]">Refill & Dose Reminders</h3>
            </div>
            <span className="text-[11px] text-gray-500">Patient-configured notification schedule</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className="p-4 rounded-xl border border-[#E9E4F5] bg-[#FAF8FE] flex items-center justify-between"
              >
                <div>
                  <h4 className="font-bold text-sm text-[#24203A]">{rem.medicine}</h4>
                  <p className="text-xs text-[#6B657F] mt-0.5">{rem.frequency}</p>
                  <p className="text-[11px] text-[#2E9E6B] font-semibold mt-1">Next: {rem.nextTime}</p>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#E9E4F5] text-[#5B4B8A]">
                    {rem.daysLeft} days left
                  </span>
                  <div className="pt-2">
                    <Link
                      to={`/medicines?q=${encodeURIComponent(rem.medicine)}`}
                      className="text-[11px] text-[#5B4B8A] font-semibold hover:underline block"
                    >
                      Order Refill
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Request Unavailable Medicine Modal */}
        {requestModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-dropdown border border-[#E9E4F5]">
              <div className="flex items-center justify-between pb-2 border-b border-[#E9E4F5]">
                <h3 className="font-bold text-base text-[#24203A] flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-[#5B4B8A]" />
                  <span>Request Unavailable Medicine</span>
                </h3>
                <button
                  onClick={() => setRequestModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 text-lg"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateRequest} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">
                    Medicine / Brand Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Artesunate 80mg, Insulin, Dolo 650..."
                    value={newRequestForm.medicineName}
                    onChange={(e) => setNewRequestForm({ ...newRequestForm, medicineName: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Quantity Needed</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newRequestForm.requiredQuantity}
                    onChange={(e) => setNewRequestForm({ ...newRequestForm, requiredQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Priority / Urgency</label>
                  <select
                    value={newRequestForm.urgency}
                    onChange={(e) => setNewRequestForm({ ...newRequestForm, urgency: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                  >
                    <option value="Normal">Normal Request (Regular replenishment)</option>
                    <option value="Urgent">Urgent (Within 24 hours)</option>
                    <option value="Emergency">Emergency (Immediate life-saving)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Notes / Instructions</label>
                  <textarea
                    rows="2"
                    placeholder="Provide any specific dosage or brand preference..."
                    value={newRequestForm.notes}
                    onChange={(e) => setNewRequestForm({ ...newRequestForm, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                  />
                </div>

                <p className="text-[11px] text-[#6B657F]">
                  Request will be distributed to verified pharmacies in your district. Pharmacies will respond with stock quotes.
                </p>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E9E4F5]">
                  <button
                    type="button"
                    onClick={() => setRequestModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-gray-600 font-semibold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-accent text-xs">
                    Submit Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Book Doctor Appointment Modal */}
        {aptModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-dropdown border border-[#E9E4F5]">
              <div className="flex items-center justify-between pb-2 border-b border-[#E9E4F5]">
                <h3 className="font-bold text-base text-[#24203A] flex items-center gap-1.5">
                  <Stethoscope className="w-5 h-5 text-[#5B4B8A]" />
                  <span>Book Doctor Appointment</span>
                </h3>
                <button
                  onClick={() => setAptModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 text-lg"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleBookAppointment} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Select Doctor</label>
                  <select
                    required
                    value={selectedDoctorId}
                    onChange={(e) => setSelectedDoctorId(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                  >
                    <option value="">Choose a doctor...</option>
                    {doctors.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.user?.name} ({d.specialization} • Fee: ₹{d.consultationFee || 150})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#24203A] mb-1">Preferred Date</label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={aptDate}
                      onChange={(e) => setAptDate(e.target.value)}
                      className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#24203A] mb-1">Preferred Time Slot</label>
                    <select
                      value={aptSlot}
                      onChange={(e) => setAptSlot(e.target.value)}
                      className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                    >
                      <option value="09:00 AM - 10:00 AM">09:00 AM - 10:00 AM</option>
                      <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                      <option value="11:30 AM - 12:30 PM">11:30 AM - 12:30 PM</option>
                      <option value="04:30 PM - 05:30 PM">04:30 PM - 05:30 PM</option>
                      <option value="06:00 PM - 07:00 PM">06:00 PM - 07:00 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">Symptoms / Reason for Visit</label>
                  <textarea
                    rows="2"
                    placeholder="Briefly describe your symptoms (e.g. fever, cough, joint pain)..."
                    value={aptSymptoms}
                    onChange={(e) => setAptSymptoms(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E9E4F5]">
                  <button
                    type="button"
                    onClick={() => setAptModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-gray-600 font-semibold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary text-xs">
                    Confirm Booking Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {uploadModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-dropdown border border-[#E9E4F5]">
              <div className="flex items-center justify-between pb-2 border-b border-[#E9E4F5]">
                <h3 className="font-bold text-base text-[#24203A] flex items-center gap-1.5">
                  <Upload className="w-5 h-5 text-[#5B4B8A]" />
                  <span>Upload Prescription Document</span>
                </h3>
                <button
                  onClick={() => setUploadModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 text-lg"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleUploadPrescription} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">
                    Select Photo or PDF
                  </label>
                  <input
                    type="file"
                    required
                    accept="image/*,.pdf"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                    className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#E9E4F5] file:text-[#5B4B8A] hover:file:bg-[#DDD6EE]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#24203A] mb-1">
                    Doctor Notes / Instructions
                  </label>
                  <textarea
                    rows="2"
                    value={rxNotes}
                    onChange={(e) => setRxNotes(e.target.value)}
                    placeholder="Enter dosage notes or clinical instructions if any..."
                    className="w-full px-3 py-2 border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E9E4F5]">
                  <button
                    type="button"
                    onClick={() => setUploadModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="btn-primary text-xs"
                  >
                    <span>{uploading ? 'Uploading...' : 'Submit Prescription'}</span>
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

export default PatientDashboard;
