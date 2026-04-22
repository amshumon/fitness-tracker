import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalStorage } from '../hooks/useLocalStorage';
import GlassCard from '../components/GlassCard';
import MacroBar from '../components/MacroBar';
import ProgressRing from '../components/ProgressRing';
import { getToday, formatDate } from '../utils/dates';
import { getUserProfile } from '../utils/storage';
import { RECIPES, scaleRecipe } from '../data/recipes';

export default function FoodLog() {
  const today = getToday();
  const [foodLog, setFoodLog] = useLocalStorage('ft_food_log', {});
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickForm, setQuickForm] = useState({ name: '', calories: '', protein: '', carbs: '', fats: '' });
  const [showRecipePicker, setShowRecipePicker] = useState(false);
  const [recipeSearch, setRecipeSearch] = useState('');

  const userProfile = getUserProfile();
  const { calorieGoal = 2200, proteinGoal = 156, carbGoal = 220, fatGoal = 60 } = userProfile;
  const todayLog = foodLog[today] || { entries: [], totals: { calories: 0, protein: 0, carbs: 0, fats: 0 } };
  const entries = todayLog.entries || [];
  const totals = todayLog.totals || { calories: 0, protein: 0, carbs: 0, fats: 0 };

  const calProgress = Math.min(100, (totals.calories / calorieGoal) * 100);

  // Add entry from a recipe
  const addFromRecipe = (recipe, portion = 1) => {
    const scaled = scaleRecipe(recipe, portion);
    const entry = {
      id: Date.now().toString(),
      recipeId: recipe.id,
      name: scaled.name,
      icon: recipe.icon,
      portion,
      calories: scaled.calories,
      protein: scaled.protein,
      carbs: scaled.carbs,
      fats: scaled.fats,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
    updateLog([...entries, entry]);
    setShowRecipePicker(false);
  };

  // Quick add custom entry
  const addQuickEntry = () => {
    if (!quickForm.name || !quickForm.calories) return;
    const entry = {
      id: Date.now().toString(),
      name: quickForm.name,
      icon: '🍽️',
      portion: 1,
      calories: parseInt(quickForm.calories) || 0,
      protein: parseInt(quickForm.protein) || 0,
      carbs: parseInt(quickForm.carbs) || 0,
      fats: parseInt(quickForm.fats) || 0,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
    updateLog([...entries, entry]);
    setQuickForm({ name: '', calories: '', protein: '', carbs: '', fats: '' });
    setShowQuickAdd(false);
  };

  const removeEntry = (id) => {
    updateLog(entries.filter(e => e.id !== id));
  };

  const updateLog = (newEntries) => {
    const newTotals = {
      calories: newEntries.reduce((s, e) => s + e.calories, 0),
      protein: newEntries.reduce((s, e) => s + e.protein, 0),
      carbs: newEntries.reduce((s, e) => s + e.carbs, 0),
      fats: newEntries.reduce((s, e) => s + e.fats, 0),
    };
    setFoodLog(prev => ({ ...prev, [today]: { entries: newEntries, totals: newTotals } }));
  };

  // Weekly summary
  const weekSummary = useMemo(() => {
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = formatDate(d);
      const log = foodLog[key];
      days.push({
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        cal: log?.totals?.calories || 0,
        pro: log?.totals?.protein || 0,
        isToday: key === today,
      });
    }
    return days;
  }, [foodLog, today]);

  // Filtered recipes for picker
  const filteredRecipes = useMemo(() => {
    if (!recipeSearch) return RECIPES;
    const q = recipeSearch.toLowerCase();
    return RECIPES.filter(r => r.name.toLowerCase().includes(q) || r.category.includes(q));
  }, [recipeSearch]);

  return (
    <div className="flex-1 px-4 pt-2 pb-nav space-y-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-text-primary">Food Log</h1>
        <p className="text-sm text-text-secondary">Daily calorie & macro tracker</p>
      </motion.div>

      {/* Calorie Ring + Macros Summary */}
      <GlassCard delay={0.05}>
        <div className="flex items-center gap-4">
          <ProgressRing progress={calProgress} size={90} strokeWidth={6} color={calProgress >= 100 ? '#ef4444' : '#a855f7'}>
            <div className="text-center">
              <div className="text-base font-bold text-text-primary">{totals.calories}</div>
              <div className="text-[9px] text-text-muted">/ {calorieGoal}</div>
            </div>
          </ProgressRing>
          <div className="flex-1 space-y-2.5">
            <MacroBar label="Protein" current={totals.protein} goal={proteinGoal} color="#a855f7" icon="🥩" />
            <MacroBar label="Carbs" current={totals.carbs} goal={carbGoal} color="#eab308" icon="🍚" />
            <MacroBar label="Fats" current={totals.fats} goal={fatGoal} color="#3b82f6" icon="🧈" />
          </div>
        </div>
      </GlassCard>

      {/* Add Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => { setShowRecipePicker(!showRecipePicker); setShowQuickAdd(false); }}
          className="glass rounded-xl p-3 flex items-center gap-2 active:scale-95 transition-transform"
        >
          <span className="text-lg">📖</span>
          <span className="text-xs font-medium text-text-primary">From Recipes</span>
        </button>
        <button
          onClick={() => { setShowQuickAdd(!showQuickAdd); setShowRecipePicker(false); }}
          className="glass rounded-xl p-3 flex items-center gap-2 active:scale-95 transition-transform"
        >
          <span className="text-lg">⚡</span>
          <span className="text-xs font-medium text-text-primary">Quick Add</span>
        </button>
      </div>

      {/* Quick Add Form */}
      <AnimatePresence>
        {showQuickAdd && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            <GlassCard>
              <h3 className="text-sm font-semibold text-text-secondary mb-3">Quick Add</h3>
              <div className="space-y-2">
                <input
                  type="text" placeholder="Meal name" value={quickForm.name}
                  onChange={(e) => setQuickForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full bg-bg-elevated rounded-xl px-3 py-2.5 text-sm text-text-primary border border-border/30 focus:outline-none focus:border-purple-500/40"
                />
                <div className="grid grid-cols-4 gap-2">
                  {['calories', 'protein', 'carbs', 'fats'].map(f => (
                    <input
                      key={f} type="number" placeholder={f === 'calories' ? 'Cal' : f[0].toUpperCase()}
                      value={quickForm[f]}
                      onChange={(e) => setQuickForm(p => ({ ...p, [f]: e.target.value }))}
                      className="w-full bg-bg-elevated rounded-lg px-2 py-2 text-xs text-text-primary text-center border border-border/30 focus:outline-none focus:border-purple-500/40"
                    />
                  ))}
                </div>
                <button onClick={addQuickEntry} className="w-full py-2.5 rounded-xl gradient-purple text-white text-sm font-semibold active:scale-[0.98] transition-transform">
                  Add Entry
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recipe Picker */}
      <AnimatePresence>
        {showRecipePicker && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            <GlassCard>
              <h3 className="text-sm font-semibold text-text-secondary mb-2">Select Recipe</h3>
              <input
                type="text" placeholder="Search recipes..." value={recipeSearch}
                onChange={(e) => setRecipeSearch(e.target.value)}
                className="w-full bg-bg-elevated rounded-xl px-3 py-2.5 text-sm text-text-primary mb-2 border border-border/30 focus:outline-none focus:border-purple-500/40"
              />
              <div className="max-h-60 overflow-y-auto space-y-1.5">
                {filteredRecipes.map(r => (
                  <div
                    key={r.id}
                    onClick={() => addFromRecipe(r)}
                    className="flex items-center gap-3 p-2 rounded-xl cursor-pointer hover:bg-bg-elevated active:scale-[0.98] transition-all"
                  >
                    <span className="text-lg">{r.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-text-primary truncate">{r.name}</p>
                      <p className="text-[10px] text-text-muted">{r.calories} cal · {r.protein}g protein</p>
                    </div>
                    <span className="text-[10px] text-purple-400 font-medium">+ Add</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Today's Entries */}
      <div>
        <h3 className="text-sm font-semibold text-text-secondary mb-2 px-1">Today's Meals ({entries.length})</h3>
        {entries.length === 0 ? (
          <GlassCard variant="subtle" className="text-center py-6">
            <p className="text-text-muted text-2xl mb-2">🍽️</p>
            <p className="text-sm text-text-muted">No meals logged yet. Add from recipes or quick add!</p>
          </GlassCard>
        ) : (
          <div className="space-y-2">
            {entries.map((entry, i) => (
              <motion.div key={entry.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                <div className="glass rounded-xl p-3 flex items-center gap-3">
                  <span className="text-xl flex-shrink-0">{entry.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-text-primary truncate">{entry.name}</p>
                    <div className="flex gap-2 mt-0.5">
                      <span className="text-[10px] text-text-muted">{entry.calories} cal</span>
                      <span className="text-[10px] text-purple-400">{entry.protein}g P</span>
                      <span className="text-[10px] text-yellow-400">{entry.carbs}g C</span>
                      <span className="text-[10px] text-blue-400">{entry.fats}g F</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[10px] text-text-muted">{entry.time}</span>
                    <button onClick={() => removeEntry(entry.id)} className="w-6 h-6 rounded-full bg-red-500/15 text-red-400 text-xs flex items-center justify-center">✕</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Weekly Summary */}
      <GlassCard delay={0.15}>
        <h3 className="text-sm font-semibold text-text-secondary mb-3">📊 This Week</h3>
        <div className="flex justify-between items-end gap-1">
          {weekSummary.map((day, i) => {
            const height = Math.max(4, (day.cal / calorieGoal) * 60);
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="text-[9px] text-text-muted">{day.cal > 0 ? day.cal : ''}</div>
                <div
                  className="w-full rounded-t-md transition-all duration-300"
                  style={{
                    height: `${height}px`,
                    background: day.isToday ? 'linear-gradient(180deg, #a855f7, #7c3aed)' : day.cal > 0 ? '#2a2a3e' : '#1a1a2e',
                  }}
                />
                <span className={`text-[10px] font-medium ${day.isToday ? 'text-purple-400' : 'text-text-muted'}`}>{day.day}</span>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
