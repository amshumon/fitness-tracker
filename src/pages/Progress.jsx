import { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalStorage } from '../hooks/useLocalStorage';
import GlassCard from '../components/GlassCard';
import PhotoCompare from '../components/PhotoCompare';
import { getToday, formatDate } from '../utils/dates';
import { BODY_METRICS, WORKOUT_SPLITS } from '../utils/workoutData';
import { getUserProfile } from '../utils/storage';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';

const TABS = ['Photos', 'Metrics', 'Analytics'];

export default function Progress() {
  const [activeTab, setActiveTab] = useState('Photos');
  const [photos, setPhotos] = useLocalStorage('ft_photos', []);
  const [metricsHistory, setMetricsHistory] = useLocalStorage('ft_metrics', []);
  const [calendarData] = useLocalStorage('ft_calendar', {});
  const [dietLogs] = useLocalStorage('ft_diet', {});
  const [workoutHistory] = useLocalStorage('ft_workouts', {});
  const [compareMode, setCompareMode] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const fileInputRef = useRef(null);
  const today = getToday();
  const userProfile = getUserProfile();
  const proteinGoal = userProfile.proteinGoal || 156;

  // === PHOTOS TAB ===
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const newPhoto = {
        id: Date.now().toString(),
        src: ev.target.result,
        date: today,
        timestamp: new Date().toISOString(),
      };
      setPhotos(prev => [newPhoto, ...prev]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const deletePhoto = (id) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

  // === METRICS TAB ===
  const [metricValues, setMetricValues] = useState({});

  const saveMetrics = () => {
    if (Object.keys(metricValues).length === 0) return;
    const entry = { date: today, ...metricValues, timestamp: new Date().toISOString() };
    setMetricsHistory(prev => {
      const filtered = prev.filter(m => m.date !== today);
      return [...filtered, entry].sort((a, b) => a.date.localeCompare(b.date));
    });
    setMetricValues({});
  };

  const latestMetrics = metricsHistory.length > 0 ? metricsHistory[metricsHistory.length - 1] : null;

  // === ANALYTICS TAB ===
  const weightData = useMemo(() => {
    return metricsHistory.filter(m => m.weight).map(m => ({
      date: m.date.slice(5),
      weight: parseFloat(m.weight),
    }));
  }, [metricsHistory]);

  const workoutConsistency = useMemo(() => {
    const last30 = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = formatDate(d);
      last30.push(calendarData[key]?.workoutDone ? 1 : 0);
    }
    return Math.round((last30.filter(Boolean).length / 30) * 100);
  }, [calendarData]);

  const dietConsistency = useMemo(() => {
    const last30 = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = formatDate(d);
      const log = dietLogs[key];
      if (log) {
        const meals = Object.values(log.meals || {}).filter(Boolean).length;
        last30.push(meals >= 4 ? 1 : 0);
      } else {
        last30.push(0);
      }
    }
    return Math.round((last30.filter(Boolean).length / 30) * 100);
  }, [dietLogs]);

  // Strength progress — extract weight used per exercise over time
  const allExercises = useMemo(() => {
    const map = {};
    WORKOUT_SPLITS.forEach(split => {
      split.exercises.forEach(ex => {
        map[ex.id] = { ...ex, splitName: split.name };
      });
    });
    return map;
  }, []);

  const strengthData = useMemo(() => {
    if (!selectedExercise) return [];
    const data = [];
    const dates = Object.keys(workoutHistory).sort();
    dates.forEach(date => {
      const w = workoutHistory[date];
      const exData = w.exerciseData?.[selectedExercise];
      if (exData && exData.weight > 0) {
        data.push({
          date: date.slice(5),
          weight: exData.weight,
          reps: exData.reps,
          sets: exData.sets,
          volume: exData.sets * exData.reps * exData.weight,
        });
      }
    });
    return data;
  }, [selectedExercise, workoutHistory]);

  return (
    <div className="flex-1 px-4 pt-2 pb-nav space-y-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-text-primary">Progress</h1>
        <p className="text-sm text-text-secondary">Track your transformation</p>
      </motion.div>

      {/* Tab Switcher */}
      <div className="flex gap-1 p-1 rounded-2xl glass-subtle">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === tab ? 'gradient-purple text-white shadow-lg' : 'text-text-muted'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {/* ==================== PHOTOS ==================== */}
          {activeTab === 'Photos' && (
            <div className="space-y-4">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full glass rounded-2xl p-4 flex items-center justify-center gap-3 active:scale-[0.98] transition-transform border-dashed border-2 border-purple-500/30"
              >
                <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <span className="text-sm font-medium text-purple-400">Upload Progress Photo</span>
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoUpload} className="hidden" />

              {photos.length >= 2 && (
                <button
                  onClick={() => setCompareMode(!compareMode)}
                  className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all ${compareMode ? 'gradient-purple text-white' : 'glass text-text-secondary'}`}
                >
                  {compareMode ? '← Back to Gallery' : '📸 Compare Before / After'}
                </button>
              )}

              {compareMode && photos.length >= 2 && (
                <PhotoCompare beforeSrc={photos[photos.length - 1].src} afterSrc={photos[0].src} />
              )}

              {!compareMode && (
                <div className="grid grid-cols-2 gap-3">
                  {photos.length === 0 ? (
                    <div className="col-span-2 glass rounded-2xl p-8 text-center">
                      <p className="text-text-muted text-3xl mb-2">📷</p>
                      <p className="text-sm text-text-muted">No photos yet. Start capturing your journey!</p>
                    </div>
                  ) : (
                    photos.map((photo) => (
                      <div key={photo.id} className="relative rounded-2xl overflow-hidden aspect-[3/4] group">
                        <img src={photo.src} alt={`Progress ${photo.date}`} className="w-full h-full object-cover" loading="lazy" />
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                          <p className="text-xs text-white font-medium">{photo.date}</p>
                        </div>
                        <button
                          onClick={() => deletePhoto(photo.id)}
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ✕
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* ==================== METRICS ==================== */}
          {activeTab === 'Metrics' && (
            <div className="space-y-4">
              <GlassCard variant="strong">
                <h3 className="text-sm font-semibold text-text-secondary mb-3">Log Today's Measurements</h3>
                <div className="space-y-3">
                  {BODY_METRICS.map(metric => (
                    <div key={metric.id} className="flex items-center gap-3">
                      <span className="text-lg">{metric.icon}</span>
                      <span className="text-sm text-text-primary flex-1">{metric.name}</span>
                      <div className="flex items-center gap-1">
                        <input
                          type="number" step="0.1"
                          placeholder={latestMetrics?.[metric.id] || '—'}
                          value={metricValues[metric.id] || ''}
                          onChange={(e) => setMetricValues(prev => ({ ...prev, [metric.id]: e.target.value }))}
                          className="w-20 bg-bg-elevated rounded-lg px-3 py-2 text-sm text-text-primary text-right border border-border/30 focus:outline-none focus:border-purple-500/40"
                        />
                        <span className="text-xs text-text-muted w-6">{metric.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={saveMetrics} className="w-full mt-4 py-3 rounded-xl gradient-purple text-white text-sm font-semibold active:scale-[0.98] transition-transform">
                  Save Measurements
                </button>
              </GlassCard>

              {latestMetrics && (
                <GlassCard>
                  <h3 className="text-sm font-semibold text-text-secondary mb-3">Latest ({latestMetrics.date})</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {BODY_METRICS.map(metric => (
                      latestMetrics[metric.id] ? (
                        <div key={metric.id} className="bg-bg-elevated rounded-xl p-3 text-center">
                          <span className="text-lg">{metric.icon}</span>
                          <p className="text-lg font-bold text-text-primary mt-1">{latestMetrics[metric.id]}</p>
                          <p className="text-[10px] text-text-muted">{metric.name} ({metric.unit})</p>
                        </div>
                      ) : null
                    ))}
                  </div>
                </GlassCard>
              )}

              {metricsHistory.length > 1 && (
                <GlassCard>
                  <h3 className="text-sm font-semibold text-text-secondary mb-2">History</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {[...metricsHistory].reverse().map((entry, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-border/20 last:border-0">
                        <span className="text-xs text-text-muted">{entry.date}</span>
                        <div className="flex gap-3">
                          {entry.weight && <span className="text-xs text-text-primary">⚖️ {entry.weight}kg</span>}
                          {entry.chest && <span className="text-xs text-text-primary">📏 {entry.chest}in</span>}
                          {entry.arms && <span className="text-xs text-text-primary">💪 {entry.arms}in</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}
            </div>
          )}

          {/* ==================== ANALYTICS ==================== */}
          {activeTab === 'Analytics' && (
            <div className="space-y-4">
              {/* Consistency */}
              <div className="grid grid-cols-2 gap-3">
                <GlassCard className="text-center">
                  <div className="text-2xl mb-1">🏋️</div>
                  <div className={`text-2xl font-bold ${workoutConsistency >= 80 ? 'text-green-400' : workoutConsistency >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                    {workoutConsistency}%
                  </div>
                  <div className="text-[11px] text-text-muted mt-1">Workout (30d)</div>
                </GlassCard>
                <GlassCard className="text-center">
                  <div className="text-2xl mb-1">🍗</div>
                  <div className={`text-2xl font-bold ${dietConsistency >= 80 ? 'text-green-400' : dietConsistency >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                    {dietConsistency}%
                  </div>
                  <div className="text-[11px] text-text-muted mt-1">Diet (30d)</div>
                </GlassCard>
              </div>

              {/* Weight Chart */}
              {weightData.length >= 2 ? (
                <GlassCard>
                  <h3 className="text-sm font-semibold text-text-secondary mb-3">⚖️ Weight Trend</h3>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={weightData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={{ stroke: '#2a2a3e' }} />
                        <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={{ stroke: '#2a2a3e' }} domain={['dataMin - 1', 'dataMax + 1']} />
                        <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a3e', borderRadius: 12, fontSize: 12 }} labelStyle={{ color: '#9ca3af' }} />
                        <Line type="monotone" dataKey="weight" stroke="#a855f7" strokeWidth={2} dot={{ fill: '#a855f7', r: 4 }} activeDot={{ r: 6, fill: '#c084fc' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </GlassCard>
              ) : (
                <GlassCard className="text-center py-6">
                  <p className="text-text-muted text-2xl mb-2">📊</p>
                  <p className="text-sm text-text-muted">Log at least 2 weight entries to see trends</p>
                </GlassCard>
              )}

              {/* Strength Progress */}
              <GlassCard>
                <h3 className="text-sm font-semibold text-text-secondary mb-3">💪 Strength Progress</h3>
                <select
                  value={selectedExercise || ''}
                  onChange={(e) => setSelectedExercise(e.target.value || null)}
                  className="w-full bg-bg-elevated rounded-xl px-3 py-2.5 text-sm text-text-primary border border-border/30 focus:outline-none focus:border-purple-500/40 mb-3"
                >
                  <option value="">Select an exercise...</option>
                  {WORKOUT_SPLITS.map(split => (
                    <optgroup key={split.id} label={split.name}>
                      {split.exercises.map(ex => (
                        <option key={ex.id} value={ex.id}>{ex.name}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>

                {strengthData.length >= 2 ? (
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={strengthData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={{ stroke: '#2a2a3e' }} />
                        <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={{ stroke: '#2a2a3e' }} />
                        <Tooltip
                          contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a3e', borderRadius: 12, fontSize: 12 }}
                          labelStyle={{ color: '#9ca3af' }}
                          formatter={(value, name) => {
                            if (name === 'weight') return [`${value} kg`, 'Weight'];
                            if (name === 'volume') return [`${value}`, 'Total Volume'];
                            return [value, name];
                          }}
                        />
                        <Line type="monotone" dataKey="weight" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e', r: 4 }} name="weight" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : selectedExercise ? (
                  <p className="text-xs text-text-muted text-center py-4">Log weight for this exercise on at least 2 sessions to see progress</p>
                ) : (
                  <p className="text-xs text-text-muted text-center py-4">Select an exercise to view strength progress</p>
                )}
              </GlassCard>

              {/* 30-Day Heatmap */}
              <GlassCard>
                <h3 className="text-sm font-semibold text-text-secondary mb-3">📅 30-Day Overview</h3>
                <div className="grid grid-cols-10 gap-1">
                  {Array.from({ length: 30 }).map((_, i) => {
                    const d = new Date();
                    d.setDate(d.getDate() - 29 + i);
                    const key = formatDate(d);
                    const hasWorkout = calendarData[key]?.workoutDone;
                    const hasDiet = dietLogs[key] && Object.values(dietLogs[key].meals || {}).filter(Boolean).length >= 4;
                    return (
                      <div
                        key={i}
                        className={`aspect-square rounded-sm ${
                          hasWorkout && hasDiet ? 'bg-green-500' : hasWorkout ? 'bg-purple-500' : hasDiet ? 'bg-blue-500' : 'bg-bg-elevated'
                        }`}
                        title={key}
                      />
                    );
                  })}
                </div>
                <div className="flex gap-4 mt-3 text-[10px] text-text-muted">
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-sm bg-green-500" /> Both</span>
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-sm bg-purple-500" /> Workout</span>
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-sm bg-blue-500" /> Diet</span>
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-sm bg-bg-elevated" /> None</span>
                </div>
              </GlassCard>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
