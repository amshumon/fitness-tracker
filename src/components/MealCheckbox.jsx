import { formatTime } from '../utils/dates';

export default function MealCheckbox({ meal, checked, time, onToggle, onTimeChange }) {
  return (
    <div
      className={`glass rounded-2xl p-4 flex items-center gap-4 transition-all duration-200 ${
        checked ? 'border-green-400/30 glow-green' : ''
      }`}
      onClick={onToggle}
    >
      {/* Meal icon */}
      <div className="text-2xl flex-shrink-0">{meal.icon}</div>

      {/* Meal info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-text-primary">{meal.name}</span>
          <span className="text-xs text-purple-400 font-medium">{meal.protein}g protein</span>
        </div>
        <p className="text-xs text-text-muted mt-0.5">{meal.description}</p>
        {checked && time && (
          <p className="text-xs text-green-400 mt-1">✓ {formatTime(time)}</p>
        )}
      </div>

      {/* Checkbox */}
      <div className="flex-shrink-0">
        <div
          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
            checked
              ? 'bg-green-500 border-green-500'
              : 'border-text-muted/40'
          }`}
        >
          {checked && (
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </div>
      </div>

      {/* Time picker (hidden, triggered on check) */}
      {checked && (
        <input
          type="time"
          value={time || meal.defaultTime}
          onChange={(e) => {
            e.stopPropagation();
            onTimeChange(e.target.value);
          }}
          onClick={(e) => e.stopPropagation()}
          className="absolute opacity-0 w-0 h-0"
          tabIndex={-1}
        />
      )}
    </div>
  );
}
