import React, { useState, useRef, useEffect } from 'react';
import { useDaymark, NavTab } from '../context/DaymarkContext';
import { WallpaperPreset } from '../types';
import {
  CalendarDays,
  CheckSquare,
  Flame,
  Compass,
  Lightbulb,
  BookOpen,
  Sliders,
  Plus,
  Clock,
  CheckCircle2,
  Image as ImageIcon,
  Sun,
  Moon,
  Laptop,
  Download,
  Smartphone,
  Monitor,
  Share,
  X,
  Sparkles,
  HardDrive,
  Link2,
  Zap,
} from 'lucide-react';

interface NavItem {
  id: NavTab;
  label: string;
  mobileLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: 'tasks' | 'habits';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'week', label: 'Calendar', mobileLabel: 'Calendar', icon: CalendarDays },
  { id: 'tasks', label: 'Tasks', mobileLabel: 'Tasks', icon: CheckSquare, badgeKey: 'tasks' },
  { id: 'habits', label: 'Habits', mobileLabel: 'Habits', icon: Flame, badgeKey: 'habits' },
  { id: 'goals', label: 'Goals', mobileLabel: 'Goals', icon: Compass },
  { id: 'ideas', label: 'Idea Bank', mobileLabel: 'Ideas', icon: Lightbulb },
  { id: 'review', label: 'Review', mobileLabel: 'Review', icon: BookOpen },
  { id: 'settings', label: 'Settings', mobileLabel: 'Settings', icon: Sliders },
];

const MOBILE_DOCK_ITEMS: NavItem[] = [
  { id: 'week', label: 'Calendar', icon: CalendarDays },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare, badgeKey: 'tasks' },
  { id: 'habits', label: 'Habits', icon: Flame, badgeKey: 'habits' },
  { id: 'goals', label: 'Goals', icon: Compass },
  { id: 'ideas', label: 'Ideas', icon: Lightbulb },
  { id: 'review', label: 'Review', icon: BookOpen },
];

export const WALLPAPER_PRESETS: { id: WallpaperPreset; label: string; url: string; fallbackGradient: string }[] = [
  {
    id: 'desert',
    label: 'Desert Dusk',
    url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=2000&q=85',
    fallbackGradient: 'radial-gradient(circle at 50% 25%, #C28E62 0%, #875338 40%, #3B2317 80%, #170E0A 100%)',
  },
  {
    id: 'forest',
    label: 'Forest Canopy',
    url: `${import.meta.env.BASE_URL}Forest Canopy them.jpg`,
    fallbackGradient: 'radial-gradient(circle at 50% 20%, #40635B 0%, #22332D 50%, #111A17 100%)',
  },
  {
    id: 'architectural',
    label: 'Architectural',
    url: `${import.meta.env.BASE_URL}Architectural.jpg`,
    fallbackGradient: 'linear-gradient(135deg, #A8A29E 0%, #78716C 50%, #292524 100%)',
  },
  {
    id: 'cosmos',
    label: 'Deep Cosmos',
    url: `${import.meta.env.BASE_URL}Deep Cosmos them.jpg`,
    fallbackGradient: 'radial-gradient(circle at 50% 30%, #312E81 0%, #0F172A 60%, #030712 100%)',
  },
];

export const O2TopNav: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    openActivityModal,
    openTaskModal,
    tasks,
    preferences,
    updatePreferences,
    isAppInstalled,
    isInstallModalOpen,
    setIsInstallModalOpen,
    triggerInstallPWA,
    saveStatus,
    lastSavedTime,
    linkedFileName,
    isFileSystemSupported,
    linkLocalDiskFile,
    unlinkLocalDiskFile,
    forceSaveToDisk,
  } = useDaymark();

  const [showQuickAddMenu, setShowQuickAddMenu] = useState(false);
  const [showWallpaperMenu, setShowWallpaperMenu] = useState(false);
  const [showDiskSyncMenu, setShowDiskSyncMenu] = useState(false);
  const [showMobileControlsMenu, setShowMobileControlsMenu] = useState(false);
  const quickAddRef = useRef<HTMLDivElement>(null);
  const wallpaperRef = useRef<HTMLDivElement>(null);
  const diskSyncRef = useRef<HTMLDivElement>(null);
  const mobileControlsRef = useRef<HTMLDivElement>(null);

  const pendingTasksCount = tasks.filter(t => t.status !== 'done').length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (quickAddRef.current && !quickAddRef.current.contains(event.target as Node)) {
        setShowQuickAddMenu(false);
      }
      if (wallpaperRef.current && !wallpaperRef.current.contains(event.target as Node)) {
        setShowWallpaperMenu(false);
      }
      if (diskSyncRef.current && !diskSyncRef.current.contains(event.target as Node)) {
        setShowDiskSyncMenu(false);
      }
      if (mobileControlsRef.current && !mobileControlsRef.current.contains(event.target as Node)) {
        setShowMobileControlsMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const cycleTheme = () => {
    const next = preferences.theme === 'light' ? 'dark' : preferences.theme === 'dark' ? 'system' : 'light';
    updatePreferences({ theme: next });
  };

  const handleSelectWallpaper = (w: WallpaperPreset) => {
    updatePreferences({ wallpaper: w });
    setShowWallpaperMenu(false);
  };

  return (
    <>
      <header className="sticky top-3 z-50 px-3 sm:px-4 md:px-8 max-w-7xl mx-auto w-full">
        <div className="o2-nav-pill rounded-full px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-2 sm:gap-3 text-stone-900 dark:text-stone-100 transition-all">
          {/* Left: Futuristic DAYMARK® wordmark + technical subtitle + Mobile Minimal Save Dot */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              onClick={() => setActiveTab('week')}
              className="flex items-center gap-2 sm:gap-2.5 text-left focus:outline-none group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-[#F5EFEA] text-[#181412] dark:bg-white dark:text-stone-950 font-black text-xs flex items-center justify-center tracking-tighter shadow-sm group-hover:scale-105 transition-transform">
                02
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-xs sm:text-sm tracking-widest uppercase font-mono text-[#FAF6F2] dark:text-white drop-shadow-xs">
                    DAYMARK<span className="text-[10px] text-[#C8B3A0] dark:text-white/80">®</span>
                  </span>
                  {/* Minimal Save Dot (< 768px Mobile Only) */}
                  <span
                    className={`md:hidden w-2 h-2 rounded-full shrink-0 transition-all ${
                      saveStatus === 'saving'
                        ? 'bg-amber-400 animate-ping'
                        : linkedFileName
                        ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]'
                        : 'bg-emerald-400'
                    }`}
                    title={
                      saveStatus === 'saving'
                        ? 'Saving updates...'
                        : linkedFileName
                        ? `Live mirrored to: ${linkedFileName}`
                        : 'Saved to local vault'
                    }
                  />
                </div>
                <span className="text-[8px] sm:text-[9px] font-mono tracking-widest uppercase text-[#C8B3A0] dark:text-white/70 block -mt-0.5 font-bold">
                  SYS_V2 // LOCAL
                </span>
              </div>
            </button>
          </div>

          {/* Center: Desktop Navigation Links (100% unchanged on desktop md:flex) */}
          <nav className="hidden md:flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-full transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#F5EFEA] text-[#181412] dark:bg-white/95 dark:text-stone-950 shadow-md scale-[1.02]'
                      : 'text-[#F5EFEA]/85 hover:text-white hover:bg-white/10 dark:text-white/85 dark:hover:text-white dark:hover:bg-white/10'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#181412] dark:text-stone-950' : 'text-[#C8B3A0] dark:text-white/75'}`} />
                  <span>{item.label}</span>
                  {item.badgeKey === 'tasks' && pendingTasksCount > 0 && (
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                        isActive
                          ? 'bg-[#181412] text-[#F5EFEA] dark:bg-stone-900 dark:text-white'
                          : 'bg-white/20 text-[#FAF6F2] dark:bg-white/20 dark:text-white'
                      }`}
                    >
                      {pendingTasksCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Live Disk Save Indicator + Install App + Wallpaper Selector + Theme + Mobile Settings + "O2" Connected Pill Button */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop-Only Control Suite (Hidden on Mobile < 768px) */}
            <div className="hidden md:flex items-center gap-1.5 sm:gap-2">
              {/* Live Auto-Save & Disk Sync Indicator */}
              <div className="relative" ref={diskSyncRef}>
                <button
                  onClick={() => setShowDiskSyncMenu(!showDiskSyncMenu)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-mono font-bold transition-all border shadow-xs cursor-pointer ${
                    saveStatus === 'saving'
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 animate-pulse'
                      : linkedFileName
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40 hover:bg-cyan-500/30'
                      : 'bg-white/10 hover:bg-white/20 text-emerald-300 border-emerald-400/30'
                  }`}
                  title={
                    saveStatus === 'saving'
                      ? 'Saving updates...'
                      : linkedFileName
                      ? `✓ Auto-saving to local file: ${linkedFileName} (last: ${lastSavedTime})`
                      : `✓ Stored locally in IndexedDB & localStorage (last: ${lastSavedTime}). Click to link real hard drive file.`
                  }
                >
                  {saveStatus === 'saving' ? (
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0" />
                  ) : (
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        linkedFileName
                          ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]'
                          : 'bg-emerald-400'
                      }`}
                    />
                  )}

                  <span className="hidden sm:inline">
                    {saveStatus === 'saving'
                      ? 'Saving...'
                      : linkedFileName
                      ? '✓ Saved to Disk'
                      : '✓ Saved'}
                  </span>

                  {lastSavedTime && saveStatus !== 'saving' && (
                    <span className="hidden xl:inline text-[10px] font-normal opacity-75">
                      {lastSavedTime}
                    </span>
                  )}
                </button>

                {/* Live Persistence Dropdown */}
                {showDiskSyncMenu && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 p-4 bg-stone-900/98 border border-white/20 rounded-2xl shadow-2xl backdrop-blur-2xl z-50 text-xs text-white space-y-3.5 animate-in fade-in zoom-in-95 duration-100">
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <div className="flex items-center gap-2">
                        <HardDrive className="w-4 h-4 text-cyan-400" />
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                          Persistence Engine
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                        LIVE
                      </span>
                    </div>

                    <div className="space-y-2 text-stone-300 text-[11px] leading-relaxed">
                      <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-white block">Dual-Layer Zero-Latency Storage</span>
                          <span className="text-stone-400">
                            Every edit writes a synchronous snapshot to <code className="text-cyan-300">localStorage</code> (0ms startup) and commits to <code className="text-cyan-300">IndexedDB</code>.
                          </span>
                        </div>
                      </div>

                      {linkedFileName ? (
                        <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-400/30 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-cyan-200 flex items-center gap-1.5 text-xs">
                              <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
                              Linked: {linkedFileName}
                            </span>
                            <span className="text-[10px] text-cyan-300 font-mono">
                              {lastSavedTime ? `Synced ${lastSavedTime}` : 'Active'}
                            </span>
                          </div>
                          <p className="text-[10px] text-stone-300">
                            Live native disk mirroring active. Every change is automatically written to this file on your PC.
                          </p>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              onClick={async () => {
                                await forceSaveToDisk();
                              }}
                              className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-[11px] font-bold transition-colors cursor-pointer"
                            >
                              Sync Now
                            </button>
                            <button
                              onClick={async () => {
                                await unlinkLocalDiskFile();
                              }}
                              className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-300 text-[11px] font-bold transition-colors cursor-pointer"
                            >
                              Unlink File
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-400/30 space-y-2.5">
                          <div>
                            <span className="font-bold text-white block">Link Real PC Hard Drive File</span>
                            <span className="text-stone-400 text-[10px]">
                              Directly stream your database to a real <code className="text-cyan-300">daymark-data.json</code> file on your computer hard drive using the native File System Access API.
                            </span>
                          </div>
                          {isFileSystemSupported ? (
                            <button
                              onClick={async () => {
                                const success = await linkLocalDiskFile();
                                if (success) setShowDiskSyncMenu(false);
                              }}
                              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-white font-mono text-[11px] font-black flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                            >
                              <Link2 className="w-3.5 h-3.5" />
                              <span>🔗 Link Local Hard Drive File (daymark-data.json)</span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-amber-300 block">
                              File System Access is supported in Chrome, Edge, and Brave on Windows PC.
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center pt-1 border-t border-white/10 text-[10px] text-stone-400">
                      <span>Last saved: {lastSavedTime || 'Just now'}</span>
                      <button
                        onClick={() => {
                          setShowDiskSyncMenu(false);
                          setActiveTab('settings');
                        }}
                        className="text-cyan-300 hover:underline font-bold"
                      >
                        Open Data Vault →
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 1-Click Install App Button (Desktop) */}
              {!isAppInstalled && (
                <button
                  onClick={triggerInstallPWA}
                  className="p-2 sm:px-2.5 sm:py-1.5 rounded-full bg-gradient-to-r from-indigo-500/25 via-violet-500/25 to-cyan-400/25 hover:from-indigo-500/40 hover:to-cyan-400/40 border border-cyan-400/35 text-cyan-200 flex items-center gap-1.5 text-[11px] font-mono font-bold transition-all shadow-xs cursor-pointer"
                  title="Install Daymark as standalone Desktop or Mobile App"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  <span className="hidden lg:inline">Install App</span>
                </button>
              )}

              {/* Wallpaper Quick Switcher */}
              <div className="relative" ref={wallpaperRef}>
                <button
                  onClick={() => setShowWallpaperMenu(!showWallpaperMenu)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF6F2] dark:bg-white/15 dark:hover:bg-white/25 dark:text-white transition-colors cursor-pointer"
                  title="Change atmospheric wallpaper"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                </button>

                {showWallpaperMenu && (
                  <div className="absolute right-0 mt-2 w-48 py-2 bg-stone-900/95 border border-white/20 rounded-2xl shadow-2xl backdrop-blur-2xl z-50 text-xs text-white animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3 py-1 font-mono text-[10px] uppercase text-stone-400 font-bold tracking-wider">
                      Atmospheric Wallpaper
                    </div>
                    {WALLPAPER_PRESETS.map((wp) => (
                      <button
                        key={wp.id}
                        onClick={() => handleSelectWallpaper(wp.id)}
                        className={`w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-white/10 transition-colors cursor-pointer ${
                          preferences.wallpaper === wp.id ? 'font-bold text-cyan-300' : 'text-stone-200'
                        }`}
                      >
                        <span>{wp.label}</span>
                        {preferences.wallpaper === wp.id && <span className="text-[10px]">●</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Theme Switcher */}
              <button
                onClick={cycleTheme}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF6F2] dark:bg-white/15 dark:hover:bg-white/25 dark:text-white transition-colors cursor-pointer"
                title={`Current theme: ${preferences.theme}`}
              >
                {preferences.theme === 'light' ? (
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                ) : preferences.theme === 'dark' ? (
                  <Moon className="w-3.5 h-3.5 text-indigo-300" />
                ) : (
                  <Laptop className="w-3.5 h-3.5 text-stone-300 dark:text-stone-200" />
                )}
              </button>
            </div>

            {/* Mobile Controls Drawer Button (< 768px ONLY - Replaces Crammed 6-Button Bar) */}
            <div className="relative md:hidden" ref={mobileControlsRef}>
              <button
                onClick={() => setShowMobileControlsMenu(!showMobileControlsMenu)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono font-bold transition-all cursor-pointer ${
                  showMobileControlsMenu
                    ? 'bg-gradient-to-r from-indigo-500/30 to-cyan-500/30 border-cyan-400 text-cyan-200 shadow-md'
                    : 'bg-white/10 hover:bg-white/20 border-white/15 text-[#FAF6F2] dark:text-white'
                }`}
                title="System Controls, Theme & Wallpaper"
              >
                <Zap className="w-3.5 h-3.5 text-amber-300 fill-current" />
                <span className="text-[11px] font-bold">Controls</span>
              </button>

              {/* Mobile Controls Clean Glass Popover */}
              {showMobileControlsMenu && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 p-4 bg-stone-900/98 border border-white/20 rounded-2xl shadow-2xl backdrop-blur-2xl z-50 text-xs text-white space-y-3.5 animate-in fade-in zoom-in-95 duration-100">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                      <Zap className="w-3 h-3 text-amber-300 fill-current" />
                      SYS_CONTROLS // MOBILE
                    </span>
                    <button
                      onClick={() => setShowMobileControlsMenu(false)}
                      className="text-stone-400 hover:text-white p-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* 1. Persistence & Disk Mirror */}
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[11px] text-stone-200 flex items-center gap-1.5">
                        <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
                        Storage & Disk Sync
                      </span>
                      <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold ${
                        linkedFileName ? 'bg-cyan-500/20 text-cyan-300' : 'bg-emerald-500/20 text-emerald-300'
                      }`}>
                        {linkedFileName ? 'DISK LINKED' : 'LOCAL VAULT'}
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-400 leading-tight">
                      {linkedFileName ? `Auto-syncing to ${linkedFileName}` : 'Zero-latency local IndexedDB archive'}
                    </p>
                    {isFileSystemSupported && !linkedFileName && (
                      <button
                        onClick={async () => {
                          const ok = await linkLocalDiskFile();
                          if (ok) setShowMobileControlsMenu(false);
                        }}
                        className="w-full mt-1 py-1.5 px-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 font-mono text-[10px] font-bold transition-all cursor-pointer"
                      >
                        🔗 Link Real PC File
                      </button>
                    )}
                  </div>

                  {/* 2. Atmospheric Wallpaper Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400 block">
                      Atmospheric Wallpaper
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {WALLPAPER_PRESETS.map((wp) => (
                        <button
                          key={wp.id}
                          onClick={() => handleSelectWallpaper(wp.id)}
                          className={`py-1.5 px-2 rounded-xl text-[11px] font-bold text-left border transition-all cursor-pointer ${
                            preferences.wallpaper === wp.id
                              ? 'bg-gradient-to-r from-indigo-500/30 to-cyan-500/30 border-cyan-400 text-cyan-200 shadow-xs'
                              : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
                          }`}
                        >
                          {wp.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3. Theme Toggle */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400 block">
                      Theme
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'light', label: 'Light', icon: Sun },
                        { id: 'dark', label: 'Dark', icon: Moon },
                        { id: 'system', label: 'System', icon: Laptop },
                      ].map((t) => {
                        const Icon = t.icon;
                        const isSel = preferences.theme === t.id;
                        return (
                          <button
                            key={t.id}
                            onClick={() => updatePreferences({ theme: t.id as any })}
                            className={`py-1.5 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 border transition-all cursor-pointer ${
                              isSel
                                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                                : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
                            }`}
                          >
                            <Icon className="w-3 h-3" />
                            <span>{t.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. AI Plan Architect & Settings Navigation */}
                  <div className="pt-2 border-t border-white/10 space-y-1.5">
                    <button
                      onClick={() => {
                        setShowMobileControlsMenu(false);
                        setActiveTab('settings');
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 hover:brightness-110 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>🤖 AI Plan Architect</span>
                    </button>
                    <button
                      onClick={() => {
                        setShowMobileControlsMenu(false);
                        setActiveTab('settings');
                      }}
                      className="w-full py-1.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/10 cursor-pointer"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Data Vault & Settings</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Signature "O2" Connected Pill+Circle Button */}
            <div className="relative" ref={quickAddRef}>
              <div className="inline-flex items-center bg-[#F5EFEA] text-[#181412] dark:bg-white/95 dark:text-stone-950 rounded-full p-0.5 shadow-lg hover:shadow-xl transition-all group">
                <button
                  onClick={() => setShowQuickAddMenu(!showQuickAddMenu)}
                  className="px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-black tracking-tight text-[#181412] dark:text-stone-950 hover:opacity-85 transition-opacity whitespace-nowrap cursor-pointer"
                >
                  Quick Add
                </button>
                <button
                  onClick={() => setShowQuickAddMenu(!showQuickAddMenu)}
                  className="w-7 h-7 rounded-full bg-[#181412] text-[#F5EFEA] dark:bg-stone-950 dark:text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                  title="Open creation options"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                </button>
              </div>

              {/* Quick Add Dropdown */}
              {showQuickAddMenu && (
                <div className="absolute right-0 mt-2 w-52 py-2 bg-stone-900/95 border border-white/20 rounded-2xl shadow-2xl backdrop-blur-2xl z-50 text-xs text-white animate-in fade-in zoom-in-95 duration-100">
                  <button
                    onClick={() => {
                      setShowQuickAddMenu(false);
                      openActivityModal();
                    }}
                    className="w-full text-left px-4 py-2.5 flex items-center gap-2.5 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-bold block text-white">Schedule Activity</span>
                      <span className="text-[10px] text-stone-400">Time-block onto timeline</span>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setShowQuickAddMenu(false);
                      openTaskModal();
                    }}
                    className="w-full text-left px-4 py-2.5 flex items-center gap-2.5 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <div className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-bold block text-white">Capture Task</span>
                      <span className="text-[10px] text-stone-400">Inbox & checklist item</span>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* FLOATING BOTTOM SMOKED-GLASS NAVIGATION DOCK ON MOBILE (< 768px) */}
      <nav
        aria-label="Mobile Navigation Dock"
        className="fixed bottom-2 inset-x-2 z-50 h-14 rounded-2xl bg-[#181615]/95 border border-white/15 shadow-2xl flex md:hidden items-center justify-around px-1 backdrop-blur-2xl"
      >
        {MOBILE_DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1 px-1.5 rounded-xl transition-all cursor-pointer ${
                isActive
                  ? 'bg-white/95 text-[#181412] shadow-md scale-[1.02]'
                  : 'text-stone-300 hover:text-white active:scale-95'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-[#181412] stroke-[2.5]' : 'text-stone-300'
                  }`}
                />
                {item.badgeKey === 'tasks' && pendingTasksCount > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-2.5 text-[8px] font-mono font-black px-1 rounded-full leading-tight ${
                      isActive
                        ? 'bg-[#181412] text-white'
                        : 'bg-indigo-500 text-white'
                    }`}
                  >
                    {pendingTasksCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-bold tracking-tight leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* NATIVE APP INSTALLATION GUIDE MODAL (PC & PHONE) */}
      {isInstallModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-150">
          <div className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl bg-[#181615]/98 border border-white/20 p-6 text-white shadow-2xl space-y-5 backdrop-blur-2xl">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#141413] border border-cyan-400/40 flex items-center justify-center shadow-lg shrink-0">
                  <div className="w-7 h-7 rounded-full bg-[#F5EFEA] text-[#141413] font-mono font-black text-xs flex items-center justify-center">
                    02
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> STANDALONE PWA READY
                  </span>
                  <h3 className="text-lg font-extrabold tracking-tight text-white">
                    Install Daymark on PC & Phone
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setIsInstallModalOpen(false)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-300 leading-relaxed">
              Daymark is packaged with a standalone Web App Manifest so it runs in its own frameless window (no browser address bar) with its own Desktop/Taskbar or Mobile Home Screen icon and 100% offline local IndexedDB storage.
            </p>

            <div className="space-y-3">
              {/* Desktop Instructions */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/15 via-white/[0.03] to-transparent border border-indigo-400/30 space-y-2">
                <div className="flex items-center gap-2 text-indigo-300 font-mono text-xs font-bold uppercase tracking-wider">
                  <Monitor className="w-4 h-4 text-indigo-400" />
                  <span>1. Desktop PC / Mac (Chrome, Edge, Opera, Brave)</span>
                </div>
                <ol className="text-xs text-stone-200 space-y-1.5 list-decimal list-inside leading-relaxed">
                  <li>
                    Look at the right side of your browser's address bar for the{' '}
                    <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-cyan-300 font-bold">
                      Install Daymark
                    </span>{' '}
                    computer/download icon (or open browser menu <span className="font-mono font-bold">⋮ → Save and Share → Install Daymark</span>).
                  </li>
                  <li>
                    Click <strong>Install</strong> — Daymark launches in a frameless native window and adds a shortcut to your Desktop & Taskbar/Dock.
                  </li>
                </ol>
              </div>

              {/* Mobile Phone Instructions */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-500/15 via-white/[0.03] to-transparent border border-cyan-400/30 space-y-2">
                <div className="flex items-center gap-2 text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider">
                  <Smartphone className="w-4 h-4 text-cyan-400" />
                  <span>2. iPhone (iOS Safari) & Android (Chrome)</span>
                </div>
                <ul className="text-xs text-stone-200 space-y-1.5 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <Share className="w-3.5 h-3.5 text-cyan-300 shrink-0 mt-0.5" />
                    <span>
                      <strong>iPhone / iPad (Safari):</strong> Tap the <strong>Share</strong> button at the bottom of Safari, scroll down, and tap{' '}
                      <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-cyan-200 font-bold">
                        Add to Home Screen
                      </span>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Download className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
                    <span>
                      <strong>Android (Chrome):</strong> Tap the <strong>⋮ Menu</strong> in the top-right corner and select{' '}
                      <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-emerald-200 font-bold">
                        Install App
                      </span>{' '}
                      (or Add to Home Screen).
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setIsInstallModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 text-white text-xs font-extrabold shadow-lg hover:brightness-110 transition-all"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

