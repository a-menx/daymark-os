export type ActivityCategory =
  | 'University'
  | 'Work'
  | 'Shift'
  | 'Health'
  | 'Faith'
  | 'Business'
  | 'Personal'
  | 'Other';

export type BackingShape = 'blob-round' | 'blob-organic' | 'blob-tall' | 'blob-scalloped' | 'blob-wave' | 'squircle' | 'pill' | 'starburst';

export interface Activity {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm (24h)
  endTime: string; // HH:mm (24h)
  category: ActivityCategory;
  color?: string;
  completed: boolean;
  notes?: string;
  plannedDurationMinutes: number;
  actualDurationMinutes?: number;
  taskId?: string;
  goalId?: string;
  projectId?: string;
  cancelled?: boolean;
  isUrgent?: boolean;
  isStandingRoutine?: boolean;
  excludedDates?: string[]; // Dates (YYYY-MM-DD) where this standing routine is skipped for one week
  completedDates?: string[]; // Specific dates (YYYY-MM-DD) where this recurring routine was marked completed
  stickerShape?: BackingShape;
  stickerColor?: string;
  stickerIcon?: string;
  stickerAccentColor?: string;
}

export type Priority = 'none' | 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'cancelled';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  details?: string;
  priority: Priority;
  category: string;
  status: TaskStatus;
  dueDate?: string; // YYYY-MM-DD
  scheduledDate?: string; // YYYY-MM-DD
  scheduledTime?: string; // HH:mm
  estimatedDurationMinutes?: number;
  subtasks: Subtask[];
  notes?: string;
  goalId?: string;
  projectId?: string;
  createdAt: string;
  completedAt?: string;
  isUrgent?: boolean;
  isStandingRoutine?: boolean;
  stickerShape?: BackingShape;
  stickerColor?: string;
  stickerIcon?: string;
  stickerAccentColor?: string;
}

export type HabitThemeColor = 'emerald' | 'cyan' | 'violet' | 'rose' | 'indigo' | 'peach';

export interface Habit {
  id: string;
  title: string;
  category: string;
  frequency: 'daily' | 'weekdays' | 'custom';
  customDays?: number[]; // 0 for Sun, 1 for Mon, ... 6 for Sat
  target?: string;
  archived?: boolean;
  createdAt: string;
  stickerShape?: BackingShape;
  stickerColor?: string;
  stickerIcon?: string;
  stickerAccentColor?: string;
  themeColor?: HabitThemeColor;
}

export interface HabitLog {
  id: string; // habitId_date
  habitId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  notes?: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  category: string;
  targetDate?: string;
  progressType: 'milestone' | 'numeric' | 'manual';
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  manualProgress?: number; // 0-100
  notes?: string;
  archived?: boolean;
  stickerShape?: BackingShape;
  stickerColor?: string;
  stickerIcon?: string;
  stickerAccentColor?: string;
}

export interface Milestone {
  id: string;
  goalId: string;
  title: string;
  dueDate?: string;
  completed: boolean;
}

export interface ProjectResourceLink {
  id: string;
  title: string;
  url: string;
}

export interface Project {
  id: string;
  title: string;
  description?: string;
  status: 'active' | 'paused' | 'completed';
  targetDate?: string;
  goalId?: string;
  deadline?: string; // YYYY-MM-DD
  stickerShape?: BackingShape;
  stickerColor?: string;
  stickerIcon?: string;
  stickerAccentColor?: string;
  scratchpadNotes?: string;
  resourceLinks?: ProjectResourceLink[];
}


export type IdeaType = 'content' | 'script' | 'business' | 'product' | 'research' | 'thought';
export type IdeaArchetype = 'content' | 'concept' | 'poetry' | 'business';
export type IdeaStage = 'captured' | 'developing' | 'ready' | 'archived';
export type IdeaStatus = IdeaStage;

export type PoetryMood = 'stillness' | 'fire' | 'melancholy' | 'gratitude' | 'wonder' | 'nostalgia';

export interface IdeaReferenceLink {
  id: string;
  title: string;
  url: string;
  note?: string;
}

export interface ContentScriptRow {
  id: string;
  spokenAudio: string;
  visualCue: string;
}

export interface BusinessMatrixCell {
  rowLabel: string;
  values: string[];
}

export interface FlowNode {
  id: string;
  label: string;
  description?: string;
  nextId?: string;
}

export type IdeaModularBlockType = 'text' | 'quote' | 'table' | 'flow' | 'links' | 'checklist';

export interface IdeaChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface IdeaModularBlock {
  id: string;
  type: IdeaModularBlockType;
  title?: string;
  content?: string;
  items?: IdeaChecklistItem[];
  links?: IdeaReferenceLink[];
  quoteSource?: string;
  headers?: string[];
  rows?: BusinessMatrixCell[];
  flowNodes?: FlowNode[];
  data?: any;
}

export interface Idea {
  id: string;
  title: string;
  type?: IdeaType;
  archetype?: IdeaArchetype;
  category: string;
  status: IdeaStage;
  notes?: string;
  tags: string[];
  links: string[];
  nextAction?: string;
  projectId?: string;
  goalId?: string;
  createdAt: string;
  updatedAt?: string;

  // Chunky Sticker Badge Customization
  stickerShape?: BackingShape;
  stickerColor?: string;
  stickerIcon?: string;
  stickerAccentColor?: string;

  // Archetype 1: Content Creation
  hook?: string;
  referenceLinks?: IdeaReferenceLink[];
  scriptCues?: ContentScriptRow[];

  // Archetype 2: Deep Concept & Book Insight
  sourceTitle?: string;
  sourceAuthor?: string;
  sourceContext?: string; // Chapter, page, podcast timestamp
  coreQuote?: string;
  reflectionNotes?: string;

  // Archetype 3: Poetry & Atmospheric Expression
  poetryMood?: PoetryMood;
  verseContent?: string;
  emotionalCatalyst?: string;

  // Archetype 4: Business & Strategic Venture
  whatIWinProblem?: string;
  whatIWinUpside?: string;
  whatIWinFirstTest?: string;
  matrixHeaders?: string[];
  matrixRows?: BusinessMatrixCell[];
  flowNodes?: FlowNode[];

  // Modular Custom Blocks
  modularBlocks?: IdeaModularBlock[];
}

export interface DayNote {
  date: string; // YYYY-MM-DD
  dayType?: string; // e.g. "University", "Work Shift", "Deep Study", "Rest"
  notes?: string;
  highlight?: string;
}

export type WeekVibeKey = 'momentum' | 'cadence' | 'grind' | 'reset';

export interface WeeklyReview {
  weekStart: string; // YYYY-MM-DD of Monday
  vibe?: WeekVibeKey;
  whatWorked?: string;
  whatDidntWork?: string;
  lessonsLearned?: string;
  nextWeekPriorities: string[];
  completedAt?: string;
}

export type WallpaperPreset = 'desert' | 'forest' | 'concrete' | 'cosmos' | 'architectural';

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  showScenicHeader: boolean;
  startHour: number; // default 7 (07:00)
  endHour: number; // default 22 (22:00)
  defaultDayTypes: string[];
  isSampleDataLoaded: boolean;
  wallpaper?: WallpaperPreset;
}

export interface DaymarkAISystemSpec {
  version: string;
  purpose: string;
  allowedEnums: {
    categories: ActivityCategory[];
    priorities: Priority[];
    taskStatuses: TaskStatus[];
    stickerShapes: BackingShape[];
    stickerColors: string[];
    stickerIcons: string[];
    timeFormat: string;
    dateFormat: string;
  };
  activeContextSummary: {
    currentWeekStart: string;
    currentWeekEnd: string;
    today: string;
    activeGoals: { id: string; title: string; category: string }[];
    activeProjects: { id: string; title: string; status: string; goalId?: string }[];
  };
  instructionsForAI: string;
}

export interface DaymarkBackup {
  version: number;
  exportedAt: string;
  _aiSystemSpec?: DaymarkAISystemSpec;
  data: {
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
