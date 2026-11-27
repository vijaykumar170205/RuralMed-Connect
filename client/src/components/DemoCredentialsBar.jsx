import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle } from 'lucide-react';

const DEMO_ACCOUNTS = [
  { role: 'Patient', email: 'patient@ruralmed.org', name: 'Aruna (Patient)', path: '/patient' },
  { role: 'Doctor', email: 'doctor@ruralmed.org', name: 'Dr. Biswaranjan (Doctor)', path: '/doctor' },
  { role: 'Pharmacy', email: 'pharmacy@ruralmed.org', name: 'Jagannath Med (Pharmacy)', path: '/pharmacy' },
  { role: 'Delivery', email: 'delivery@ruralmed.org', name: 'Jitendra (Delivery Partner)', path: '/delivery' },
  { role: 'Wholesaler', email: 'wholesaler@ruralmed.org', name: 'Utkal Pharma (Wholesaler)', path: '/wholesaler' },
  { role: 'Distributor', email: 'distributor@ruralmed.org', name: 'Eastern India (Distributor)', path: '/distributor' },
  { role: 'Manufacturer', email: 'manufacturer@ruralmed.org', name: 'Odisha Formulations (Manufacturer)', path: '/manufacturer' },
  { role: 'Admin', email: 'admin@ruralmed.org', name: 'Dr. Samal (Super Admin)', path: '/admin' },
];

const DemoCredentialsBar = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const handleQuickLogin = async (acc) => {
    const res = await login(acc.email, 'password123');
    if (res.success) {
      navigate(acc.path);
    }
  };

  return (
    <div className="bg-[#FAF8FE] dark:bg-[#120F1D] border-b border-[#E9E4F5] dark:border-[#322B4A] py-1.5 px-4 text-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#5B4B8A] dark:text-[#B1A5DB] font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-[#5B4B8A] dark:text-[#A7D3A6]" />
          <span>8 Ecosystem Stakeholder Roles:</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {DEMO_ACCOUNTS.map((acc) => {
            const isActive = user?.email === acc.email || (acc.role === 'Wholesaler' && user?.role === 'supplier');
            return (
              <button
                key={acc.role}
                onClick={() => handleQuickLogin(acc)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all flex items-center gap-1 ${
                  isActive
                    ? 'bg-[#5B4B8A] dark:bg-[#7E6EB0] text-white shadow-sm ring-1 ring-[#5B4B8A]'
                    : 'bg-[#E9E4F5] dark:bg-[#251F3A] text-[#24203A] dark:text-[#E9E4F5] hover:bg-[#DDD6EE] dark:hover:bg-[#322A4F]'
                }`}
                title={`Login as ${acc.name}`}
              >
                {isActive && <CheckCircle className="w-3 h-3 text-[#A7D3A6]" />}
                <span>{acc.role}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DemoCredentialsBar;
