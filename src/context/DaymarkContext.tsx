import React, { createContext, useContext, useEffect, useRef, useState, useTransition } from 'react';
import {
  Activity,
  DayNote,
  Goal,
  Habit,
  HabitLog,
  Idea,
  Milestone,
  Project,
  Task,
  UserPreferences,
  WeeklyReview,
} from '../types';
import {
  DEFAULT_PREFERENCES,
  DaymarkMasterSnapshot,
  storage,
} from '../services/storage';
import {
  getLinkedFileNameSync,
  isFileSystemAccessSupported,
  linkLocalDiskFile,
  syncToDiskFile,
  unlinkDiskFile,
} from '../services/fileDiskSync';
import { getMondayOfWeek, getTodayDateString, shiftWeek } from '../utils/dateUtils';

export type NavTab = 'week' | 'tasks' | 'habits' | 'goals' | 'ideas' | 'review' | 'settings';
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface DaymarkContextValue {
  // Navigation & Time
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  currentWeekMonday: string;
  setCurrentWeekMonday: (monday: string) => void;
  goToNextWeek: () => void;
  goToPrevWeek: () => void;
  goToCurrentWeek: () => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  expandedDay: string | null;
  setExpandedDay: (date: string | null) => void;

  // Data
  activities: Activity[];
  tasks: Task[];
  habits: Habit[];
  habitLogs: HabitLog[];
  goals: Goal[];
  milestones: Milestone[];
  projects: Project[];
  ideas: Idea[];
  dayNotes: DayNote[];
  weeklyReviews: WeeklyReview[];
  preferences: UserPreferences;
  isLoading: boolean;

  // Live Auto-Save & Disk Sync Engine
  saveStatus: SaveStatus;
  lastSavedTime: string | null;
  linkedFileName: string | null;
  isFileSystemSupported: boolean;
  linkLocalDiskFile: () => Promise<boolean>;
  unlinkLocalDiskFile: () => Promise<void>;
  forceSaveToDisk: () => Promise<boolean>;

  // Actions
  refreshData: () => Promise<void>;
  saveActivity: (activity: Activity) => Promise<void>;
  saveActivities: (newActivities: Activity[]) => Promise<void>;
  deleteActivity: (id: string, singleDateOnly?: string) => Promise<void>;
  toggleActivityComplete: (id: string, date?: string) => Promise<void>;
  excludeRoutineDate: (id: string, dateToExclude: string) => Promise<void>;
  rescheduleActivity: (id: string, newDate: string, newStartTime: string, newEndTime: string) => Promise<void>;

  saveTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskStatus: (id: string) => Promise<void>;
  quickAddTask: (title: string, date?: string, priority?: Task['priority']) => Promise<Task>;

  saveHabit: (habit: Habit) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitLog: (habitId: string, date: string) => Promise<void>;

  saveGoal: (goal: Goal) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  saveMilestone: (milestone: Milestone) => Promise<void>;
  deleteMilestone: (id: string) => Promise<void>;

  saveProject: (project: Project) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  saveIdea: (idea: Idea) => Promise<void>;
  deleteIdea: (id: string) => Promise<void>;

  saveDayNote: (note: DayNote) => Promise<void>;
  saveWeeklyReview: (review: WeeklyReview) => Promise<void>;
  updatePreferences: (prefs: Partial<UserPreferences>) => Promise<void>;

  loadSampleData: () => Promise<void>;
  clearSampleData: () => Promise<void>;

  // Modal helpers
  activityModalState: { isOpen: boolean; initialData?: Partial<Activity> };
  openActivityModal: (initial?: Partial<Activity>) => void;
  closeActivityModal: () => void;

  taskModalState: { isOpen: boolean; initialData?: Partial<Task> };
  openTaskModal: (initial?: Partial<Task>) => void;
  closeTaskModal: () => void;

  // PWA Native Install Helpers
  canInstallPWA: boolean;
  isAppInstalled: boolean;
  isInstallModalOpen: boolean;
  setIsInstallModalOpen: (open: boolean) => void;
  triggerInstallPWA: () => Promise<void>;
}

const DaymarkContext = createContext<DaymarkContextValue | null>(null);

export const DaymarkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const today = getTodayDateString();
  const currentWeek = getMondayOfWeek(today);

  // Read master snapshot synchronously on Frame 0 for 0ms startup!
  const masterInitial = storage.getMasterSnapshotSync();

  const [activeTab, setActiveTab] = useState<NavTab>('week');
  const [currentWeekMonday, setCurrentWeekMonday] = useState<string>(currentWeek);
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  // Synchronous Frame-0 State Initialization
  const [activities, setActivities] = useState<Activity[]>(() => masterInitial?.activities ?? []);
  const [tasks, setTasks] = useState<Task[]>(() => masterInitial?.tasks ?? []);
  const [habits, setHabits] = useState<Habit[]>(() => masterInitial?.habits ?? []);
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>(() => masterInitial?.habitLogs ?? []);
  const [goals, setGoals] = useState<Goal[]>(() => masterInitial?.goals ?? []);
  const [milestones, setMilestones] = useState<Milestone[]>(() => masterInitial?.milestones ?? []);
  const [projects, setProjects] = useState<Project[]>(() => masterInitial?.projects ?? []);
  const [ideas, setIdeas] = useState<Idea[]>(() => masterInitial?.ideas ?? []);
  const [dayNotes, setDayNotes] = useState<DayNote[]>(() => masterInitial?.dayNotes ?? []);
  const [weeklyReviews, setWeeklyReviews] = useState<WeeklyReview[]>(() => masterInitial?.weeklyReviews ?? []);
  const [preferences, setPreferences] = useState<UserPreferences>(() => masterInitial?.preferences ?? DEFAULT_PREFERENCES);
  const [isLoading, setIsLoading] = useState<boolean>(!masterInitial);

  // Live Auto-Save Indicator & Disk Sync State
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(() => {
    if (masterInitial?.lastSaved) {
      try {
        return new Date(masterInitial.lastSaved).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      } catch {}
    }
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  });
  const [linkedFileName, setLinkedFileName] = useState<string | null>(() => getLinkedFileNameSync());
  const isFileSystemSupported = isFileSystemAccessSupported();

  const [, startTransition] = useTransition();
  const isInitialMount = useRef(true);

  // PWA Install Prompt state
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isAppInstalled, setIsAppInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true
    );
  });
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsAppInstalled(true);
      setIsInstallModalOpen(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const triggerInstallPWA = async () => {
    if (deferredPrompt && typeof deferredPrompt.prompt === 'function') {
      try {
        await deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        if (choiceResult?.outcome === 'accepted') {
          setDeferredPrompt(null);
          setIsAppInstalled(true);
        }
        return;
      } catch (err) {
        console.warn('Native install prompt fallback to instructions modal:', err);
      }
    }
    setIsInstallModalOpen(true);
  };

  // Modals
  const [activityModalState, setActivityModalState] = useState<{ isOpen: boolean; initialData?: Partial<Activity> }>({
    isOpen: false,
  });
  const [taskModalState, setTaskModalState] = useState<{ isOpen: boolean; initialData?: Partial<Task> }>({
    isOpen: false,
  });

  const openActivityModal = (initial?: Partial<Activity>) => {
    setActivityModalState({ isOpen: true, initialData: initial });
  };
  const closeActivityModal = () => {
    setActivityModalState({ isOpen: false, initialData: undefined });
  };

  const openTaskModal = (initial?: Partial<Task>) => {
    setTaskModalState({ isOpen: true, initialData: initial });
  };
  const closeTaskModal = () => {
    setTaskModalState({ isOpen: false, initialData: undefined });
  };

  const refreshData = async () => {
    try {
      const [
        acts,
        tsks,
        hbts,
        hlogs,
        gls,
        mstns,
        prjs,
        ids,
        dnotes,
        wreviews,
        prefs,
      ] = await Promise.all([
        storage.getActivities(),
        storage.getTasks(),
        storage.getHabits(),
        storage.getHabitLogs(),
        storage.getGoals(),
        storage.getMilestones(),
        storage.getProjects(),
        storage.getIdeas(),
        storage.getDayNotes(),
        storage.getWeeklyReviews(),
        storage.getPreferences(),
      ]);

      startTransition(() => {
        setActivities(acts);
        setTasks(tsks);
        setHabits(hbts);
        setHabitLogs(hlogs);
        setGoals(gls);
        setMilestones(mstns);
        setProjects(prjs);
        setIdeas(ids);
        setDayNotes(dnotes);
        setWeeklyReviews(wreviews);
        setPreferences(prefs);
      });
    } catch (e) {
      console.error('Failed to load Daymark data', e);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial load & seed check (NEVER re-seed once DAYMARK_INITIALIZED is true!)
  useEffect(() => {
    const isInitialized = storage.isInitialized();
    refreshData().then(async () => {
      if (isInitialized) {
        // PERMANENT RULE: Never re-inject demo data once initialized!
        return;
      }
      // True first install only:
      const existing = await storage.getActivities();
      const localSnapshot = storage.getMasterSnapshotSync();
      if (existing.length === 0 && (!localSnapshot || localSnapshot.activities.length === 0)) {
        await storage.seedSampleData();
        await refreshData();
      } else {
        storage.setInitialized();
      }
    });
  }, []);

  // Theme synchronization
  useEffect(() => {
    const root = document.documentElement;
    const isDark =
      preferences.theme === 'dark' ||
      (preferences.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
  }, [preferences.theme]);

  // DUAL-WRITE ENGINE: Every time any state changes, immediately write synchronous master snapshot
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    setSaveStatus('saving');
    const fullSnapshot: DaymarkMasterSnapshot = {
      version: 1,
      lastSaved: new Date().toISOString(),
      activities,
      tasks,
      habits,
      habitLogs,
      goals,
      milestones,
      projects,
      ideas,
      dayNotes,
      weeklyReviews,
      preferences,
    };

    // 1. Synchronous localStorage Mirror (0ms Frame-0 guarantee)
    storage.saveMasterSnapshotSync(fullSnapshot);

    // 2. Real Hard Drive File Sync via File System Access API
    syncToDiskFile(fullSnapshot).then((diskRes) => {
      if (diskRes.success && diskRes.name) {
        setLinkedFileName(diskRes.name);
      }
    });

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLastSavedTime(timeStr);

    const timer = setTimeout(() => {
      setSaveStatus('saved');
    }, 350);

    return () => clearTimeout(timer);
  }, [
    activities,
    tasks,
    habits,
    habitLogs,
    goals,
    milestones,
    projects,
    ideas,
    dayNotes,
    weeklyReviews,
    preferences,
  ]);

  // Hard Drive File Linking Actions
  const handleLinkLocalDiskFile = async (): Promise<boolean> => {
    setSaveStatus('saving');
    const fullSnapshot: DaymarkMasterSnapshot = {
      version: 1,
      lastSaved: new Date().toISOString(),
      activities,
      tasks,
      habits,
      habitLogs,
      goals,
      milestones,
      projects,
      ideas,
      dayNotes,
      weeklyReviews,
      preferences,
    };

    const res = await linkLocalDiskFile(fullSnapshot);
    if (res.success && res.name) {
      setLinkedFileName(res.name);
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLastSavedTime(timeStr);
      setSaveStatus('saved');
      return true;
    }
    setSaveStatus('saved');
    return false;
  };

  const handleUnlinkLocalDiskFile = async (): Promise<void> => {
    await unlinkDiskFile();
    setLinkedFileName(null);
  };

  const handleForceSaveToDisk = async (): Promise<boolean> => {
    setSaveStatus('saving');
    const fullSnapshot: DaymarkMasterSnapshot = {
      version: 1,
      lastSaved: new Date().toISOString(),
      activities,
      tasks,
      habits,
      habitLogs,
      goals,
      milestones,
      projects,
      ideas,
      dayNotes,
      weeklyReviews,
      preferences,
    };
    storage.saveMasterSnapshotSync(fullSnapshot);
    const res = await syncToDiskFile(fullSnapshot);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLastSavedTime(timeStr);
    setSaveStatus('saved');
    return res.success;
  };

  // Week navigation
  const goToNextWeek = () => {
    setCurrentWeekMonday(shiftWeek(currentWeekMonday, 1));
  };
  const goToPrevWeek = () => {
    setCurrentWeekMonday(shiftWeek(currentWeekMonday, -1));
  };
  const goToCurrentWeek = () => {
    setCurrentWeekMonday(getMondayOfWeek(today));
    setSelectedDate(today);
  };

  // Activity actions
  const saveActivity = async (activity: Activity) => {
    storage.setInitialized();
    await storage.saveActivity(activity);
    await refreshData();
  };

  const saveActivities = async (newActivities: Activity[]) => {
    storage.setInitialized();
    await storage.saveActivities(newActivities);
    await refreshData();
  };

  const deleteActivity = async (id: string, singleDateOnly?: string) => {
    storage.setInitialized();
    if (singleDateOnly) {
      await excludeRoutineDate(id, singleDateOnly);
      return;
    }
    await storage.deleteActivity(id);
    await refreshData();
  };

  const excludeRoutineDate = async (id: string, dateToExclude: string) => {
    storage.setInitialized();
    const act = activities.find(a => a.id === id);
    if (!act) return;
    const currentExcluded = act.excludedDates || [];
    if (!currentExcluded.includes(dateToExclude)) {
      const updated: Activity = {
        ...act,
        excludedDates: [...currentExcluded, dateToExclude],
      };
      await storage.saveActivity(updated);
      await refreshData();
    }
  };

  const toggleActivityComplete = async (id: string, targetDate?: string) => {
    storage.setInitialized();
    const act = activities.find(a => a.id === id);
    if (!act) return;

    if (act.isStandingRoutine && targetDate) {
      const currentCompleted = act.completedDates || [];
      const isAlreadyCompleted = currentCompleted.includes(targetDate);
      const nextCompleted = isAlreadyCompleted
        ? currentCompleted.filter(d => d !== targetDate)
        : [...currentCompleted, targetDate];

      const updated: Activity = {
        ...act,
        completedDates: nextCompleted,
        completed: nextCompleted.includes(act.date),
      };
      await storage.saveActivity(updated);
      await refreshData();
      return;
    }

    const updated: Activity = {
      ...act,
      completed: !act.completed,
      actualDurationMinutes: !act.completed ? (act.actualDurationMinutes || act.plannedDurationMinutes) : undefined,
    };
    await storage.saveActivity(updated);
    await refreshData();
  };

  const rescheduleActivity = async (id: string, newDate: string, newStartTime: string, newEndTime: string) => {
    storage.setInitialized();
    const act = activities.find(a => a.id === id);
    if (!act) return;
    const updated: Activity = {
      ...act,
      date: newDate,
      startTime: newStartTime,
      endTime: newEndTime,
    };
    await storage.saveActivity(updated);
    await refreshData();
  };

  // Task actions
  const saveTask = async (task: Task) => {
    storage.setInitialized();
    await storage.saveTask(task);
    await refreshData();
  };

  const deleteTask = async (id: string) => {
    storage.setInitialized();
    await storage.deleteTask(id);
    await refreshData();
  };

  const toggleTaskStatus = async (id: string) => {
    storage.setInitialized();
    const t = tasks.find(item => item.id === id);
    if (!t) return;
    const nextStatus = t.status === 'done' ? 'todo' : 'done';
    const updated: Task = {
      ...t,
      status: nextStatus,
      completedAt: nextStatus === 'done' ? new Date().toISOString() : undefined,
    };
    await storage.saveTask(updated);
    await refreshData();
  };

  const quickAddTask = async (title: string, date?: string, priority: Task['priority'] = 'none'): Promise<Task> => {
    storage.setInitialized();
    const newTask: Task = {
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: title.trim(),
      priority,
      category: 'Personal',
      status: 'todo',
      dueDate: date,
      scheduledDate: date,
      subtasks: [],
      createdAt: new Date().toISOString(),
    };
    await storage.saveTask(newTask);
    await refreshData();
    return newTask;
  };

  // Habit actions
  const saveHabit = async (habit: Habit) => {
    storage.setInitialized();
    await storage.saveHabit(habit);
    await refreshData();
  };

  const deleteHabit = async (id: string) => {
    storage.setInitialized();
    await storage.deleteHabit(id);
    await refreshData();
  };

  const toggleHabitLog = async (habitId: string, date: string) => {
    storage.setInitialized();
    await storage.toggleHabitLog(habitId, date);
    await refreshData();
  };

  // Goal & Project actions
  const saveGoal = async (goal: Goal) => {
    storage.setInitialized();
    await storage.saveGoal(goal);
    await refreshData();
  };

  const deleteGoal = async (id: string) => {
    storage.setInitialized();
    await storage.deleteGoal(id);
    await refreshData();
  };

  const saveMilestone = async (milestone: Milestone) => {
    storage.setInitialized();
    await storage.saveMilestone(milestone);
    await refreshData();
  };

  const deleteMilestone = async (id: string) => {
    storage.setInitialized();
    await storage.deleteMilestone(id);
    await refreshData();
  };

  const saveProject = async (project: Project) => {
    storage.setInitialized();
    await storage.saveProject(project);
    await refreshData();
  };

  const deleteProject = async (id: string) => {
    storage.setInitialized();
    await storage.deleteProject(id);
    await refreshData();
  };

  // Idea actions
  const saveIdea = async (idea: Idea) => {
    storage.setInitialized();
    await storage.saveIdea(idea);
    await refreshData();
  };

  const deleteIdea = async (id: string) => {
    storage.setInitialized();
    await storage.deleteIdea(id);
    await refreshData();
  };

  // Day Note & Weekly Review actions
  const saveDayNote = async (note: DayNote) => {
    storage.setInitialized();
    await storage.saveDayNote(note);
    await refreshData();
  };

  const saveWeeklyReview = async (review: WeeklyReview) => {
    storage.setInitialized();
    await storage.saveWeeklyReview(review);
    await refreshData();
  };

  const updatePreferences = async (prefs: Partial<UserPreferences>) => {
    storage.setInitialized();
    const updated = { ...preferences, ...prefs };
    await storage.savePreferences(updated);
    setPreferences(updated);
  };

  const loadSampleData = async () => {
    storage.setInitialized();
    await storage.seedSampleData();
    await refreshData();
  };

  const clearSampleData = async () => {
    storage.setInitialized();
    await storage.clearSampleData();
    startTransition(() => {
      setActivities([]);
      setTasks([]);
      setHabits([]);
      setHabitLogs([]);
      setGoals([]);
      setMilestones([]);
      setProjects([]);
      setIdeas([]);
      setDayNotes([]);
      setWeeklyReviews([]);
    });
    // Also push empty state to linked file if present
    syncToDiskFile({
      version: 1,
      lastSaved: new Date().toISOString(),
      activities: [],
      tasks: [],
      habits: [],
      habitLogs: [],
      goals: [],
      milestones: [],
      projects: [],
      ideas: [],
      dayNotes: [],
      weeklyReviews: [],
      preferences,
    });
    await refreshData();
  };

  const value: DaymarkContextValue = {
    activeTab,
    setActiveTab,
    currentWeekMonday,
    setCurrentWeekMonday,
    goToNextWeek,
    goToPrevWeek,
    goToCurrentWeek,
    selectedDate,
    setSelectedDate,
    expandedDay,
    setExpandedDay,
    activities,
    tasks,
    habits,
    habitLogs,
    goals,
    milestones,
    projects,
    ideas,
    dayNotes,
    weeklyReviews,
    preferences,
    isLoading,
    saveStatus,
    lastSavedTime,
    linkedFileName,
    isFileSystemSupported,
    linkLocalDiskFile: handleLinkLocalDiskFile,
    unlinkLocalDiskFile: handleUnlinkLocalDiskFile,
    forceSaveToDisk: handleForceSaveToDisk,
    refreshData,
    saveActivity,
    saveActivities,
    deleteActivity,
    toggleActivityComplete,
    excludeRoutineDate,
    rescheduleActivity,
    saveTask,
    deleteTask,
    toggleTaskStatus,
    quickAddTask,
    saveHabit,
    deleteHabit,
    toggleHabitLog,
    saveGoal,
    deleteGoal,
    saveMilestone,
    deleteMilestone,
    saveProject,
    deleteProject,
    saveIdea,
    deleteIdea,
    saveDayNote,
    saveWeeklyReview,
    updatePreferences,
    loadSampleData,
    clearSampleData,
    activityModalState,
    openActivityModal,
    closeActivityModal,
    taskModalState,
    openTaskModal,
    closeTaskModal,
    canInstallPWA: Boolean(deferredPrompt),
    isAppInstalled,
    isInstallModalOpen,
    setIsInstallModalOpen,
    triggerInstallPWA,
  };

  return <DaymarkContext.Provider value={value}>{children}</DaymarkContext.Provider>;
};

export const useDaymark = () => {
  const ctx = useContext(DaymarkContext);
  if (!ctx) throw new Error('useDaymark must be used within a DaymarkProvider');
  return ctx;
};
