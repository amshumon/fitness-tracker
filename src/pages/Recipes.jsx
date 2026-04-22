import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalStorage } from '../hooks/useLocalStorage';
import GlassCard from '../components/GlassCard';
import RecipeCard from '../components/RecipeCard';
import { RECIPES, RECIPE_CATEGORIES, searchRecipes, getRecipesByCategory, scaleRecipe } from '../data/recipes';
import { getToday } from '../utils/dates';

export default function Recipes() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [portion, setPortion] = useState(1);
  const [foodLog, setFoodLog] = useLocalStorage('ft_food_log', {});
  const [favorites, setFavorites] = useLocalStorage('ft_favorite_recipes', []);
  const today = getToday();

  const filteredRecipes = useMemo(() => {
    let results = search ? searchRecipes(search, category === 'favorites', favorites) : getRecipesByCategory(category, favorites);
    return results;
  }, [search, category, favorites]);

  const toggleFavorite = (id) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const scaledRecipe = selectedRecipe ? scaleRecipe(selectedRecipe, portion) : null;

  const logMeal = () => {
    if (!scaledRecipe) return;
    const todayLog = foodLog[today] || { entries: [], totals: { calories: 0, protein: 0, carbs: 0, fats: 0 } };
    const entry = {
      id: Date.now().toString(),
      recipeId: scaledRecipe.id,
      name: scaledRecipe.name,
      icon: scaledRecipe.icon,
      portion,
      calories: scaledRecipe.calories,
      protein: scaledRecipe.protein,
      carbs: scaledRecipe.carbs,
      fats: scaledRecipe.fats,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
    todayLog.entries = [...(todayLog.entries || []), entry];
    todayLog.totals = {
      calories: todayLog.entries.reduce((s, e) => s + e.calories, 0),
      protein: todayLog.entries.reduce((s, e) => s + e.protein, 0),
      carbs: todayLog.entries.reduce((s, e) => s + e.carbs, 0),
      fats: todayLog.entries.reduce((s, e) => s + e.fats, 0),
    };
    setFoodLog(prev => ({ ...prev, [today]: todayLog }));
    setSelectedRecipe(null);
    setPortion(1);
  };

  return (
    <div className="flex-1 px-4 pt-2 pb-nav space-y-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-text-primary">Recipes</h1>
        <p className="text-sm text-text-secondary">{RECIPES.length} recipes with full macros</p>
      </motion.div>

      {/* Search */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="Search recipes, ingredients..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCategory('all'); }}
          className="w-full glass rounded-xl pl-10 pr-4 py-3 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-purple-500/40"
        />
      </div>

      {/* Category Tabs */}
      {!search && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {RECIPE_CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                category === cat.id ? 'gradient-purple text-white' : 'glass text-text-secondary'
              }`}
            >
              <span>{cat.icon}</span> {cat.label}
            </button>
          ))}
        </div>
      )}

      {/* Results count */}
      <p className="text-xs text-text-muted">{filteredRecipes.length} recipe{filteredRecipes.length !== 1 ? 's' : ''} found</p>

      {/* Recipe Grid */}
      <div className="space-y-3">
        {filteredRecipes.map((recipe, i) => (
          <motion.div
            key={recipe.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(0.03 * i, 0.3) }}
          >
            <RecipeCard
              recipe={recipe}
              onClick={() => { setSelectedRecipe(recipe); setPortion(1); }}
              isFavorite={favorites.includes(recipe.id)}
              onToggleFavorite={toggleFavorite}
            />
          </motion.div>
        ))}
      </div>

      {/* Recipe Detail Modal */}
      <AnimatePresence>
        {selectedRecipe && scaledRecipe && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRecipe(null)}
              className="fixed inset-0 bg-black/60 z-[70]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              className="fixed bottom-0 left-0 right-0 z-[80] max-w-lg mx-auto max-h-[85vh] overflow-y-auto"
            >
              <div className="glass-strong rounded-t-3xl p-5 pb-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{selectedRecipe.icon}</span>
                    <div>
                      <h2 className="text-lg font-bold text-text-primary">{selectedRecipe.name}</h2>
                      <p className="text-xs text-text-muted">⏱ {selectedRecipe.cookTime} · {selectedRecipe.difficulty}</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedRecipe(null)} className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center text-text-muted">✕</button>
                </div>

                {/* Portion Selector */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs text-text-muted">Portion:</span>
                  {[0.5, 1, 1.5, 2].map(p => (
                    <button
                      key={p}
                      onClick={() => setPortion(p)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        portion === p ? 'gradient-purple text-white' : 'bg-bg-elevated text-text-secondary'
                      }`}
                    >
                      {p}x
                    </button>
                  ))}
                </div>

                {/* Macros */}
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {[
                    { label: 'Calories', value: scaledRecipe.calories, unit: '', color: '#ef4444' },
                    { label: 'Protein', value: scaledRecipe.protein, unit: 'g', color: '#a855f7' },
                    { label: 'Carbs', value: scaledRecipe.carbs, unit: 'g', color: '#eab308' },
                    { label: 'Fats', value: scaledRecipe.fats, unit: 'g', color: '#3b82f6' },
                  ].map(m => (
                    <div key={m.label} className="rounded-xl p-2.5 text-center" style={{ background: `${m.color}15` }}>
                      <div className="text-base font-bold" style={{ color: m.color }}>{m.value}{m.unit}</div>
                      <div className="text-[9px] text-text-muted mt-0.5">{m.label}</div>
                    </div>
                  ))}
                </div>

                {/* Ingredients */}
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-text-secondary mb-2">📋 Ingredients</h3>
                  <div className="space-y-1.5">
                    {scaledRecipe.ingredients.map((ing, i) => (
                      <div key={i} className="flex items-center justify-between py-1.5 border-b border-border/10 last:border-0">
                        <span className="text-xs text-text-primary">{ing.name}</span>
                        <span className="text-xs text-text-muted">{ing.quantity} {ing.unit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Steps */}
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-text-secondary mb-2">👨‍🍳 Steps</h3>
                  <div className="space-y-2">
                    {selectedRecipe.steps.map((step, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</div>
                        <p className="text-xs text-text-secondary leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Log Meal Button */}
                <button
                  onClick={logMeal}
                  className="w-full py-3.5 rounded-xl gradient-purple text-white text-sm font-semibold active:scale-[0.98] transition-transform"
                >
                  📝 Log This Meal ({scaledRecipe.calories} cal)
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
