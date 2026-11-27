import React, { useState } from 'react';
import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, ArrowRight, Stethoscope, Sparkles, UserCheck, Store, Truck, Factory, Shield } from 'lucide-react';

const ROLE_PRESETS = {
  doctor: {
    title: 'Doctor Portal',
    email: 'doctor@ruralmed.org',
    name: 'Dr. Biswaranjan (Doctor)',
    desc: 'Access patient vicinity medicine discovery, digital QR prescription generator, and pharmacist direct bridge.'
  },
  patient: {
    title: 'Patient Portal',
    email: 'patient@ruralmed.org',
    name: 'Aruna Nayak (Patient)',
    desc: 'Access medicine finder, prescription management, and pooled village delivery tracking.'
  },
  pharmacy: {
    title: 'Pharmacy Hub',
    email: 'pharmacy@ruralmed.org',
    name: 'Shree Jagannath Med (Pharmacy)',
    desc: 'Manage inventory batches, QR authenticity, incoming requests, and replenishment.'
  },
  delivery: {
    title: 'Delivery Partner Portal',
    email: 'delivery@ruralmed.org',
    name: 'Jitendra (Delivery Partner)',
    desc: 'Manage clustered village deliveries and update transport logs.'
  },
  supplier: {
    title: 'Wholesale Supplier Portal',
    email: 'supplier@ruralmed.org',
    name: 'Utkal Pharma (Supplier)',
    desc: 'Fulfill bulk replenishment requests and log dispatch batches.'
  },
  admin: {
    title: 'System Admin Console',
    email: 'admin@ruralmed.org',
    name: 'Dr. Debabrata Samal (Admin)',
    desc: 'Compliance monitoring, license verification, shortage analytics, and audit logging.'
  }
};

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, isAuthenticated, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [switching, setSwitching] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8FE] dark:bg-[#14111E] text-xs text-[#5B4B8A] dark:text-[#B1A5DB]">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-[#5B4B8A] border-t-transparent rounded-full animate-spin" />
          <span>Verifying security session...</span>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated) {
    const targetRole = allowedRoles[0] || 'doctor';
    const targetPreset = ROLE_PRESETS[targetRole] || ROLE_PRESETS.doctor;

    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-[#FAF8FE] dark:bg-[#14111E]">
        <div className="max-w-md w-full bg-white dark:bg-[#1E1A2D] rounded-3xl p-6 border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#5B4B8A]/10 dark:bg-[#5B4B8A]/30 text-[#5B4B8A] dark:text-[#B1A5DB] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#24203A] dark:text-[#F3F0FA]">
              Authentication Required for {targetPreset.title}
            </h3>
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0] mt-1">
              {targetPreset.desc}
            </p>
          </div>

          <div className="p-4 bg-[#FAF8FE] dark:bg-[#14111E] rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] text-left space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#5B4B8A] dark:text-[#B1A5DB]">1-Click Demo Login</span>
              <span className="text-[10px] text-gray-500">Evaluator / Judge Mode</span>
            </div>
            <button
              onClick={async () => {
                setSwitching(true);
                const res = await login(targetPreset.email, 'password123');
                setSwitching(false);
                if (res.success) {
                  navigate(location.pathname);
                }
              }}
              disabled={switching}
              className="w-full btn-primary text-xs py-2 flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#A7D3A6]" />
              <span>{switching ? 'Signing In...' : `Sign In as ${targetPreset.name}`}</span>
            </button>
          </div>

          <div className="pt-2 border-t border-[#E9E4F5] dark:border-[#322B4A] flex justify-between text-xs">
            <button
              onClick={() => navigate('/login')}
              className="text-[#5B4B8A] dark:text-[#B1A5DB] font-semibold hover:underline"
            >
              Custom Email Login
            </button>
            <button
              onClick={() => navigate('/')}
              className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Role mismatch
  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    const targetRole = allowedRoles[0];
    const targetPreset = ROLE_PRESETS[targetRole] || ROLE_PRESETS.doctor;

    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-[#FAF8FE] dark:bg-[#14111E]">
        <div className="max-w-md w-full bg-white dark:bg-[#1E1A2D] rounded-3xl p-6 border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#24203A] dark:text-[#F3F0FA]">
                Role Access Switcher
              </h3>
              <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">
                Target: <strong className="text-[#5B4B8A] dark:text-[#B1A5DB]">{targetPreset.title}</strong>
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF8FE] dark:bg-[#14111E] border border-[#E9E4F5] dark:border-[#322B4A] text-xs space-y-1">
            <p className="text-gray-500 dark:text-gray-400">Currently Logged In As:</p>
            <p className="font-bold text-[#24203A] dark:text-[#F3F0FA]">{user?.name} ({user?.email})</p>
            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-[#E9E4F5] dark:bg-[#2B2544] text-[#5B4B8A] dark:text-[#B1A5DB] uppercase">
              Current Role: {user?.role}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">
              To view this console, switch to the authorized demo role:
            </p>
            <button
              onClick={async () => {
                setSwitching(true);
                const res = await login(targetPreset.email, 'password123');
                setSwitching(false);
                if (res.success) {
                  navigate(location.pathname);
                }
              }}
              disabled={switching}
              className="w-full btn-primary text-xs py-2.5 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#A7D3A6]" />
              <span>{switching ? 'Switching Role...' : `1-Click Switch to ${targetPreset.name}`}</span>
            </button>

            <button
              onClick={() => navigate(`/${user?.role}`)}
              className="w-full py-2 rounded-xl border border-[#E9E4F5] dark:border-[#322B4A] text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#252038] transition-colors"
            >
              Continue to My {user?.role} Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
