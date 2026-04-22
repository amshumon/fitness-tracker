import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalStorage } from '../hooks/useLocalStorage';
import GlassCard from '../components/GlassCard';
import { getToday, formatDate } from '../utils/dates';
import { WORKOUT_SPLITS } from '../utils/workoutData';

export default function Workout() {
  const today = getToday();
  const [workoutHistory, setWorkoutHistory] = useLocalStorage('ft_workouts', {});
  const [calendarData, setCalendarData] = useLocalStorage('ft_calendar', {});
  const [selectedSplit, setSelectedSplit] = useState(null);
  const [expandedExercise, setExpandedExercise] = useState(null);

  const todayWorkout = workoutHistory[today] || {};
  const exerciseData = todayWorkout.exerciseData || {};

  // Find previous session for this split to show as reference
  const getPreviousSession = (splitId) => {
    const dates = Object.keys(workoutHistory).sort().reverse();
    for (const date of dates) {
      if (date === today) continue;
      const w = workoutHistory[date];
      if (w.splitId === splitId && w.exerciseData) {
        return { date, data: w.exerciseData };
      }
    }
    return null;
  };

  const updateExercise = (splitId, exerciseId, field, value) => {
    const split = WORKOUT_SPLITS.find(s => s.id === splitId);
    const exercise = split?.exercises.find(e => e.id === exerciseId);
    if (!exercise) return;

    const newExerciseData = {
      ...exerciseData,
      [exerciseId]: {
        ...(exerciseData[exerciseId] || {
          sets: exercise.defaultSets,
          reps: exercise.defaultReps,
          weight: 0,
          done: false,
        }),
        [field]: value,
      },
    };

    // Check if all exercises are done
    const doneCount = split.exercises.filter(e => newExerciseData[e.id]?.done).length;
    const allDone = doneCount === split.exercises.length;

    setWorkoutHistory(prev => ({
      ...prev,
      [today]: {
        splitId,
        exerciseData: newExerciseData,
        totalExercises: split.exercises.length,
        completed: allDone,
        timestamp: new Date().toISOString(),
      },
    }));

    if (allDone) {
      setCalendarData(prev => ({
        ...prev,
        [today]: { ...(prev[today] || {}), workoutDone: true, workoutType: splitId },
      }));
    }
  };

  const toggleExerciseDone = (splitId, exerciseId) => {
    const current = exerciseData[exerciseId]?.done || false;
    updateExercise(splitId, exerciseId, 'done', !current);
  };

  const currentSplit = selectedSplit ? WORKOUT_SPLITS.find(s => s.id === selectedSplit) : null;
  const currentDoneCount = currentSplit
    ? currentSplit.exercises.filter(e => exerciseData[e.id]?.done).length
    : 0;
  const currentProgress = currentSplit
    ? (currentDoneCount / currentSplit.exercises.length) * 100
    : 0;

  const previousSession = currentSplit ? getPreviousSession(currentSplit.id) : null;

  // Weekly history
  const weekDays = useMemo(() => {
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = formatDate(d);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const workout = workoutHistory[key];
      days.push({ key, dayName, workout, isToday: key === today });
    }
    return days;
  }, [workoutHistory, today]);

  return (
    <div className="flex-1 px-4 pt-2 pb-nav space-y-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Workout</h1>
          <p className="text-sm text-text-secondary">4-Day Split Program</p>
        </div>
        {todayWorkout.completed && (
          <div className="px-3 py-1.5 rounded-xl bg-green-500/15 text-green-400 text-xs font-semibold">
            ✅ Done Today
          </div>
        )}
      </motion.div>

      {/* Split Selector */}
      <div className="grid grid-cols-2 gap-3">
        {WORKOUT_SPLITS.map((split, i) => {
          const isActive = selectedSplit === split.id;
          const isDone = workoutHistory[today]?.splitId === split.id && workoutHistory[today]?.completed;

          return (
            <GlassCard
              key={split.id}
              delay={0.05 * i}
              className={`cursor-pointer active:scale-95 transition-transform ${
                isActive ? 'border-purple-500/40 glow-purple' : ''
              } ${isDone ? 'border-green-500/30' : ''}`}
              onClick={() => {
                setSelectedSplit(isActive ? null : split.id);
                setExpandedExercise(null);
              }}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{split.icon}</span>
                <div>
                  <p className="text-sm font-semibold text-text-primary">{split.name}</p>
                  <p className="text-[10px] text-text-muted">{split.day} · {split.exercises.length} exercises</p>
                </div>
              </div>
              {isDone && <div className="text-green-400 text-xs mt-2 font-medium">✅ Completed</div>}
            </GlassCard>
          );
        })}
      </div>

      {/* Exercise List */}
      <AnimatePresence>
        {currentSplit && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden space-y-3"
          >
            {/* Progress */}
            <GlassCard variant="strong">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-text-primary">{currentSplit.icon} {currentSplit.name}</span>
                <span className="text-xs font-bold text-purple-400">{currentDoneCount}/{currentSplit.exercises.length}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-bg-elevated overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: currentProgress === 100 ? '#22c55e' : 'linear-gradient(90deg, #7c3aed, #a855f7)' }}
                  initial={{ width: 0 }}
                  animate={{ width: `${currentProgress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              {previousSession && (
                <p className="text-[10px] text-text-muted mt-2">Last session: {previousSession.date}</p>
              )}
            </GlassCard>

            {/* Exercises */}
            {currentSplit.exercises.map((exercise, i) => {
              const data = exerciseData[exercise.id] || {
                sets: exercise.defaultSets,
                reps: exercise.defaultReps,
                weight: 0,
                done: false,
              };
              const isDone = data.done;
              const isExpanded = expandedExercise === exercise.id;
              const prevData = previousSession?.data?.[exercise.id];

              return (
                <motion.div
                  key={exercise.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.03 * i }}
                >
                  <div className={`glass rounded-2xl overflow-hidden transition-all ${isDone ? 'border-green-400/20' : ''}`}>
                    {/* Exercise Header */}
                    <div
                      className="p-4 flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform"
                      onClick={() => setExpandedExercise(isExpanded ? null : exercise.id)}
                    >
                      {/* Checkbox */}
                      <div
                        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                          isDone ? 'bg-green-500 border-green-500' : 'border-text-muted/40'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExerciseDone(currentSplit.id, exercise.id);
                        }}
                      >
                        {isDone && (
                          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>

                      {/* Exercise Info */}
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${isDone ? 'text-text-muted line-through' : 'text-text-primary'}`}>
                          {exercise.name}
                        </p>
                        <p className="text-xs text-text-muted mt-0.5">
                          {data.sets} × {data.reps}
                          {data.weight > 0 ? ` · ${data.weight}kg` : ''}
                        </p>
                      </div>

                      {/* Expand indicator */}
                      <svg
                        width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
                        className={`text-text-muted transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>

                    {/* Expanded — Sets/Reps/Weight Inputs */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-1 border-t border-border/20 space-y-3">
                            {/* Input Row */}
                            <div className="grid grid-cols-3 gap-3">
                              <div>
                                <label className="text-[10px] text-text-muted block mb-1">Sets</label>
                                <input
                                  type="number"
                                  min="1"
                                  max="20"
                                  value={data.sets}
                                  onChange={(e) => updateExercise(currentSplit.id, exercise.id, 'sets', parseInt(e.target.value) || 0)}
                                  className="w-full bg-bg-elevated rounded-xl px-3 py-2.5 text-sm text-text-primary text-center border border-border/30 focus:outline-none focus:border-purple-500/40"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-text-muted block mb-1">Reps</label>
                                <input
                                  type="number"
                                  min="1"
                                  max="100"
                                  value={data.reps}
                                  onChange={(e) => updateExercise(currentSplit.id, exercise.id, 'reps', parseInt(e.target.value) || 0)}
                                  className="w-full bg-bg-elevated rounded-xl px-3 py-2.5 text-sm text-text-primary text-center border border-border/30 focus:outline-none focus:border-purple-500/40"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-text-muted block mb-1">Weight (kg)</label>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.5"
                                  value={data.weight || ''}
                                  placeholder="—"
                                  onChange={(e) => updateExercise(currentSplit.id, exercise.id, 'weight', parseFloat(e.target.value) || 0)}
                                  className="w-full bg-bg-elevated rounded-xl px-3 py-2.5 text-sm text-text-primary text-center border border-border/30 focus:outline-none focus:border-purple-500/40"
                                />
                              </div>
                            </div>

                            {/* Previous session reference */}
                            {prevData && (
                              <div className="bg-bg-elevated/50 rounded-xl p-2.5 flex items-center gap-2">
                                <span className="text-[10px] text-text-muted">Last time:</span>
                                <span className="text-xs text-purple-400 font-medium">
                                  {prevData.sets}×{prevData.reps}
                                  {prevData.weight > 0 ? ` · ${prevData.weight}kg` : ''}
                                </span>
                                {data.weight > 0 && prevData.weight > 0 && data.weight > prevData.weight && (
                                  <span className="text-xs text-green-400 font-bold ml-auto">↑ PR!</span>
                                )}
                              </div>
                            )}

                            {/* Mark done button */}
                            <button
                              onClick={() => toggleExerciseDone(currentSplit.id, exercise.id)}
                              className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-[0.98] ${
                                isDone
                                  ? 'bg-green-500/15 text-green-400'
                                  : 'gradient-purple text-white'
                              }`}
                            >
                              {isDone ? '✅ Completed' : 'Mark as Done'}
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Weekly History */}
      <GlassCard delay={0.15}>
        <h3 className="text-sm font-semibold text-text-secondary mb-3">This Week</h3>
        <div className="flex justify-between">
          {weekDays.map(day => (
            <div key={day.key} className="flex flex-col items-center gap-1.5">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm ${
                day.workout?.completed
                  ? 'bg-green-500/20 text-green-400'
                  : day.isToday
                    ? 'border border-purple-500/50 text-purple-400'
                    : 'bg-bg-elevated text-text-muted'
              }`}>
                {day.workout?.completed ? '✓' : day.isToday ? '•' : ''}
              </div>
              <span className={`text-[10px] font-medium ${day.isToday ? 'text-purple-400' : 'text-text-muted'}`}>
                {day.dayName}
              </span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
