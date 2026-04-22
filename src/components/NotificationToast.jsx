import { motion, AnimatePresence } from 'framer-motion';

export default function NotificationToast({ toasts = [], onDismiss }) {
  return (
    <div className="fixed top-0 left-0 right-0 z-[100] flex flex-col items-center pointer-events-none pt-2 px-4 max-w-lg mx-auto">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="pointer-events-auto w-full mb-2"
          >
            <div
              className="glass-strong p-4 flex items-center gap-3 cursor-pointer active:scale-[0.98] transition-transform shadow-xl"
              onClick={() => onDismiss?.(toast.id)}
              style={{ boxShadow: '0 8px 32px rgba(124, 58, 237, 0.15)' }}
            >
              <span className="text-2xl flex-shrink-0">{toast.icon || '🔔'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary truncate">{toast.title}</p>
                {toast.body && (
                  <p className="text-xs text-text-secondary mt-0.5 truncate">{toast.body}</p>
                )}
              </div>
              <div className="flex-shrink-0 text-text-muted">
                <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
