import React, { useState, useRef, useEffect } from 'react';
import { useDaymark, NavTab } from '../context/DaymarkContext';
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
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Laptop,
} from 'lucide-react';

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: 'tasks' | 'habits';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'week', label: 'Calendar', icon: CalendarDays },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare, badgeKey: 'tasks' },
  { id: 'habits', label: 'Habits', icon: Flame, badgeKey: 'habits' },
  { id: 'goals', label: 'Goals & Projects', icon: Compass },
  { id: 'ideas', label: 'Idea Bank', icon: Lightbulb },
  { id: 'review', label: 'Weekly Review', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Sliders },
];

export const AppSidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    openActivityModal,
    openTaskModal,
    tasks,
    habits,
    habitLogs,
    preferences,
    updatePreferences,
  } = useDaymark();

  const [collapsed, setCollapsed] = useState(false);
  const [showQuickAddMenu, setShowQuickAddMenu] = useState(false);
  const quickAddRef = useRef<HTMLDivElement>(null);

  const pendingTasksCount = tasks.filter(t => t.status !== 'done').length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (quickAddRef.current && !quickAddRef.current.contains(event.target as Node)) {
        setShowQuickAddMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const cycleTheme = () => {
    const next = preferences.theme === 'light' ? 'dark' : preferences.theme === 'dark' ? 'system' : 'light';
    updatePreferences({ theme: next });
  };

  return (
    <>
      {/* Desktop Sidebar (hidden on mobile, visible md+) */}
      <aside
        className={`hidden md:flex flex-col justify-between shrink-0 h-screen sticky top-0 bg-[var(--sidebar-bg)] border-r border-[var(--sidebar-border)] transition-all duration-300 z-40 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Top: Brand Header */}
        <div className="p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setActiveTab('week')}
              className="flex items-center gap-3 text-left focus:outline-none group"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#615CFA] to-[#3276F6] flex items-center justify-center text-white font-bold text-base shadow-md group-hover:scale-105 transition-transform">
                D
              </div>
              {!collapsed && (
                <div>
                  <span className="font-bold text-base text-white tracking-tight block">
                    Daymark
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">
                    Workspace V2
                  </span>
                </div>
              )}
            </button>

            {/* Collapse toggle */}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Quick Add Action Button */}
          <div className="relative" ref={quickAddRef}>
            <button
              onClick={() => setShowQuickAddMenu(!showQuickAddMenu)}
              className={`w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl btn-glow-primary text-white font-semibold text-xs tracking-wide shadow-md transition-all ${
                collapsed ? 'px-0' : ''
              }`}
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              {!collapsed && <span>Quick Add</span>}
            </button>

            {/* Quick Add Dropdown */}
            {showQuickAddMenu && (
              <div
                className={`absolute left-0 mt-2 w-48 py-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-xl z-50 text-xs text-[var(--text-primary)] animate-in fade-in zoom-in-95 duration-100 ${
                  collapsed ? 'left-16 top-0' : ''
                }`}
              >
                <button
                  onClick={() => {
                    setShowQuickAddMenu(false);
                    openActivityModal();
                  }}
                  className="w-full text-left px-3.5 py-2 flex items-center gap-2.5 hover:bg-[var(--bg-surface-subtle)] transition-colors"
                >
                  <Clock className="w-4 h-4 text-[#615CFA]" />
                  <div className="flex flex-col">
                    <span className="font-semibold">Schedule Activity</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Place time-block on calendar</span>
                  </div>
                </button>
                <button
                  onClick={() => {
                    setShowQuickAddMenu(false);
                    openTaskModal();
                  }}
                  className="w-full text-left px-3.5 py-2 flex items-center gap-2.5 hover:bg-[var(--bg-surface-subtle)] transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#20AF9B]" />
                  <div className="flex flex-col">
                    <span className="font-semibold">Capture Task</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Add to task inbox</span>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 mt-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                    isActive
                      ? 'bg-[#615CFA] text-white shadow-[0_2px_10px_rgba(97,92,250,0.4)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  } ${collapsed ? 'justify-center px-0' : ''}`}
                  title={item.label}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                    }`}
                  />
                  {!collapsed && (
                    <span className="flex-1 text-left truncate">{item.label}</span>
                  )}
                  {!collapsed && item.badgeKey === 'tasks' && pendingTasksCount > 0 && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {pendingTasksCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Area */}
        <div className="p-4 border-t border-[var(--sidebar-border)] space-y-2">
          {/* Theme Quick Switcher */}
          <button
            onClick={cycleTheme}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors ${
              collapsed ? 'justify-center px-0' : ''
            }`}
            title={`Theme: ${preferences.theme}`}
          >
            {preferences.theme === 'light' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : preferences.theme === 'dark' ? (
              <Moon className="w-4 h-4 text-indigo-400" />
            ) : (
              <Laptop className="w-4 h-4 text-slate-400" />
            )}
            {!collapsed && (
              <span className="capitalize">{preferences.theme} mode</span>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Top Header (visible only on small screens) */}
      <header className="md:hidden sticky top-0 z-40 bg-[var(--sidebar-bg)] border-b border-[var(--sidebar-border)] px-4 py-3 flex items-center justify-between shadow-xs">
        <button
          onClick={() => setActiveTab('week')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#615CFA] to-[#3276F6] flex items-center justify-center text-white font-bold text-sm shadow-xs">
            D
          </div>
          <span className="font-bold text-sm text-white tracking-tight">Daymark</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openActivityModal()}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg btn-glow-primary text-white text-xs font-semibold shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add</span>
          </button>
          <button
            onClick={cycleTheme}
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
            title="Toggle theme"
          >
            {preferences.theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Dock (fixed on bottom) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-subtle)] px-2 py-1.5 flex items-center justify-around shadow-lg">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg transition-colors text-[10px] font-semibold ${
                isActive ? 'text-[#615CFA]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg transition-colors text-[10px] font-semibold ${
            activeTab === 'settings' ? 'text-[#615CFA]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>More</span>
        </button>
      </nav>
    </>
  );
};
