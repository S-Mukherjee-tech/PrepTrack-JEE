import React, { useState } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { Star, MessageSquare, AlertCircle, Sparkles, Send, Check } from 'lucide-react';
import { FeedbackItem } from '../types';

interface FeedbackModalProps {
  onSubmitFeedback: (feedback: FeedbackItem) => void;
}

export default function FeedbackModal({ onSubmitFeedback }: FeedbackModalProps) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [category, setCategory] = useState<'bug' | 'performance' | 'feature' | 'other'>('feature');
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setErrorMsg('Please include your brief details in the feedback comments.');
      return;
    }
    setErrorMsg(null);

    const feedbackObj: FeedbackItem = {
      rating,
      category,
      comment: comment.trim(),
      timestamp: Date.now(),
    };

    onSubmitFeedback(feedbackObj);
    setSubmitted(true);
    setComment('');
    setRating(5);

    setTimeout(() => {
      setSubmitted(false);
    }, 4000);
  };

  return (
    <div className="bg-card border border-border rounded-3xl p-6 lg:p-8 liquid-sheen">
      <div className="border-b border-border/60 pb-5 mb-5">
        <h3 className="text-lg font-bold font-display tracking-tight">Help Us Improve PrepTrack</h3>
        <p className="text-xs text-muted-foreground">Select category, rate your experience &amp; submit instantly. No signups required!</p>
      </div>

      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="feedback-submitted"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="py-10 text-center space-y-3 liquid-glass border-emerald-500/25 rounded-2xl"
          >
            <div className="w-12 h-12 bg-emerald-500/15 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
              <Check className="w-6 h-6" />
            </div>
            <span className="block text-sm font-bold text-foreground">Thank you for your feedback!</span>
            <p className="text-[11px] text-muted-foreground max-w-sm mx-auto px-4">Your response was successfully saved locally on this device.</p>
          </motion.div>
        ) : (
          <motion.form
            key="feedback-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleFormSubmit}
            className="space-y-4"
          >
            {/* Rating */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Rate PrepTrack Experience</label>
              <div className="flex gap-2 items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <motion.button
                    key={star}
                    type="button"
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    className="p-1 transition-colors cursor-pointer focus:outline-none"
                    aria-label={`Rate ${star} Stars`}
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        star <= (hoverRating ?? rating)
                          ? 'text-amber-500 fill-amber-500 drop-shadow-[0_0_6px_rgba(245,158,11,0.45)]'
                          : 'text-muted-foreground/30 hover:text-amber-500/50'
                      }`}
                    />
                  </motion.button>
                ))}
                <span className="text-xs font-bold text-muted-foreground ml-2">
                  {rating === 5 && 'Outstanding ❤️'}
                  {rating === 4 && 'Very Good 🙂'}
                  {rating === 3 && 'Decent 😐'}
                  {rating === 2 && 'Needs Work 🙁'}
                  {rating === 1 && 'Severe Issues ⚠️'}
                </span>
              </div>
            </div>

            {/* Categories with spring pill */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5 font-sans">Feedback Category</label>
              <LayoutGroup id="feedback-category-group">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 relative" style={{ contain: 'layout style' }}>
                  {[
                    { id: 'bug', label: 'Bug Issue', icon: AlertCircle, color: 'text-rose-500' },
                    { id: 'performance', label: 'Performance', icon: Sparkles, color: 'text-amber-500' },
                    { id: 'feature', label: 'Suggest Feature', icon: MessageSquare, color: 'text-indigo-400' },
                    { id: 'other', label: 'Others', icon: MessageSquare, color: 'text-muted-foreground' },
                  ].map((cat) => {
                    const isCatActive = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id as any)}
                        className={`relative p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors justify-center cursor-pointer ${
                          isCatActive
                            ? 'border-primary text-white'
                            : 'bg-accent/10 border-border hover:bg-accent/20 text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {isCatActive && (
                          <motion.span
                            layout="position"
                            layoutId="feedbackCategoryPill"
                            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-primary -z-0"
                          />
                        )}
                        <cat.icon className={`w-3.5 h-3.5 relative z-10 ${isCatActive ? 'text-white' : cat.color}`} />
                        <span className="truncate relative z-10">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            </div>

            {/* Comments */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Feedback Comments</label>
              <textarea
                required
                rows={3}
                placeholder="Tell us what you liked, features you want to suggest, or polish ideas..."
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                className="w-full bg-accent/20 border border-border text-xs rounded-xl p-3 outline-none focus:border-indigo-500/50 transition-all text-foreground"
              />
              {errorMsg && <p className="mt-1.5 text-xs text-rose-400 font-medium">{errorMsg}</p>}
            </div>

            {/* Submit Action */}
            <div className="flex flex-wrap justify-between items-center gap-3 pt-1.5">
              <span className="text-[10px] text-muted-foreground italic">Stored locally inside your browser workspace.</span>

              <button
                type="submit"
                className="cta-radiant bg-primary text-primary-foreground font-semibold text-xs py-2.5 px-6 rounded-xl flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Submit Feedback
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
