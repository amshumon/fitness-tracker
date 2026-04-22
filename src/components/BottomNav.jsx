import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import MoreMenu from './MoreMenu';

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: HomeIcon },
  { path: '/recipes', label: 'Recipes', icon: RecipesIcon },
  { path: '/food-log', label: 'Log', icon: LogIcon },
  { path: '/chat', label: 'AI Chat', icon: ChatIcon },
  { path: '/more', label: 'More', icon: MoreIcon, isMore: true },
];

export default function BottomNav() {
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  // Highlight "More" when on a page in the more menu
  const morePaths = ['/calendar', '/workout', '/diet', '/progress', '/grocery', '/settings'];
  const isMoreActive = morePaths.includes(location.pathname);

  return (
    <>
      <MoreMenu isOpen={moreOpen} onClose={() => setMoreOpen(false)} />
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 glass-strong"
        style={{
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          borderRadius: '20px 20px 0 0',
          borderBottom: 'none',
        }}
      >
        <div className="flex items-center justify-around px-2 py-2">
          {NAV_ITEMS.map((item) => {
            const isActive = item.isMore ? isMoreActive : location.pathname === item.path;
            const Icon = item.icon;

            if (item.isMore) {
              return (
                <button
                  key="more"
                  onClick={() => setMoreOpen(true)}
                  className="flex flex-col items-center justify-center py-1 px-3 min-w-[56px] relative"
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute -top-1 w-8 h-1 rounded-full gradient-purple"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <div className={`p-1.5 rounded-xl transition-colors duration-200 ${isActive ? 'text-purple-400' : 'text-text-muted'}`}>
                    <Icon size={22} active={isActive} />
                  </div>
                  <span className={`text-[10px] mt-0.5 font-medium transition-colors duration-200 ${isActive ? 'text-purple-400' : 'text-text-muted'}`}>
                    {item.label}
                  </span>
                </button>
              );
            }

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className="flex flex-col items-center justify-center py-1 px-3 min-w-[56px] relative"
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -top-1 w-8 h-1 rounded-full gradient-purple"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <div className={`p-1.5 rounded-xl transition-colors duration-200 ${isActive ? 'text-purple-400' : 'text-text-muted'}`}>
                  <Icon size={22} active={isActive} />
                </div>
                <span className={`text-[10px] mt-0.5 font-medium transition-colors duration-200 ${isActive ? 'text-purple-400' : 'text-text-muted'}`}>
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
}

// ============================
// Inline SVG Icons (lightweight)
// ============================

function HomeIcon({ size = 24, active }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function RecipesIcon({ size = 24, active }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <line x1="8" y1="7" x2="16" y2="7" />
      <line x1="8" y1="11" x2="13" y2="11" />
    </svg>
  );
}

function LogIcon({ size = 24, active }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function ChatIcon({ size = 24, active }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <line x1="8" y1="9" x2="16" y2="9" />
      <line x1="8" y1="13" x2="13" y2="13" />
    </svg>
  );
}

function MoreIcon({ size = 24, active }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="5" r="1.5" fill="currentColor" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      <circle cx="12" cy="19" r="1.5" fill="currentColor" />
    </svg>
  );
}
