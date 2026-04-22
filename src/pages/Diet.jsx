import { useState, useCallback, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLocalStorage } from '../hooks/useLocalStorage';
import GlassCard from '../components/GlassCard';
import ProgressRing from '../components/ProgressRing';
import { getToday, formatTime, minutesUntil, formatMinutes } from '../utils/dates';
import { MEALS, WATER_GOAL, DEFAULT_MEAL_SCHEDULE } from '../utils/workoutData';
import { getUserProfile, getMealSchedule } from '../utils/storage';

export default function Diet() {
  const today = getToday();
  const [dietLogs, setDietLogs] = useLocalStorage('ft_diet', {});
  const [showTimePicker, setShowTimePicker] = useState(null);
  const [showPortions, setShowPortions] = useState(null);
  const [, forceUpdate] = useState(0);

  const userProfile = getUserProfile();
  const proteinGoal = userProfile.proteinGoal || 156;
  const mealSchedule = getMealSchedule() || DEFAULT_MEAL_SCHEDULE;

  const todayLog = dietLogs[today] || { meals: {}, mealTimes: {}, protein: 0, water: 0, customPortions: {} };

  // Force re-render every minute for countdown updates
  useEffect(() => {
    const timer = setInterval(() => forceUpdate(v => v + 1), 60000);
    return () => clearInterval(timer);
  }, []);

  const updateTodayLog = useCallback((updates) => {
    setDietLogs(prev => ({
      ...prev,
      [today]: { ...todayLog, ...updates },
    }));
  }, [today, todayLog, setDietLogs]);

  const toggleMeal = (mealId) => {
    const newMeals = { ...todayLog.meals, [mealId]: !todayLog.meals[mealId] };

    // Auto-calculate protein from meal portions
    let protein = 0;
    MEALS.forEach(m => {
      if (newMeals[m.id]) {
        const customP = todayLog.customPortions?.[m.id];
        if (customP) {
          protein += customP.reduce((s, p) => s + (p.protein || 0), 0);
        } else {
          protein += m.protein;
        }
      }
    });

    const newTimes = { ...todayLog.mealTimes };
    if (!todayLog.meals[mealId]) {
      const now = new Date();
      newTimes[mealId] = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    }

    updateTodayLog({ meals: newMeals, mealTimes: newTimes, protein });
  };

  const updateMealTime = (mealId, time) => {
    updateTodayLog({ mealTimes: { ...todayLog.mealTimes, [mealId]: time } });
    setShowTimePicker(null);
  };

  const adjustWater = (delta) => {
    const newWater = Math.max(0, Math.min(10, (todayLog.water || 0) + delta));
    updateTodayLog({ water: newWater });
  };

  const adjustProtein = (delta) => {
    const newProtein = Math.max(0, (todayLog.protein || 0) + delta);
    updateTodayLog({ protein: newProtein });
  };

  // Find the next upcoming meal
  const nextMealInfo = useMemo(() => {
    const mealsDone = todayLog.meals || {};
    for (const meal of MEALS) {
      const time = mealSchedule[meal.id] || meal.defaultTime;
      const mins = minutesUntil(time);
      if (mins > -30 && !mealsDone[meal.id]) {
        return { id: meal.id, mins };
      }
    }
    return null;
  }, [todayLog.meals, mealSchedule]);

  const mealsCompleted = Object.values(todayLog.meals || {}).filter(Boolean).length;
  const dietProgress = (mealsCompleted / MEALS.length) * 100;
  const proteinProgress = ((todayLog.protein || 0) / proteinGoal) * 100;
  const waterProgress = ((todayLog.water || 0) / WATER_GOAL) * 100;

  return (
    <div className="flex-1 px-4 pt-2 pb-nav space-y-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-text-primary">Diet</h1>
        <p className="text-sm text-text-secondary">Personalized nutrition plan</p>
      </motion.div>

      {/* Summary Rings */}
      <GlassCard delay={0.05}>
        <div className="flex justify-around">
          <div className="flex flex-col items-center gap-2">
            <ProgressRing progress={dietProgress} size={68} strokeWidth={5} color={mealsCompleted === MEALS.length ? '#22c55e' : '#a855f7'}>
              <span className="text-sm font-bold text-text-primary">{mealsCompleted}/{MEALS.length}</span>
            </ProgressRing>
            <span className="text-[11px] text-text-muted font-medium">Meals</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <ProgressRing progress={proteinProgress} size={68} strokeWidth={5} color={todayLog.protein >= proteinGoal ? '#22c55e' : '#eab308'} bgColor="rgba(234, 179, 8, 0.15)">
              <span className="text-[11px] font-bold text-text-primary">{todayLog.protein || 0}g</span>
            </ProgressRing>
            <span className="text-[11px] text-text-muted font-medium">Protein</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <ProgressRing progress={waterProgress} size={68} strokeWidth={5} color={todayLog.water >= WATER_GOAL ? '#22c55e' : '#3b82f6'} bgColor="rgba(59, 130, 246, 0.15)">
              <span className="text-sm font-bold text-text-primary">{todayLog.water || 0}L</span>
            </ProgressRing>
            <span className="text-[11px] text-text-muted font-medium">Water</span>
          </div>
        </div>
      </GlassCard>

      {/* Meal Checklist */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-text-secondary px-1">Meals</h3>
        {MEALS.map((meal, i) => {
          const checked = todayLog.meals?.[meal.id] || false;
          const time = todayLog.mealTimes?.[meal.id];
          const scheduledTime = mealSchedule[meal.id] || meal.defaultTime;
          const isNextMeal = nextMealInfo?.id === meal.id;
          const isPortionsOpen = showPortions === meal.id;

          return (
            <motion.div
              key={meal.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * i }}
            >
              <div className={`glass rounded-2xl overflow-hidden transition-all duration-200 ${
                checked ? 'border-green-400/20' : ''
              } ${isNextMeal && !checked ? 'border-purple-500/30 glow-purple' : ''}`}>
                {/* Main row */}
                <div
                  className="p-4 flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform"
                  onClick={() => toggleMeal(meal.id)}
                >
                  <div className="text-2xl flex-shrink-0">{meal.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-text-primary">{meal.name}</span>
                      <span className="text-xs text-purple-400 font-medium">{meal.protein}g</span>
                    </div>
                    <p className="text-xs text-text-muted mt-0.5">{meal.description}</p>
                    {/* Scheduled time + countdown */}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-text-muted">⏰ {formatTime(scheduledTime)}</span>
                      {!checked && isNextMeal && (
                        <span className="text-[10px] text-purple-400 font-medium">
                          {formatMinutes(nextMealInfo.mins)}
                        </span>
                      )}
                      {checked && time && (
                        <button
                          className="text-[10px] text-green-400 underline"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowTimePicker(showTimePicker === meal.id ? null : meal.id);
                          }}
                        >
                          ✓ eaten {formatTime(time)}
                        </button>
                      )}
                    </div>
                    {showTimePicker === meal.id && (
                      <input
                        type="time"
                        value={time || meal.defaultTime}
                        onChange={(e) => { e.stopPropagation(); updateMealTime(meal.id, e.target.value); }}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-2 bg-bg-elevated rounded-lg px-3 py-1.5 text-sm text-text-primary border border-border/30 focus:outline-none"
                      />
                    )}
                  </div>
                  <div className="flex flex-col items-center gap-2 flex-shrink-0">
                    <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      checked ? 'bg-green-500 border-green-500' : 'border-text-muted/40'
                    }`}>
                      {checked && (
                        <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </div>
                    {/* Portions toggle */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowPortions(isPortionsOpen ? null : meal.id);
                      }}
                      className="text-[10px] text-text-muted underline"
                    >
                      details
                    </button>
                  </div>
                </div>

                {/* Expanded Portions */}
                {isPortionsOpen && (
                  <div className="px-4 pb-4 pt-1 border-t border-border/20">
                    <p className="text-[10px] text-text-muted mb-2 font-semibold">Portions & Protein</p>
                    <div className="space-y-2">
                      {meal.portions.map((portion, pi) => (
                        <div key={pi} className="flex items-center gap-2">
                          <span className="text-xs text-text-primary flex-1">{portion.name}</span>
                          <span className="text-xs text-text-secondary">{portion.quantity} {portion.unit}</span>
                          <span className="text-xs text-purple-400 font-medium w-10 text-right">{portion.protein}g</span>
                        </div>
                      ))}
                      <div className="flex items-center gap-2 pt-1 border-t border-border/20">
                        <span className="text-xs text-text-primary font-semibold flex-1">Total</span>
                        <span className="text-xs text-purple-400 font-bold">{meal.protein}g protein</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Protein Tracker */}
      <GlassCard delay={0.15}>
        <h3 className="text-sm font-semibold text-text-secondary mb-3">🥩 Protein Tracker</h3>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-text-primary">{todayLog.protein || 0}</span>
            <span className="text-sm text-text-muted"> / {proteinGoal}g</span>
          </div>
          <div className="flex gap-2">
            {[5, 10, 20].map(amt => (
              <button
                key={amt}
                onClick={() => adjustProtein(amt)}
                className="px-3 py-1.5 rounded-xl bg-bg-elevated text-text-secondary text-xs font-medium active:scale-95 transition-transform"
              >
                +{amt}g
              </button>
            ))}
            <button
              onClick={() => adjustProtein(-10)}
              className="px-3 py-1.5 rounded-xl bg-red-500/15 text-red-400 text-xs font-medium active:scale-95 transition-transform"
            >
              -10g
            </button>
          </div>
        </div>
        <div className="w-full h-2 rounded-full bg-bg-elevated mt-3 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: proteinProgress >= 100 ? '#22c55e' : 'linear-gradient(90deg, #eab308, #f59e0b)' }}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, proteinProgress)}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </GlassCard>

      {/* Water Tracker */}
      <GlassCard delay={0.2}>
        <h3 className="text-sm font-semibold text-text-secondary mb-3">💧 Water Tracker</h3>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-text-primary">{todayLog.water || 0}</span>
            <span className="text-sm text-text-muted"> / {WATER_GOAL}L</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => adjustWater(-0.5)}
              className="w-10 h-10 rounded-xl bg-bg-elevated text-text-secondary text-lg font-bold active:scale-95 transition-transform flex items-center justify-center"
            >
              −
            </button>
            <button
              onClick={() => adjustWater(0.5)}
              className="w-10 h-10 rounded-xl gradient-purple text-white text-lg font-bold active:scale-95 transition-transform flex items-center justify-center"
            >
              +
            </button>
          </div>
        </div>
        <div className="flex gap-1.5 mt-3">
          {Array.from({ length: WATER_GOAL * 2 }).map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-3 rounded-full transition-colors duration-200 ${
                i < (todayLog.water || 0) * 2 ? 'bg-blue-500' : 'bg-bg-elevated'
              }`}
            />
          ))}
        </div>
        <p className="text-xs text-text-muted mt-2 text-center">Each dot = 0.5L</p>
      </GlassCard>
    </div>
  );
}
