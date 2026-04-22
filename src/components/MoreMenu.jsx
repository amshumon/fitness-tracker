import { motion, AnimatePresence } from 'framer-motion';
import { NavLink } from 'react-router-dom';

const MORE_ITEMS = [
  { path: '/calendar', label: 'Calendar', icon: '📅' },
  { path: '/workout', label: 'Workout', icon: '🏋️' },
  { path: '/diet', label: 'Diet Tracker', icon: '🍽️' },
  { path: '/progress', label: 'Progress', icon: '📊' },
  { path: '/grocery', label: 'Grocery List', icon: '🛒' },
  { path: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function MoreMenu({ isOpen, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-[80]"
          />
          {/* Menu */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            className="fixed bottom-0 left-0 right-0 z-[90] max-w-lg mx-auto"
          >
            <div className="glass-strong p-4 pb-8 rounded-t-3xl" style={{ paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' }}>
              <div className="w-10 h-1 bg-text-muted/30 rounded-full mx-auto mb-4" />
              <h3 className="text-sm font-semibold text-text-secondary mb-3 px-1">More</h3>
              <div className="grid grid-cols-3 gap-2">
                {MORE_ITEMS.map(item => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className="glass-subtle rounded-xl p-3 flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
                  >
                    <span className="text-2xl">{item.icon}</span>
                    <span className="text-[10px] text-text-secondary font-medium">{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
