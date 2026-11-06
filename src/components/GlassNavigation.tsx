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
} from 'lucide-react';

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'week', label: 'Week', icon: CalendarDays },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'habits', label: 'Habits', icon: Flame },
  { id: 'goals', label: 'Goals & Projects', icon: Compass },
  { id: 'ideas', label: 'Idea Bank', icon: Lightbulb },
  { id: 'review', label: 'Weekly Review', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Sliders },
];

export const GlassNavigation: React.FC = () => {
  const { activeTab, setActiveTab, openActivityModal, openTaskModal } = useDaymark();
  const [showAddMenu, setShowAddMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowAddMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-3 z-50 px-3 md:px-6 mb-6">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 py-2 px-3 md:px-5 glass-panel rounded-full transition-all">
        {/* Zone 1: Wordmark */}
        <button
          onClick={() => setActiveTab('week')}
          className="flex items-center gap-2 text-left font-serif text-lg font-bold tracking-tight text-[var(--color-pine)] dark:text-[var(--text-primary)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-sage)]" />
          Daymark
        </button>

        {/* Zone 2: Navigation Links (Reference 03 Glass Navigation style) */}
        <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[var(--color-pine)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[var(--color-sage)]'}`} />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action with Quick-Add dropdown */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            onClick={() => setShowAddMenu(!showAddMenu)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[var(--color-pine)] hover:bg-[var(--color-pine)]/90 rounded-full shadow-xs transition-all whitespace-nowrap shrink-0"
            aria-expanded={showAddMenu}
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Quick Add</span>
          </button>

          {showAddMenu && (
            <div className="absolute right-0 mt-2 w-48 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-lg z-50 text-xs">
              <button
                onClick={() => {
                  setShowAddMenu(false);
                  openActivityModal();
                }}
                className="w-full text-left px-3.5 py-2 flex items-center gap-2.5 hover:bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] transition-colors"
              >
                <Clock className="w-4 h-4 text-[var(--color-sage)]" />
                <span>Schedule Activity</span>
              </button>
              <button
                onClick={() => {
                  setShowAddMenu(false);
                  openTaskModal();
                }}
                className="w-full text-left px-3.5 py-2 flex items-center gap-2.5 hover:bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] transition-colors"
              >
                <CheckCircle2 className="w-4 h-4 text-[var(--color-sage)]" />
                <span>Capture Task</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
