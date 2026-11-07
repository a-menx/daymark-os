import {
  Activity,
  ActivityCategory,
  BackingShape,
  DaymarkAISystemSpec,
  DaymarkBackup,
  DayNote,
  Goal,
  Habit,
  HabitLog,
  Idea,
  Milestone,
  Priority,
  Project,
  Task,
  TaskStatus,
  UserPreferences,
  WeeklyReview,
} from '../types';
import { getMondayOfWeek, getTodayDateString, shiftDate, timeToMinutes } from '../utils/dateUtils';

export const VALID_CATEGORIES: ActivityCategory[] = [
  'University',
  'Work',
  'Shift',
  'Business',
  'Health',
  'Faith',
  'Personal',
  'Other',
];

export const VALID_PRIORITIES: Priority[] = ['high', 'medium', 'low', 'none'];

export const VALID_TASK_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done', 'cancelled'];

export const VALID_STICKER_SHAPES: BackingShape[] = [
  'blob-round',
  'blob-organic',
  'blob-tall',
  'blob-scalloped',
  'blob-wave',
  'squircle',
  'pill',
  'starburst',
];

export const VALID_STICKER_COLORS: string[] = [
  'mint',
  'butter',
  'lavender',
  'peach',
  'sky',
  'bubblegum',
  'lime',
  'coral',
  'cyan',
  'rose',
];

export const VALID_STICKER_ICONS: string[] = [
  'moon-star',
  'sparkle',
  'coffee-cup',
  'boba-drink',
  'pizza-slice',
  'bar-chart',
  'banknote',
  'piggy-bank',
  'credit-card',
  'diamond',
  'bullet-list',
  'pad-pencil',
  'monitor',
  'smartphone',
  'headphones',
  'camera',
  'rocket',
  'lightning',
  'dumbbell',
  'book-open',
  'graduation-cap',
  'clapperboard',
  'feather',
  'target',
  'hourglass',
  'trophy',
  'car',
  'heart-puffy',
  'sprout-plant',
  'sun-smile',
  'bell-ding',
  'shield-badge',
  'flame',
  'repeat',
];

export function buildAISystemSpec(
  goals: Goal[] = [],
  projects: Project[] = [],
  weekStart?: string
): DaymarkAISystemSpec {
  const today = getTodayDateString();
  const currentWeekStart = weekStart || getMondayOfWeek(today);
  const currentWeekEnd = shiftDate(currentWeekStart, 6);

  return {
    version: '2.0-ai-architect',
    purpose:
      'Daymark is a local-first tactile life operating system. This specification allows any external LLM (Gemini, Claude, ChatGPT) to parse existing user routines, tasks, habits, goals, and projects, and generate coherent schedule modifications or routine packs without corrupting data.',
    allowedEnums: {
      categories: VALID_CATEGORIES,
      priorities: VALID_PRIORITIES,
      taskStatuses: VALID_TASK_STATUSES,
      stickerShapes: VALID_STICKER_SHAPES,
      stickerColors: VALID_STICKER_COLORS,
      stickerIcons: VALID_STICKER_ICONS,
      timeFormat: 'HH:mm (24h format, e.g., "07:30", "14:15")',
      dateFormat: 'YYYY-MM-DD (e.g., "2026-11-07")',
    },
    activeContextSummary: {
      currentWeekStart,
      currentWeekEnd,
      today,
      activeGoals: goals
        .filter((g) => !g.archived)
        .map((g) => ({ id: g.id, title: g.title, category: g.category })),
      activeProjects: projects
        .filter((p) => p.status === 'active')
        .map((p) => ({ id: p.id, title: p.title, status: p.status, goalId: p.goalId })),
    },
    instructionsForAI:
      'When generating new activities or tasks, connect them to existing goalId and projectId where appropriate. Provide valid IDs (e.g. act_ai_..., task_ai_...). Ensure startTime and endTime are valid 24h format (HH:mm) and plannedDurationMinutes matches the duration. Category and sticker properties must adhere strictly to allowedEnums. Output ONLY valid JSON containing a top-level "data" object (or root object) with arrays: activities, tasks, habits, goals, projects, dayNotes.',
  };
}

const DB_NAME = 'DaymarkDB';
const DB_VERSION = 2;

export const MASTER_STATE_KEY = 'DAYMARK_MASTER_STATE_V1';
export const INITIALIZED_KEY = 'DAYMARK_INITIALIZED';

export interface DaymarkMasterSnapshot {
  version: number;
  lastSaved: string;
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
  data?: {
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
  };
}

export function isDaymarkInitialized(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(INITIALIZED_KEY) === 'true';
}

export function setDaymarkInitialized(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(INITIALIZED_KEY, 'true');
  } catch (e) {
    console.warn('Failed to set initialized flag:', e);
  }
}

export function getMasterSnapshotSync(): DaymarkMasterSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(MASTER_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const src = parsed.data || parsed;
        return {
          version: 1,
          lastSaved: parsed.lastSaved || parsed.exportedAt || new Date().toISOString(),
          activities: Array.isArray(src.activities) ? src.activities : [],
          tasks: Array.isArray(src.tasks) ? src.tasks : [],
          habits: Array.isArray(src.habits) ? src.habits : [],
          habitLogs: Array.isArray(src.habitLogs) ? src.habitLogs : [],
          goals: Array.isArray(src.goals) ? src.goals : [],
          milestones: Array.isArray(src.milestones) ? src.milestones : [],
          projects: Array.isArray(src.projects) ? src.projects : [],
          ideas: Array.isArray(src.ideas) ? src.ideas : [],
          dayNotes: Array.isArray(src.dayNotes) ? src.dayNotes : [],
          weeklyReviews: Array.isArray(src.weeklyReviews) ? src.weeklyReviews : [],
          preferences: src.preferences ? { ...DEFAULT_PREFERENCES, ...src.preferences } : DEFAULT_PREFERENCES,
        };
      }
    }

    // Fallback: check individual localStorage keys for pre-existing legacy state
    const oldActs = localStorage.getItem('daymark_activities');
    if (oldActs) {
      try {
        const acts = JSON.parse(oldActs);
        if (Array.isArray(acts) && acts.length > 0) {
          const oldTasks = JSON.parse(localStorage.getItem('daymark_tasks') || '[]');
          const oldHabits = JSON.parse(localStorage.getItem('daymark_habits') || '[]');
          const oldHabitLogs = JSON.parse(localStorage.getItem('daymark_habitLogs') || '[]');
          const oldGoals = JSON.parse(localStorage.getItem('daymark_goals') || '[]');
          const oldMilestones = JSON.parse(localStorage.getItem('daymark_milestones') || '[]');
          const oldProjects = JSON.parse(localStorage.getItem('daymark_projects') || '[]');
          const oldIdeas = JSON.parse(localStorage.getItem('daymark_ideas') || '[]');
          const oldDayNotes = JSON.parse(localStorage.getItem('daymark_dayNotes') || '[]');
          const oldWeeklyReviews = JSON.parse(localStorage.getItem('daymark_weeklyReviews') || '[]');
          const oldPrefs = JSON.parse(localStorage.getItem('daymark_preferences_obj') || '{}');

          const migrated: DaymarkMasterSnapshot = {
            version: 1,
            lastSaved: new Date().toISOString(),
            activities: acts,
            tasks: oldTasks,
            habits: oldHabits,
            habitLogs: oldHabitLogs,
            goals: oldGoals,
            milestones: oldMilestones,
            projects: oldProjects,
            ideas: oldIdeas,
            dayNotes: oldDayNotes,
            weeklyReviews: oldWeeklyReviews,
            preferences: { ...DEFAULT_PREFERENCES, ...oldPrefs },
          };
          saveMasterSnapshotSync(migrated);
          return migrated;
        }
      } catch {}
    }
  } catch (err) {
    console.warn('Error reading DAYMARK_MASTER_STATE_V1:', err);
  }
  return null;
}

export function saveMasterSnapshotSync(snapshot: DaymarkMasterSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    const payload = {
      version: 1,
      lastSaved: snapshot.lastSaved || new Date().toISOString(),
      activities: snapshot.activities || [],
      tasks: snapshot.tasks || [],
      habits: snapshot.habits || [],
      habitLogs: snapshot.habitLogs || [],
      goals: snapshot.goals || [],
      milestones: snapshot.milestones || [],
      projects: snapshot.projects || [],
      ideas: snapshot.ideas || [],
      dayNotes: snapshot.dayNotes || [],
      weeklyReviews: snapshot.weeklyReviews || [],
      preferences: snapshot.preferences || DEFAULT_PREFERENCES,
      data: {
        activities: snapshot.activities || [],
        tasks: snapshot.tasks || [],
        habits: snapshot.habits || [],
        habitLogs: snapshot.habitLogs || [],
        goals: snapshot.goals || [],
        milestones: snapshot.milestones || [],
        projects: snapshot.projects || [],
        ideas: snapshot.ideas || [],
        dayNotes: snapshot.dayNotes || [],
        weeklyReviews: snapshot.weeklyReviews || [],
        preferences: snapshot.preferences || DEFAULT_PREFERENCES,
      },
    };
    localStorage.setItem(MASTER_STATE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn('Failed to write master snapshot to localStorage:', e);
  }
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'light',
  showScenicHeader: true,
  startHour: 7,
  endHour: 22,
  defaultDayTypes: [
    'University & Study',
    'Work & Shifts',
    'Deep Project Work',
    'Personal & Health',
    'Rest & Sabbath',
  ],
  isSampleDataLoaded: false,
  wallpaper: 'desert',
};

class StorageService {
  private db: IDBDatabase | null = null;
  private dbReadyPromise: Promise<void>;
  private localStorageDebounceTimers: Record<string, ReturnType<typeof setTimeout>> = {};
  private storeDataCache: Record<string, any[]> = {};

  constructor() {
    this.dbReadyPromise = this.initDB();
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => this.flushSync());
    }
  }

  public isInitialized(): boolean {
    return isDaymarkInitialized();
  }

  public setInitialized(): void {
    setDaymarkInitialized();
  }

  public getMasterSnapshotSync(): DaymarkMasterSnapshot | null {
    return getMasterSnapshotSync();
  }

  public saveMasterSnapshotSync(snapshot: DaymarkMasterSnapshot): void {
    saveMasterSnapshotSync(snapshot);
  }

  // Flush any pending debounced writes immediately
  public flushSync() {
    for (const [storeName, timer] of Object.entries(this.localStorageDebounceTimers)) {
      clearTimeout(timer);
      const items = this.storeDataCache[storeName];
      if (items) {
        try {
          localStorage.setItem(`daymark_${storeName}`, JSON.stringify(items));
        } catch (e) {
          console.warn('LocalStorage flush error:', e);
        }
      }
    }
    this.localStorageDebounceTimers = {};
  }

  private scheduleLocalStorageSync(storeName: string, items: any[]) {
    if (this.localStorageDebounceTimers[storeName]) {
      clearTimeout(this.localStorageDebounceTimers[storeName]);
    }
    this.localStorageDebounceTimers[storeName] = setTimeout(() => {
      try {
        localStorage.setItem(`daymark_${storeName}`, JSON.stringify(items));
      } catch (e) {
        console.warn('LocalStorage save error:', e);
      }
    }, 150);
  }

  private initDB(): Promise<void> {
    return new Promise((resolve) => {
      if (typeof indexedDB === 'undefined') {
        resolve();
        return;
      }
      try {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          const stores = [
            'activities',
            'tasks',
            'habits',
            'habitLogs',
            'goals',
            'milestones',
            'projects',
            'ideas',
            'dayNotes',
            'weeklyReviews',
            'preferences',
            'fileHandles',
          ];

          for (const s of stores) {
            if (!db.objectStoreNames.contains(s)) {
              if (s === 'preferences') {
                db.createObjectStore(s, { keyPath: 'key' });
              } else if (s === 'fileHandles') {
                db.createObjectStore(s);
              } else {
                db.createObjectStore(s, { keyPath: 'id' });
              }
            }
          }
        };

        request.onsuccess = () => {
          this.db = request.result;
          resolve();
        };

        request.onerror = () => {
          console.warn('IndexedDB failed to open, falling back to localStorage');
          resolve();
        };
      } catch (err) {
        console.warn('IndexedDB initialization exception, fallback to localStorage', err);
        resolve();
      }
    });
  }

  private async ensureDB() {
    await this.dbReadyPromise;
  }

  // Generic helpers with memory caching and debounced local storage sync
  private async getAllFromStore<T>(storeName: string): Promise<T[]> {
    await this.ensureDB();
    if (!this.db) {
      if (this.storeDataCache[storeName]) return this.storeDataCache[storeName] as T[];
      const data = localStorage.getItem(`daymark_${storeName}`);
      const parsed = data ? JSON.parse(data) : [];
      this.storeDataCache[storeName] = parsed;
      return parsed;
    }

    return new Promise((resolve) => {
      try {
        const tx = this.db!.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.getAll();
        req.onsuccess = () => {
          const res = req.result as T[];
          this.storeDataCache[storeName] = res;
          resolve(res);
        };
        req.onerror = () => {
          const data = localStorage.getItem(`daymark_${storeName}`);
          const parsed = data ? JSON.parse(data) : [];
          this.storeDataCache[storeName] = parsed;
          resolve(parsed);
        };
      } catch {
        const data = localStorage.getItem(`daymark_${storeName}`);
        const parsed = data ? JSON.parse(data) : [];
        this.storeDataCache[storeName] = parsed;
        resolve(parsed);
      }
    });
  }

  private async putInStore<T extends { id?: string; key?: string }>(storeName: string, item: T): Promise<void> {
    setDaymarkInitialized();
    await this.ensureDB();
    if (!this.storeDataCache[storeName]) {
      this.storeDataCache[storeName] = await this.getAllFromStore<T>(storeName);
    }
    const currentList = this.storeDataCache[storeName];
    const key = (item as any).id ?? (item as any).key;
    const index = currentList.findIndex((i: any) => (i.id ?? i.key) === key);
    if (index >= 0) {
      currentList[index] = item;
    } else {
      currentList.push(item);
    }
    this.scheduleLocalStorageSync(storeName, currentList);

    if (!this.db) return;

    return new Promise((resolve) => {
      try {
        const tx = this.db!.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        store.put(item);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  private async putManyInStore<T extends { id?: string; key?: string }>(storeName: string, items: T[]): Promise<void> {
    if (!items || items.length === 0) return;
    setDaymarkInitialized();
    await this.ensureDB();
    if (!this.storeDataCache[storeName]) {
      this.storeDataCache[storeName] = await this.getAllFromStore<T>(storeName);
    }
    const currentList = this.storeDataCache[storeName];
    for (const item of items) {
      const key = (item as any).id ?? (item as any).key;
      const index = currentList.findIndex((i: any) => (i.id ?? i.key) === key);
      if (index >= 0) {
        currentList[index] = item;
      } else {
        currentList.push(item);
      }
    }
    this.scheduleLocalStorageSync(storeName, currentList);

    if (!this.db) return;

    return new Promise((resolve) => {
      try {
        const tx = this.db!.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        for (const item of items) {
          store.put(item);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  private async deleteFromStore(storeName: string, id: string): Promise<void> {
    setDaymarkInitialized();
    await this.ensureDB();
    if (!this.storeDataCache[storeName]) {
      this.storeDataCache[storeName] = await this.getAllFromStore<any>(storeName);
    }
    this.storeDataCache[storeName] = this.storeDataCache[storeName].filter(i => (i.id ?? i.key) !== id);
    this.scheduleLocalStorageSync(storeName, this.storeDataCache[storeName]);

    if (!this.db) return;

    return new Promise((resolve) => {
      try {
        const tx = this.db!.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        store.delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  private async clearStore(storeName: string): Promise<void> {
    await this.ensureDB();
    if (this.localStorageDebounceTimers[storeName]) {
      clearTimeout(this.localStorageDebounceTimers[storeName]);
      delete this.localStorageDebounceTimers[storeName];
    }
    delete this.storeDataCache[storeName];
    localStorage.removeItem(`daymark_${storeName}`);
    if (!this.db) return;

    return new Promise((resolve) => {
      try {
        const tx = this.db!.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        store.clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  // --- Activities ---
  async getActivities(): Promise<Activity[]> {
    return this.getAllFromStore<Activity>('activities');
  }

  async saveActivity(activity: Activity): Promise<void> {
    return this.putInStore('activities', activity);
  }

  async saveActivities(activities: Activity[]): Promise<void> {
    return this.putManyInStore('activities', activities);
  }

  async deleteActivity(id: string): Promise<void> {
    return this.deleteFromStore('activities', id);
  }

  // --- Tasks ---
  async getTasks(): Promise<Task[]> {
    return this.getAllFromStore<Task>('tasks');
  }

  async saveTask(task: Task): Promise<void> {
    return this.putInStore('tasks', task);
  }

  async deleteTask(id: string): Promise<void> {
    return this.deleteFromStore('tasks', id);
  }

  // --- Habits ---
  async getHabits(): Promise<Habit[]> {
    return this.getAllFromStore<Habit>('habits');
  }

  async saveHabit(habit: Habit): Promise<void> {
    return this.putInStore('habits', habit);
  }

  async deleteHabit(id: string): Promise<void> {
    return this.deleteFromStore('habits', id);
  }

  // --- Habit Logs ---
  async getHabitLogs(): Promise<HabitLog[]> {
    return this.getAllFromStore<HabitLog>('habitLogs');
  }

  async toggleHabitLog(habitId: string, date: string): Promise<boolean> {
    const logId = `${habitId}_${date}`;
    const logs = await this.getHabitLogs();
    const existing = logs.find(l => l.id === logId);

    const newState = existing ? !existing.completed : true;
    await this.putInStore('habitLogs', {
      id: logId,
      habitId,
      date,
      completed: newState,
    });
    return newState;
  }

  // --- Goals ---
  async getGoals(): Promise<Goal[]> {
    return this.getAllFromStore<Goal>('goals');
  }

  async saveGoal(goal: Goal): Promise<void> {
    return this.putInStore('goals', goal);
  }

  async deleteGoal(id: string): Promise<void> {
    return this.deleteFromStore('goals', id);
  }

  // --- Milestones ---
  async getMilestones(): Promise<Milestone[]> {
    return this.getAllFromStore<Milestone>('milestones');
  }

  async saveMilestone(milestone: Milestone): Promise<void> {
    return this.putInStore('milestones', milestone);
  }

  async deleteMilestone(id: string): Promise<void> {
    return this.deleteFromStore('milestones', id);
  }

  // --- Projects ---
  async getProjects(): Promise<Project[]> {
    return this.getAllFromStore<Project>('projects');
  }

  async saveProject(project: Project): Promise<void> {
    return this.putInStore('projects', project);
  }

  async deleteProject(id: string): Promise<void> {
    return this.deleteFromStore('projects', id);
  }

  // --- Ideas ---
  async getIdeas(): Promise<Idea[]> {
    return this.getAllFromStore<Idea>('ideas');
  }

  async saveIdea(idea: Idea): Promise<void> {
    return this.putInStore('ideas', idea);
  }

  async deleteIdea(id: string): Promise<void> {
    return this.deleteFromStore('ideas', id);
  }

  // --- Day Notes ---
  async getDayNotes(): Promise<DayNote[]> {
    const raw = await this.getAllFromStore<any>('dayNotes');
    return raw.map(item => ({
      date: item.id || item.date,
      dayType: item.dayType,
      notes: item.notes,
      highlight: item.highlight,
    }));
  }

  async saveDayNote(note: DayNote): Promise<void> {
    return this.putInStore('dayNotes', { id: note.date, ...note });
  }

  // --- Weekly Reviews ---
  async getWeeklyReviews(): Promise<WeeklyReview[]> {
    const raw = await this.getAllFromStore<any>('weeklyReviews');
    return raw.map(item => ({
      weekStart: item.id || item.weekStart,
      whatWorked: item.whatWorked,
      whatDidntWork: item.whatDidntWork,
      lessonsLearned: item.lessonsLearned,
      nextWeekPriorities: item.nextWeekPriorities || [],
      completedAt: item.completedAt,
    }));
  }

  async saveWeeklyReview(review: WeeklyReview): Promise<void> {
    return this.putInStore('weeklyReviews', { id: review.weekStart, ...review });
  }

  // --- Preferences ---
  async getPreferences(): Promise<UserPreferences> {
    const raw = await this.getAllFromStore<any>('preferences');
    const prefRecord = raw.find((r: any) => r.key === 'user_preferences');
    if (prefRecord) {
      return { ...DEFAULT_PREFERENCES, ...prefRecord.value };
    }
    const local = localStorage.getItem('daymark_preferences_obj');
    if (local) {
      try {
        return { ...DEFAULT_PREFERENCES, ...JSON.parse(local) };
      } catch {}
    }
    return { ...DEFAULT_PREFERENCES };
  }

  async savePreferences(prefs: UserPreferences): Promise<void> {
    localStorage.setItem('daymark_preferences_obj', JSON.stringify(prefs));
    return this.putInStore('preferences', { key: 'user_preferences', value: prefs });
  }

  // --- Backup & Restore ---
  async exportBackup(weekStart?: string): Promise<DaymarkBackup> {
    const [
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
    ] = await Promise.all([
      this.getActivities(),
      this.getTasks(),
      this.getHabits(),
      this.getHabitLogs(),
      this.getGoals(),
      this.getMilestones(),
      this.getProjects(),
      this.getIdeas(),
      this.getDayNotes(),
      this.getWeeklyReviews(),
      this.getPreferences(),
    ]);

    const _aiSystemSpec = buildAISystemSpec(goals, projects, weekStart);

    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      _aiSystemSpec,
      data: {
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
      },
    };
  }

  async restoreBackup(backup: DaymarkBackup, mode: 'merge' | 'replace'): Promise<{ success: boolean; error?: string }> {
    if (!backup || typeof backup !== 'object' || !backup.data) {
      return { success: false, error: 'Invalid backup file format: missing data payload.' };
    }

    try {
      if (mode === 'replace') {
        const stores = [
          'activities',
          'tasks',
          'habits',
          'habitLogs',
          'goals',
          'milestones',
          'projects',
          'ideas',
          'dayNotes',
          'weeklyReviews',
        ];
        for (const s of stores) {
          await this.clearStore(s);
        }
      }

      const { data } = backup;

      if (Array.isArray(data.activities)) {
        for (const item of data.activities) await this.saveActivity(item);
      }
      if (Array.isArray(data.tasks)) {
        for (const item of data.tasks) await this.saveTask(item);
      }
      if (Array.isArray(data.habits)) {
        for (const item of data.habits) await this.saveHabit(item);
      }
      if (Array.isArray(data.habitLogs)) {
        for (const item of data.habitLogs) await this.putInStore('habitLogs', item);
      }
      if (Array.isArray(data.goals)) {
        for (const item of data.goals) await this.saveGoal(item);
      }
      if (Array.isArray(data.milestones)) {
        for (const item of data.milestones) await this.saveMilestone(item);
      }
      if (Array.isArray(data.projects)) {
        for (const item of data.projects) await this.saveProject(item);
      }
      if (Array.isArray(data.ideas)) {
        for (const item of data.ideas) await this.saveIdea(item);
      }
      if (Array.isArray(data.dayNotes)) {
        for (const item of data.dayNotes) await this.saveDayNote(item);
      }
      if (Array.isArray(data.weeklyReviews)) {
        for (const item of data.weeklyReviews) await this.saveWeeklyReview(item);
      }
      if (data.preferences) {
        await this.savePreferences({ ...DEFAULT_PREFERENCES, ...data.preferences });
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to restore records.' };
    }
  }

  // --- Realistic Sample Data Seeding ---
  async seedSampleData(): Promise<void> {
    const today = getTodayDateString();
    const monday = getMondayOfWeek(today);

    // Monday to Sunday dates
    const mon = monday;
    const tue = shiftDate(mon, 1);
    const wed = shiftDate(mon, 2);
    const thu = shiftDate(mon, 3);
    const fri = shiftDate(mon, 4);
    const sat = shiftDate(mon, 5);
    const sun = shiftDate(mon, 6);

    const sampleGoals: Goal[] = [
      {
        id: 'g-1',
        title: 'Master Systems Architecture & First Class Honours',
        description: 'Complete university semester with distinction across distributed systems & AI coursework.',
        category: 'University',
        targetDate: shiftDate(mon, 60),
        progressType: 'milestone',
        notes: 'Target GPA > 3.8; publish term paper draft.',
      },
      {
        id: 'g-2',
        title: 'Launch Daymark Antigravity Workspace',
        description: 'Ship MVP of the personal operating system with local-first persistence.',
        category: 'Business',
        targetDate: shiftDate(mon, 30),
        progressType: 'manual',
        manualProgress: 65,
        notes: 'Tested with weekly review workflow and horizontal timeline.',
      },
      {
        id: 'g-3',
        title: 'Half Marathon Preparedness',
        description: 'Build weekly running volume to 35km and maintain strength routine.',
        category: 'Health',
        targetDate: shiftDate(mon, 90),
        progressType: 'numeric',
        targetValue: 35,
        currentValue: 24,
        unit: 'km/week',
      },
    ];

    const sampleMilestones: Milestone[] = [
      { id: 'm-1', goalId: 'g-1', title: 'Submit Distributed Systems Lab 3', dueDate: fri, completed: true },
      { id: 'm-2', goalId: 'g-1', title: 'Prepare Midterm Exam Study Cards', dueDate: shiftDate(mon, 12), completed: false },
      { id: 'm-3', goalId: 'g-2', title: 'Refine Horizontal Timeline Multi-Lane Rendering', dueDate: wed, completed: true },
      { id: 'm-4', goalId: 'g-2', title: 'Complete JSON Backup & Restore Engine', dueDate: thu, completed: true },
      { id: 'm-5', goalId: 'g-3', title: 'Complete 12km Zone-2 Long Run', dueDate: sat, completed: false },
    ];

    const sampleProjects: Project[] = [
      {
        id: 'p-1',
        title: 'Distributed Systems Coursework',
        description: 'University module coursework and lab assignments.',
        status: 'active',
        targetDate: shiftDate(mon, 45),
        goalId: 'g-1',
      },
      {
        id: 'p-2',
        title: 'Daymark Local-First App',
        description: 'Design and engineering for the personal planning tool.',
        status: 'active',
        targetDate: shiftDate(mon, 30),
        goalId: 'g-2',
      },
    ];

    const sampleActivities: Activity[] = [
      // Monday
      {
        id: 'a-mon-1',
        title: 'Morning Prayer & Scripture Reading',
        date: mon,
        startTime: '07:30',
        endTime: '08:15',
        category: 'Faith',
        completed: true,
        plannedDurationMinutes: 45,
        actualDurationMinutes: 45,
        isStandingRoutine: true,
        stickerShape: 'blob-wave',
        stickerColor: 'lavender',
        stickerIcon: 'sparkle',
      },
      {
        id: 'a-mon-2',
        title: 'CS 402: Distributed Systems Lecture',
        description: 'Consensus protocols & Raft algorithm walkthrough.',
        date: mon,
        startTime: '09:00',
        endTime: '11:00',
        category: 'University',
        completed: true,
        plannedDurationMinutes: 120,
        actualDurationMinutes: 120,
        projectId: 'p-1',
      },
      {
        id: 'a-mon-3',
        title: 'Library Deep Study & Problem Set',
        date: mon,
        startTime: '13:00',
        endTime: '15:30',
        category: 'University',
        completed: true,
        plannedDurationMinutes: 150,
        actualDurationMinutes: 160,
        projectId: 'p-1',
      },
      {
        id: 'a-mon-4',
        title: 'Campus Bookstore Shift',
        description: 'Student worker afternoon floor shift.',
        date: mon,
        startTime: '16:00',
        endTime: '19:30',
        category: 'Shift',
        completed: true,
        plannedDurationMinutes: 210,
        actualDurationMinutes: 210,
      },

      // Tuesday
      {
        id: 'a-tue-1',
        title: 'Interval Running & Core Training',
        date: tue,
        startTime: '07:15',
        endTime: '08:30',
        category: 'Health',
        completed: true,
        plannedDurationMinutes: 75,
        actualDurationMinutes: 75,
        goalId: 'g-3',
      },
      {
        id: 'a-tue-2',
        title: 'Mathematics Seminar: Graph Theory',
        date: tue,
        startTime: '10:00',
        endTime: '12:00',
        category: 'University',
        completed: true,
        plannedDurationMinutes: 120,
        actualDurationMinutes: 115,
      },
      {
        id: 'a-tue-3',
        title: 'Daymark: Timeline Layout Implementation',
        description: 'Build robust multi-lane collision avoidance.',
        date: tue,
        startTime: '14:00',
        endTime: '17:00',
        category: 'Business',
        completed: true,
        plannedDurationMinutes: 180,
        actualDurationMinutes: 180,
        projectId: 'p-2',
      },

      // Wednesday
      {
        id: 'a-wed-1',
        title: 'Distributed Systems Lab Session',
        date: wed,
        startTime: '09:30',
        endTime: '12:30',
        category: 'University',
        completed: true,
        plannedDurationMinutes: 180,
        actualDurationMinutes: 180,
        projectId: 'p-1',
      },
      {
        id: 'a-wed-2',
        title: 'Supermarket Shift (Inventory)',
        date: wed,
        startTime: '14:00',
        endTime: '18:00',
        category: 'Shift',
        completed: true,
        plannedDurationMinutes: 240,
        actualDurationMinutes: 240,
      },
      {
        id: 'a-wed-3',
        title: 'Evening Fellowship & Study Group',
        date: wed,
        startTime: '19:00',
        endTime: '20:30',
        category: 'Faith',
        completed: true,
        plannedDurationMinutes: 90,
      },

      // Thursday
      {
        id: 'a-thu-1',
        title: 'Morning Zone-2 Run (6km)',
        date: thu,
        startTime: '07:30',
        endTime: '08:30',
        category: 'Health',
        completed: true,
        plannedDurationMinutes: 60,
        actualDurationMinutes: 55,
      },
      {
        id: 'a-thu-2',
        title: 'Advanced Operating Systems Lecture',
        date: thu,
        startTime: '09:30',
        endTime: '11:30',
        category: 'University',
        completed: false,
        plannedDurationMinutes: 120,
      },
      {
        id: 'a-thu-3',
        title: 'Product Sprint: Backup & Restore Engine',
        date: thu,
        startTime: '13:30',
        endTime: '16:45',
        category: 'Business',
        completed: false,
        plannedDurationMinutes: 195,
        projectId: 'p-2',
      },

      // Friday
      {
        id: 'a-fri-1',
        title: 'CS 402 Lab Assignment Submission & Review',
        date: fri,
        startTime: '10:00',
        endTime: '11:45',
        category: 'University',
        completed: false,
        plannedDurationMinutes: 105,
        projectId: 'p-1',
        isUrgent: true,
        stickerShape: 'starburst',
        stickerColor: 'coral',
        stickerIcon: 'flame',
      },
      {
        id: 'a-fri-2',
        title: 'Afternoon Retail Shift',
        date: fri,
        startTime: '13:00',
        endTime: '17:30',
        category: 'Shift',
        completed: false,
        plannedDurationMinutes: 270,
      },
      {
        id: 'a-fri-3',
        title: 'Weekly Budget & Expense Audit',
        date: fri,
        startTime: '19:00',
        endTime: '20:00',
        category: 'Personal',
        completed: false,
        plannedDurationMinutes: 60,
      },

      // Saturday
      {
        id: 'a-sat-1',
        title: 'Long Trail Run (12km)',
        date: sat,
        startTime: '08:00',
        endTime: '09:45',
        category: 'Health',
        completed: false,
        plannedDurationMinutes: 105,
        goalId: 'g-3',
      },
      {
        id: 'a-sat-2',
        title: 'Daymark Feature Polish & Offline Testing',
        date: sat,
        startTime: '11:00',
        endTime: '15:00',
        category: 'Business',
        completed: false,
        plannedDurationMinutes: 240,
        projectId: 'p-2',
      },

      // Sunday
      {
        id: 'a-sun-1',
        title: 'Sunday Worship Service & Community',
        date: sun,
        startTime: '09:30',
        endTime: '12:00',
        category: 'Faith',
        completed: false,
        plannedDurationMinutes: 150,
      },
      {
        id: 'a-sun-2',
        title: 'Family Dinner & Rest',
        date: sun,
        startTime: '14:00',
        endTime: '16:30',
        category: 'Personal',
        completed: false,
        plannedDurationMinutes: 150,
      },
      {
        id: 'a-sun-3',
        title: 'Daymark Weekly Review & Next Week Planning',
        date: sun,
        startTime: '18:30',
        endTime: '19:45',
        category: 'Personal',
        completed: false,
        plannedDurationMinutes: 75,
      },
    ];

    const sampleTasks: Task[] = [
      {
        id: 't-1',
        title: 'Review Raft consensus paper (Ongaro & Ousterhout)',
        details: 'Annotate sections 5 and 6 on leader election and log replication.',
        priority: 'high',
        category: 'University',
        status: 'done',
        dueDate: mon,
        scheduledDate: mon,
        estimatedDurationMinutes: 60,
        subtasks: [
          { id: 'st-1', title: 'Read leader election invariants', completed: true },
          { id: 'st-2', title: 'Write 2-paragraph summary', completed: true },
        ],
        projectId: 'p-1',
        createdAt: mon,
        completedAt: mon,
      },
      {
        id: 't-2',
        title: 'Submit shift timesheet to bookstore payroll',
        priority: 'medium',
        category: 'Work',
        status: 'done',
        dueDate: wed,
        subtasks: [],
        createdAt: mon,
        completedAt: wed,
      },
      {
        id: 't-3',
        title: 'Prepare flashcards for Distributed Systems midterm',
        details: 'Cover RPC semantics, Byzantine fault tolerance limits, 2PC vs Paxos.',
        priority: 'high',
        category: 'University',
        status: 'todo',
        dueDate: sat,
        scheduledDate: sat,
        estimatedDurationMinutes: 90,
        subtasks: [
          { id: 'st-3', title: 'Create 25 Anki cards', completed: false },
          { id: 'st-4', title: 'Run first active recall session', completed: false },
        ],
        projectId: 'p-1',
        createdAt: mon,
      },
      {
        id: 't-4',
        title: 'Hydration and carbohydrate plan for Saturday 12km run',
        priority: 'low',
        category: 'Health',
        status: 'in_progress',
        dueDate: fri,
        subtasks: [],
        goalId: 'g-3',
        createdAt: tue,
      },
      {
        id: 't-5',
        title: 'Research IndexedDB quota limits across Safari and Chromium',
        details: 'Ensure Daymark handles quota warnings gracefully.',
        priority: 'medium',
        category: 'Business',
        status: 'todo',
        subtasks: [],
        projectId: 'p-2',
        createdAt: wed,
      },
      {
        id: 't-6',
        title: 'Buy fresh groceries for weekly meal prep',
        priority: 'none',
        category: 'Personal',
        status: 'todo',
        dueDate: sun,
        subtasks: [
          { id: 'st-5', title: 'Oats, berries & Greek yoghurt', completed: false },
          { id: 'st-6', title: 'Chicken breast, brown rice & broccoli', completed: false },
        ],
        createdAt: wed,
      },
    ];

    const sampleHabits: Habit[] = [
      {
        id: 'h-1',
        title: 'Morning Prayer & Reflection',
        category: 'Faith',
        frequency: 'daily',
        target: '20 mins',
        createdAt: mon,
        stickerShape: 'blob-organic',
        stickerColor: 'lavender',
        stickerIcon: 'moon-star',
        themeColor: 'violet',
      },
      {
        id: 'h-2',
        title: 'Cardio / Running Session',
        category: 'Health',
        frequency: 'custom',
        customDays: [2, 4, 6], // Tue, Thu, Sat
        target: '45 mins',
        createdAt: mon,
        stickerShape: 'blob-round',
        stickerColor: 'mint',
        stickerIcon: 'dumbbell',
        themeColor: 'emerald',
      },
      {
        id: 'h-3',
        title: 'Dedicated Deep Study Block (90m+)',
        category: 'University',
        frequency: 'weekdays',
        target: '90 mins focused',
        createdAt: mon,
        stickerShape: 'squircle',
        stickerColor: 'sky',
        stickerIcon: 'book-open',
        themeColor: 'cyan',
      },
      {
        id: 'h-4',
        title: 'Read Non-Fiction / Technical Book',
        category: 'Personal',
        frequency: 'daily',
        target: '20 pages',
        createdAt: mon,
        stickerShape: 'pill',
        stickerColor: 'peach',
        stickerIcon: 'feather',
        themeColor: 'peach',
      },
      {
        id: 'h-5',
        title: 'Daymark Code & Architecture Sprint',
        category: 'Business',
        frequency: 'weekdays',
        target: '1 committed improvement',
        createdAt: mon,
        stickerShape: 'blob-wave',
        stickerColor: 'mint',
        stickerIcon: 'rocket',
        themeColor: 'indigo',
      },
    ];

    const sampleHabitLogs: HabitLog[] = [
      { id: `h-1_${mon}`, habitId: 'h-1', date: mon, completed: true },
      { id: `h-1_${tue}`, habitId: 'h-1', date: tue, completed: true },
      { id: `h-1_${wed}`, habitId: 'h-1', date: wed, completed: true },
      { id: `h-2_${tue}`, habitId: 'h-2', date: tue, completed: true },
      { id: `h-2_${thu}`, habitId: 'h-2', date: thu, completed: true },
      { id: `h-3_${mon}`, habitId: 'h-3', date: mon, completed: true },
      { id: `h-3_${tue}`, habitId: 'h-3', date: tue, completed: true },
      { id: `h-3_${wed}`, habitId: 'h-3', date: wed, completed: true },
      { id: `h-4_${mon}`, habitId: 'h-4', date: mon, completed: true },
      { id: `h-4_${tue}`, habitId: 'h-4', date: tue, completed: true },
      { id: `h-5_${mon}`, habitId: 'h-5', date: mon, completed: true },
      { id: `h-5_${tue}`, habitId: 'h-5', date: tue, completed: true },
    ];

    const sampleIdeas: Idea[] = [
      {
        id: 'id-1',
        title: 'Why Horizontal Time Beats Vertical Calendars for Real Life',
        archetype: 'content',
        type: 'content',
        category: 'Business',
        status: 'developing',
        stickerShape: 'blob-scalloped',
        stickerColor: 'lavender',
        stickerIcon: 'clapperboard',
        hook: 'Most people plan their day vertically—and that is exactly why they crash by 3pm.',
        referenceLinks: [
          { id: 'l1', title: 'Horizontal UI Principles', url: 'https://daymark.app/design-principles', note: 'Visual rhythm comparison' },
        ],
        scriptCues: [
          { id: 'c1', spokenAudio: 'Standard digital calendars treat humans like machines packed in vertical columns.', visualCue: 'Show cramped 30-min block grid with red overlap alerts' },
          { id: 'c2', spokenAudio: 'Daymark uses horizontal streams—matching how your eyes naturally track time and rest.', visualCue: 'Zoom in on smooth horizontal capsule layout with chunky die-cut vinyl badges' },
        ],
        notes: 'Compare standard 7-column vertical layout vs Daymark horizontal stacked layout. Horizontal rows show cadence across the entire day in natural reading order.',
        tags: ['Design', 'Calendar', 'Content'],
        links: ['https://daymark.app/design-principles'],
        nextAction: 'Record voiceover test for first 3 beats',
        createdAt: mon,
      },
      {
        id: 'id-2',
        title: 'Antifragile Posture: Converting Volatility Into Fuel',
        archetype: 'concept',
        type: 'thought',
        category: 'Personal',
        status: 'ready',
        stickerShape: 'squircle',
        stickerColor: 'butter',
        stickerIcon: 'book-open',
        sourceTitle: 'Antifragile: Things That Gain from Disorder',
        sourceAuthor: 'Nassim Nicholas Taleb',
        sourceContext: 'Prologue & Chapter 1',
        coreQuote: 'Wind extinguishes a candle and energizes fire. You want to be the fire and wish for the wind.',
        reflectionNotes: 'When schedule disruptions occur (e.g. shift overruns, unexpected assignments), treat them not as catastrophic failures of the plan, but as stress-tests that reveal where buffer margins are needed.',
        tags: ['Philosophy', 'Resilience', 'Systems'],
        links: [],
        nextAction: 'Establish 15-minute standing buffer after every bookstore shift',
        createdAt: tue,
      },
      {
        id: 'id-3',
        title: 'Morning Grey Before the Campus Stirs',
        archetype: 'poetry',
        type: 'thought',
        category: 'Faith',
        status: 'captured',
        stickerShape: 'blob-organic',
        stickerColor: 'bubblegum',
        stickerIcon: 'feather',
        poetryMood: 'stillness',
        verseContent: `The morning arrives in quiet grey,
The kettle murmurs on the stone,
Nothing demanded of this hour,
Except to be, and breathe alone.

Before the lecture bells begin,
Before the shift card clicks in place,
A quiet altar carved in time,
A silent measure of steady grace.`,
        emotionalCatalyst: 'Watching dawn light filter through the campus library stained glass at 6:45 AM before anyone arrived.',
        tags: ['Stillness', 'Dawn', 'Poetry'],
        links: [],
        createdAt: wed,
      },
      {
        id: 'id-4',
        title: 'Tactile Student Planner: Local-First Hardware-Look OS',
        archetype: 'business',
        type: 'business',
        category: 'Business',
        status: 'developing',
        stickerShape: 'blob-wave',
        stickerColor: 'mint',
        stickerIcon: 'rocket',
        whatIWinProblem: 'All productivity software feels like corporate accounting software: cold, sterile, subscription-locked, and laggy.',
        whatIWinUpside: 'A local-first OS that feels like physical Japanese stationery and Teenage Engineering tactile hardware creates intense cult loyalty.',
        whatIWinFirstTest: 'Share 60-second video of horizontal timeline interactions and chunky sticker badges on Twitter/Reddit.',
        matrixHeaders: ['Feature', 'Daymark OS', 'Traditional Grid', 'Notion/Obsidian'],
        matrixRows: [
          { rowLabel: 'Time Dimension', values: ['Horizontal Flow', 'Vertical Columns', 'Plain Text Database'] },
          { rowLabel: 'Tactility', values: ['Chunky Die-Cut Stickers', 'Flat Corporate Rectangles', 'Grey Text Blocks'] },
          { rowLabel: 'Data Ownership', values: ['Local-First IndexedDB', 'Cloud Lock-in', 'Local Markdown'] },
        ],
        flowNodes: [
          { id: 'fn-1', label: '1. Prototype Polish', description: '60fps zero-lag scrolling and responsive layout' },
          { id: 'fn-2', label: '2. Student Pilot', description: '10 university students testing weekly schedules' },
          { id: 'fn-3', label: '3. Public Release', description: 'Open source offline web app distribution' },
        ],
        tags: ['Strategy', 'LocalFirst', 'Launch'],
        links: [],
        nextAction: 'Record screen demo of idea promotion to timeline',
        createdAt: wed,
      },
    ];

    const sampleDayNotes: DayNote[] = [
      {
        date: mon,
        dayType: 'University & Study',
        notes: 'Raft consensus lecture was crystal clear. Strong study session in the science library.',
        highlight: 'Completed Raft notes before bookstore shift.',
      },
      {
        date: tue,
        dayType: 'Deep Project Work',
        notes: 'Built multi-lane timeline calculation algorithm without any third-party calendar packages.',
        highlight: 'Timeline lanes render smoothly without overlaps.',
      },
      {
        date: wed,
        dayType: 'Work & Shifts',
        notes: 'Inventory count shift went smoothly. Evening fellowship was refreshing.',
      },
      {
        date: sun,
        dayType: 'Rest & Sabbath',
        notes: 'Protected rest day. Time with church community and deliberate weekly reflection.',
      },
    ];

    const sampleReview: WeeklyReview = {
      weekStart: monday,
      whatWorked: 'Morning faith habit and early 07:30 start kept the days structured. Horizontal timeline made shift overlaps visible immediately.',
      whatDidntWork: 'Late evening coding on Tuesday pushed bedtime back. Need to maintain 22:00 wind-down boundary.',
      lessonsLearned: 'Booking buffer time between campus lectures and work shifts reduces mental friction substantially.',
      nextWeekPriorities: [
        'Complete and submit Distributed Systems Lab 3',
        'Run 14km long run on Saturday morning',
        'Review Daymark JSON backup and restore verification',
      ],
      completedAt: new Date().toISOString(),
    };

    // Save all to stores
    for (const g of sampleGoals) await this.saveGoal(g);
    for (const m of sampleMilestones) await this.saveMilestone(m);
    for (const p of sampleProjects) await this.saveProject(p);
    for (const a of sampleActivities) await this.saveActivity(a);
    for (const t of sampleTasks) await this.saveTask(t);
    for (const h of sampleHabits) await this.saveHabit(h);
    for (const hl of sampleHabitLogs) await this.putInStore('habitLogs', hl);
    for (const i of sampleIdeas) await this.saveIdea(i);
    for (const dn of sampleDayNotes) await this.saveDayNote(dn);
    await this.saveWeeklyReview(sampleReview);

    const prefs = await this.getPreferences();
    const updatedPrefs = { ...prefs, isSampleDataLoaded: true };
    await this.savePreferences(updatedPrefs);

    saveMasterSnapshotSync({
      version: 1,
      lastSaved: new Date().toISOString(),
      activities: sampleActivities,
      tasks: sampleTasks,
      habits: sampleHabits,
      habitLogs: sampleHabitLogs,
      goals: sampleGoals,
      milestones: sampleMilestones,
      projects: sampleProjects,
      ideas: sampleIdeas,
      dayNotes: sampleDayNotes,
      weeklyReviews: [sampleReview],
      preferences: updatedPrefs,
    });
  }

  async clearSampleData(): Promise<void> {
    setDaymarkInitialized();
    const stores = [
      'activities',
      'tasks',
      'habits',
      'habitLogs',
      'goals',
      'milestones',
      'projects',
      'ideas',
      'dayNotes',
      'weeklyReviews',
    ];
    for (const s of stores) {
      await this.clearStore(s);
    }
    const prefs = await this.getPreferences();
    const updatedPrefs = { ...prefs, isSampleDataLoaded: false };
    await this.savePreferences(updatedPrefs);

    // Synchronously write empty state to master snapshot so no old demo data resurfaces
    saveMasterSnapshotSync({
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
      preferences: updatedPrefs,
    });
  }
}

export const storage = new StorageService();

export async function generateAIPromptWithState(weekStart?: string): Promise<string> {
  const backup = await storage.exportBackup(weekStart);
  const spec = backup._aiSystemSpec!;

  return `# Daymark AI Life Architect Protocol v2.0
You are Daymark's AI Plan Architect. Daymark is a high-craft local-first daily life operating system.
Below is my current schedule, goals, projects, and schema in JSON format.

### YOUR OBJECTIVE:
1. Review my current week schedule (${spec.activeContextSummary.currentWeekStart} to ${spec.activeContextSummary.currentWeekEnd}), goals, and projects.
2. Formulate or update the schedule according to my instructions (e.g., adding study blocks, workout routines, prayer times, work shifts, or project sprints).
3. Connect any new activities or tasks to my active goalId / projectId whenever relevant.
4. Return ONLY valid JSON formatted according to the Daymark schema. Do not wrap in conversational chat outside the JSON block so I can import it cleanly.

### Daymark System Rules & Allowed Values:
- Categories: ${spec.allowedEnums.categories.join(', ')}
- Priorities: ${spec.allowedEnums.priorities.join(', ')}
- Times: 24h format "HH:mm" (e.g. "09:00", "14:30")
- Dates: "YYYY-MM-DD"
- Sticker shapes: ${spec.allowedEnums.stickerShapes.join(', ')}
- Sticker colors: ${spec.allowedEnums.stickerColors.join(', ')}
- Sticker icons: ${spec.allowedEnums.stickerIcons.slice(0, 15).join(', ')}, etc.
- Always ensure plannedDurationMinutes = (endTime - startTime in minutes).

### CURRENT DAYMARK STATE & CONTEXT:
\`\`\`json
${JSON.stringify(backup, null, 2)}
\`\`\`

---
*Now please formulate my schedule based on the following request:*`;
}

export function sanitizeAndValidateAIPlan(
  rawInput: string | any,
  existingData?: DaymarkBackup['data']
): {
  success: boolean;
  data?: DaymarkBackup['data'];
  stats?: {
    activities: number;
    tasks: number;
    habits: number;
    goals: number;
    projects: number;
  };
  error?: string;
} {
  try {
    let parsed: any = rawInput;
    if (typeof rawInput === 'string') {
      let cleaned = rawInput.trim();
      // Remove markdown code fences ```json ... ``` if present
      cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace >= 0 && lastBrace > firstBrace) {
        cleaned = cleaned.substring(firstBrace, lastBrace + 1);
      }
      parsed = JSON.parse(cleaned);
    }

    if (!parsed || typeof parsed !== 'object') {
      return { success: false, error: 'Input is not a valid JSON object.' };
    }

    const payload = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    const today = getTodayDateString();

    // Sanitize Activities
    const sanitizedActivities: Activity[] = [];
    if (Array.isArray(payload.activities)) {
      for (const raw of payload.activities) {
        if (!raw || typeof raw !== 'object') continue;
        const rawDate = typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : today;
        const rawStart = typeof raw.startTime === 'string' && /^\d{1,2}:\d{2}$/.test(raw.startTime)
          ? raw.startTime.padStart(5, '0')
          : '09:00';
        const rawEnd = typeof raw.endTime === 'string' && /^\d{1,2}:\d{2}$/.test(raw.endTime)
          ? raw.endTime.padStart(5, '0')
          : '10:00';

        const startMin = timeToMinutes(rawStart);
        const endMin = timeToMinutes(rawEnd);
        const durationMin = typeof raw.plannedDurationMinutes === 'number' && raw.plannedDurationMinutes > 0
          ? raw.plannedDurationMinutes
          : Math.max(15, endMin - startMin > 0 ? endMin - startMin : 60);

        const category: ActivityCategory = VALID_CATEGORIES.includes(raw.category) ? raw.category : 'Personal';
        const stickerShape: BackingShape = VALID_STICKER_SHAPES.includes(raw.stickerShape) ? raw.stickerShape : 'blob-round';
        const stickerColor = VALID_STICKER_COLORS.includes(raw.stickerColor) ? raw.stickerColor : 'mint';
        const stickerIcon = VALID_STICKER_ICONS.includes(raw.stickerIcon) ? raw.stickerIcon : 'sparkle';

        sanitizedActivities.push({
          id: typeof raw.id === 'string' && raw.id.trim()
            ? raw.id.trim()
            : `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Scheduled Activity',
          description: typeof raw.description === 'string' ? raw.description : undefined,
          date: rawDate,
          startTime: rawStart,
          endTime: rawEnd,
          plannedDurationMinutes: durationMin,
          actualDurationMinutes: typeof raw.actualDurationMinutes === 'number' ? raw.actualDurationMinutes : undefined,
          category,
          completed: Boolean(raw.completed),
          isUrgent: Boolean(raw.isUrgent),
          isStandingRoutine: Boolean(raw.isStandingRoutine),
          goalId: typeof raw.goalId === 'string' && raw.goalId.trim() ? raw.goalId.trim() : undefined,
          projectId: typeof raw.projectId === 'string' && raw.projectId.trim() ? raw.projectId.trim() : undefined,
          taskId: typeof raw.taskId === 'string' && raw.taskId.trim() ? raw.taskId.trim() : undefined,
          stickerShape,
          stickerColor,
          stickerIcon,
        });
      }
    }

    // Sanitize Tasks
    const sanitizedTasks: Task[] = [];
    if (Array.isArray(payload.tasks)) {
      for (const raw of payload.tasks) {
        if (!raw || typeof raw !== 'object') continue;
        const priority: Priority = VALID_PRIORITIES.includes(raw.priority) ? raw.priority : 'medium';
        const status: TaskStatus = VALID_TASK_STATUSES.includes(raw.status) ? raw.status : 'todo';
        const subtasks = Array.isArray(raw.subtasks)
          ? raw.subtasks.map((st: any, idx: number) => ({
              id: typeof st.id === 'string' ? st.id : `sub_${idx}_${Date.now()}`,
              title: typeof st.title === 'string' ? st.title : 'Subtask',
              completed: Boolean(st.completed),
            }))
          : [];

        sanitizedTasks.push({
          id: typeof raw.id === 'string' && raw.id.trim()
            ? raw.id.trim()
            : `tsk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'New Task',
          details: typeof raw.details === 'string' ? raw.details : undefined,
          priority,
          category: typeof raw.category === 'string' ? raw.category : 'General',
          status,
          dueDate: typeof raw.dueDate === 'string' ? raw.dueDate : undefined,
          scheduledDate: typeof raw.scheduledDate === 'string' ? raw.scheduledDate : undefined,
          scheduledTime: typeof raw.scheduledTime === 'string' ? raw.scheduledTime : undefined,
          estimatedDurationMinutes: typeof raw.estimatedDurationMinutes === 'number' ? raw.estimatedDurationMinutes : undefined,
          subtasks,
          notes: typeof raw.notes === 'string' ? raw.notes : undefined,
          goalId: typeof raw.goalId === 'string' ? raw.goalId : undefined,
          projectId: typeof raw.projectId === 'string' ? raw.projectId : undefined,
          createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
          isUrgent: Boolean(raw.isUrgent),
          isStandingRoutine: Boolean(raw.isStandingRoutine),
        });
      }
    }

    // Sanitize Habits
    const sanitizedHabits: Habit[] = [];
    if (Array.isArray(payload.habits)) {
      for (const raw of payload.habits) {
        if (!raw || typeof raw !== 'object') continue;
        sanitizedHabits.push({
          id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `hbt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Habit',
          category: typeof raw.category === 'string' ? raw.category : 'Personal',
          frequency: raw.frequency === 'weekdays' || raw.frequency === 'custom' ? raw.frequency : 'daily',
          customDays: Array.isArray(raw.customDays) ? raw.customDays : undefined,
          target: typeof raw.target === 'string' ? raw.target : undefined,
          archived: Boolean(raw.archived),
          createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
        });
      }
    }

    // Sanitize Goals
    const sanitizedGoals: Goal[] = [];
    if (Array.isArray(payload.goals)) {
      for (const raw of payload.goals) {
        if (!raw || typeof raw !== 'object') continue;
        sanitizedGoals.push({
          id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `goal_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Goal',
          description: typeof raw.description === 'string' ? raw.description : undefined,
          category: typeof raw.category === 'string' ? raw.category : 'Personal',
          targetDate: typeof raw.targetDate === 'string' ? raw.targetDate : undefined,
          progressType: raw.progressType === 'numeric' || raw.progressType === 'manual' ? raw.progressType : 'milestone',
          manualProgress: typeof raw.manualProgress === 'number' ? raw.manualProgress : 0,
        });
      }
    }

    // Sanitize Projects
    const sanitizedProjects: Project[] = [];
    if (Array.isArray(payload.projects)) {
      for (const raw of payload.projects) {
        if (!raw || typeof raw !== 'object') continue;
        sanitizedProjects.push({
          id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `proj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Project',
          description: typeof raw.description === 'string' ? raw.description : undefined,
          status: raw.status === 'paused' || raw.status === 'completed' ? raw.status : 'active',
          targetDate: typeof raw.targetDate === 'string' ? raw.targetDate : undefined,
          goalId: typeof raw.goalId === 'string' ? raw.goalId : undefined,
        });
      }
    }

    const finalData: DaymarkBackup['data'] = {
      activities: sanitizedActivities.length > 0 || !existingData ? sanitizedActivities : existingData.activities,
      tasks: sanitizedTasks.length > 0 || !existingData ? sanitizedTasks : existingData.tasks,
      habits: sanitizedHabits.length > 0 || !existingData ? sanitizedHabits : existingData.habits,
      habitLogs: Array.isArray(payload.habitLogs) ? payload.habitLogs : (existingData?.habitLogs || []),
      goals: sanitizedGoals.length > 0 || !existingData ? sanitizedGoals : existingData.goals,
      milestones: Array.isArray(payload.milestones) ? payload.milestones : (existingData?.milestones || []),
      projects: sanitizedProjects.length > 0 || !existingData ? sanitizedProjects : existingData.projects,
      ideas: Array.isArray(payload.ideas) ? payload.ideas : (existingData?.ideas || []),
      dayNotes: Array.isArray(payload.dayNotes) ? payload.dayNotes : (existingData?.dayNotes || []),
      weeklyReviews: Array.isArray(payload.weeklyReviews) ? payload.weeklyReviews : (existingData?.weeklyReviews || []),
      preferences: payload.preferences && typeof payload.preferences === 'object'
        ? { ...DEFAULT_PREFERENCES, ...payload.preferences }
        : (existingData?.preferences || DEFAULT_PREFERENCES),
    };

    return {
      success: true,
      data: finalData,
      stats: {
        activities: sanitizedActivities.length,
        tasks: sanitizedTasks.length,
        habits: sanitizedHabits.length,
        goals: sanitizedGoals.length,
        projects: sanitizedProjects.length,
      },
    };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to parse AI JSON.' };
  }
}
