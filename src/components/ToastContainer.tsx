import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Sparkles, X, Target } from 'lucide-react';

export interface Toast {
  id: string;
  type: 'success' | 'info' | 'goal';
  title: string;
  message: string;
}

interface ToastContainerProps {
  toasts: Toast[];
  onClose: (id: string) => void;
  theme: 'slate' | 'cyber' | 'light' | 'glass';
}

export default function ToastContainer({ toasts, onClose, theme }: ToastContainerProps) {
  return (
    <div className="fixed bottom-24 xl:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onClose={onClose} theme={theme} />
        ))}
      </AnimatePresence>
    </div>
  );
}

interface ToastCardProps {
  key?: string;
  toast: Toast;
  onClose: (id: string) => void;
  theme: 'slate' | 'cyber' | 'light' | 'glass';
}

function ToastCard({ toast, onClose, theme }: ToastCardProps) {
  // Auto dismiss after 6 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(toast.id);
    }, 6000);
    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  const iconBg =
    theme === 'cyber'
      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
      : 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30';

  const progressBarTheme =
    theme === 'cyber'
      ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)]'
      : 'bg-gradient-to-r from-indigo-500 to-purple-500';

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 20, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, x: 40 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className="pointer-events-auto relative overflow-hidden rounded-2xl p-4.5 flex gap-3.5 items-start liquid-modal text-foreground"
    >
      {/* Pre-diffused ambient highlight */}
      <div
        aria-hidden="true"
        className="absolute -right-6 -top-6 w-20 h-20 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(var(--glow-rgb, 129, 140, 248), 0.16) 0%, transparent 70%)' }}
      />

      {/* Goal achievement badge icon */}
      <div className={`p-2.5 rounded-xl shrink-0 ${iconBg} flex items-center justify-center relative z-10`}>
        {toast.title.includes('Study') ? (
          <Flame className="w-5 h-5" />
        ) : (
          <Target className="w-5 h-5" />
        )}
      </div>

      <div className="flex-1 min-w-0 pr-3 relative z-10">
        <div className="flex items-center gap-1.5 font-bold font-display text-sm leading-none h-5 select-none text-foreground tracking-tight">
          <span className="truncate">{toast.title}</span>
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          {toast.message}
        </p>
      </div>

      <button
        onClick={() => onClose(toast.id)}
        className="text-muted-foreground hover:text-foreground p-1 rounded-lg transition-colors cursor-pointer shrink-0 relative z-10"
        title="Dismiss Notification"
        aria-label="Dismiss Notification"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Toast timer progress bar */}
      <div className="absolute bottom-0 left-0 w-full h-[3px] bg-accent/15">
        <motion.div
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: 6, ease: 'linear' }}
          className={`h-full w-full origin-left ${progressBarTheme}`}
        />
      </div>
    </motion.div>
  );
}
