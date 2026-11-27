import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import {
  HeartPulse,
  Search,
  PhoneCall,
  MessageSquare,
  FileText,
  Plus,
  Trash2,
  Sparkles,
  MapPin,
  Send,
  Download,
  AlertTriangle,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Building2
} from 'lucide-react';

const ODISHA_VILLAGES = [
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

const DoctorDashboard = () => {
  const { user } = useAuth();

  // Overview metrics
  const [prescriptions, setPrescriptions] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Appointment slot confirmation state
  const [selectedSlotForApt, setSelectedSlotForApt] = useState({});
  const [rejectionReasonMap, setRejectionReasonMap] = useState({});

  // Patient Location Search (Innovation 2)
  const [searchVillage, setSearchVillage] = useState('Pipili');
  const [searchMedicine, setSearchMedicine] = useState('Amoxicillin');
  const [locationSearchResults, setLocationSearchResults] = useState([]);
  const [searchingLocation, setSearchingLocation] = useState(false);

  // Digital Prescription Generator state
  const [rxModalOpen, setRxModalOpen] = useState(false);
  const [rxPatient, setRxPatient] = useState({ name: 'Aruna Nayak', age: 46, gender: 'Male', village: 'Pipili', district: 'Puri', mobile: '9861019283' });
  const [rxDiagnosis, setRxDiagnosis] = useState('Acute Bacterial Bronchitis');
  const [rxItems, setRxItems] = useState([
    { medicineName: 'Amoxicillin 500mg', genericName: 'Amoxicillin', strength: '500 mg', dosage: '1 Capsule', frequency: '1-0-1 after food', duration: '7 days', quantity: 14, instructions: 'Take with warm water' },
    { medicineName: 'Paracetamol 650mg', genericName: 'Paracetamol', strength: '650 mg', dosage: '1 Tablet', frequency: 'When fever > 100°F', duration: '5 days', quantity: 10, instructions: 'After food' }
  ]);
  const [rxNotes, setRxNotes] = useState('Complete full antibiotic course. Drink boiled water.');
  const [generatingRx, setGeneratingRx] = useState(false);
  const [generatedRx, setGeneratedRx] = useState(null);

  // Direct Structured Medicine Request Modal
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [targetPharmId, setTargetPharmId] = useState('');
  const [reqMedicineName, setReqMedicineName] = useState('Artesunate + Lumefantrine (ACT)');
  const [reqQty, setReqQty] = useState(6);
  const [reqUrgency, setReqUrgency] = useState('Critical Emergency');
  const [reqSubmitting, setReqSubmitting] = useState(false);

  // Shortage modal
  const [shortageModalOpen, setShortageModalOpen] = useState(false);
  const [shortageMed, setShortageMed] = useState('Adrenaline Injection (1:1000)');
  const [shortageVillage, setShortageVillage] = useState('Begunia');
  const [shortageSeverity, setShortageSeverity] = useState('Critical Life-Saving');

  // Chat drawer
  const [chatOpen, setChatOpen] = useState(false);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');

  const fetchDoctorData = async () => {
    setLoading(true);
    try {
      const [rxRes, inqRes, pharmRes, aptRes] = await Promise.allSettled([
        api.get('/prescriptions/my'),
        api.get('/medicine-requests'),
        api.get('/pharmacies/nearby?radius=35'),
        api.get('/appointments'),
      ]);

      if (rxRes.status === 'fulfilled' && rxRes.value.data?.success) {
        setPrescriptions(rxRes.value.data.prescriptions || []);
      }
      if (inqRes.status === 'fulfilled' && inqRes.value.data?.success) {
        setInquiries(inqRes.value.data.data || []);
      }
      if (pharmRes.status === 'fulfilled' && pharmRes.value.data?.success) {
        setPharmacies(pharmRes.value.data.pharmacies || []);
      }
      if (aptRes.status === 'fulfilled' && aptRes.value.data?.success) {
        setAppointments(aptRes.value.data.appointments || []);
      }
    } catch (e) {
      console.error('Doctor dashboard fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorData();
  }, []);

  // Search availability near patient location
  const handleSearchPatientLocation = async (e) => {
    if (e) e.preventDefault();
    setSearchingLocation(true);
    try {
      // Find medicine
      const medRes = await api.get(`/medicines/search?q=${encodeURIComponent(searchMedicine)}`);
      if (medRes.data.success && medRes.data.data.length > 0) {
        const med = medRes.data.data[0];
        const availRes = await api.get(`/medicines/${med._id}/availability?village=${searchVillage}`);
        if (availRes.data.success) {
          setLocationSearchResults(availRes.data.pharmacies);
        }
      } else {
        setLocationSearchResults([]);
      }
    } catch (err) {
      console.error('Location search error:', err);
    } finally {
      setSearchingLocation(false);
    }
  };

  // Add line item to prescription
  const handleAddRxItem = () => {
    setRxItems([...rxItems, { medicineName: '', genericName: '', strength: '', dosage: '1 Tablet', frequency: '1-0-1', duration: '5 days', quantity: 10, instructions: 'After meals' }]);
  };

  const handleRemoveRxItem = (index) => {
    setRxItems(rxItems.filter((_, i) => i !== index));
  };

  const handleUpdateRxItem = (index, field, val) => {
    const updated = [...rxItems];
    updated[index][field] = val;
    setRxItems(updated);
  };

  // Submit Digital Prescription
  const handleGeneratePrescription = async (e) => {
    e.preventDefault();
    setGeneratingRx(true);
    try {
      const res = await api.post('/prescriptions/digital', {
        patientDetails: rxPatient,
        diagnosis: rxDiagnosis,
        items: rxItems,
        notes: rxNotes,
      });

      if (res.data.success) {
        setGeneratedRx(res.data.prescription);
        fetchDoctorData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate digital prescription');
    } finally {
      setGeneratingRx(false);
    }
  };

  // Send Structured Medicine Inquiry to Pharmacy
  const handleSendStructuredInquiry = async (e) => {
    e.preventDefault();
    setReqSubmitting(true);
    try {
      const res = await api.post('/medicine-requests', {
        medicineName: reqMedicineName,
        requiredQuantity: reqQty,
        urgency: reqUrgency,
        targetPharmacyId: targetPharmId || null,
        isBroadcast: !targetPharmId,
        patientLocation: { village: searchVillage },
        notes: `Prescribing doctor inquiry from Dr. ${user?.name}. Please confirm stock immediately.`,
      });

      if (res.data.success) {
        alert(res.data.message);
        setRequestModalOpen(false);
        fetchDoctorData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Inquiry failed');
    } finally {
      setReqSubmitting(false);
    }
  };

  // Report shortage
  const handleReportShortage = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/shortages', {
        medicineName: shortageMed,
        location: { village: shortageVillage, district: 'Khordha' },
        severity: shortageSeverity,
        frequency: 'Severe Chronic',
      });
      if (res.data.success) {
        alert('Medicine shortage report filed for district health administration review.');
        setShortageModalOpen(false);
      }
    } catch (err) {
      alert('Shortage report failed');
    }
  };

  // Open Chat with Pharmacy
  const handleOpenPharmacyChat = async (pharm) => {
    try {
      const recipientId = pharm.user?._id || pharm.user?.id || pharm.user || pharm.userId || pharm.id || pharm._id;
      if (!recipientId) return;
      const res = await api.post('/chat/conversations', { recipientId });
      if (res.data.success) {
        setActiveConversation(res.data.conversation);
        const msgRes = await api.get(`/chat/messages/${res.data.conversation._id}`);
        if (msgRes.data.success) setMessages(msgRes.data.messages);
        setChatOpen(true);
      }
    } catch (e) {
      console.warn('Chat error:', e.message);
    }
  };

  // Send Chat message
  const handleSendChatMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeConversation) return;

    try {
      const res = await api.post('/chat/messages', {
        conversationId: activeConversation._id,
        content: chatInput.trim(),
      });
  // Accept / Reject / Slot Appointment
  const handleUpdateAppointmentStatus = async (aptId, status) => {
    try {
      const confirmedSlot = selectedSlotForApt[aptId] || '10:30 AM - 11:30 AM';
      const reason = rejectionReasonMap[aptId] || 'Doctor unavailable at requested time';
      const res = await api.put(`/appointments/${aptId}/status`, {
        status,
        confirmedTimeSlot: status === 'Confirmed' ? confirmedSlot : undefined,
        rejectionReason: status === 'Rejected' ? reason : undefined,
      });
      if (res.data.success) {
        alert(res.data.message);
        fetchDoctorData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating appointment');
    }
  };
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8FE] dark:bg-[#14111E] py-8 px-4 sm:px-6 lg:px-8 text-[#24203A] dark:text-[#F3F0FA] transition-colors duration-200">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-[#5B4B8A] to-[#7361A6] dark:from-[#3D325C] dark:to-[#554680] text-white p-6 sm:p-8 rounded-3xl shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6 border border-transparent dark:border-[#322B4A]">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-white/15 text-[#A7D3A6] text-xs font-bold uppercase tracking-wider">
              Doctor-to-Pharmacy Bridge • MCI Verified
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Doctor Console: {user?.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#E9E4F5] dark:text-[#D1C9E6] max-w-xl">
              Search medicine availability near patient villages, call or message local pharmacists, generate QR-verified digital prescriptions, and report shortages.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <button
              onClick={() => {
                setReqUrgency('Critical Emergency');
                setRequestModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-all shadow-sm flex items-center gap-1.5 animate-pulse"
            >
              <AlertTriangle className="w-4 h-4 text-white" />
              <span>Emergency Medicine Broadcast</span>
            </button>
            <button
              onClick={() => {
                setGeneratedRx(null);
                setRxModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#A7D3A6] text-[#24203A] font-bold text-xs hover:bg-[#95C794] transition-all shadow-sm flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              <span>Generate Digital Rx</span>
            </button>
            <button
              onClick={() => setShortageModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 text-white font-semibold text-xs transition-all border border-white/20 flex items-center gap-1.5"
            >
              <AlertTriangle className="w-4 h-4 text-amber-300" />
              <span>Report Shortage</span>
            </button>
          </div>
        </div>

        {/* Overview Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft space-y-1">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">Issued Digital Prescriptions</p>
            <p className="text-2xl font-extrabold text-[#5B4B8A] dark:text-[#B1A5DB]">{prescriptions.length}</p>
            <p className="text-[11px] text-[#2E9E6B] dark:text-[#34D399] font-medium">QR authenticity enabled</p>
          </div>

          <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft space-y-1">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">Connected Rural Pharmacies</p>
            <p className="text-2xl font-extrabold text-[#5B4B8A] dark:text-[#B1A5DB]">{pharmacies.length}</p>
            <p className="text-[11px] text-[#5B4B8A] dark:text-[#B1A5DB] font-medium">Within 35km practice radius</p>
          </div>

          <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft space-y-1">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">Medicine Availability Inquiries</p>
            <p className="text-2xl font-extrabold text-[#5B4B8A] dark:text-[#B1A5DB]">{inquiries.length}</p>
            <p className="text-[11px] text-[#2E9E6B] dark:text-[#34D399] font-medium">Direct pharmacist bridge</p>
          </div>

          <div className="bg-white dark:bg-[#1E1A2D] p-5 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-soft space-y-1">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">Prescription Validation</p>
            <p className="text-2xl font-extrabold text-[#2E9E6B] dark:text-[#34D399]">100%</p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">Tamper-evident verification</p>
          </div>
        </div>

        {/* Doctor Appointment Management Desk */}
        <div className="bg-white dark:bg-[#1E1A2D] p-6 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E9E4F5] dark:border-[#322B4A] gap-2">
            <div>
              <span className="text-xs font-bold text-[#5B4B8A] dark:text-[#A7D3A6] bg-[#E9E4F5] dark:bg-[#322B4A] px-2.5 py-1 rounded-full uppercase tracking-wider">
                Clinical Scheduling Desk
              </span>
              <h2 className="text-lg font-extrabold text-[#24203A] dark:text-[#F3F0FA] mt-1.5 flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#5B4B8A] dark:text-[#A7D3A6]" />
                <span>Patient Appointment Requests & Confirmed Schedule ({appointments.length})</span>
              </h2>
            </div>
            <span className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">
              Consultation Fee: ₹{user?.profile?.consultationFee || 150} • Hours: 09:00 - 17:00
            </span>
          </div>

          {appointments.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-500">
              No appointments pending. Patient appointment requests from rural villages will appear here for slot confirmation.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {appointments.map((apt) => (
                <div
                  key={apt._id}
                  className="p-4 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-[#FAF8FE] dark:bg-[#251F38] space-y-3 text-xs"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-[10px] text-gray-500">{apt.appointmentNumber}</span>
                      <h4 className="font-bold text-sm text-[#24203A] dark:text-white">
                        {apt.patient?.name || 'Patient'}
                      </h4>
                      <p className="text-gray-500">{apt.patient?.mobile || 'Phone'} • {apt.patient?.address?.village || 'Village'}</p>
                    </div>
                    <StatusBadge status={apt.status} />
                  </div>

                  <div className="p-2.5 rounded-lg bg-white dark:bg-[#1E1A2D] border border-[#E9E4F5] dark:border-[#322B4A] space-y-1">
                    <p>Requested Date: <strong>{new Date(apt.appointmentDate).toLocaleDateString()}</strong></p>
                    <p>Preferred Slot: <strong>{apt.preferredTimeSlot}</strong></p>
                    {apt.confirmedTimeSlot && <p className="text-[#2E9E6B] font-bold">Confirmed Slot: {apt.confirmedTimeSlot}</p>}
                    {apt.symptoms && <p className="text-gray-600 dark:text-gray-300">Symptoms: <em>{apt.symptoms}</em></p>}
                  </div>

                  {apt.status === 'Requested' && (
                    <div className="space-y-2 pt-2 border-t border-[#E9E4F5] dark:border-[#322B4A]">
                      <div className="flex gap-2 items-center">
                        <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">Assign Slot:</label>
                        <select
                          value={selectedSlotForApt[apt._id] || apt.preferredTimeSlot}
                          onChange={(e) => setSelectedSlotForApt({ ...selectedSlotForApt, [apt._id]: e.target.value })}
                          className="flex-1 p-1.5 rounded-lg border border-[#E9E4F5] dark:border-[#322B4A] bg-white dark:bg-[#14111E] text-xs"
                        >
                          <option value="09:00 AM - 10:00 AM">09:00 AM - 10:00 AM</option>
                          <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                          <option value="11:30 AM - 12:30 PM">11:30 AM - 12:30 PM</option>
                          <option value="04:30 PM - 05:30 PM">04:30 PM - 05:30 PM</option>
                          <option value="06:00 PM - 07:00 PM">06:00 PM - 07:00 PM</option>
                        </select>
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleUpdateAppointmentStatus(apt._id, 'Rejected')}
                          className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-bold"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleUpdateAppointmentStatus(apt._id, 'Confirmed')}
                          className="px-4 py-1.5 rounded-lg bg-[#2E9E6B] text-white font-bold hover:bg-[#25855A]"
                        >
                          Accept & Confirm Slot
                        </button>
                      </div>
                    </div>
                  )}

                  {apt.status === 'Confirmed' && (
                    <div className="flex justify-between items-center pt-2 border-t border-[#E9E4F5] dark:border-[#322B4A]">
                      <span className="text-[11px] text-[#2E9E6B] font-bold">Consultation Confirmed</span>
                      <button
                        onClick={() => handleUpdateAppointmentStatus(apt._id, 'Completed')}
                        className="px-3 py-1 rounded-lg bg-[#5B4B8A] text-white text-xs font-bold"
                      >
                        Mark Completed
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Innovation 2: Patient Location Search Engine */}
        <div className="bg-white dark:bg-[#1E1A2D] p-6 rounded-2xl border-2 border-[#5B4B8A] dark:border-[#7E6EB0] shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E9E4F5] dark:border-[#322B4A] gap-2">
            <div>
              <span className="text-xs font-bold text-[#A7D3A6] bg-[#5B4B8A] dark:bg-[#4D3F75] px-2.5 py-1 rounded-full uppercase tracking-wider">
                Innovation 2: Patient Location Search
              </span>
              <h2 className="text-lg font-extrabold text-[#24203A] dark:text-[#F3F0FA] mt-2">
                Check Stock Near Patient's Village (Not Doctor's Clinic)
              </h2>
              <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">
                Rural doctors often practice in towns while patients travel from remote villages. Search pharmacy availability directly in the patient's home vicinity.
              </p>
            </div>
          </div>

          <form onSubmit={handleSearchPatientLocation} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Patient's Village</label>
              <select
                value={searchVillage}
                onChange={(e) => setSearchVillage(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] rounded-xl text-xs font-semibold text-[#24203A] dark:text-[#F3F0FA] focus:outline-none focus:border-[#5B4B8A] dark:focus:border-[#7E6EB0]"
              >
                {ODISHA_VILLAGES.map((v) => (
                  <option key={v} value={v}>{v} Sector</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Prescribed Medicine</label>
              <input
                type="text"
                value={searchMedicine}
                onChange={(e) => setSearchMedicine(e.target.value)}
                placeholder="e.g. Amoxicillin, Novamox, Metformin"
                className="w-full px-3 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] rounded-xl text-xs text-[#24203A] dark:text-[#F3F0FA] focus:outline-none focus:border-[#5B4B8A] dark:focus:border-[#7E6EB0]"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={searchingLocation}
                className="w-full btn-primary text-xs py-2"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{searchingLocation ? 'Scanning Stock...' : 'Search Patient Vicinity'}</span>
              </button>
            </div>
          </form>

          {/* Results Table */}
          {locationSearchResults.length > 0 && (
            <div className="overflow-x-auto pt-2">
              <table className="w-full text-left text-xs border border-[#E9E4F5] dark:border-[#322B4A] rounded-xl overflow-hidden">
                <thead className="bg-[#E9E4F5] dark:bg-[#2B2544] text-[#24203A] dark:text-[#F3F0FA]">
                  <tr>
                    <th className="p-3">Rank</th>
                    <th className="p-3">Pharmacy Name</th>
                    <th className="p-3">Distance to Patient</th>
                    <th className="p-3">Stock Available</th>
                    <th className="p-3">Freshness</th>
                    <th className="p-3">Price</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E4F5] dark:divide-[#322B4A] bg-[#FAF8FE] dark:bg-[#14111E]">
                  {locationSearchResults.map((pharm, idx) => (
                    <tr key={pharm._id} className="hover:bg-white dark:hover:bg-[#231E35] transition-colors">
                      <td className="p-3 font-bold text-[#5B4B8A] dark:text-[#B1A5DB]">#{idx + 1}</td>
                      <td className="p-3 font-semibold text-[#24203A] dark:text-[#F3F0FA]">
                        {pharm.pharmacy?.pharmacyName || pharm.pharmacyName || 'Local Pharmacy'}
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 font-normal">{pharm.pharmacyAddress || pharm.pharmacy?.address?.street || ''}</p>
                      </td>
                      <td className="p-3 font-medium">{pharm.distanceKm} km away</td>
                      <td className="p-3">
                        <StatusBadge status={pharm.stockStatus} />
                        <span className="ml-1 text-[11px] text-gray-600 dark:text-gray-300 font-medium">({pharm.totalAvailableQuantity} units)</span>
                      </td>
                      <td className="p-3 text-[11px] text-gray-600 dark:text-gray-300">{pharm.freshness?.timeText || 'Recently updated'}</td>
                      <td className="p-3 font-bold text-[#2E9E6B] dark:text-[#34D399]">₹{pharm.sellingPrice}</td>
                      <td className="p-3 text-right space-x-2">
                        <a
                          href={`tel:${pharm.pharmacyContact}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E9E4F5] dark:bg-[#2B2544] text-[#5B4B8A] dark:text-[#B1A5DB] font-semibold text-[11px] hover:bg-[#DDD6EE] dark:hover:bg-[#373056]"
                        >
                          <PhoneCall className="w-3 h-3" />
                          <span>Call</span>
                        </a>
                        <button
                          onClick={() => {
                            setTargetPharmId(pharm.pharmacy?._id || pharm._id || pharm.pharmacyId || '');
                            setReqMedicineName(searchMedicine);
                            setRequestModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#5B4B8A] dark:bg-[#7E6EB0] text-white font-semibold text-[11px] hover:bg-[#4A3C73] dark:hover:bg-[#68579C]"
                        >
                          <Send className="w-3 h-3" />
                          <span>Inquire</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pharmacy Network & Direct Bridge */}
        <div className="bg-white dark:bg-[#1E1A2D] p-6 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5] dark:border-[#322B4A]">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#5B4B8A] dark:text-[#B1A5DB]" />
              <h3 className="font-bold text-base text-[#24203A] dark:text-[#F3F0FA]">Pharmacy Network & Calling Links</h3>
            </div>
            <span className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">{pharmacies.length} verified pharmacies in radius</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pharmacies.map((pharm) => (
              <div
                key={pharm.id}
                className="p-4 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-[#FAF8FE] dark:bg-[#14111E] space-y-2.5 hover:border-[#9C8FC7] dark:hover:border-[#7E6EB0] transition-all"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-[#24203A] dark:text-[#F3F0FA]">{pharm.pharmacyName}</h4>
                    <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">Pharmacist: {pharm.pharmacistName}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EAF7EE] dark:bg-[#0D2818] text-[#1F7A4D] dark:text-[#6EE7B7]">
                    {pharm.isOpen ? 'Open' : 'Closed'}
                  </span>
                </div>

                <div className="text-xs text-[#6B657F] dark:text-[#A8A1C0] space-y-1">
                  <p className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#5B4B8A] dark:text-[#B1A5DB]" />
                    <span>{pharm.address?.village || (typeof pharm.address === 'string' ? pharm.address : 'Rural Sector')}, {pharm.address?.district || 'Odisha'}</span>
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">Hours: {pharm.operatingHours}</p>
                </div>

                <div className="pt-2 border-t border-[#E9E4F5] dark:border-[#322B4A] flex items-center justify-between gap-2">
                  <a
                    href={`tel:${pharm.contactNumber}`}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-[#E9E4F5] dark:bg-[#2B2544] hover:bg-[#DDD6EE] dark:hover:bg-[#373056] text-[#5B4B8A] dark:text-[#B1A5DB] font-semibold text-xs flex items-center justify-center gap-1.5"
                  >
                    <PhoneCall className="w-3 h-3" />
                    <span>Call ({pharm.contactNumber})</span>
                  </a>

                  <button
                    onClick={() => handleOpenPharmacyChat(pharm)}
                    className="py-1.5 px-3 rounded-lg bg-white dark:bg-[#1E1A2D] border border-[#9C8FC7] dark:border-[#5B4B8A] text-[#5B4B8A] dark:text-[#B1A5DB] hover:bg-[#FAF8FE] dark:hover:bg-[#2B2544] font-semibold text-xs flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>Chat</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Issued Digital Prescriptions & QR Authenticity */}
        <div className="bg-white dark:bg-[#1E1A2D] p-6 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5] dark:border-[#322B4A]">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#5B4B8A] dark:text-[#B1A5DB]" />
              <h3 className="font-bold text-base text-[#24203A] dark:text-[#F3F0FA]">Issued Digital Prescriptions</h3>
            </div>
            <button
              onClick={() => {
                setGeneratedRx(null);
                setRxModalOpen(true);
              }}
              className="text-xs text-[#5B4B8A] dark:text-[#A7D3A6] font-bold hover:underline"
            >
              + Create Digital Rx
            </button>
          </div>

          {prescriptions.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-500 dark:text-gray-400">
              No digital prescriptions issued yet. Click "Generate Digital Rx" to create a QR-verified prescription.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {prescriptions.map((rx) => (
                <div
                  key={rx._id}
                  className="p-4 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] bg-[#FAF8FE] dark:bg-[#14111E] space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-bold text-xs text-[#5B4B8A] dark:text-[#B1A5DB]">{rx.prescriptionId}</span>
                      <h4 className="font-semibold text-sm text-[#24203A] dark:text-[#F3F0FA] mt-0.5">
                        Patient: {rx.patientDetails?.name} ({rx.patientDetails?.age} Y, {rx.patientDetails?.gender})
                      </h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Diagnosis: {rx.diagnosis}</p>
                    </div>
                    <StatusBadge status={rx.status} />
                  </div>

                  <div className="text-xs text-[#24203A] dark:text-[#F3F0FA] space-y-1 bg-white dark:bg-[#1E1A2D] p-2.5 rounded-lg border border-[#E9E4F5] dark:border-[#322B4A]">
                    {rx.items?.map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span className="font-medium">• {it.medicineName} ({it.strength || ''})</span>
                        <span className="text-gray-500 dark:text-gray-400">{it.frequency} x {it.duration}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#E9E4F5] dark:border-[#322B4A] flex items-center justify-between">
                    {rx.qrCodeData && (
                      <div className="flex items-center gap-2 text-[11px] text-[#2E9E6B] dark:text-[#34D399] font-semibold">
                        <img src={rx.qrCodeData} alt="QR Code" className="w-10 h-10 border border-[#E9E4F5] dark:border-[#322B4A] rounded" />
                        <span>Tamper-Proof QR Validated</span>
                      </div>
                    )}
                    {rx.generatedPdfUrl && (
                      <a
                        href={rx.generatedPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[#5B4B8A] dark:bg-[#7E6EB0] text-white text-xs font-semibold hover:bg-[#4A3C73] dark:hover:bg-[#68579C]"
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

        {/* Digital Prescription Generator Modal */}
        {rxModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white dark:bg-[#1E1A2D] rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-dropdown border border-[#E9E4F5] dark:border-[#322B4A] my-8 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-[#E9E4F5] dark:border-[#322B4A]">
                <div className="flex items-center gap-2 text-[#5B4B8A] dark:text-[#B1A5DB]">
                  <FileText className="w-5 h-5 text-[#5B4B8A] dark:text-[#A7D3A6]" />
                  <h3 className="font-bold text-base text-[#24203A] dark:text-[#F3F0FA]">Digital Prescription Generator</h3>
                </div>
                <button onClick={() => setRxModalOpen(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-lg">✕</button>
              </div>

              {generatedRx ? (
                <div className="p-6 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#2E9E6B] dark:border-[#34D399] rounded-2xl text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-[#2E9E6B] dark:text-[#34D399] mx-auto" />
                  <h4 className="font-bold text-base text-[#24203A] dark:text-[#F3F0FA]">Digital Prescription Generated Successfully!</h4>
                  <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">
                    Prescription ID: <strong className="text-[#5B4B8A] dark:text-[#B1A5DB]">{generatedRx.prescriptionId}</strong> with tamper-evident QR code.
                  </p>
                  {generatedRx.qrCodeData && (
                    <img src={generatedRx.qrCodeData} alt="QR Code" className="w-32 h-32 mx-auto border border-[#E9E4F5] dark:border-[#322B4A] rounded-xl" />
                  )}
                  {generatedRx.generatedPdfUrl && (
                    <div className="pt-2">
                      <a
                        href={generatedRx.generatedPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-primary text-xs"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Official Prescription PDF</span>
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleGeneratePrescription} className="space-y-4 text-xs">
                  {/* Patient Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Patient Name</label>
                      <input
                        type="text"
                        required
                        value={rxPatient.name}
                        onChange={(e) => setRxPatient({ ...rxPatient, name: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl focus:outline-none focus:border-[#5B4B8A] dark:focus:border-[#7E6EB0]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Age / Sex</label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={rxPatient.age}
                          onChange={(e) => setRxPatient({ ...rxPatient, age: Number(e.target.value) })}
                          className="w-16 px-2 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl"
                        />
                        <select
                          value={rxPatient.gender}
                          onChange={(e) => setRxPatient({ ...rxPatient, gender: e.target.value })}
                          className="flex-1 px-2 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Patient Village</label>
                      <input
                        type="text"
                        value={rxPatient.village}
                        onChange={(e) => setRxPatient({ ...rxPatient, village: e.target.value })}
                        className="w-full px-3 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl focus:outline-none focus:border-[#5B4B8A] dark:focus:border-[#7E6EB0]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Clinical Diagnosis</label>
                    <input
                      type="text"
                      required
                      value={rxDiagnosis}
                      onChange={(e) => setRxDiagnosis(e.target.value)}
                      placeholder="e.g. Acute Upper Respiratory Tract Infection"
                      className="w-full px-3 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl focus:outline-none focus:border-[#5B4B8A] dark:focus:border-[#7E6EB0]"
                    />
                  </div>

                  {/* Medicines Lines */}
                  <div className="space-y-3 pt-2 border-t border-[#E9E4F5] dark:border-[#322B4A]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[#5B4B8A] dark:text-[#B1A5DB]">Prescribed Medicines:</span>
                      <button
                        type="button"
                        onClick={handleAddRxItem}
                        className="text-xs text-[#5B4B8A] dark:text-[#A7D3A6] font-bold hover:underline flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Medicine Line</span>
                      </button>
                    </div>

                    {rxItems.map((item, index) => (
                      <div key={index} className="p-3 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] rounded-xl space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <div className="sm:col-span-2">
                            <input
                              type="text"
                              required
                              placeholder="Medicine Name (e.g. Amoxicillin 500mg)"
                              value={item.medicineName}
                              onChange={(e) => handleUpdateRxItem(index, 'medicineName', e.target.value)}
                              className="w-full px-2.5 py-1.5 bg-white dark:bg-[#1E1A2D] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-lg"
                            />
                          </div>
                          <div>
                            <input
                              type="text"
                              placeholder="Strength (e.g. 500mg)"
                              value={item.strength}
                              onChange={(e) => handleUpdateRxItem(index, 'strength', e.target.value)}
                              className="w-full px-2.5 py-1.5 bg-white dark:bg-[#1E1A2D] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-lg"
                            />
                          </div>
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              placeholder="Frequency (1-0-1)"
                              value={item.frequency}
                              onChange={(e) => handleUpdateRxItem(index, 'frequency', e.target.value)}
                              className="w-full px-2.5 py-1.5 bg-white dark:bg-[#1E1A2D] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-lg"
                            />
                            {rxItems.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveRxItem(index)}
                                className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <input
                            type="text"
                            placeholder="Duration (e.g. 5 days)"
                            value={item.duration}
                            onChange={(e) => handleUpdateRxItem(index, 'duration', e.target.value)}
                            className="px-2.5 py-1 bg-white dark:bg-[#1E1A2D] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-lg"
                          />
                          <input
                            type="text"
                            placeholder="Instructions (e.g. After food with warm water)"
                            value={item.instructions}
                            onChange={(e) => handleUpdateRxItem(index, 'instructions', e.target.value)}
                            className="px-2.5 py-1 bg-white dark:bg-[#1E1A2D] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-lg"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Doctor Advice / Notes</label>
                    <textarea
                      rows="2"
                      value={rxNotes}
                      onChange={(e) => setRxNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl focus:outline-none focus:border-[#5B4B8A] dark:focus:border-[#7E6EB0]"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E9E4F5] dark:border-[#322B4A]">
                    <button
                      type="button"
                      onClick={() => setRxModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#252038] font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={generatingRx}
                      className="btn-accent text-xs"
                    >
                      <span>{generatingRx ? 'Generating PDF & QR...' : 'Sign & Generate Prescription'}</span>
                      <ShieldCheck className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Structured Medicine Inquiry Modal */}
        {requestModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#1E1A2D] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-dropdown border border-[#E9E4F5] dark:border-[#322B4A]">
              <div className="flex items-center justify-between pb-2 border-b border-[#E9E4F5] dark:border-[#322B4A]">
                <h3 className="font-bold text-base text-[#24203A] dark:text-[#F3F0FA] flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-[#5B4B8A] dark:text-[#A7D3A6]" />
                  <span>Send Structured Medicine Inquiry</span>
                </h3>
                <button onClick={() => setRequestModalOpen(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-lg">✕</button>
              </div>

              <form onSubmit={handleSendStructuredInquiry} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Medicine Name</label>
                  <input
                    type="text"
                    required
                    value={reqMedicineName}
                    onChange={(e) => setReqMedicineName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl focus:outline-none focus:border-[#5B4B8A] dark:focus:border-[#7E6EB0]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Required Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={reqQty}
                      onChange={(e) => setReqQty(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Priority</label>
                    <select
                      value={reqUrgency}
                      onChange={(e) => setReqUrgency(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl"
                    >
                      <option value="Normal">Normal</option>
                      <option value="Urgent">Urgent</option>
                      <option value="Critical Emergency">Critical Emergency</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E9E4F5] dark:border-[#322B4A]">
                  <button
                    type="button"
                    onClick={() => setRequestModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#252038] font-semibold"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={reqSubmitting} className="btn-accent text-xs">
                    <span>{reqSubmitting ? 'Sending...' : 'Send Inquiry to Pharmacy'}</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Shortage Reporter Modal */}
        {shortageModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#1E1A2D] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-dropdown border border-[#E9E4F5] dark:border-[#322B4A]">
              <div className="flex items-center justify-between pb-2 border-b border-[#E9E4F5] dark:border-[#322B4A]">
                <h3 className="font-bold text-base text-[#24203A] dark:text-[#F3F0FA] flex items-center gap-1.5">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  <span>Report Medicine Shortage (Doctor Portal)</span>
                </h3>
                <button onClick={() => setShortageModalOpen(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-lg">✕</button>
              </div>

              <form onSubmit={handleReportShortage} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Medicine Name</label>
                  <input
                    type="text"
                    required
                    value={shortageMed}
                    onChange={(e) => setShortageMed(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Village Location</label>
                    <input
                      type="text"
                      value={shortageVillage}
                      onChange={(e) => setShortageVillage(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Severity</label>
                    <select
                      value={shortageSeverity}
                      onChange={(e) => setShortageSeverity(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl"
                    >
                      <option value="Moderate">Moderate</option>
                      <option value="High">High</option>
                      <option value="Critical Life-Saving">Critical Life-Saving</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E9E4F5] dark:border-[#322B4A]">
                  <button type="button" onClick={() => setShortageModalOpen(false)} className="px-4 py-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#252038] font-semibold">
                    Cancel
                  </button>
                  <button type="submit" className="btn-accent text-xs">
                    <span>File Official Shortage Report</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Live Chat Drawer */}
        {chatOpen && (
          <div className="fixed bottom-4 right-4 z-50 w-96 bg-white dark:bg-[#1E1A2D] rounded-3xl shadow-dropdown border border-[#9C8FC7] dark:border-[#5B4B8A] overflow-hidden flex flex-col h-[460px] animate-scale-up">
            <div className="p-3.5 bg-[#5B4B8A] dark:bg-[#1A152B] text-white flex items-center justify-between border-b border-transparent dark:border-[#322B4A]">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#A7D3A6]" />
                <span className="font-bold text-xs">Doctor-Pharmacy Chat</span>
              </div>
              <button onClick={() => setChatOpen(false)} className="text-white hover:text-gray-300 text-sm">✕</button>
            </div>

            <div className="flex-1 p-3 overflow-y-auto space-y-2 text-xs bg-[#FAF8FE] dark:bg-[#14111E]">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl max-w-[80%] ${
                    m.sender === user?.id || m.sender?._id === user?.id
                      ? 'ml-auto bg-[#5B4B8A] dark:bg-[#7E6EB0] text-white'
                      : 'mr-auto bg-white dark:bg-[#1E1A2D] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA]'
                  }`}
                >
                  <p>{m.content}</p>
                  <span className="text-[9px] opacity-75 block text-right mt-1">
                    {new Date(m.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChatMessage} className="p-2 border-t border-[#E9E4F5] dark:border-[#322B4A] bg-white dark:bg-[#1E1A2D] flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type clinical inquiry message..."
                className="flex-1 px-3 py-1.5 text-xs bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-[#24203A] dark:text-[#F3F0FA] rounded-xl focus:outline-none focus:border-[#5B4B8A] dark:focus:border-[#7E6EB0]"
              />
              <button type="submit" className="p-2 rounded-xl bg-[#5B4B8A] dark:bg-[#7E6EB0] text-white hover:bg-[#4A3C73] dark:hover:bg-[#68579C]">
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
