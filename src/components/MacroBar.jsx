export default function MacroBar({ label, current, goal, color, unit = 'g', icon }) {
  const percentage = Math.min(100, (current / goal) * 100);
  const isOver = current > goal;

  return (
    <div className="flex items-center gap-3">
      {icon && <span className="text-sm flex-shrink-0">{icon}</span>}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-text-muted">{label}</span>
          <span className={`text-xs font-semibold ${isOver ? 'text-red-400' : 'text-text-primary'}`}>
            {current}{unit} / {goal}{unit}
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-bg-elevated overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${percentage}%`,
              background: isOver ? '#ef4444' : percentage >= 100 ? '#22c55e' : color,
            }}
          />
        </div>
      </div>
    </div>
  );
}
