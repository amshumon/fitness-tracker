import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useNotifications } from './hooks/useNotifications';
import BottomNav from './components/BottomNav';
import NotificationToast from './components/NotificationToast';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Workout from './pages/Workout';
import Diet from './pages/Diet';
import Progress from './pages/Progress';
import Settings from './pages/Settings';
import Recipes from './pages/Recipes';
import AIChat from './pages/AIChat';
import FoodLog from './pages/FoodLog';
import Grocery from './pages/Grocery';
import { initStorage } from './utils/storage';
import { useState, useEffect } from 'react';

function AnimatedRoutes({ notificationPermission, onRequestPermission }) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        className="flex-1 flex flex-col"
      >
        <Routes location={location}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/workout" element={<Workout />} />
          <Route path="/diet" element={<Diet />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/chat" element={<AIChat />} />
          <Route path="/food-log" element={<FoodLog />} />
          <Route path="/grocery" element={<Grocery />} />
          <Route
            path="/settings"
            element={
              <Settings
                notificationPermission={notificationPermission}
                onRequestPermission={onRequestPermission}
              />
            }
          />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  const { toasts, permission, requestPermission, dismissToast } = useNotifications();
  const [isStorageReady, setIsStorageReady] = useState(false);

  useEffect(() => {
    initStorage().then(() => setIsStorageReady(true));
  }, []);

  if (!isStorageReady) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-bg-primary">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full"
        />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-dvh bg-bg-primary max-w-lg mx-auto relative overflow-hidden">
        {/* Global notification toasts */}
        <NotificationToast toasts={toasts} onDismiss={dismissToast} />
        <AnimatedRoutes
          notificationPermission={permission}
          onRequestPermission={requestPermission}
        />
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}

