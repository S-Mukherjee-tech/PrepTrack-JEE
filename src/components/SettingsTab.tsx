import React, { useState, useEffect, memo } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { UserSettings, ThemeType } from '../types';
import { ShieldAlert, Check } from 'lucide-react';

const COMMON_TIMEZONES = [
  { value: 'Asia/Kolkata', label: '🇮🇳 India Standard Time (IST - Asia/Kolkata)' },
  { value: 'America/New_York', label: '🇺🇸 US Eastern Time (EST/EDT - America/New_York)' },
  { value: 'America/Chicago', label: '🇺🇸 US Central Time (CST/CDT - America/Chicago)' },
  { value: 'America/Denver', label: '🇺🇸 US Mountain Time (MST/MDT - America/Denver)' },
  { value: 'America/Los_Angeles', label: '🇺🇸 US Pacific Time (PST/PDT - America/Los_Angeles)' },
  { value: 'Europe/London', label: '🇬🇧 United Kingdom Time (GMT/BST - Europe/London)' },
  { value: 'Europe/Paris', label: '🇫🇷 Central European Time (CET/CEST - Europe/Paris)' },
  { value: 'Asia/Tokyo', label: '🇯🇵 Japan Standard Time (JST - Asia/Tokyo)' },
  { value: 'Asia/Singapore', label: '🇸🇬 Singapore Standard Time (SGT - Asia/Singapore)' },
  { value: 'Asia/Dubai', label: '🇦🇪 Gulf Standard Time (GST - Asia/Dubai)' },
  { value: 'Australia/Sydney', label: '🇦🇺 Australian Eastern Time (AEST/AEDT - Australia/Sydney)' },
  { value: 'UTC', label: '🌐 Coordinated Universal Time (UTC)' },
];

interface SettingsTabProps {
  settings: UserSettings;
  onSaveSettings: (settings: UserSettings) => Promise<void>;
  onResetAllData: () => Promise<void>;
  showResetConfirm: boolean;
  setShowResetConfirm: (show: boolean) => void;
}

const SettingsTab = memo(function SettingsTab({
  settings,
  onSaveSettings,
  onResetAllData,
  showResetConfirm,
  setShowResetConfirm,
}: SettingsTabProps) {
  // Local settings fields to allow clean text deleting
  const [localWorkDuration, setLocalWorkDuration] = useState<string>('25');
  const [localBreakDuration, setLocalBreakDuration] = useState<string>('5');
  const [localStudyGoal, setLocalStudyGoal] = useState<string>('3');
  const [localQuestionGoal, setLocalQuestionGoal] = useState<string>('30');

  // Synchronize local input state when settings load/change
  useEffect(() => {
    setLocalWorkDuration(settings.pomodoroWorkDuration?.toString() || '25');
    setLocalBreakDuration(settings.pomodoroBreakDuration?.toString() || '5');
    setLocalStudyGoal(((settings.dailyStudyMinutesGoal ?? 180) / 60).toString());
    setLocalQuestionGoal((settings.dailyQuestionsSolvedGoal ?? 30).toString());
  }, [settings.pomodoroWorkDuration, settings.pomodoroBreakDuration, settings.dailyStudyMinutesGoal, settings.dailyQuestionsSolvedGoal]);

  return (
    <div className="space-y-10 md:space-y-12">
      {/* Theme Settings Selector */}
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-semibold text-foreground">Appearance & Surface Theme</h4>
          <p className="text-xs text-muted-foreground mt-0.5">Select a restful, high-contrast workspace surface calibrated for extended study sessions.</p>
        </div>
        
        <LayoutGroup id="settings-theme-grid">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative" style={{ contain: 'layout style' }}>
            {[
              { id: 'glass', name: 'Cosmic Obsidian', desc: 'Deep space canvas with multi-depth starfield, indigo nebulae, and refractive obsidian glass.', colorBg: 'bg-indigo-500', swatch: 'from-indigo-500/35 via-purple-500/20 to-slate-900/60' },
              { id: 'slate', name: 'Cosmic Slate', desc: 'Deep cosmic void with crisp starlight clusters, cyan nebulae, and sapphire glass depth.', colorBg: 'bg-sky-400', swatch: 'from-cyan-500/35 via-blue-500/20 to-slate-900/60' },
              { id: 'cyber', name: 'Cosmic Emerald', desc: 'Deep space atmosphere with emerald interstellar nebulae and crisp jade frosted panels.', colorBg: 'bg-emerald-500', swatch: 'from-emerald-500/35 via-teal-500/20 to-slate-950/60' },
              { id: 'light', name: 'Starlight Classic', desc: 'Clean daylight celestial workspace with frosted starlight glass and deep slate ink.', colorBg: 'bg-indigo-600', swatch: 'from-indigo-200/80 via-sky-100/75 to-white/95' },
            ].map((themeOpt) => {
              const isSelected = settings.theme === themeOpt.id;
              return (
                <motion.button
                  key={themeOpt.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                  onClick={() => onSaveSettings({ ...settings, theme: themeOpt.id as ThemeType })}
                  className={`relative p-4.5 rounded-2xl text-left transition-colors border outline-none cursor-pointer liquid-sheen overflow-hidden ${
                    isSelected
                      ? 'border-primary/70 liquid-glass'
                      : 'border-border/70 bg-accent/10 hover:bg-accent/20'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layout="position"
                      layoutId="settingsThemeSelectedRing"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-2xl ring-2 ring-primary/50 pointer-events-none"
                    />
                  )}
                  {/* Mini Liquid Glass Swatch Preview */}
                  <div className={`h-7 w-full rounded-xl bg-gradient-to-r ${themeOpt.swatch} border border-white/25 mb-3 flex items-center justify-between px-2.5 shadow-inner`}>
                    <span className={`w-2.5 h-2.5 rounded-full ${themeOpt.colorBg} shadow-sm`} />
                    {isSelected && (
                      <span className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-primary text-white">
                        <Check className="w-2.5 h-2.5" /> Active
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mb-1.5 relative z-10">
                    <span className="text-xs font-bold text-foreground">{themeOpt.name}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed relative z-10">{themeOpt.desc}</p>
                </motion.button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* Pomodoro Configurations */}
      <div className="space-y-4 border-t border-border/60 pt-6">
        <h4 className="text-sm font-bold text-foreground">Study timer intervals</h4>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Pomodoro Work Duration (Minutes)</label>
            <input
              type="text"
              inputMode="numeric"
              value={localWorkDuration}
              onFocus={(e) => e.target.select()}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9]/g, '');
                setLocalWorkDuration(val);
                const parsed = parseInt(val);
                if (!isNaN(parsed) && parsed >= 5 && parsed <= 180) {
                  onSaveSettings({ ...settings, pomodoroWorkDuration: parsed });
                }
              }}
              onBlur={() => {
                let parsed = parseInt(localWorkDuration);
                if (isNaN(parsed)) parsed = 25;
                const clamped = Math.min(180, Math.max(5, parsed));
                setLocalWorkDuration(clamped.toString());
                onSaveSettings({ ...settings, pomodoroWorkDuration: clamped });
              }}
              className="w-full bg-accent/20 border border-border text-xs rounded-xl px-3 py-2.5 font-medium text-foreground outline-none focus:border-indigo-500/50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Pomodoro Break Duration (Minutes)</label>
            <input
              type="text"
              inputMode="numeric"
              value={localBreakDuration}
              onFocus={(e) => e.target.select()}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9]/g, '');
                setLocalBreakDuration(val);
                const parsed = parseInt(val);
                if (!isNaN(parsed) && parsed >= 1 && parsed <= 60) {
                  onSaveSettings({ ...settings, pomodoroBreakDuration: parsed });
                }
              }}
              onBlur={() => {
                let parsed = parseInt(localBreakDuration);
                if (isNaN(parsed)) parsed = 5;
                const clamped = Math.min(60, Math.max(1, parsed));
                setLocalBreakDuration(clamped.toString());
                onSaveSettings({ ...settings, pomodoroBreakDuration: clamped });
              }}
              className="w-full bg-accent/20 border border-border text-xs rounded-xl px-3 py-2.5 font-medium text-foreground outline-none focus:border-indigo-500/50"
            />
          </div>
        </div>
      </div>

      {/* Clock Format Configurations */}
      <div className="space-y-4 border-t border-border/60 pt-6">
        <div>
          <h4 className="text-sm font-bold text-foreground">Clock Format Preference</h4>
          <p className="text-[11px] text-muted-foreground mt-0.5">Customize how the real-time system clock is displayed in the main header (hidden on small mobile screens).</p>
        </div>
        
        <LayoutGroup id="settings-clock-format">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative" style={{ contain: 'layout style' }}>
            {[
              { value: '12' as const, title: '12-Hour Format', desc: 'Display with AM/PM (e.g. 12:50 PM)', badge: '12H' },
              { value: '24' as const, title: '24-Hour Format', desc: 'Display without AM/PM (e.g. 12:50)', badge: '24H' },
            ].map((fmt) => {
              const isSelected = (settings.clockFormat || '12') === fmt.value;
              return (
                <button
                  key={fmt.value}
                  onClick={() => onSaveSettings({ ...settings, clockFormat: fmt.value })}
                  className={`relative p-4 rounded-xl text-left transition-colors border outline-none cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'border-primary/65 liquid-glass'
                      : 'border-border bg-accent/15 hover:bg-accent/25'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layout="position"
                      layoutId="settingsClockFormatPill"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute inset-0 rounded-xl ring-1 ring-primary/40 pointer-events-none"
                    />
                  )}
                  <div className="relative z-10">
                    <span className="text-xs font-bold text-foreground block">{fmt.title}</span>
                    <span className="text-[10px] text-muted-foreground">{fmt.desc}</span>
                  </div>
                  <div className={`relative z-10 text-xs font-numeric font-bold px-2.5 py-1 rounded-md ${
                    isSelected ? 'bg-primary text-white' : 'bg-accent/20 text-foreground'
                  }`}>
                    {fmt.badge}
                  </div>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* Local Timezone Configuration */}
      <div className="space-y-4 border-t border-border/60 pt-6">
        <div>
          <h4 className="text-sm font-bold text-foreground">Local Timezone Selection</h4>
          <p className="text-[11px] text-muted-foreground mt-0.5">Choose your local region timezone to keep the dashboard and header clocks accurately calibrated.</p>
        </div>
        
        <div className="max-w-md">
          <select
            value={settings.timezone || (Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata')}
            onChange={(e) => onSaveSettings({ ...settings, timezone: e.target.value })}
            className="w-full bg-accent/20 border border-border text-xs rounded-xl px-3.5 py-3 font-medium text-foreground outline-none focus:border-indigo-500/50 cursor-pointer"
          >
            {(() => {
              const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
              const hasBrowserTzInList = COMMON_TIMEZONES.some(tz => tz.value === browserTimezone);
              return (
                <>
                  {!hasBrowserTzInList && browserTimezone && (
                    <option value={browserTimezone} className="bg-background text-foreground text-xs">
                      🔄 Auto-Detected System ({browserTimezone})
                    </option>
                  )}
                  {COMMON_TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value} className="bg-background text-foreground text-xs">
                      {tz.value === browserTimezone ? `🔄 ${tz.label} (System)` : tz.label}
                    </option>
                  ))}
                </>
              );
            })()}
          </select>
        </div>
      </div>

      {/* Daily Goals Configurations */}
      <div className="space-y-4 border-t border-border/60 pt-6">
        <div>
          <h4 className="text-sm font-bold text-foreground">Daily Study Targets</h4>
          <p className="text-[11px] text-muted-foreground mt-0.5">Set target milestones to track study progress bars accurately.</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Daily Study Hours Goal</label>
            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                value={localStudyGoal}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9.]/g, '');
                  const parts = val.split('.');
                  const cleaned = parts[0] + (parts.length > 1 ? '.' + parts.slice(1).join('') : '');
                  setLocalStudyGoal(cleaned);
                  const parsed = parseFloat(cleaned);
                  if (!isNaN(parsed) && parsed >= 0.5 && parsed <= 24) {
                    onSaveSettings({ ...settings, dailyStudyMinutesGoal: Math.round(parsed * 60) });
                  }
                }}
                onBlur={() => {
                  let parsed = parseFloat(localStudyGoal);
                  if (isNaN(parsed)) parsed = 3;
                  const clamped = Math.min(24, Math.max(0.5, parsed));
                  setLocalStudyGoal(clamped.toString());
                  onSaveSettings({ ...settings, dailyStudyMinutesGoal: Math.round(clamped * 60) });
                }}
                className="w-full bg-accent/20 border border-border text-xs rounded-xl pl-3 pr-14 py-2.5 font-medium text-foreground outline-none focus:border-indigo-500/50"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">Hours</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Daily Question Target</label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={localQuestionGoal}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setLocalQuestionGoal(val);
                  const parsed = parseInt(val);
                  if (!isNaN(parsed) && parsed >= 1 && parsed <= 500) {
                    onSaveSettings({ ...settings, dailyQuestionsSolvedGoal: parsed });
                  }
                }}
                onBlur={() => {
                  let parsed = parseInt(localQuestionGoal);
                  if (isNaN(parsed)) parsed = 30;
                  const clamped = Math.min(500, Math.max(1, parsed));
                  setLocalQuestionGoal(clamped.toString());
                  onSaveSettings({ ...settings, dailyQuestionsSolvedGoal: clamped });
                }}
                className="w-full bg-accent/20 border border-border text-xs rounded-xl pl-3 pr-20 py-2.5 font-medium text-foreground outline-none focus:border-indigo-500/50"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">Questions</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reset Device Data Console */}
      <div className="space-y-4 border-t border-border/60 pt-6">
        <div className="flex items-center gap-3 bg-rose-500/5 border border-rose-500/10 p-4 rounded-2xl">
          <ShieldAlert className="w-6 h-6 text-rose-500 shrink-0" />
          <div>
            <h5 className="text-xs font-bold text-rose-500">Danger Zone: Reset All Data</h5>
            <p className="text-[10px] text-muted-foreground">Permanently wipe all session histories, mistake diaries, checked syllabus checklists, and custom settings.</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {showResetConfirm ? (
            <motion.div
              key="confirm-reset"
              initial={{ opacity: 0, y: -4, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.99 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-xl space-y-3"
            >
              <span className="text-xs font-bold text-foreground block">⚠️ Are you absolutely sure? All data in IndexedDB will be wiped.</span>
              <div className="flex gap-2">
                <button
                  onClick={onResetAllData}
                  className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer"
                >
                  Yes, Wipe Everything
                </button>
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="liquid-glass text-xs py-2 px-4 rounded-xl text-foreground cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.button
              key="trigger-reset"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowResetConfirm(true)}
              className="bg-rose-500/10 text-rose-500 hover:bg-rose-600 hover:text-white font-bold text-xs py-2.5 px-5 rounded-xl border border-rose-500/25 cursor-pointer transition-all"
            >
              Delete My Device Data Logs
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});

export default SettingsTab;
