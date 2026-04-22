import { useState, useEffect, useCallback, useRef } from 'react';
import { getCurrentHHMM, getToday } from '../utils/dates';
import { getNotificationPrefs, saveNotificationPrefs, getMealSchedule } from '../utils/storage';
import { MEALS, DEFAULT_MEAL_SCHEDULE } from '../utils/workoutData';

/**
 * Smart notification system:
 * - Checks every 30s if current time matches a meal schedule
 * - Fires Browser Notification API (if granted) 
 * - Falls back to in-app toast
 * - Water reminders every 2 hours (9am–9pm)
 * - Prevents duplicate notifications per meal per day
 */
export function useNotifications() {
  const [toasts, setToasts] = useState([]);
  const [permission, setPermission] = useState('default');
  const firedRef = useRef({}); // track what we've fired this session

  // Load initial permission state
  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  // Request notification permission
  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      setPermission('denied');
      return 'denied';
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    // Save to prefs
    const prefs = getNotificationPrefs();
    saveNotificationPrefs({ ...prefs, permission: result });
    return result;
  }, []);

  // Add in-app toast
  const addToast = useCallback((toast) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { ...toast, id }]);
    // Auto-dismiss after 8s
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 8000);
  }, []);

  // Dismiss a toast
  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Fire a notification (browser + in-app)
  const fireNotification = useCallback((title, body, icon = '🍽️') => {
    // Browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.ready.then(registration => {
            registration.showNotification(title, { body, icon: '/pwa-192x192.png', badge: '/pwa-192x192.png', tag: title });
          }).catch(() => {
            new Notification(title, { body, icon: '/pwa-192x192.png' });
          });
        } else {
          new Notification(title, { body, icon: '/pwa-192x192.png' });
        }
      } catch (e) {
        console.warn('Notification failed:', e);
      }
    }
    // Always show in-app toast as well
    addToast({ title, body, icon });
  }, [addToast]);

  // Check meal times — runs every 30 seconds
  useEffect(() => {
    const prefs = getNotificationPrefs();
    if (!prefs.meals && !prefs.water) return;

    const check = () => {
      const now = getCurrentHHMM();
      const today = getToday();
      const schedule = getMealSchedule() || DEFAULT_MEAL_SCHEDULE;
      const currentPrefs = getNotificationPrefs();

      // Meal reminders
      if (currentPrefs.meals) {
        MEALS.forEach(meal => {
          const mealTime = schedule[meal.id] || meal.defaultTime;
          const firedKey = `${meal.id}_${today}`;

          if (now === mealTime && !firedRef.current[firedKey]) {
            firedRef.current[firedKey] = true;
            fireNotification(
              `Time for ${meal.name}! ${meal.icon}`,
              meal.description,
              meal.icon
            );
            // Persist to avoid re-fire on page reload
            const savedPrefs = getNotificationPrefs();
            saveNotificationPrefs({
              ...savedPrefs,
              lastFiredMeals: { ...savedPrefs.lastFiredMeals, [firedKey]: true },
            });
          }
        });
      }

      // Water reminders (every 2 hours from 9am to 9pm)
      if (currentPrefs.water) {
        const [h, m] = now.split(':').map(Number);
        if (h >= 9 && h <= 21 && h % 2 === 0 && m === 0) {
          const waterKey = `water_${today}_${h}`;
          if (!firedRef.current[waterKey]) {
            firedRef.current[waterKey] = true;
            fireNotification(
              '💧 Drink Water!',
              'Stay hydrated — drink a glass of water now.',
              '💧'
            );
          }
        }
      }
    };

    // Load previously fired notifications
    const initPrefs = getNotificationPrefs();
    if (initPrefs.lastFiredMeals) {
      Object.keys(initPrefs.lastFiredMeals).forEach(key => {
        if (key.endsWith(`_${getToday()}`)) {
          firedRef.current[key] = true;
        }
      });
    }

    check(); // Initial check
    const interval = setInterval(check, 30000); // Every 30 seconds
    return () => clearInterval(interval);
  }, [fireNotification]);

  return {
    toasts,
    permission,
    requestPermission,
    addToast,
    dismissToast,
    fireNotification,
  };
}
