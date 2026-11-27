import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { CartProvider } from './context/CartContext';
import './locales/i18n';

// Common Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AlertBanner from './components/AlertBanner';
import CartDrawer from './components/CartDrawer';

// Public Pages
import LandingPage from './pages/LandingPage';
import MedicineFinderPage from './pages/MedicineFinderPage';
import PharmacyLocatorPage from './pages/PharmacyLocatorPage';
import AyurvedaPage from './pages/AyurvedaPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Protected Role Dashboards
import ProtectedRoute from './routes/ProtectedRoute';
import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import PharmacyDashboard from './pages/pharmacy/PharmacyDashboard';
import DeliveryDashboard from './pages/delivery/DeliveryDashboard';
import SupplierDashboard from './pages/supplier/SupplierDashboard';
import WholesalerDashboard from './pages/wholesaler/WholesalerDashboard';
import DistributorDashboard from './pages/distributor/DistributorDashboard';
import ManufacturerDashboard from './pages/manufacturer/ManufacturerDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <SocketProvider>
            <CartProvider>
              <div className="flex flex-col min-h-screen bg-background text-textColor dark:bg-[#14111E] dark:text-[#F3F0FA] transition-colors duration-200">
                <AlertBanner />
                <Navbar />
                <CartDrawer />

              <main className="flex-1">
              <Routes>
                {/* Public Discovery Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/medicines" element={<MedicineFinderPage />} />
                <Route path="/pharmacies" element={<PharmacyLocatorPage />} />
                <Route path="/ayurveda" element={<AyurvedaPage />} />
                <Route path="/shortages" element={<Navigate to="/ayurveda" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* 6 Independent Role Dashboards */}
                <Route
                  path="/patient/*"
                  element={
                    <ProtectedRoute allowedRoles={['patient', 'admin']}>
                      <PatientDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/doctor/*"
                  element={
                    <ProtectedRoute allowedRoles={['doctor', 'admin']}>
                      <DoctorDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/pharmacy/*"
                  element={
                    <ProtectedRoute allowedRoles={['pharmacy', 'admin']}>
                      <PharmacyDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/delivery/*"
                  element={
                    <ProtectedRoute allowedRoles={['delivery', 'admin']}>
                      <DeliveryDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/supplier/*"
                  element={
                    <ProtectedRoute allowedRoles={['supplier', 'wholesaler', 'admin']}>
                      <WholesalerDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/wholesaler/*"
                  element={
                    <ProtectedRoute allowedRoles={['wholesaler', 'supplier', 'admin']}>
                      <WholesalerDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/distributor/*"
                  element={
                    <ProtectedRoute allowedRoles={['distributor', 'admin']}>
                      <DistributorDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/manufacturer/*"
                  element={
                    <ProtectedRoute allowedRoles={['manufacturer', 'admin']}>
                      <ManufacturerDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/*"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            <Footer />
          </div>
            </CartProvider>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
  );
}

export default App;
