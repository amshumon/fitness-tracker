import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useLocalStorage } from '../hooks/useLocalStorage';
import GlassCard from '../components/GlassCard';
import { getToday, formatDate } from '../utils/dates';
import { RECIPES } from '../data/recipes';

const GROCERY_CATEGORIES = {
  protein: { label: '🥩 Protein', color: '#a855f7' },
  vegetables: { label: '🥦 Vegetables', color: '#22c55e' },
  dairy: { label: '🥛 Dairy', color: '#3b82f6' },
  pantry: { label: '🫙 Pantry & Spices', color: '#eab308' },
  other: { label: '📦 Other', color: '#6b7280' },
};

function categorizeIngredient(name) {
  const n = name.toLowerCase();
  if (/chicken|egg|fish|whey|peanut butter/.test(n)) return 'protein';
  if (/onion|tomato|broccoli|pepper|carrot|cucumber|zucchini|vegetable|coriander|parsley|banana|lemon/.test(n)) return 'vegetables';
  if (/yogurt|milk|butter|cream|cheese/.test(n)) return 'dairy';
  if (/salt|pepper|turmeric|chili|garam|masala|soy|oil|honey|rice|oat|water|bay|oregano|paprika|garlic|ginger|curry|methi/.test(n)) return 'pantry';
  return 'other';
}

export default function Grocery() {
  const [foodLog] = useLocalStorage('ft_food_log', {});
  const [groceryList, setGroceryList] = useLocalStorage('ft_grocery_list', { items: [], lastGenerated: null });
  const [manualItem, setManualItem] = useState('');

  // Generate grocery list from last 7 days of food log
  const generateFromLog = () => {
    const ingredientMap = {};
    const now = new Date();

    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = formatDate(d);
      const dayLog = foodLog[key];
      if (!dayLog?.entries) continue;

      dayLog.entries.forEach(entry => {
        const recipe = RECIPES.find(r => r.id === entry.recipeId);
        if (!recipe) return;
        const multiplier = entry.portion || 1;
        recipe.ingredients.forEach(ing => {
          const key2 = ing.name.toLowerCase();
          if (!ingredientMap[key2]) {
            ingredientMap[key2] = { name: ing.name, quantity: 0, unit: ing.unit, category: categorizeIngredient(ing.name), purchased: false };
          }
          ingredientMap[key2].quantity += Math.round(ing.quantity * multiplier * 10) / 10;
        });
      });
    }

    const items = Object.values(ingredientMap).sort((a, b) => a.category.localeCompare(b.category));
    setGroceryList({ items, lastGenerated: getToday() });
  };

  // Generate from a typical week
  const generateFromPlan = () => {
    const ingredientMap = {};
    // Pick common recipes for a week
    const weekRecipes = ['protein-oats', 'omelette', 'lemon-chicken', 'chicken-rice-bowl', 'grilled-chicken', 'stir-fry-veggies', 'greek-yogurt-bowl'];
    
    weekRecipes.forEach(recipeId => {
      const recipe = RECIPES.find(r => r.id === recipeId);
      if (!recipe) return;
      recipe.ingredients.forEach(ing => {
        const key = ing.name.toLowerCase();
        if (!ingredientMap[key]) {
          ingredientMap[key] = { name: ing.name, quantity: 0, unit: ing.unit, category: categorizeIngredient(ing.name), purchased: false };
        }
        ingredientMap[key].quantity += ing.quantity * 3; // ~3 servings per week
      });
    });

    const items = Object.values(ingredientMap).map(i => ({ ...i, quantity: Math.round(i.quantity) })).sort((a, b) => a.category.localeCompare(b.category));
    setGroceryList({ items, lastGenerated: getToday() });
  };

  const togglePurchased = (index) => {
    const newItems = [...groceryList.items];
    newItems[index] = { ...newItems[index], purchased: !newItems[index].purchased };
    setGroceryList({ ...groceryList, items: newItems });
  };

  const addManualItem = () => {
    if (!manualItem.trim()) return;
    const newItems = [...groceryList.items, {
      name: manualItem.trim(),
      quantity: 0,
      unit: '',
      category: 'other',
      purchased: false,
    }];
    setGroceryList({ ...groceryList, items: newItems });
    setManualItem('');
  };

  const removeItem = (index) => {
    const newItems = groceryList.items.filter((_, i) => i !== index);
    setGroceryList({ ...groceryList, items: newItems });
  };

  // Group by category
  const grouped = useMemo(() => {
    const groups = {};
    (groceryList.items || []).forEach((item, i) => {
      const cat = item.category || 'other';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push({ ...item, originalIndex: i });
    });
    return groups;
  }, [groceryList.items]);

  const totalItems = groceryList.items?.length || 0;
  const purchasedItems = groceryList.items?.filter(i => i.purchased).length || 0;

  return (
    <div className="flex-1 px-4 pt-2 pb-nav space-y-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-text-primary">Grocery List</h1>
        <p className="text-sm text-text-secondary">
          {totalItems > 0 ? `${purchasedItems}/${totalItems} purchased` : 'Generate from your meals'}
        </p>
      </motion.div>

      {/* Generate Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button onClick={generateFromLog} className="glass rounded-xl p-3 flex flex-col items-center gap-1.5 active:scale-95 transition-transform">
          <span className="text-xl">📋</span>
          <span className="text-xs font-medium text-text-primary">From Food Log</span>
          <span className="text-[9px] text-text-muted">Last 7 days</span>
        </button>
        <button onClick={generateFromPlan} className="glass rounded-xl p-3 flex flex-col items-center gap-1.5 active:scale-95 transition-transform">
          <span className="text-xl">📅</span>
          <span className="text-xs font-medium text-text-primary">Week Plan</span>
          <span className="text-[9px] text-text-muted">Suggested meals</span>
        </button>
      </div>

      {/* Manual Add */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Add item manually..."
          value={manualItem}
          onChange={(e) => setManualItem(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addManualItem()}
          className="flex-1 glass rounded-xl px-3 py-2.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-purple-500/40"
        />
        <button onClick={addManualItem} className="px-4 rounded-xl gradient-purple text-white text-sm font-semibold active:scale-95 transition-transform">+</button>
      </div>

      {/* Progress */}
      {totalItems > 0 && (
        <div className="w-full h-2 rounded-full bg-bg-elevated overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${(purchasedItems / totalItems) * 100}%`,
              background: purchasedItems === totalItems ? '#22c55e' : 'linear-gradient(90deg, #7c3aed, #a855f7)',
            }}
          />
        </div>
      )}

      {/* Grocery Items by Category */}
      {totalItems === 0 ? (
        <GlassCard variant="subtle" className="text-center py-8">
          <p className="text-text-muted text-3xl mb-2">🛒</p>
          <p className="text-sm text-text-muted">No items yet. Generate from your food log or weekly plan!</p>
        </GlassCard>
      ) : (
        Object.entries(grouped).map(([catId, items]) => {
          const cat = GROCERY_CATEGORIES[catId] || GROCERY_CATEGORIES.other;
          return (
            <GlassCard key={catId}>
              <h3 className="text-sm font-semibold mb-2" style={{ color: cat.color }}>{cat.label}</h3>
              <div className="space-y-1.5">
                {items.map(item => (
                  <div key={item.originalIndex} className="flex items-center gap-3 py-1.5 border-b border-border/10 last:border-0">
                    <button
                      onClick={() => togglePurchased(item.originalIndex)}
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                        item.purchased ? 'bg-green-500 border-green-500' : 'border-text-muted/40'
                      }`}
                    >
                      {item.purchased && <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3}><polyline points="20 6 9 17 4 12" /></svg>}
                    </button>
                    <span className={`text-xs flex-1 ${item.purchased ? 'text-text-muted line-through' : 'text-text-primary'}`}>{item.name}</span>
                    {item.quantity > 0 && <span className="text-[10px] text-text-muted">{item.quantity}{item.unit}</span>}
                    <button onClick={() => removeItem(item.originalIndex)} className="text-text-muted text-xs">✕</button>
                  </div>
                ))}
              </div>
            </GlassCard>
          );
        })
      )}

      {groceryList.lastGenerated && (
        <p className="text-[10px] text-text-muted text-center">Last generated: {groceryList.lastGenerated}</p>
      )}
    </div>
  );
}
