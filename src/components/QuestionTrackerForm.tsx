import { useState, useEffect, memo } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { DailyQuestions } from '../types';
import { Calendar, Save, CheckCircle2, Atom, FlaskConical, Binary } from 'lucide-react';
import { validateNumber, validateDate } from '../utils/validators';

interface QuestionTrackerFormProps {
  questionsList: DailyQuestions[];
  onSaveQuestions: (record: DailyQuestions) => void;
}

const QuestionTrackerForm = memo(function QuestionTrackerForm({ questionsList, onSaveQuestions }: QuestionTrackerFormProps) {
  // Select active date (default is today YYYY-MM-DD)
  const getTodayStr = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const [selectedDate, setSelectedDate] = useState(getTodayStr());

  // Input states - integers (using '' by default so there is no leading zero and placeholders are shown)
  const [mathNormal, setMathNormal] = useState<number | ''>('');
  const [physicsNormal, setPhysicsNormal] = useState<number | ''>('');
  const [chemistryNormal, setChemistryNormal] = useState<number | ''>('');

  const [mathMain, setMathMain] = useState<number | ''>('');
  const [mathAdv, setMathAdv] = useState<number | ''>('');
  const [phyMain, setPhyMain] = useState<number | ''>('');
  const [phyAdv, setPhyAdv] = useState<number | ''>('');
  const [chemMain, setChemMain] = useState<number | ''>('');
  const [chemAdv, setChemAdv] = useState<number | ''>('');

  const [saveSuccessMessage, setSaveSuccessMessage] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  // Load existing questions when date changes
  useEffect(() => {
    const record = questionsList.find((q) => q.date === selectedDate);
    if (record) {
      setMathNormal(record.math === 0 ? '' : (record.math || ''));
      setPhysicsNormal(record.physics === 0 ? '' : (record.physics || ''));
      setChemistryNormal(record.chemistry === 0 ? '' : (record.chemistry || ''));
      setMathMain(record.math_pyq_main === 0 ? '' : (record.math_pyq_main || ''));
      setMathAdv(record.math_pyq_adv === 0 ? '' : (record.math_pyq_adv || ''));
      setPhyMain(record.physics_pyq_main === 0 ? '' : (record.physics_pyq_main || ''));
      setPhyAdv(record.physics_pyq_adv === 0 ? '' : (record.physics_pyq_adv || ''));
      setChemMain(record.chemistry_pyq_main === 0 ? '' : (record.chemistry_pyq_main || ''));
      setChemAdv(record.chemistry_pyq_adv === 0 ? '' : (record.chemistry_pyq_adv || ''));
    } else {
      setMathNormal('');
      setPhysicsNormal('');
      setChemistryNormal('');
      setMathMain('');
      setMathAdv('');
      setPhyMain('');
      setPhyAdv('');
      setChemMain('');
      setChemAdv('');
    }
  }, [selectedDate, questionsList]);

  // Calculations
  const parseNum = (val: number | '') => (val === '' ? 0 : val);

  // Helper handler for integer inputs
  const handleIntChange = (val: string, setter: (v: number | '') => void) => {
    if (val === '') {
      setter('');
      return;
    }
    const sliced = val.slice(0, 3);
    const cleaned = sliced.replace(/[^0-9]/g, '');
    if (cleaned === '') {
      setter('');
      return;
    }
    const num = validateNumber(cleaned, 0, 1000);
    setter(num === 0 ? '' : num);
  };

  const mathTotal = parseNum(mathNormal) + parseNum(mathMain) + parseNum(mathAdv);
  const physicsTotal = parseNum(physicsNormal) + parseNum(phyMain) + parseNum(phyAdv);
  const chemistryTotal = parseNum(chemistryNormal) + parseNum(chemMain) + parseNum(chemAdv);

  const totalNormal = parseNum(mathNormal) + parseNum(physicsNormal) + parseNum(chemistryNormal);

  const totalMainPYQs = parseNum(mathMain) + parseNum(phyMain) + parseNum(chemMain);
  const totalAdvPYQs = parseNum(mathAdv) + parseNum(phyAdv) + parseNum(chemAdv);
  const totalPYQs = totalMainPYQs + totalAdvPYQs;

  const grandTotal = totalNormal + totalPYQs;

  const handleSave = () => {
    const record: DailyQuestions = {
      date: validateDate(selectedDate),
      math: validateNumber(mathNormal, 0, 1000),
      physics: validateNumber(physicsNormal, 0, 1000),
      chemistry: validateNumber(chemistryNormal, 0, 1000),
      math_pyq_main: validateNumber(mathMain, 0, 1000),
      math_pyq_adv: validateNumber(mathAdv, 0, 1000),
      physics_pyq_main: validateNumber(phyMain, 0, 1000),
      physics_pyq_adv: validateNumber(phyAdv, 0, 1000),
      chemistry_pyq_main: validateNumber(chemMain, 0, 1000),
      chemistry_pyq_adv: validateNumber(chemAdv, 0, 1000),
    };

    onSaveQuestions(record);
    setSaveSuccessMessage(true);
    setTimeout(() => {
      setSaveSuccessMessage(false);
    }, 3000);
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3200);
      return;
    }
    setMathNormal('');
    setPhysicsNormal('');
    setChemistryNormal('');
    setMathMain('');
    setMathAdv('');
    setPhyMain('');
    setPhyAdv('');
    setChemMain('');
    setChemAdv('');
    setConfirmClear(false);
  };

  return (
    <div className="bg-card static-card-shell border border-border rounded-3xl p-6 lg:p-8 shadow-sm space-y-6">
      
      {/* Date Header Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/60 pb-5 gap-4">
        <div>
          <span className="text-xs font-semibold text-primary uppercase tracking-wider block">
            Daily Practice Problem (DPP) Logger
          </span>
          <h3 className="text-lg font-bold font-sans tracking-tight text-foreground mt-0.5">Daily Question Solves</h3>
          <p className="text-xs text-muted-foreground">Log standard problems and PYQs solved per subject to measure daily output.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Date Shortcuts */}
          <LayoutGroup id="question-date-shortcuts">
            <div className="flex items-center gap-1 glass-panel p-1 rounded-xl text-xs relative" style={{ contain: 'layout style' }}>
              {(() => {
                const todayStr = getTodayStr();
                const y = new Date();
                y.setDate(y.getDate() - 1);
                const yesterdayStr = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
                
                return (
                  <>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedDate(todayStr)}
                      className={`px-2.5 py-1 rounded-lg font-semibold relative select-none cursor-pointer transition-colors duration-150 ${
                        selectedDate === todayStr
                          ? 'text-primary-foreground font-bold shadow-xs'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {selectedDate === todayStr && (
                        <motion.div
                          layout="position"
                          layoutId="questionDateShortcutPill"
                          className="absolute inset-0 bg-primary rounded-lg -z-0 shadow-[0_4px_12px_-2px_rgba(var(--glow-rgb),0.45),inset_0_1px_0_rgba(255,255,255,0.3)]"
                          transition={{ type: 'spring', stiffness: 500, damping: 35, mass: 0.6 }}
                        />
                      )}
                      <span className="z-10 relative">Today</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedDate(yesterdayStr)}
                      className={`px-2.5 py-1 rounded-lg font-semibold relative select-none cursor-pointer transition-colors duration-150 ${
                        selectedDate === yesterdayStr
                          ? 'text-primary-foreground font-bold shadow-xs'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {selectedDate === yesterdayStr && (
                        <motion.div
                          layout="position"
                          layoutId="questionDateShortcutPill"
                          className="absolute inset-0 bg-primary rounded-lg -z-0 shadow-[0_4px_12px_-2px_rgba(var(--glow-rgb),0.45),inset_0_1px_0_rgba(255,255,255,0.3)]"
                          transition={{ type: 'spring', stiffness: 500, damping: 35, mass: 0.6 }}
                        />
                      )}
                      <span className="z-10 relative">Yesterday</span>
                    </motion.button>
                  </>
                );
              })()}
            </div>
          </LayoutGroup>

          <div className="flex items-center gap-2 glass-panel px-3 py-1.5 rounded-xl">
            <Calendar className="w-3.5 h-3.5 text-primary shrink-0" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs font-numeric font-bold outline-none text-foreground select-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Grid of Subjects */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* PHYSICS SECTION */}
        <div className="glass-panel liquid-sheen interactive-card rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/12 text-indigo-400 border border-indigo-500/25">
                <Atom className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-foreground block leading-none">Physics</span>
                <span className="text-[10px] text-muted-foreground font-medium">Mechanics & Electrodynamics</span>
              </div>
            </div>
            <span className="text-xs font-numeric font-bold bg-indigo-500/12 text-indigo-400 border border-indigo-500/25 px-2.5 py-1 rounded-full tabular-nums">
              {physicsTotal} Qs
            </span>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-medium text-muted-foreground mb-1.5">Standard Problems</label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={physicsNormal}
                onFocus={(e) => e.target.select()}
                onChange={(e) => handleIntChange(e.target.value, setPhysicsNormal)}
                className="w-full text-xs rounded-xl px-3 py-2.5 outline-none font-numeric font-semibold text-foreground transition-all tabular-nums"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-medium text-muted-foreground mb-1">JEE Main PYQ</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={phyMain}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => handleIntChange(e.target.value, setPhyMain)}
                  className="w-full text-xs rounded-xl px-3 py-2 outline-none font-numeric font-semibold text-foreground transition-all tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-muted-foreground mb-1">JEE Adv PYQ</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={phyAdv}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => handleIntChange(e.target.value, setPhyAdv)}
                  className="w-full text-xs rounded-xl px-3 py-2 outline-none font-numeric font-semibold text-foreground transition-all tabular-nums"
                />
              </div>
            </div>
          </div>
        </div>

        {/* CHEMISTRY SECTION */}
        <div className="glass-panel liquid-sheen interactive-card rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/12 text-emerald-400 border border-emerald-500/25">
                <FlaskConical className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-foreground block leading-none">Chemistry</span>
                <span className="text-[10px] text-muted-foreground font-medium">Organic, Inorganic & Physical</span>
              </div>
            </div>
            <span className="text-xs font-numeric font-bold bg-emerald-500/12 text-emerald-400 border border-emerald-500/25 px-2.5 py-1 rounded-full tabular-nums">
              {chemistryTotal} Qs
            </span>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-medium text-muted-foreground mb-1.5">Standard Problems</label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={chemistryNormal}
                onFocus={(e) => e.target.select()}
                onChange={(e) => handleIntChange(e.target.value, setChemistryNormal)}
                className="w-full text-xs rounded-xl px-3 py-2.5 outline-none font-numeric font-semibold text-foreground transition-all tabular-nums"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-medium text-muted-foreground mb-1">JEE Main PYQ</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={chemMain}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => handleIntChange(e.target.value, setChemMain)}
                  className="w-full text-xs rounded-xl px-3 py-2 outline-none font-numeric font-semibold text-foreground transition-all tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-muted-foreground mb-1">JEE Adv PYQ</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={chemAdv}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => handleIntChange(e.target.value, setChemAdv)}
                  className="w-full text-xs rounded-xl px-3 py-2 outline-none font-numeric font-semibold text-foreground transition-all tabular-nums"
                />
              </div>
            </div>
          </div>
        </div>

        {/* MATHS SECTION */}
        <div className="glass-panel liquid-sheen interactive-card rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-violet-500/12 text-violet-400 border border-violet-500/25">
                <Binary className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-foreground block leading-none">Mathematics</span>
                <span className="text-[10px] text-muted-foreground font-medium">Calculus, Algebra & Vectors</span>
              </div>
            </div>
            <span className="text-xs font-numeric font-bold bg-violet-500/12 text-violet-400 border border-violet-500/25 px-2.5 py-1 rounded-full tabular-nums">
              {mathTotal} Qs
            </span>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-medium text-muted-foreground mb-1.5">Standard Problems</label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={mathNormal}
                onFocus={(e) => e.target.select()}
                onChange={(e) => handleIntChange(e.target.value, setMathNormal)}
                className="w-full text-xs rounded-xl px-3 py-2.5 outline-none font-numeric font-semibold text-foreground transition-all tabular-nums"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-medium text-muted-foreground mb-1">JEE Main PYQ</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={mathMain}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => handleIntChange(e.target.value, setMathMain)}
                  className="w-full text-xs rounded-xl px-3 py-2 outline-none font-numeric font-semibold text-foreground transition-all tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-muted-foreground mb-1">JEE Adv PYQ</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={mathAdv}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => handleIntChange(e.target.value, setMathAdv)}
                  className="w-full text-xs rounded-xl px-3 py-2 outline-none font-numeric font-semibold text-foreground transition-all tabular-nums"
                />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Stats Summary Panel */}
      <div className="glass-panel liquid-sheen rounded-2xl p-4 sm:p-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="text-center sm:text-left pb-2 sm:pb-0">
          <span className="block text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1">Standard Practice</span>
          <span className="text-xl sm:text-2xl font-bold font-numeric text-indigo-400 tabular-nums">{totalNormal}</span>
        </div>

        <div className="text-center sm:text-left border-l border-border/60 pl-3 sm:pl-4 pb-2 sm:pb-0">
          <span className="block text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1">JEE Main PYQ</span>
          <span className="text-xl sm:text-2xl font-bold font-numeric text-emerald-400 tabular-nums">{totalMainPYQs}</span>
        </div>

        <div className="text-center sm:text-left border-t sm:border-t-0 sm:border-l border-border/60 pt-2.5 sm:pt-0 sm:pl-4">
          <span className="block text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1">JEE Advanced PYQ</span>
          <span className="text-xl sm:text-2xl font-bold font-numeric text-amber-400 tabular-nums">{totalAdvPYQs}</span>
        </div>

        <div className="text-center sm:text-left border-t sm:border-t-0 border-l border-border/60 pt-2.5 sm:pt-0 pl-3 sm:pl-4">
          <span className="block text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1">Grand Total</span>
          <span className="text-xl sm:text-2xl font-bold font-numeric text-primary flex items-center justify-center sm:justify-start gap-1 tabular-nums">
            {grandTotal} <span className="text-xs font-normal text-muted-foreground font-sans">Qs</span>
          </span>
        </div>
      </div>

      {/* Button Drawer */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between pt-1">
        <div className="text-xs text-muted-foreground min-h-[32px] flex items-center">
          <AnimatePresence mode="wait">
            {saveSuccessMessage ? (
              <motion.span
                key="saved"
                initial={{ opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.96 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="text-emerald-400 flex items-center gap-1.5 font-semibold bg-emerald-500/12 border border-emerald-500/30 px-3 py-1.5 rounded-xl"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Changes saved to local storage
              </motion.span>
            ) : (
              <motion.span
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-muted-foreground/80 font-medium text-[11px]"
              >
                Auto-buffered with IndexedDB persistence
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex gap-2.5 w-full sm:w-auto">
          <motion.button
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 500, damping: 28 }}
            onClick={handleClear}
            className={`flex-1 sm:flex-none font-semibold text-xs py-2.5 px-4 rounded-xl border transition-colors cursor-pointer select-none ${
              confirmClear
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-400 font-bold'
                : 'border-border bg-accent/15 hover:bg-accent/35 text-muted-foreground hover:text-foreground'
            }`}
          >
            {confirmClear ? 'Confirm Clear?' : 'Clear Inputs'}
          </motion.button>
          
          <motion.button
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 500, damping: 28 }}
            onClick={handleSave}
            className="flex-1 sm:flex-none cta-radiant bg-primary text-primary-foreground font-bold text-xs py-2.5 px-6 rounded-xl flex items-center justify-center gap-2 cursor-pointer select-none"
          >
            <Save className="w-4 h-4" /> Save Today's Logs
          </motion.button>
        </div>
      </div>

    </div>
  );
});

export default QuestionTrackerForm;
