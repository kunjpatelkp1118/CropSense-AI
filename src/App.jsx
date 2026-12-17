import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';

// Layouts
import DashboardLayout from './components/layout/DashboardLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ImageAnalysis from './pages/ImageAnalysis';
import VideoAnalysis from './pages/VideoAnalysis';
import CropRecommendation from './pages/CropRecommendation';
import FertilizerEstimator from './pages/FertilizerEstimator';
import HarvestCountdown from './pages/HarvestCountdown';
import Shop from './pages/Shop';
import Checkout from './pages/Checkout';
import Analytics from './pages/Analytics';
import OfflineAssistance from './pages/OfflineAssistance';
import Settings from './pages/Settings';
import AdminPanel from './pages/AdminPanel';
import Orders from './pages/Orders';


const ProtectedRoute = ({ children }) => {
  const user = useAppStore((state) => state.user);
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const AdminRoute = ({ children }) => {
  const user = useAppStore((state) => state.user);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

function App() {
  const { theme, setOfflineStatus } = useAppStore();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const handleOnline = () => setOfflineStatus(false);
    const handleOffline = () => setOfflineStatus(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOfflineStatus]);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="analysis/image" element={<ImageAnalysis />} />
          <Route path="analysis/video" element={<VideoAnalysis />} />
          <Route path="tools/recommendation" element={<CropRecommendation />} />
          <Route path="tools/fertilizer" element={<FertilizerEstimator />} />
          <Route path="tools/harvest" element={<HarvestCountdown />} />
          <Route path="marketplace/shop" element={<Shop />} />
          <Route path="marketplace/checkout" element={<Checkout />} />
          <Route path="marketplace/orders" element={<Orders />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="offline" element={<OfflineAssistance />} />
          <Route path="settings" element={<Settings />} />
          <Route path="admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
