import React, { useRef, useState } from 'react';
import { useDaymark } from '../context/DaymarkContext';
import { storage } from '../services/storage';
import { DaymarkBackup } from '../types';
import {
  Sliders,
  Sun,
  Moon,
  Laptop,
  Download,
  Upload,
  Database,
  Trash2,
  RefreshCw,
  AlertTriangle,
  Check,
  ShieldCheck,
  Smartphone,
  Monitor,
  Zap,
  HardDrive,
  Link2,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    preferences,
    updatePreferences,
    loadSampleData,
    clearSampleData,
    refreshData,
    activities,
    tasks,
    habits,
    goals,
    projects,
    ideas,
    canInstallPWA,
    isAppInstalled,
    setIsInstallModalOpen,
    triggerInstallPWA,
    linkedFileName,
    linkLocalDiskFile,
    unlinkLocalDiskFile,
    forceSaveToDisk,
    isFileSystemSupported,
    lastSavedTime,
  } = useDaymark();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<{ message: string; isError?: boolean } | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [pendingBackup, setPendingBackup] = useState<DaymarkBackup | null>(null);
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');

  // Export JSON Backup
  const handleExportBackup = async () => {
    const backup = await storage.exportBackup();
    const jsonStr = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daymark_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Handle file select for restore
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (!parsed || !parsed.data) {
          setImportStatus({ message: 'Invalid backup file: missing data section.', isError: true });
          return;
        }
        setPendingBackup(parsed);
        setImportStatus(null);
      } catch (err: any) {
        setImportStatus({ message: 'Malformed JSON: ' + err.message, isError: true });
      }
    };
    reader.readAsText(file);
  };

  const handleExecuteRestore = async () => {
    if (!pendingBackup) return;
    const res = await storage.restoreBackup(pendingBackup, restoreMode);
    if (res.success) {
      await refreshData();
      setPendingBackup(null);
      setImportStatus({ message: `Successfully restored in ${restoreMode} mode!` });
      setTimeout(() => setImportStatus(null), 4000);
    } else {
      setImportStatus({ message: res.error || 'Restore failed.', isError: true });
    }
  };

  const handleClearAll = async () => {
    await clearSampleData();
    setConfirmClearOpen(false);
    setImportStatus({ message: 'All sample data has been cleared.' });
    setTimeout(() => setImportStatus(null), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="pb-4 border-b border-[var(--border-subtle)]">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Settings & Local Data Safety
        </h2>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
          Daymark is local-first. Your personal schedule is stored privately in browser IndexedDB.
        </p>
      </div>

      {/* App Installation & Device Access (Standalone Desktop & Phone PWA) */}
      <div className="p-5 sm:p-6 rounded-3xl border border-indigo-400/30 dark:border-cyan-400/25 bg-[#FAF6F2] dark:bg-[#1a1918]/90 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-cyan-300 border border-indigo-400/30">
                STANDALONE APP PACKAGING
              </span>
              {isAppInstalled && (
                <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                  ✓ INSTALLED ON DEVICE
                </span>
              )}
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1A1614] dark:text-white flex items-center gap-2 pt-1">
              <Monitor className="w-4 h-4 text-indigo-500 dark:text-cyan-400" />
              <span>App Installation & Device Access (PC & Mobile Phone)</span>
            </h3>
            <p className="text-xs text-[#5C4D42] dark:text-stone-300 leading-relaxed max-w-2xl">
              Run Daymark as a standalone frameless desktop application on Windows/Mac or a full-screen touch app on iPhone & Android—with its own Desktop/Taskbar or Home Screen icon and zero browser address bar.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-col items-stretch sm:items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={triggerInstallPWA}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 hover:brightness-110 text-white text-xs font-extrabold shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>
                {canInstallPWA
                  ? '⚡ Install Daymark as Native App'
                  : '⚡ Install Daymark as Native App'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setIsInstallModalOpen(true)}
              className="text-[11px] font-mono font-bold text-indigo-600 dark:text-cyan-300 hover:underline flex items-center justify-center gap-1"
            >
              <Smartphone className="w-3 h-3" />
              <span>View PC & Phone 2-Click Setup Guide</span>
            </button>
          </div>
        </div>
      </div>

      {/* Appearance & Themes */}
      <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <Sun className="w-4 h-4 text-[#615CFA]" />
          <span>Appearance & Theme</span>
        </h3>

        <div className="grid grid-cols-3 gap-3 max-w-md">
          <button
            onClick={() => updatePreferences({ theme: 'light' })}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
              preferences.theme === 'light'
                ? 'border-[#615CFA] bg-indigo-50 text-[#615CFA] shadow-xs'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-slate-300'
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-amber-500" />
            <span>Light</span>
          </button>

          <button
            onClick={() => updatePreferences({ theme: 'dark' })}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
              preferences.theme === 'dark'
                ? 'border-[#615CFA] bg-indigo-950/40 text-[#615CFA] shadow-xs'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-slate-700'
            }`}
          >
            <Moon className="w-3.5 h-3.5 text-indigo-400" />
            <span>Dark</span>
          </button>

          <button
            onClick={() => updatePreferences({ theme: 'system' })}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
              preferences.theme === 'system'
                ? 'border-[#615CFA] bg-indigo-50 dark:bg-indigo-950/40 text-[#615CFA] shadow-xs'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-slate-300'
            }`}
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>System</span>
          </button>
        </div>
      </div>

      {/* Atmospheric Wallpaper Selector */}
      <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <span>Atmospheric Horizon Wallpaper</span>
        </h3>
        <p className="text-xs text-[var(--text-secondary)]">
          Full-viewport cinematic background canvas with warm frosted-glass contrast.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { id: 'desert', label: 'Desert Dusk', desc: 'Warm dunes & horizon' },
            { id: 'forest', label: 'Forest Canopy', desc: 'Misty pine forest' },
            { id: 'architectural', label: 'Architectural', desc: 'Classical Alabaster-Umber' },
            { id: 'cosmos', label: 'Deep Cosmos', desc: 'Starlight Sapphire twilight' },
          ].map((wp) => (
            <button
              key={wp.id}
              onClick={() => updatePreferences({ wallpaper: wp.id as any })}
              className={`p-3 rounded-xl border text-left transition-all ${
                (preferences.wallpaper || 'desert') === wp.id
                  ? 'border-[#615CFA] bg-indigo-50/60 dark:bg-indigo-950/40 ring-1 ring-[#615CFA]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 hover:border-slate-400'
              }`}
            >
              <span className="font-bold text-xs text-[var(--text-primary)] block">
                {wp.label}
              </span>
              <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5">
                {wp.desc}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Hour Range */}
      <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[#615CFA]" />
          <span>Timeline Working Hours</span>
        </h3>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1">
              Default Start Hour
            </label>
            <select
              value={preferences.startHour}
              onChange={e => updatePreferences({ startHour: Number(e.target.value) })}
              className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] font-medium focus:outline-none"
            >
              {[5, 6, 7, 8, 9].map(h => (
                <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1">
              Default End Hour
            </label>
            <select
              value={preferences.endHour}
              onChange={e => updatePreferences({ endHour: Number(e.target.value) })}
              className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] font-medium focus:outline-none"
            >
              {[20, 21, 22, 23, 24].map(h => (
                <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>
              ))}
            </select>
          </div>

          <span className="text-[11px] text-[var(--text-muted)] self-end pb-2">
            Timeline automatically expands if an activity occurs outside this range.
          </span>
        </div>
      </div>

      {/* Data Vault & Portability */}
      <div className="p-5 sm:p-6 rounded-3xl border border-[#8C705B]/25 dark:border-white/12 bg-[#FAF6F2] dark:bg-[#1a1918]/90 shadow-lg space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-3 border-b border-[#8C705B]/15 dark:border-white/10">
          <div>
            <h3 className="text-base font-extrabold text-[#1A1614] dark:text-white flex items-center gap-2.5">
              <Database className="w-4 h-4 text-[#C25E2E] dark:text-indigo-400" />
              <span>Data Vault & Portability</span>
            </h3>
            <p className="text-xs text-[#5C4D42] dark:text-stone-300 mt-1">
              Zero cloud tracking. Your complete database (activities, tasks, habits, habit logs, goals, projects, ideas, weekly reviews, and day notes) lives locally in browser IndexedDB.
            </p>
          </div>
          <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 shrink-0 self-start">
            LOCAL_FIRST // SECURE
          </span>
        </div>

        {/* 3 Core Data Vault Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {/* 1. Export Full Daymark Backup */}
          <button
            onClick={handleExportBackup}
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 hover:from-indigo-600 hover:to-cyan-500 rounded-xl shadow-[0_4px_16px_rgba(99,102,241,0.3)] transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <span>📦 Export Full Daymark Backup (.json)</span>
          </button>

          {/* 2. Import / Restore Backup */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#1A1614] dark:text-white border border-[#8C705B]/30 dark:border-white/20 bg-white/80 dark:bg-white/[0.05] hover:bg-white dark:hover:bg-white/10 rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <span>📥 Import / Restore Backup (.json)</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />

          {/* 3. Clear Sample / Demo Data (Start Fresh) */}
          <button
            onClick={() => setConfirmClearOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-rose-700 dark:text-rose-300 border border-rose-400/40 bg-rose-500/10 hover:bg-rose-500/20 rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <span>🧹 Clear Sample / Demo Data (Start Fresh)</span>
          </button>

          {/* Quick reload sample data if needed */}
          <button
            onClick={loadSampleData}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-medium text-[#5C4D42] dark:text-stone-400 hover:text-[#1A1614] dark:hover:text-stone-200 transition-colors ml-auto cursor-pointer"
            title="Reload initial demo dataset"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Seed Sample Set</span>
          </button>
        </div>

        {/* Real Hard Drive Live File Mirroring */}
        <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-white/[0.03] border border-indigo-200/60 dark:border-white/10 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span className="font-bold text-xs text-[#1A1614] dark:text-white">
                Native PC Hard Drive File Mirroring ({linkedFileName || 'daymark-data.json'})
              </span>
            </div>
            {linkedFileName ? (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-400/40 font-bold self-start sm:self-auto">
                ✓ LINKED & AUTO-SYNCING
              </span>
            ) : (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-stone-500/15 text-stone-600 dark:text-stone-400 font-bold self-start sm:self-auto">
                NOT LINKED (BROWSER VAULT ONLY)
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#5C4D42] dark:text-stone-300 leading-relaxed">
            In addition to instant 0ms <code className="font-mono text-indigo-700 dark:text-cyan-300">localStorage</code> and persistent <code className="font-mono text-indigo-700 dark:text-cyan-300">IndexedDB</code> storage, you can link a real file directly on your computer. Every modification will automatically stream directly to that file!
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {linkedFileName ? (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await forceSaveToDisk();
                    setImportStatus({ message: ok ? `Successfully synced to ${linkedFileName}!` : 'Sync error.' });
                    setTimeout(() => setImportStatus(null), 3000);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  Force Sync Now
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await unlinkLocalDiskFile();
                    setImportStatus({ message: 'Hard drive file unlinked.' });
                    setTimeout(() => setImportStatus(null), 3000);
                  }}
                  className="px-3.5 py-1.5 rounded-xl border border-rose-400/50 text-rose-700 dark:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-bold transition-all cursor-pointer"
                >
                  Unlink File
                </button>
                <span className="text-[10px] font-mono text-[#7A685A] dark:text-stone-400 ml-auto">
                  Last written: {lastSavedTime || 'Just now'}
                </span>
              </>
            ) : isFileSystemSupported ? (
              <button
                type="button"
                onClick={async () => {
                  const ok = await linkLocalDiskFile();
                  if (ok) {
                    setImportStatus({ message: 'Successfully linked real hard drive file! All changes will auto-sync.' });
                    setTimeout(() => setImportStatus(null), 4000);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-extrabold flex items-center gap-2 shadow-md transition-all cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>🔗 Link Local Hard Drive File (daymark-data.json)</span>
              </button>
            ) : (
              <span className="text-[11px] text-amber-700 dark:text-amber-300">
                The File System Access API is supported on desktop Chrome, Edge, and Brave browsers.
              </span>
            )}
          </div>
        </div>

        {/* Clear Confirmation Card */}
        {confirmClearOpen && (
          <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-950 dark:text-rose-100 text-xs space-y-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-2 font-bold text-sm text-rose-800 dark:text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Clear Sample / Demo Data & Start Fresh?</span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#5C4D42] dark:text-stone-300">
              This will wipe out all demo activities, tasks, habits, and ideas so you can start with a clean personal workspace. Your preferences and custom themes will remain intact. (You can always export a JSON backup first).
            </p>
            <div className="flex gap-2.5 pt-1">
              <button
                onClick={handleClearAll}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-sm transition-colors cursor-pointer"
              >
                Yes, Wipe & Start Fresh
              </button>
              <button
                onClick={() => setConfirmClearOpen(false)}
                className="px-4 py-2 bg-white/80 dark:bg-stone-800 border border-stone-300 dark:border-white/10 text-[#1A1614] dark:text-stone-200 font-semibold rounded-xl text-xs hover:bg-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Pending Backup Confirmation */}
        {pendingBackup && (
          <div className="p-4 rounded-xl border border-[#615CFA] bg-[var(--bg-surface-subtle)] space-y-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-[var(--text-primary)]">
              <ShieldCheck className="w-4 h-4 text-[#615CFA]" />
              <span>Backup File Verified (Exported: {pendingBackup.exportedAt || 'Unknown'})</span>
            </div>

            <div className="text-[11px] text-[var(--text-secondary)] space-y-1 font-mono">
              <div>Activities: {pendingBackup.data.activities?.length || 0}</div>
              <div>Tasks: {pendingBackup.data.tasks?.length || 0}</div>
              <div>Habits: {pendingBackup.data.habits?.length || 0}</div>
              <div>Goals: {pendingBackup.data.goals?.length || 0}</div>
            </div>

            <div className="flex items-center gap-4 pt-1">
              <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                <input
                  type="radio"
                  name="restoreMode"
                  checked={restoreMode === 'merge'}
                  onChange={() => setRestoreMode('merge')}
                  className="accent-[#615CFA]"
                />
                <span>Merge (Combine with current data)</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer font-medium">
                <input
                  type="radio"
                  name="restoreMode"
                  checked={restoreMode === 'replace'}
                  onChange={() => setRestoreMode('replace')}
                  className="accent-[#615CFA]"
                />
                <span className="text-amber-700 dark:text-amber-400">Replace (Wipe and overwrite)</span>
              </label>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleExecuteRestore}
                className="px-4 py-1.5 text-xs font-semibold text-white btn-glow-primary rounded-lg shadow-xs"
              >
                Confirm Restore
              </button>
              <button
                onClick={() => setPendingBackup(null)}
                className="px-3 py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {importStatus && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
              importStatus.isError
                ? 'bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-800'
                : 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-800'
            }`}
          >
            {importStatus.isError ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <Check className="w-4 h-4 shrink-0" />}
            <span className="font-semibold">{importStatus.message}</span>
          </div>
        )}
      </div>

      {/* Local Storage Diagnostics */}
      <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 text-xs space-y-1.5">
        <span className="font-bold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
          Local Database Overview
        </span>
        <div className="flex flex-wrap gap-4 font-mono text-[11px] text-[var(--text-secondary)]">
          <span>{activities.length} activities</span>
          <span>·</span>
          <span>{tasks.length} tasks</span>
          <span>·</span>
          <span>{habits.length} habits</span>
          <span>·</span>
          <span>{goals.length} goals</span>
          <span>·</span>
          <span>{projects.length} projects</span>
          <span>·</span>
          <span>{ideas.length} ideas</span>
        </div>
      </div>
    </div>
  );
};
