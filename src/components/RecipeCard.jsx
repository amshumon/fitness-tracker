import { motion } from 'framer-motion';

export default function RecipeCard({ recipe, onClick, compact = false, isFavorite, onToggleFavorite }) {
  const macroColors = {
    protein: '#a855f7',
    carbs: '#eab308',
    fats: '#3b82f6',
  };

  if (compact) {
    return (
      <div
        onClick={onClick}
        className="glass rounded-xl p-3 flex items-center gap-3 cursor-pointer active:scale-[0.98] transition-transform"
      >
        <span className="text-2xl flex-shrink-0">{recipe.icon}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-text-primary truncate">{recipe.name}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] text-text-muted">{recipe.calories} cal</span>
            <span className="text-[10px] text-purple-400 font-medium">{recipe.protein}g protein</span>
          </div>
        </div>
        <div className="text-text-muted">
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="glass rounded-2xl p-4 cursor-pointer transition-all hover:border-purple-500/20 relative"
    >
      {/* Favorite Button */}
      {onToggleFavorite && (
        <button
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(recipe.id); }}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-bg-primary/50 text-base shadow-sm backdrop-blur-md active:scale-90 transition-transform"
        >
          {isFavorite ? '❤️' : '🤍'}
        </button>
      )}

      <div className="flex items-start gap-3">
        <span className="text-3xl flex-shrink-0 mt-0.5">{recipe.icon}</span>
        <div className="flex-1 min-w-0 pr-8">
          <p className="text-sm font-bold text-text-primary">{recipe.name}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] text-text-muted">⏱ {recipe.cookTime}</span>
            <span className="text-[10px] text-text-muted">•</span>
            <span className="text-[10px] text-text-muted capitalize">{recipe.difficulty}</span>
          </div>
        </div>
        {!onToggleFavorite && (
          <div className="text-right flex-shrink-0">
            <div className="text-sm font-bold text-text-primary">{recipe.calories}</div>
            <div className="text-[10px] text-text-muted">cal</div>
          </div>
        )}
      </div>

      {onToggleFavorite && (
        <div className="flex items-center justify-between mt-1">
          <div className="text-xs font-semibold text-text-primary">{recipe.calories} cal</div>
        </div>
      )}

      {/* Macro badges */}
      <div className="flex gap-2 mt-3">
        {[
          { label: 'Protein', value: recipe.protein, unit: 'g', color: macroColors.protein },
          { label: 'Carbs', value: recipe.carbs, unit: 'g', color: macroColors.carbs },
          { label: 'Fats', value: recipe.fats, unit: 'g', color: macroColors.fats },
        ].map(m => (
          <div
            key={m.label}
            className="flex-1 rounded-lg py-1.5 px-2 text-center"
            style={{ background: `${m.color}15` }}
          >
            <div className="text-xs font-bold" style={{ color: m.color }}>{m.value}{m.unit}</div>
            <div className="text-[9px] text-text-muted">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Tags */}
      {recipe.tags && (
        <div className="flex gap-1 mt-2 flex-wrap">
          {recipe.tags.slice(0, 3).map(tag => (
            <span key={tag} className="text-[9px] px-2 py-0.5 rounded-full bg-bg-elevated text-text-muted">
              {tag}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}
