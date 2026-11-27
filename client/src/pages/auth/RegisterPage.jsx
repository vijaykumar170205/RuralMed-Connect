import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  User,
  HeartPulse,
  Building2,
  Truck,
  Layers,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  Lock,
  FileText
} from 'lucide-react';

const ODISHA_DISTRICTS = [
  'Khordha',
  'Puri',
  'Cuttack',
  'Ganjam',
  'Balasore',
  'Mayurbhanj',
  'Sambalpur',
  'Sundargarh',
  'Koraput',
  'Kendrapara',
  'Jagatsinghpur',
  'Bhadrak',
  'Jajpur',
  'Nayagarh',
  'Angul',
  'Dhenkanal'
];

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState('patient');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    village: '',
    district: 'Khordha',
    state: 'Odisha',
    pincode: '',
    fullAddress: '',
    // Doctor
    registrationNumber: '',
    qualification: 'MBBS',
    specialization: 'General Medicine',
    clinicName: '',
    // Pharmacy
    pharmacyName: '',
    drugLicenceNumber: '',
    pharmacistName: '',
    // Delivery
    vehicleType: 'Motorcycle',
    drivingLicence: '',
    // Supplier
    companyName: '',
    businessRegNumber: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const payload = {
      name: formData.name,
      email: formData.email,
      mobile: formData.mobile,
      password: formData.password,
      role: selectedRole,
      address: {
        village: formData.village,
        district: formData.district,
        state: 'Odisha',
        pincode: formData.pincode,
        fullAddress: formData.fullAddress || `${formData.village}, ${formData.district}, Odisha`,
      },
    };

    if (selectedRole === 'doctor') {
      payload.doctorInfo = {
        registrationNumber: formData.registrationNumber,
        qualification: formData.qualification,
        specialization: formData.specialization,
        clinicName: formData.clinicName || `${formData.name}'s Clinic`,
        clinicAddress: formData.fullAddress,
      };
    } else if (selectedRole === 'pharmacy') {
      payload.pharmacyInfo = {
        pharmacyName: formData.pharmacyName || `${formData.name} Medical Store`,
        drugLicenceNumber: formData.drugLicenceNumber,
        pharmacistName: formData.pharmacistName || formData.name,
      };
    } else if (selectedRole === 'delivery') {
      payload.deliveryInfo = {
        vehicleType: formData.vehicleType,
        drivingLicence: formData.drivingLicence,
        serviceAreas: [formData.village || formData.district],
      };
    } else if (selectedRole === 'supplier') {
      payload.supplierInfo = {
        companyName: formData.companyName || `${formData.name} Wholesale Logistics`,
        businessRegNumber: formData.businessRegNumber,
        warehouseAddress: formData.fullAddress,
      };
    }

    const res = await register(payload);
    setLoading(false);

    if (res.success) {
      navigate(`/${selectedRole}`);
    } else {
      setError(res.message);
    }
  };

  const ROLES = [
    { id: 'patient', label: 'Patient', icon: User },
    { id: 'doctor', label: 'Doctor', icon: HeartPulse },
    { id: 'pharmacy', label: 'Pharmacy', icon: Building2 },
    { id: 'delivery', label: 'Delivery Partner', icon: Truck },
    { id: 'supplier', label: 'Supplier', icon: Layers },
  ];

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-[#FAF8FE]">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="h-14 w-28 rounded-2xl bg-[#5B4B8A]/10 dark:bg-white/10 border border-[#9C8FC7]/30 flex items-center justify-center mx-auto shadow-sm p-1.5">
            <img src="/logo.png" alt="RuralMed Connect" className="h-9 w-auto object-contain" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#24203A]">Join the RuralMed Connect Network</h2>
          <p className="text-xs text-[#6B657F]">
            Connecting patients, doctors, local pharmacies, suppliers, and delivery partners
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="bg-white p-2 rounded-2xl border border-[#E9E4F5] shadow-soft grid grid-cols-2 sm:grid-cols-5 gap-2">
          {ROLES.map((r) => {
            const Icon = r.icon;
            const isSelected = selectedRole === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRole(r.id)}
                className={`flex flex-col items-center justify-center p-2.5 rounded-xl text-xs font-semibold transition-all gap-1.5 ${
                  isSelected
                    ? 'bg-[#5B4B8A] text-white shadow-sm'
                    : 'text-[#24203A] hover:bg-[#E9E4F5]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-[#A7D3A6]' : 'text-[#5B4B8A]'}`} />
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>

        {/* Form Card */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E9E4F5] shadow-card space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Common Details */}
            <h3 className="text-sm font-bold text-[#5B4B8A] border-b border-[#E9E4F5] pb-2">
              1. General Particulars ({selectedRole.toUpperCase()})
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#24203A] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Ramesh Chandra Dash"
                  className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#24203A] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="ramesh@ruralmed.org"
                  className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#24203A] mb-1">Mobile Number (Calling & SMS)</label>
                <input
                  type="tel"
                  required
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="9876543210"
                  className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#24203A] mb-1">Account Password</label>
                <input
                  type="password"
                  required
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                />
              </div>
            </div>

            {/* Geographical Location in Odisha */}
            <h3 className="text-sm font-bold text-[#5B4B8A] border-b border-[#E9E4F5] pb-2 pt-2">
              2. Rural Location in Odisha
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#24203A] mb-1">Village / Town</label>
                <input
                  type="text"
                  required
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  placeholder="e.g. Pipili, Jatni, Begunia"
                  className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#24203A] mb-1">District</label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                >
                  {ODISHA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#24203A] mb-1">PIN Code</label>
                <input
                  type="text"
                  required
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="e.g. 752104"
                  className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                />
              </div>
            </div>

            {/* Role Specific Professional Details */}
            {selectedRole !== 'patient' && (
              <>
                <h3 className="text-sm font-bold text-[#5B4B8A] border-b border-[#E9E4F5] pb-2 pt-2">
                  3. Professional Credentials & Licensing
                </h3>

                {selectedRole === 'doctor' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#24203A] mb-1">
                        Medical Council Registration Number (MCI / State)
                      </label>
                      <input
                        type="text"
                        required
                        name="registrationNumber"
                        value={formData.registrationNumber}
                        onChange={handleChange}
                        placeholder="e.g. OR-MCI-29104"
                        className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#24203A] mb-1">Specialization</label>
                      <input
                        type="text"
                        name="specialization"
                        value={formData.specialization}
                        onChange={handleChange}
                        placeholder="General Medicine / Pediatrics"
                        className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#24203A] mb-1">Clinic / Hospital Name</label>
                      <input
                        type="text"
                        name="clinicName"
                        value={formData.clinicName}
                        onChange={handleChange}
                        placeholder="e.g. Pipili Community Healthcare Center"
                        className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                      />
                    </div>
                  </div>
                )}

                {selectedRole === 'pharmacy' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#24203A] mb-1">
                        Pharmacy Trade Name
                      </label>
                      <input
                        type="text"
                        required
                        name="pharmacyName"
                        value={formData.pharmacyName}
                        onChange={handleChange}
                        placeholder="e.g. Maa Tarini Medical Store"
                        className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#24203A] mb-1">
                        Drug Licence Number (Form 20/21)
                      </label>
                      <input
                        type="text"
                        required
                        name="drugLicenceNumber"
                        value={formData.drugLicenceNumber}
                        onChange={handleChange}
                        placeholder="e.g. DL-20-OD-89102"
                        className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                      />
                    </div>
                  </div>
                )}

                {selectedRole === 'delivery' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#24203A] mb-1">Vehicle Type</label>
                      <select
                        name="vehicleType"
                        value={formData.vehicleType}
                        onChange={handleChange}
                        className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                      >
                        <option value="Motorcycle">Motorcycle</option>
                        <option value="Scooter">Scooter</option>
                        <option value="Electric Bike">Electric Bike</option>
                        <option value="Bicycle">Bicycle</option>
                        <option value="Van">Van / Utility</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#24203A] mb-1">
                        Driving Licence Number
                      </label>
                      <input
                        type="text"
                        name="drivingLicence"
                        value={formData.drivingLicence}
                        onChange={handleChange}
                        placeholder="e.g. OD-02-2022-81920"
                        className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                      />
                    </div>
                  </div>
                )}

                {selectedRole === 'supplier' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#24203A] mb-1">
                        Wholesale Company Name
                      </label>
                      <input
                        type="text"
                        required
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleChange}
                        placeholder="e.g. Utkal Med Distributors LLP"
                        className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#24203A] mb-1">
                        GSTIN / Business Registration
                      </label>
                      <input
                        type="text"
                        required
                        name="businessRegNumber"
                        value={formData.businessRegNumber}
                        onChange={handleChange}
                        placeholder="e.g. GSTIN21AABCU9012F1Z4"
                        className="w-full px-3 py-2 text-sm border border-[#E9E4F5] rounded-xl focus:outline-none focus:border-[#5B4B8A] bg-[#FAF8FE]"
                      />
                    </div>
                  </div>
                )}

                <div className="bg-[#FAF8FE] p-3 rounded-xl border border-[#9C8FC7]/30 text-xs text-[#6B657F] flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#5B4B8A] flex-shrink-0 mt-0.5" />
                  <span>
                    Professional accounts undergo verification review by the Health Administration desk before access to restricted dispensing and wholesale channels.
                  </span>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#5B4B8A] text-white font-semibold text-sm hover:bg-[#4A3C73] transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 mt-4"
            >
              <span>{loading ? 'Creating Account...' : `Register as ${selectedRole.toUpperCase()}`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2">
            <p className="text-xs text-[#6B657F]">
              Already registered?{' '}
              <Link to="/login" className="text-[#5B4B8A] font-semibold hover:underline">
                Sign in to your account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
