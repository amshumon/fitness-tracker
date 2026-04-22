import { motion } from 'framer-motion';

export default function GlassCard({ children, className = '', onClick, variant = 'default', animate = true, delay = 0 }) {
  const variants = {
    default: 'glass',
    strong: 'glass-strong',
    subtle: 'glass-subtle',
  };

  const cardClass = `${variants[variant] || variants.default} p-4 ${className}`;

  if (!animate) {
    return (
      <div className={cardClass} onClick={onClick}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={cardClass}
      onClick={onClick}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </motion.div>
  );
}
