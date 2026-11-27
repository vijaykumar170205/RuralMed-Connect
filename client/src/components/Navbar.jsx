import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { useTranslation } from 'react-i18next';
import {
  MapPin,
  Flame,
  Globe,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ChevronDown,
  LayoutDashboard,
  Sun,
  Moon,
  Monitor,
  LayoutGrid,
  Check,
  Stethoscope,
  Building2,
  Truck,
  Layers,
  UserCheck,
  ShoppingCart
} from 'lucide-react';

const ECOSYSTEM_ROLES = [
  {
    roleKey: 'patient',
    name: 'Patient Portal',
    email: 'patient@ruralmed.org',
    path: '/patient',
    icon: UserCheck,
    desc: 'Medicine finder, Rx & orders'
  },
  {
    roleKey: 'doctor',
    name: 'Doctor Console',
    email: 'doctor@ruralmed.org',
    path: '/doctor',
    icon: Stethoscope,
    desc: 'Patient vicinity search & digital Rx'
  },
  {
    roleKey: 'pharmacy',
    name: 'Pharmacy Hub',
    email: 'pharmacy@ruralmed.org',
    path: '/pharmacy',
    icon: Building2,
    desc: 'FEFO batch inventory & replenishment'
  },
  {
    roleKey: 'delivery',
    name: 'Delivery Partner',
    email: 'delivery@ruralmed.org',
    path: '/delivery',
    icon: Truck,
    desc: 'Village shared routes & OTP tracking'
  },
  {
    roleKey: 'wholesaler',
    name: 'Wholesaler Depot',
    email: 'wholesaler@ruralmed.org',
    path: '/wholesaler',
    icon: Layers,
    desc: 'B2B Wholesale inventory & billing'
  },
  {
    roleKey: 'distributor',
    name: 'Distributor Console',
    email: 'distributor@ruralmed.org',
    path: '/distributor',
    icon: Layers,
    desc: 'Regional distribution & orders'
  },
  {
    roleKey: 'admin',
    name: 'Administrator',
    email: 'admin@ruralmed.org',
    path: '/admin',
    icon: ShieldCheck,
    desc: 'Central supply chain analytics & audit desk'
  },
];

const Navbar = () => {
  const { user, isAuthenticated, login, logout, role } = useAuth();
  const { unreadCount } = useSocket();
  const { theme, isDark, setTheme } = useTheme();
  const { totalCount, setIsCartOpen } = useCart();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const roleDropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(event.target)) {
        setRoleDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('ruralmed_lang', lang);
    setLangMenuOpen(false);
  };

  const getDashboardPath = () => {
    if (!role) return '/login';
    if (role === 'supplier' || role === 'wholesaler') return '/wholesaler';
    return `/${role}`;
  };

  const handleSelectRolePortal = async (r) => {
    setRoleDropdownOpen(false);
    setMobileMenuOpen(false);
    if (user?.role === r.roleKey) {
      navigate(r.path);
    } else {
      const res = await login(r.email, 'password123');
      navigate(r.path);
    }
  };

  const currentRoleObj = ECOSYSTEM_ROLES.find((r) => r.roleKey === user?.role);

  // Dynamic Header Palette based on active section
  const getHeaderTheme = () => {
    const path = location.pathname;
    // Turmeric Warm Theme for Medicines
    if (path.startsWith('/medicines') || path.startsWith('/medicine')) {
      return {
        headerBg: 'bg-gradient-to-r from-[#78350F] via-[#B45309] to-[#D97706] border-b border-amber-600/30',
        brandAccent: 'text-[#FDE68A]',
        activePill: 'bg-white/20 text-[#FDE68A] font-extrabold shadow-inner',
        ringColor: 'focus:ring-[#FDE68A]',
        badgeBg: 'bg-[#FDE68A] text-[#78350F]',
        iconColor: 'text-[#FDE68A]',
        mobileActive: 'bg-white/20 text-[#FDE68A] font-bold',
      };
    }
    // Herbal Botanical Green Theme for Ayurveda
    if (path.startsWith('/ayurveda')) {
      return {
        headerBg: 'bg-gradient-to-r from-[#1E5E3A] via-[#246B43] to-[#2D734B] border-b border-emerald-600/30',
        brandAccent: 'text-[#A7D3A6]',
        activePill: 'bg-white/20 text-[#A7D3A6] font-extrabold shadow-inner',
        ringColor: 'focus:ring-[#A7D3A6]',
        badgeBg: 'bg-[#A7D3A6] text-[#14111E]',
        iconColor: 'text-[#A7D3A6]',
        mobileActive: 'bg-white/20 text-[#A7D3A6] font-bold',
      };
    }
    // Dark Blue Theme for Pharmacy Locator & Pharmacy routes
    if (path.startsWith('/pharmacies') || path.startsWith('/pharmacy-locator')) {
      return {
        headerBg: 'bg-gradient-to-r from-[#0A192F] via-[#0F294D] to-[#1E3A8A] border-b border-sky-600/30',
        brandAccent: 'text-[#38BDF8]',
        activePill: 'bg-white/20 text-[#38BDF8] font-extrabold shadow-inner',
        ringColor: 'focus:ring-[#38BDF8]',
        badgeBg: 'bg-[#38BDF8] text-[#0A192F]',
        iconColor: 'text-[#38BDF8]',
        mobileActive: 'bg-white/20 text-[#38BDF8] font-bold',
      };
    }
    // Default Lavender Theme for Home and Dashboards
    return {
      headerBg: 'bg-[#5B4B8A] dark:bg-[#1A152B] border-b border-transparent dark:border-[#322B4A]/60',
      brandAccent: 'text-[#A7D3A6]',
      activePill: 'bg-white/20 text-white font-extrabold shadow-inner',
      ringColor: 'focus:ring-[#A7D3A6]',
      badgeBg: 'bg-[#A7D3A6] text-[#14111E]',
      iconColor: 'text-[#A7D3A6]',
      mobileActive: 'bg-white/20 text-white font-bold',
    };
  };

  const headerTheme = getHeaderTheme();

  return (
    <header className={`sticky top-0 z-40 text-white shadow-md transition-all duration-300 ${headerTheme.headerBg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left Section: Brand Logo (Static branding, redirect disabled) */}
          <div className="flex items-center gap-2.5 flex-shrink-0 cursor-default select-none">
            <div className="h-10 px-2 rounded-xl bg-white/10 dark:bg-white/15 border border-white/20 flex items-center justify-center shadow-sm">
              <img src="/logo.png" alt="RuralMed Connect" className="h-7 w-auto object-contain drop-shadow-sm" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                RuralMed <span className={`font-extrabold transition-colors duration-300 ${headerTheme.brandAccent}`}>Connect</span>
              </span>
              <p className="text-[10px] text-[#E9E4F5] dark:text-[#A8A1C0] leading-none hidden sm:block">
                Smart Rural Medicine Ecosystem
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links with Equal Breadth & Dynamic Tab Highlight */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {/* Home Link on the left side of Dashboard */}
            <Link
              to="/"
              className={`w-24 xl:w-28 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors text-center flex items-center justify-center ${
                location.pathname === '/'
                  ? headerTheme.activePill
                  : 'text-[#E9E4F5] hover:text-white hover:bg-white/10'
              }`}
            >
              HOME
            </Link>

            {/* Dashboard Link styled identically to other links */}
            <Link
              to={getDashboardPath()}
              className={`w-24 xl:w-28 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors text-center flex items-center justify-center ${
                ['/patient', '/doctor', '/pharmacy', '/delivery', '/wholesaler', '/distributor', '/admin'].some((p) =>
                  location.pathname.startsWith(p)
                )
                  ? headerTheme.activePill
                  : 'text-[#E9E4F5] hover:text-white hover:bg-white/10'
              }`}
            >
              DASHBOARD
            </Link>

            <Link
              to="/medicines"
              className={`w-24 xl:w-28 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors text-center flex items-center justify-center ${
                location.pathname.startsWith('/medicines') || location.pathname.startsWith('/medicine')
                  ? headerTheme.activePill
                  : 'text-[#E9E4F5] hover:text-white hover:bg-white/10'
              }`}
            >
              MEDICINE
            </Link>

            <Link
              to="/pharmacies"
              className={`w-24 xl:w-28 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors text-center flex items-center justify-center ${
                location.pathname.startsWith('/pharmacies') || location.pathname.startsWith('/pharmacy-locator')
                  ? headerTheme.activePill
                  : 'text-[#E9E4F5] hover:text-white hover:bg-white/10'
              }`}
            >
              PHARMACY
            </Link>

            <Link
              to="/ayurveda"
              className={`w-24 xl:w-28 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors text-center flex items-center justify-center ${
                location.pathname.startsWith('/ayurveda')
                  ? headerTheme.activePill
                  : 'text-[#E9E4F5] hover:text-white hover:bg-white/10'
              }`}
            >
              AYURVEDA
            </Link>
          </nav>

          {/* Right Utility Group */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Dark Mode Theme Toggle */}
            <div className="relative">
              <button
                onClick={() => setThemeMenuOpen(!themeMenuOpen)}
                className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white focus:outline-none focus:ring-2 focus:ring-[#A7D3A6]"
                title={`Theme: ${theme.toUpperCase()} (Click to toggle)`}
                aria-label="Color theme selection"
              >
                {isDark ? (
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[#A7D3A6]" />
                )}
                <span className="hidden lg:inline capitalize font-semibold text-[11px]">{theme}</span>
                <ChevronDown className="w-3 h-3 text-[#E9E4F5]" />
              </button>

              {themeMenuOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-[#1E1A2D] rounded-xl shadow-dropdown py-1 text-xs text-[#24203A] dark:text-[#F3F0FA] border border-[#E9E4F5] dark:border-[#322B4A] z-50">
                  <button
                    onClick={() => { setTheme('light'); setThemeMenuOpen(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-[#E9E4F5] dark:hover:bg-[#2B2544] font-medium ${
                      theme === 'light' ? 'text-[#5B4B8A] dark:text-[#A7D3A6] font-bold' : ''
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                    <span>Light</span>
                  </button>
                  <button
                    onClick={() => { setTheme('dark'); setThemeMenuOpen(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-[#E9E4F5] dark:hover:bg-[#2B2544] font-medium ${
                      theme === 'dark' ? 'text-[#5B4B8A] dark:text-[#A7D3A6] font-bold' : ''
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5 text-[#A7D3A6]" />
                    <span>Dark</span>
                  </button>
                  <button
                    onClick={() => { setTheme('system'); setThemeMenuOpen(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-[#E9E4F5] dark:hover:bg-[#2B2544] font-medium ${
                      theme === 'system' ? 'text-[#5B4B8A] dark:text-[#A7D3A6] font-bold' : ''
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5 text-blue-400" />
                    <span>System</span>
                  </button>
                </div>
              )}
            </div>

            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
              >
                <Globe className="w-3.5 h-3.5 text-[#A7D3A6]" />
                <span className="uppercase font-semibold">{i18n.language}</span>
                <ChevronDown className="w-3 h-3 text-[#E9E4F5]" />
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-[#1E1A2D] rounded-xl shadow-dropdown py-1 text-xs text-[#24203A] dark:text-[#F3F0FA] border border-[#E9E4F5] dark:border-[#322B4A] z-50">
                  <button
                    onClick={() => changeLanguage('en')}
                    className="w-full text-left px-3 py-2 hover:bg-[#E9E4F5] dark:hover:bg-[#2B2544] font-medium"
                  >
                    English
                  </button>
                  <button
                    onClick={() => changeLanguage('hi')}
                    className="w-full text-left px-3 py-2 hover:bg-[#E9E4F5] dark:hover:bg-[#2B2544] font-medium"
                  >
                    हिंदी (Hindi)
                  </button>
                  <button
                    onClick={() => changeLanguage('or')}
                    className="w-full text-left px-3 py-2 hover:bg-[#E9E4F5] dark:hover:bg-[#2B2544] font-medium"
                  >
                    ଓଡ଼ିଆ (Odia)
                  </button>
                </div>
              )}
            </div>

            {/* Shopping Cart Header Trigger - Sized similarly to Dark Mode option */}
            <button
              onClick={() => setIsCartOpen(true)}
              className={`relative flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white focus:outline-none focus:ring-2 ${headerTheme.ringColor}`}
              title="View Medicine Cart"
              aria-label="View Medicine Cart"
            >
              <ShoppingCart className={`w-3.5 h-3.5 ${headerTheme.brandAccent}`} />
              <span className="hidden lg:inline capitalize font-semibold text-[11px]">Cart</span>
              {totalCount > 0 && (
                <span className={`min-w-4 h-4 px-1 rounded-full ${headerTheme.badgeBg} text-[10px] font-extrabold flex items-center justify-center shadow-xs`}>
                  {totalCount}
                </span>
              )}
            </button>

            {/* Notifications Indicator */}
            {isAuthenticated && (
              <Link
                to={getDashboardPath()}
                className="relative p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Notifications"
              >
                <Bell className="w-4 h-4 text-[#A7D3A6]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#C9402F] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}

            {/* User Profile / Auth Action (Contains Logout) - Breadth matched to Cart */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="relative flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white focus:outline-none focus:ring-2 focus:ring-[#A7D3A6]"
                  title={user?.name || 'User Profile'}
                  aria-label="User Profile"
                >
                  <User className="w-3.5 h-3.5 text-[#A7D3A6]" />
                  <span className="hidden lg:inline capitalize font-semibold text-[11px] truncate max-w-[50px]">
                    {user?.name ? user.name.split(' ')[0] : 'User'}
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#E9E4F5]" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#1E1A2D] rounded-xl shadow-dropdown py-2 text-xs text-[#24203A] dark:text-[#F3F0FA] border border-[#E9E4F5] dark:border-[#322B4A] z-50">
                    <div className="px-3 py-2 border-b border-[#E9E4F5] dark:border-[#322B4A]">
                      <p className="font-bold text-sm text-[#5B4B8A] dark:text-[#B1A5DB]">{user?.name}</p>
                      <p className="text-gray-500 dark:text-gray-400 text-[11px] truncate">{user?.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#E9E4F5] dark:bg-[#2B2544] text-[#5B4B8A] dark:text-[#B1A5DB] capitalize">
                        Role: {user?.role}
                      </span>
                    </div>

                    <Link
                      to={getDashboardPath()}
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-[#E9E4F5] dark:hover:bg-[#2B2544] font-medium text-[#24203A] dark:text-[#F3F0FA]"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#5B4B8A] dark:text-[#A7D3A6]" />
                      <span>{t('nav.dashboard')}</span>
                    </Link>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 font-medium border-t border-[#E9E4F5] dark:border-[#322B4A] mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('nav.logout')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#A7D3A6] text-[#24203A] hover:bg-[#95C794] transition-all shadow-sm"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}

            <div className="h-5 w-px bg-white/20 hidden sm:block" />

            {/* Shifted to Last of Screen: Three Horizontal Lines (Menu) + Person Symbol (User) */}
            <div className="relative" ref={roleDropdownRef}>
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white focus:outline-none focus:ring-2 focus:ring-[#A7D3A6] shadow-sm active:scale-95"
                aria-label="Healthcare Portals Menu"
                title="Switch Healthcare Portal"
              >
                <Menu className="w-3.5 h-3.5 text-[#E9E4F5]" />
                <User className="w-3.5 h-3.5 text-[#A7D3A6]" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white dark:bg-[#1E1A2D] rounded-2xl shadow-dropdown py-2 text-xs text-[#24203A] dark:text-[#F3F0FA] border border-[#E9E4F5] dark:border-[#322B4A] z-50 animate-scale-up">
                  <div className="px-3.5 py-2 border-b border-[#E9E4F5] dark:border-[#322B4A] flex items-center justify-between">
                    <div>
                      <p className="font-bold text-xs text-[#5B4B8A] dark:text-[#B1A5DB]">Healthcare Portals</p>
                      <p className="text-[10px] text-[#6B657F] dark:text-[#A8A1C0]">Switch role & access console</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#A7D3A6]/20 text-[#2E9E6B] dark:text-[#A7D3A6]">
                      {ECOSYSTEM_ROLES.length} Portals
                    </span>
                  </div>

                  <div className="py-1 max-h-[70vh] overflow-y-auto">
                    {ECOSYSTEM_ROLES.map((r) => {
                      const Icon = r.icon;
                      const isActive = user?.role === r.roleKey;
                      return (
                        <button
                          key={r.roleKey}
                          onClick={() => handleSelectRolePortal(r)}
                          className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between hover:bg-[#E9E4F5] dark:hover:bg-[#2B2544] transition-colors ${
                            isActive ? 'bg-[#FAF8FE] dark:bg-[#251F3A]' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                                isActive
                                  ? 'bg-[#5B4B8A] text-white dark:bg-[#A7D3A6] dark:text-[#14111E] shadow-sm'
                                  : 'bg-[#E9E4F5] dark:bg-[#251F3A] text-[#5B4B8A] dark:text-[#B1A5DB]'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <p
                                  className={`font-bold text-xs ${
                                    isActive
                                      ? 'text-[#5B4B8A] dark:text-[#A7D3A6]'
                                      : 'text-[#24203A] dark:text-[#F3F0FA]'
                                  }`}
                                >
                                  {r.name}
                                </p>
                                {isActive && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-[#2E9E6B]/15 text-[#2E9E6B] dark:text-[#34D399]">
                                    Active
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-[#6B657F] dark:text-[#A8A1C0] leading-tight">
                                {r.desc}
                              </p>
                            </div>
                          </div>
                          {isActive && (
                            <Check className="w-4 h-4 text-[#2E9E6B] dark:text-[#34D399] flex-shrink-0 ml-2" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isAuthenticated && (
                    <div className="p-2 border-t border-[#E9E4F5] dark:border-[#322B4A]">
                      <button
                        onClick={() => {
                          setRoleDropdownOpen(false);
                          logout();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 font-semibold text-xs transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t('nav.logout')}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 py-3 space-y-3">
            {/* Navigation links */}
            <div className="space-y-1">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                  location.pathname === '/'
                    ? headerTheme.mobileActive
                    : 'text-[#E9E4F5] hover:bg-white/10'
                }`}
              >
                HOME
              </Link>
              <Link
                to={getDashboardPath()}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                  ['/patient', '/doctor', '/pharmacy', '/delivery', '/wholesaler', '/distributor', '/admin'].some((p) =>
                    location.pathname.startsWith(p)
                  )
                    ? headerTheme.mobileActive
                    : 'text-[#E9E4F5] hover:bg-white/10'
                }`}
              >
                DASHBOARD
              </Link>
              <Link
                to="/medicines"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                  location.pathname.startsWith('/medicines') || location.pathname.startsWith('/medicine')
                    ? headerTheme.mobileActive
                    : 'text-[#E9E4F5] hover:bg-white/10'
                }`}
              >
                MEDICINE
              </Link>
              <Link
                to="/pharmacies"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                  location.pathname.startsWith('/pharmacies') || location.pathname.startsWith('/pharmacy-locator')
                    ? headerTheme.mobileActive
                    : 'text-[#E9E4F5] hover:bg-white/10'
                }`}
              >
                PHARMACY
              </Link>
              <Link
                to="/ayurveda"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                  location.pathname.startsWith('/ayurveda')
                    ? headerTheme.mobileActive
                    : 'text-[#E9E4F5] hover:bg-white/10'
                }`}
              >
                AYURVEDA
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsCartOpen(true);
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-[#E9E4F5] hover:bg-white/10"
              >
                <div className="flex items-center gap-2">
                  <ShoppingCart className={`w-4 h-4 ${headerTheme.brandAccent}`} />
                  <span>Medicine Cart</span>
                </div>
                {totalCount > 0 && (
                  <span className={`min-w-5 h-5 px-1.5 rounded-full ${headerTheme.badgeBg} text-xs font-bold flex items-center justify-center`}>
                    {totalCount}
                  </span>
                )}
              </button>
            </div>

            {/* Role Portals in Mobile Menu */}
            <div className="pt-2 border-t border-white/10">
              <p className="px-3 text-[10px] uppercase font-bold text-[#A7D3A6] tracking-wider mb-1.5">
                Switch Healthcare Portal
              </p>
              <div className="grid grid-cols-2 gap-1.5 px-2">
                {ECOSYSTEM_ROLES.map((r) => {
                  const Icon = r.icon;
                  const isActive = user?.role === r.roleKey;
                  return (
                    <button
                      key={r.roleKey}
                      onClick={() => handleSelectRolePortal(r)}
                      className={`flex items-center gap-2 p-2 rounded-xl text-left text-xs transition-colors ${
                        isActive
                          ? 'bg-white/20 text-[#A7D3A6] font-bold border border-[#A7D3A6]/40'
                          : 'bg-white/10 hover:bg-white/15 text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 text-[#A7D3A6] flex-shrink-0" />
                      <span className="truncate">{r.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
