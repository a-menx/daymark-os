import React from 'react';
import { DaymarkProvider, useDaymark } from './context/DaymarkContext';
import { O2TopNav, WALLPAPER_PRESETS } from './components/O2TopNav';
import { O2WeekWorkspace } from './components/O2WeekWorkspace';
import { TasksView } from './components/TasksView';
import { HabitsView } from './components/HabitsView';
import { GoalsProjectsView } from './components/GoalsProjectsView';
import { IdeaBankView } from './components/IdeaBankView';
import { WeeklyReviewView } from './components/WeeklyReviewView';
import { SettingsView } from './components/SettingsView';
import { ActivityModal } from './components/ActivityModal';
import { TaskModal } from './components/TaskModal';

const THEME_WALLPAPERS: Record<string, {
  id: string;
  label: string;
  url: string;
  fallbackGradient: string;
  darkBoardBg: string;
  darkBoardBorder: string;
}> = {
  cosmos: {
    id: 'cosmos',
    label: 'Deep Cosmos',
    url: `${import.meta.env.BASE_URL}Deep Cosmos them.jpg`,
    fallbackGradient: 'radial-gradient(circle at 50% 30%, #312E81 0%, #0F172A 60%, #030712 100%)',
    darkBoardBg: 'linear-gradient(160deg, rgba(13, 18, 34, 0.88), rgba(9, 13, 24, 0.92))',
    darkBoardBorder: 'rgba(125, 211, 252, 0.15)',
  },
  forest: {
    id: 'forest',
    label: 'Forest Canopy',
    url: `${import.meta.env.BASE_URL}Forest Canopy them.jpg`,
    fallbackGradient: 'radial-gradient(circle at 50% 20%, #40635B 0%, #22332D 50%, #111A17 100%)',
    darkBoardBg: 'linear-gradient(160deg, rgba(16, 26, 20, 0.86), rgba(11, 18, 14, 0.91))',
    darkBoardBorder: 'rgba(110, 231, 183, 0.15)',
  },
  architectural: {
    id: 'architectural',
    label: 'Architectural',
    url: `${import.meta.env.BASE_URL}Architectural.jpg`,
    fallbackGradient: 'linear-gradient(135deg, #A8A29E 0%, #78716C 50%, #292524 100%)',
    darkBoardBg: 'linear-gradient(160deg, rgba(32, 30, 28, 0.84), rgba(22, 21, 20, 0.89))',
    darkBoardBorder: 'rgba(254, 243, 199, 0.20)',
  },
  concrete: {
    id: 'concrete',
    label: 'Architectural',
    url: `${import.meta.env.BASE_URL}Architectural.jpg`,
    fallbackGradient: 'linear-gradient(135deg, #A8A29E 0%, #78716C 50%, #292524 100%)',
    darkBoardBg: 'linear-gradient(160deg, rgba(32, 30, 28, 0.84), rgba(22, 21, 20, 0.89))',
    darkBoardBorder: 'rgba(254, 243, 199, 0.20)',
  },
  desert: {
    id: 'desert',
    label: 'Desert Dusk',
    url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=2000&q=85',
    fallbackGradient: 'radial-gradient(circle at 50% 25%, #C28E62 0%, #875338 40%, #3B2317 80%, #170E0A 100%)',
    darkBoardBg: 'linear-gradient(160deg, rgba(30, 24, 20, 0.88), rgba(22, 18, 15, 0.92))',
    darkBoardBorder: 'rgba(255, 255, 255, 0.15)',
  },
};

const DaymarkAppLayout: React.FC = () => {
  const { activeTab, preferences } = useDaymark();

  // Find active wallpaper config
  const activeWallpaperKey = preferences.wallpaper || 'desert';
  const activeWallpaper =
    THEME_WALLPAPERS[activeWallpaperKey] || THEME_WALLPAPERS.desert;

  return (
    <div className="min-h-screen relative flex flex-col justify-between selection:bg-amber-400/30 overflow-x-hidden">
      {/* Dynamic Theme Tint Injector for Dark Mode .o2-board */}
      <style>{`
        .dark .o2-board {
          background: ${activeWallpaper.darkBoardBg} !important;
          border-color: ${activeWallpaper.darkBoardBorder} !important;
        }
      `}</style>

      {/* Dedicated GPU-Composited Fixed Wallpaper Layer (0 repaint cost on scroll) */}
      <div
        className="fixed inset-0 pointer-events-none -z-20 will-change-transform transition-all duration-700 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url("${activeWallpaper.url}")`,
        }}
      />

      {/* Rich CSS Gradient Fallback layer underneath wallpaper image */}
      <div
        className="fixed inset-0 pointer-events-none -z-30 transition-all duration-700"
        style={{ background: activeWallpaper.fallbackGradient }}
      />

      {/* Balanced dark cinematic vignette overlay - lets artwork be clearly visible around o2-board without washed-out fog */}
      <div className="fixed inset-0 pointer-events-none -z-10 bg-black/35 will-change-transform transition-all duration-700" />

      <div>
        {/* O2 Signature Floating Frosted Glass Top Capsule */}
        <O2TopNav />

        {/* Main Content Area */}
        <main className="w-full max-w-7xl mx-auto px-3 sm:px-6 my-5">
          {activeTab === 'week' && <O2WeekWorkspace />}

          {activeTab === 'tasks' && (
            <div className="o2-board rounded-[36px] p-5 sm:p-8 pb-24 md:pb-8">
              <TasksView />
            </div>
          )}

          {activeTab === 'habits' && (
            <div className="o2-board rounded-[36px] p-5 sm:p-8 pb-24 md:pb-8">
              <HabitsView />
            </div>
          )}

          {activeTab === 'goals' && (
            <div className="o2-board rounded-[36px] p-5 sm:p-8 pb-24 md:pb-8">
              <GoalsProjectsView />
            </div>
          )}

          {activeTab === 'ideas' && (
            <div className="o2-board rounded-[36px] p-5 sm:p-8 pb-24 md:pb-8">
              <IdeaBankView />
            </div>
          )}

          {activeTab === 'review' && (
            <div className="o2-board rounded-[36px] p-5 sm:p-8 pb-24 md:pb-8">
              <WeeklyReviewView />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="o2-board rounded-[36px] p-5 sm:p-8 pb-24 md:pb-8">
              <SettingsView />
            </div>
          )}
        </main>
      </div>

      {/* Clean Futuristic Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 pb-24 md:pb-6 text-center text-xs text-[#5C4D42] dark:text-white/70 font-mono tracking-widest uppercase space-y-1">
        <p className="font-bold text-[#1A1614] dark:text-white/90">
          DAYMARK® // TACTILE LIFE OPERATING SYSTEM
        </p>
        <p className="text-[10px] text-[#7A685A] dark:text-white/50">
          LOCAL-FIRST INDEXEDDB ARCHIVE · ZERO CLOUD TRACKING · ALL DATA STORED SECURELY ON DEVICE
        </p>
      </footer>

      {/* Global Activity & Task Modals */}
      <ActivityModal />
      <TaskModal />
    </div>
  );
};

export default function App() {
  return (
    <DaymarkProvider>
      <DaymarkAppLayout />
    </DaymarkProvider>
  );
}
