import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalStorage } from '../hooks/useLocalStorage';
import GlassCard from '../components/GlassCard';
import { getToday, getMonthDays, getMonthName, formatDate } from '../utils/dates';
import { WORKOUT_SPLITS, MOOD_OPTIONS, ENERGY_LEVELS } from '../utils/workoutData';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Calendar() {
  const [calendarData, setCalendarData] = useLocalStorage('ft_calendar', {});
  const today = getToday();
  const now = new Date();

  const [currentMonth, setCurrentMonth] = useState(now.getMonth());
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);

  const monthDays = useMemo(() => getMonthDays(currentYear, currentMonth), [currentYear, currentMonth]);
  const monthName = getMonthName(new Date(currentYear, currentMonth));

  const navigateMonth = (delta) => {
    let m = currentMonth + delta;
    let y = currentYear;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setCurrentMonth(m);
    setCurrentYear(y);
  };

  // Count completed days in current month
  const completedInMonth = useMemo(() => {
    return monthDays.filter(d => d && calendarData[d]?.workoutDone).length;
  }, [monthDays, calendarData]);

  const updateDayData = (dateStr, updates) => {
    setCalendarData(prev => ({
      ...prev,
      [dateStr]: { ...(prev[dateStr] || {}), ...updates },
    }));
  };

  const dayData = selectedDate ? (calendarData[selectedDate] || {}) : {};

  return (
    <div className="flex-1 px-4 pt-2 pb-nav space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigateMonth(-1)} className="p-2 rounded-xl glass-subtle active:scale-95 transition-transform">
          <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="15 18 9 12 15 6" /></svg>
        </button>
        <div className="text-center">
          <h1 className="text-xl font-bold text-text-primary">{monthName}</h1>
          <p className="text-xs text-text-muted">{currentYear} · {completedInMonth} workouts</p>
        </div>
        <button onClick={() => navigateMonth(1)} className="p-2 rounded-xl glass-subtle active:scale-95 transition-transform">
          <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="9 18 15 12 9 6" /></svg>
        </button>
      </div>

      {/* Calendar Grid */}
      <GlassCard delay={0.05}>
        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {WEEKDAYS.map(d => (
            <div key={d} className="text-center text-[10px] font-semibold text-text-muted py-1">{d}</div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 gap-1">
          {monthDays.map((date, idx) => {
            if (!date) return <div key={`pad-${idx}`} />;
            
            const data = calendarData[date] || {};
            const isToday = date === today;
            const isSelected = date === selectedDate;
            const isCompleted = data.workoutDone;
            const dayNum = parseInt(date.split('-')[2]);

            return (
              <button
                key={date}
                onClick={() => setSelectedDate(date === selectedDate ? null : date)}
                className={`
                  relative aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-medium
                  transition-all duration-150 active:scale-90
                  ${isSelected ? 'gradient-purple text-white shadow-lg' : ''}
                  ${isToday && !isSelected ? 'border border-purple-500/50 text-purple-400' : ''}
                  ${!isSelected && !isToday ? 'text-text-primary hover:bg-bg-elevated' : ''}
                  ${isCompleted && !isSelected ? 'bg-green-500/15 text-green-400' : ''}
                `}
              >
                <span className="text-[13px]">{dayNum}</span>
                {isCompleted && (
                  <div className="absolute bottom-1 w-1 h-1 rounded-full bg-green-400" />
                )}
                {data.mood && !isCompleted && (
                  <div className="absolute bottom-1 w-1 h-1 rounded-full bg-purple-400" />
                )}
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Selected Day Detail */}
      <AnimatePresence>
        {selectedDate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="space-y-3">
              {/* Date Header */}
              <GlassCard variant="strong">
                <h3 className="font-semibold text-text-primary mb-1">
                  {new Date(selectedDate + 'T00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </h3>

                {/* Workout Toggle */}
                <div className="flex items-center justify-between py-3 border-b border-border/30">
                  <span className="text-sm text-text-secondary">Workout completed</span>
                  <button
                    onClick={() => updateDayData(selectedDate, { workoutDone: !dayData.workoutDone })}
                    className={`w-12 h-7 rounded-full relative transition-colors duration-200 ${
                      dayData.workoutDone ? 'bg-green-500' : 'bg-bg-elevated'
                    }`}
                  >
                    <div className={`absolute w-5 h-5 rounded-full bg-white top-1 transition-transform duration-200 ${
                      dayData.workoutDone ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                {/* Workout Type */}
                {dayData.workoutDone && (
                  <div className="py-3 border-b border-border/30">
                    <span className="text-xs text-text-muted mb-2 block">Workout Type</span>
                    <div className="flex flex-wrap gap-2">
                      {WORKOUT_SPLITS.map(split => (
                        <button
                          key={split.id}
                          onClick={() => updateDayData(selectedDate, { workoutType: split.id })}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                            dayData.workoutType === split.id
                              ? 'gradient-purple text-white'
                              : 'bg-bg-elevated text-text-secondary'
                          }`}
                        >
                          {split.icon} {split.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mood */}
                <div className="py-3 border-b border-border/30">
                  <span className="text-xs text-text-muted mb-2 block">Mood</span>
                  <div className="flex gap-2">
                    {MOOD_OPTIONS.map(mood => (
                      <button
                        key={mood.value}
                        onClick={() => updateDayData(selectedDate, { mood: mood.value })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex-1 text-center ${
                          dayData.mood === mood.value
                            ? 'text-white'
                            : 'bg-bg-elevated text-text-secondary'
                        }`}
                        style={dayData.mood === mood.value ? { backgroundColor: mood.color } : {}}
                      >
                        {mood.label.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Energy Level */}
                <div className="py-3 border-b border-border/30">
                  <span className="text-xs text-text-muted mb-2 block">Energy Level</span>
                  <div className="flex gap-2">
                    {ENERGY_LEVELS.map(level => (
                      <button
                        key={level.value}
                        onClick={() => updateDayData(selectedDate, { energy: level.value })}
                        className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all text-center ${
                          dayData.energy === level.value
                            ? 'text-white'
                            : 'bg-bg-elevated text-text-secondary'
                        }`}
                        style={dayData.energy === level.value ? { backgroundColor: level.color } : {}}
                      >
                        {level.value}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div className="pt-3">
                  <span className="text-xs text-text-muted mb-2 block">Notes</span>
                  <textarea
                    value={dayData.notes || ''}
                    onChange={(e) => updateDayData(selectedDate, { notes: e.target.value })}
                    placeholder="How did you look/feel today..."
                    className="w-full bg-bg-elevated rounded-xl p-3 text-sm text-text-primary placeholder-text-muted border border-border/30 resize-none focus:outline-none focus:border-purple-500/40"
                    rows={3}
                  />
                </div>
              </GlassCard>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Streak Info */}
      <GlassCard delay={0.1} variant="subtle">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🔥</span>
          <div className="flex-1">
            <span className="text-sm font-semibold text-text-primary">Current Streak</span>
            <p className="text-xs text-text-muted">Keep your streak alive!</p>
          </div>
          <span className="text-2xl font-bold text-purple-400">
            {Object.values(calendarData).filter(d => d.workoutDone).length > 0
              ? (() => {
                  let streak = 0;
                  const now = new Date();
                  for (let i = 0; i < 365; i++) {
                    const d = new Date(now);
                    d.setDate(d.getDate() - i);
                    const key = formatDate(d);
                    if (calendarData[key]?.workoutDone) streak++;
                    else if (i > 0) break;
                  }
                  return streak;
                })()
              : 0}
          </span>
        </div>
      </GlassCard>
    </div>
  );
}
