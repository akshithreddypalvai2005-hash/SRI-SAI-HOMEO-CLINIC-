import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { FloatingMobileActions } from './components/FloatingMobileActions';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ClinicProvider } from './context/ClinicContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BookAppointmentPage } from './pages/BookAppointmentPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { TimingsPage } from './pages/TimingsPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-800">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/book" element={<BookAppointmentPage />} />
          <Route path="/timings" element={<TimingsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <Footer />
      <FloatingMobileActions />
    </div>
  );
};

export function App() {
  return (
    <ClinicProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </ClinicProvider>
  );
}

export default App;
