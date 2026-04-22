import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocalStorage } from '../hooks/useLocalStorage';
import GlassCard from '../components/GlassCard';
import { formatTime } from '../utils/dates';
import { getStorageUsage, resetAllData } from '../utils/storage';
import { MEALS, DEFAULT_MEAL_SCHEDULE, calculateProteinGoal } from '../utils/workoutData';

export default function Settings({ notificationPermission, onRequestPermission }) {
  const [userProfile, setUserProfile] = useLocalStorage('ft_user_profile', {
    heightFt: 5, heightIn: 11, weight: 78, proteinGoal: 156,
  });
  const [mealSchedule, setMealSchedule] = useLocalStorage('ft_meal_schedule', null);
  const [notifPrefs, setNotifPrefs] = useLocalStorage('ft_notifications', {
    meals: true, workout: true, water: true,
  });

  const [showConfirm, setShowConfirm] = useState(false);
  const [profileEditing, setProfileEditing] = useState(false);
  const [tempProfile, setTempProfile] = useState({ ...userProfile });

  const schedule = mealSchedule || DEFAULT_MEAL_SCHEDULE;
  const storageUsage = getStorageUsage();

  const handleSaveProfile = () => {
    const weight = parseFloat(tempProfile.weight) || 78;
    const goal = calculateProteinGoal(weight);
    const updated = { ...tempProfile, weight, proteinGoal: goal };
    setUserProfile(updated);
    setTempProfile(updated);
    setProfileEditing(false);
  };

  const handleUpdateMealTime = (mealId, time) => {
    setMealSchedule({ ...schedule, [mealId]: time });
  };

  const toggleNotif = (key) => {
    setNotifPrefs(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleReset = () => {
    resetAllData();
    window.location.reload();
  };

  return (
    <div className="flex-1 px-4 pt-2 pb-nav space-y-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-text-primary">Settings</h1>
        <p className="text-sm text-text-secondary">Profile & preferences</p>
      </motion.div>

      {/* User Profile */}
      <GlassCard delay={0.05}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-text-secondary">👤 Your Profile</h3>
          <button
            onClick={() => {
              if (profileEditing) handleSaveProfile();
              else { setTempProfile({ ...userProfile }); setProfileEditing(true); }
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all active:scale-95 ${
              profileEditing ? 'gradient-purple text-white' : 'bg-bg-elevated text-text-secondary'
            }`}
          >
            {profileEditing ? 'Save' : 'Edit'}
          </button>
        </div>

        {profileEditing ? (
          <div className="space-y-3">
            {/* Height */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-text-primary flex-1">Height</span>
              <div className="flex items-center gap-1">
                <input
                  type="number" min="4" max="7"
                  value={tempProfile.heightFt || 5}
                  onChange={(e) => setTempProfile(p => ({ ...p, heightFt: parseInt(e.target.value) || 5 }))}
                  className="w-14 bg-bg-elevated rounded-lg px-2 py-2 text-sm text-text-primary text-center border border-border/30 focus:outline-none focus:border-purple-500/40"
                />
                <span className="text-xs text-text-muted">ft</span>
                <input
                  type="number" min="0" max="11"
                  value={tempProfile.heightIn || 0}
                  onChange={(e) => setTempProfile(p => ({ ...p, heightIn: parseInt(e.target.value) || 0 }))}
                  className="w-14 bg-bg-elevated rounded-lg px-2 py-2 text-sm text-text-primary text-center border border-border/30 focus:outline-none focus:border-purple-500/40"
                />
                <span className="text-xs text-text-muted">in</span>
              </div>
            </div>
            {/* Weight */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-text-primary flex-1">Weight</span>
              <div className="flex items-center gap-1">
                <input
                  type="number" min="30" max="200" step="0.5"
                  value={tempProfile.weight || 78}
                  onChange={(e) => setTempProfile(p => ({ ...p, weight: parseFloat(e.target.value) || 78 }))}
                  className="w-20 bg-bg-elevated rounded-lg px-2 py-2 text-sm text-text-primary text-center border border-border/30 focus:outline-none focus:border-purple-500/40"
                />
                <span className="text-xs text-text-muted">kg</span>
              </div>
            </div>
            <p className="text-xs text-text-muted">
              Protein target auto-calculates to <span className="text-purple-400 font-medium">{calculateProteinGoal(tempProfile.weight || 78)}g</span> (2g/kg body weight)
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-text-muted">Height</span>
              <span className="text-text-primary font-medium">{userProfile.heightFt}'{userProfile.heightIn}"</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-muted">Weight</span>
              <span className="text-text-primary font-medium">{userProfile.weight} kg</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-muted">Protein Target</span>
              <span className="text-purple-400 font-bold">{userProfile.proteinGoal}g / day</span>
            </div>
          </div>
        )}
      </GlassCard>

      {/* Meal Schedule */}
      <GlassCard delay={0.1}>
        <h3 className="text-sm font-semibold text-text-secondary mb-3">⏰ Meal Schedule</h3>
        <p className="text-xs text-text-muted mb-3">Set your preferred meal times. Reminders will fire at these times.</p>
        <div className="space-y-2">
          {MEALS.map(meal => (
            <div key={meal.id} className="flex items-center gap-3">
              <span className="text-lg">{meal.icon}</span>
              <span className="text-sm text-text-primary flex-1">{meal.name}</span>
              <input
                type="time"
                value={schedule[meal.id] || meal.defaultTime}
                onChange={(e) => handleUpdateMealTime(meal.id, e.target.value)}
                className="bg-bg-elevated rounded-lg px-3 py-1.5 text-sm text-text-primary border border-border/30 focus:outline-none focus:border-purple-500/40"
              />
              <span className="text-[10px] text-text-muted w-16 text-right">{formatTime(schedule[meal.id] || meal.defaultTime)}</span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Notification Preferences */}
      <GlassCard delay={0.15}>
        <h3 className="text-sm font-semibold text-text-secondary mb-3">🔔 Notifications</h3>

        {/* Permission status */}
        <div className="flex items-center justify-between py-2 mb-2 border-b border-border/20">
          <div>
            <span className="text-sm text-text-primary">Browser Notifications</span>
            <p className="text-[10px] text-text-muted">
              {notificationPermission === 'granted' ? '✅ Enabled' : notificationPermission === 'denied' ? '❌ Blocked by browser' : '⏳ Not yet requested'}
            </p>
          </div>
          {notificationPermission !== 'granted' && notificationPermission !== 'denied' && (
            <button
              onClick={onRequestPermission}
              className="px-3 py-1.5 rounded-xl gradient-purple text-white text-xs font-medium active:scale-95 transition-transform"
            >
              Enable
            </button>
          )}
        </div>

        {/* Toggles */}
        {[
          { key: 'meals', label: 'Meal Reminders', desc: 'Notify at scheduled meal times', icon: '🍽️' },
          { key: 'workout', label: 'Workout Reminder', desc: 'Daily workout nudge', icon: '🏋️' },
          { key: 'water', label: 'Water Reminders', desc: 'Every 2 hours (9am–9pm)', icon: '💧' },
        ].map(item => (
          <div key={item.key} className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-3">
              <span className="text-lg">{item.icon}</span>
              <div>
                <span className="text-sm text-text-primary">{item.label}</span>
                <p className="text-[10px] text-text-muted">{item.desc}</p>
              </div>
            </div>
            <button
              onClick={() => toggleNotif(item.key)}
              className={`w-12 h-7 rounded-full relative transition-colors duration-200 ${
                notifPrefs[item.key] ? 'bg-purple-600' : 'bg-bg-elevated'
              }`}
            >
              <div className={`absolute w-5 h-5 rounded-full bg-white top-1 transition-transform duration-200 ${
                notifPrefs[item.key] ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>
        ))}
      </GlassCard>

      {/* Storage Usage */}
      <GlassCard delay={0.2}>
        <h3 className="text-sm font-semibold text-text-secondary mb-3">💾 Storage Usage</h3>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-text-muted">{storageUsage.usedMB} MB used</span>
          <span className="text-xs text-text-muted">~{storageUsage.maxMB} MB max</span>
        </div>
        <div className="w-full h-2 rounded-full bg-bg-elevated overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(100, storageUsage.percentage)}%`,
              background: storageUsage.percentage > 80 ? '#ef4444' : storageUsage.percentage > 50 ? '#eab308' : '#22c55e',
            }}
          />
        </div>
        {storageUsage.percentage > 80 && (
          <p className="text-xs text-red-400 mt-2">⚠️ Storage nearly full. Consider removing old photos.</p>
        )}
      </GlassCard>

      {/* About */}
      <GlassCard delay={0.25} variant="subtle" className="gradient-purple-soft">
        <div className="text-center">
          <span className="text-3xl">💪</span>
          <h3 className="text-lg font-bold text-text-primary mt-2">FitTrack</h3>
          <p className="text-xs text-text-secondary mt-1">Your daily fitness assistant</p>
          <p className="text-xs text-text-muted mt-2">v2.0.0</p>
        </div>
      </GlassCard>

      {/* Danger Zone */}
      <GlassCard delay={0.3} className="border-red-500/20">
        <h3 className="text-sm font-semibold text-red-400 mb-3">⚠️ Danger Zone</h3>
        <p className="text-xs text-text-muted mb-3">
          This will permanently delete all your data including workouts, diet logs, measurements, photos, and profile.
        </p>
        {!showConfirm ? (
          <button
            onClick={() => setShowConfirm(true)}
            className="w-full py-3 rounded-xl bg-red-500/15 text-red-400 text-sm font-semibold active:scale-[0.98] transition-transform"
          >
            Reset All Data
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-red-400 font-medium text-center">Are you sure? This cannot be undone.</p>
            <div className="flex gap-2">
              <button onClick={() => setShowConfirm(false)} className="flex-1 py-3 rounded-xl bg-bg-elevated text-text-secondary text-sm font-medium">Cancel</button>
              <button onClick={handleReset} className="flex-1 py-3 rounded-xl bg-red-500 text-white text-sm font-semibold active:scale-[0.98] transition-transform">Delete Everything</button>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
