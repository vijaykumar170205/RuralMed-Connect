import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const DEMO_PRESETS = [
  { role: 'Patient', email: 'patient@ruralmed.org', name: 'Aruna Nayak (Patient)', path: '/patient' },
  { role: 'Doctor', email: 'doctor@ruralmed.org', name: 'Dr. Biswaranjan (Doctor)', path: '/doctor' },
  { role: 'Pharmacy', email: 'pharmacy@ruralmed.org', name: 'Shree Jagannath Med (Pharmacy)', path: '/pharmacy' },
  { role: 'Delivery', email: 'delivery@ruralmed.org', name: 'Jitendra (Delivery Partner)', path: '/delivery' },
  { role: 'Supplier', email: 'supplier@ruralmed.org', name: 'Utkal Pharma (Supplier)', path: '/supplier' },
  { role: 'Admin', email: 'admin@ruralmed.org', name: 'Dr. Debabrata Samal (Admin)', path: '/admin' },
];

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      navigate(`/${res.user.role}`);
    } else {
      setError(res.message);
    }
  };

  const handleQuickDemoLogin = async (preset) => {
    setEmail(preset.email);
    setPassword('password123');
    setLoading(true);
    const res = await login(preset.email, 'password123');
    setLoading(false);
    if (res.success) {
      navigate(preset.path);
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-[#FAF8FE] dark:bg-[#14111E] text-[#24203A] dark:text-[#F3F0FA] transition-colors duration-200">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="h-14 w-28 rounded-2xl bg-[#5B4B8A]/10 dark:bg-white/10 border border-[#9C8FC7]/30 flex items-center justify-center mx-auto shadow-sm p-1.5">
            <img src="/logo.png" alt="RuralMed Connect" className="h-9 w-auto object-contain" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#24203A] dark:text-[#F3F0FA]">Sign in to RuralMed Connect</h2>
          <p className="text-xs text-[#6B657F] dark:text-[#A8A1C0]">
            Access your healthcare dashboard, inventory, or delivery orders
          </p>
        </div>

        {/* 1-Click Demo Account Quick Login Box */}
        <div className="bg-[#E9E4F5] dark:bg-[#1E1A2D] p-4 rounded-2xl border border-[#9C8FC7]/40 dark:border-[#322B4A] space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#5B4B8A] dark:text-[#B1A5DB]">
            <Sparkles className="w-4 h-4 text-[#5B4B8A] dark:text-[#A7D3A6]" />
            <span>Hackathon Quick-Login: Select Any Role</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {DEMO_PRESETS.map((p) => (
              <button
                key={p.role}
                type="button"
                onClick={() => handleQuickDemoLogin(p)}
                className="p-2 text-left bg-white dark:bg-[#251F3A] hover:bg-[#FAF8FE] dark:hover:bg-[#2F274A] border border-[#9C8FC7]/30 dark:border-[#322B4A] rounded-xl transition-all shadow-sm hover:border-[#5B4B8A]"
              >
                <p className="text-xs font-bold text-[#5B4B8A] dark:text-[#A7D3A6]">{p.role}</p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">{p.name.split(' ')[0]}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="bg-white dark:bg-[#1E1A2D] p-6 rounded-2xl border border-[#E9E4F5] dark:border-[#322B4A] shadow-card space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-400 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="doctor@ruralmed.org"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-[#E9E4F5] dark:border-[#322B4A] rounded-xl focus:outline-none focus:border-[#5B4B8A] dark:focus:border-[#7E6EB0] bg-[#FAF8FE] dark:bg-[#14111E] text-[#24203A] dark:text-[#F3F0FA]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#24203A] dark:text-[#F3F0FA] mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-[#E9E4F5] dark:border-[#322B4A] rounded-xl focus:outline-none focus:border-[#5B4B8A] dark:focus:border-[#7E6EB0] bg-[#FAF8FE] dark:bg-[#14111E] text-[#24203A] dark:text-[#F3F0FA]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#5B4B8A] text-white font-semibold text-sm hover:bg-[#4A3C73] transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
            >
              <span>{loading ? 'Verifying...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2">
            <p className="text-xs text-[#6B657F]">
              Don't have an account?{' '}
              <Link to="/register" className="text-[#5B4B8A] font-semibold hover:underline">
                Register as a Patient or Healthcare Professional
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
