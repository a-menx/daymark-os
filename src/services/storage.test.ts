import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildAISystemSpec,
  DEFAULT_PREFERENCES,
  getMasterSnapshotSync,
  MASTER_STATE_KEY,
  sanitizeAndValidateAIPlan,
  saveMasterSnapshotSync,
  storage,
} from './storage';
import { DaymarkBackup } from '../types';

describe('storage — AI Architect JSON protocol', () => {
  it('strips markdown fences and sanitizes activities, tasks, habits, goals, and projects', () => {
    const aiResponse = `Here is your updated plan:
\`\`\`json
{
  "data": {
    "activities": [
      {
        "title": "Deep Work",
        "date": "2026-11-05",
        "startTime": "9:00",
        "endTime": "10:30",
        "category": "InvalidCategory",
        "stickerShape": "not-a-shape",
        "stickerColor": "unknown-color",
        "stickerIcon": "unknown-icon"
      }
    ],
    "tasks": [
      {
        "title": "Write tests",
        "priority": "critical",
        "status": "unknown",
        "subtasks": [{ "title": "Add unit tests", "completed": 1 }]
      }
    ],
    "habits": [{ "title": "Read 20 pages", "frequency": "weekdays" }],
    "goals": [{ "title": "Ship v1", "progressType": "manual", "manualProgress": 50 }],
    "projects": [{ "title": "Daymark", "status": "active" }]
  }
}
\`\`\``;

    const result = sanitizeAndValidateAIPlan(aiResponse);
    expect(result.success).toBe(true);
    expect(result.stats).toEqual({
      activities: 1,
      tasks: 1,
      habits: 1,
      goals: 1,
      projects: 1,
    });

    const act = result.data!.activities[0];
    expect(act.startTime).toBe('09:00');
    expect(act.endTime).toBe('10:30');
    expect(act.plannedDurationMinutes).toBe(90);
    expect(act.category).toBe('Personal');
    expect(act.stickerShape).toBe('blob-round');
    expect(act.stickerColor).toBe('mint');
    expect(act.stickerIcon).toBe('sparkle');

    const task = result.data!.tasks[0];
    expect(task.priority).toBe('medium');
    expect(task.status).toBe('todo');
    expect(task.subtasks[0].completed).toBe(true);
  });

  it('rejects invalid JSON input gracefully', () => {
    const invalid = sanitizeAndValidateAIPlan('not json at all');
    expect(invalid.success).toBe(false);
    expect(invalid.error).toBeTruthy();
  });

  it('builds AI system spec with only active projects and non-archived goals', () => {
    const spec = buildAISystemSpec(
      [
        { id: 'g1', title: 'Active Goal', category: 'Work', progressType: 'manual' },
        { id: 'g2', title: 'Old Goal', category: 'Work', progressType: 'manual', archived: true },
      ],
      [
        { id: 'p1', title: 'Active Project', status: 'active', goalId: 'g1' },
        { id: 'p2', title: 'Paused Project', status: 'paused', goalId: 'g1' },
      ],
      '2026-11-02'
    );

    expect(spec.activeContextSummary.currentWeekStart).toBe('2026-11-02');
    expect(spec.activeContextSummary.currentWeekEnd).toBe('2026-11-08');
    expect(spec.activeContextSummary.activeGoals).toEqual([
      { id: 'g1', title: 'Active Goal', category: 'Work' },
    ]);
    expect(spec.activeContextSummary.activeProjects).toEqual([
      { id: 'p1', title: 'Active Project', status: 'active', goalId: 'g1' },
    ]);
  });
});

describe('storage — backup, restore, and snapshot persistence', () => {
  beforeEach(async () => {
    localStorage.clear();
    await storage.clearSampleData();
  });

  it('rejects malformed backups', async () => {
    const res = await storage.restoreBackup({} as DaymarkBackup, 'replace');
    expect(res.success).toBe(false);
    expect(res.error).toContain('Invalid backup');
  });

  it('restores backups in replace and merge modes and exports valid backup payloads', async () => {
    const initialBackup: DaymarkBackup = {
      version: 1,
      exportedAt: '2026-11-02T08:00:00.000Z',
      data: {
        activities: [
          {
            id: 'a1',
            title: 'Morning Walk',
            date: '2026-11-02',
            startTime: '07:00',
            endTime: '07:45',
            category: 'Health',
            completed: false,
            plannedDurationMinutes: 45,
          },
        ],
        tasks: [
          {
            id: 't1',
            title: 'Initial Task',
            priority: 'high',
            category: 'Work',
            status: 'todo',
            subtasks: [],
            createdAt: '2026-11-02T08:00:00.000Z',
          },
        ],
        habits: [],
        habitLogs: [],
        goals: [],
        milestones: [],
        projects: [],
        ideas: [],
        dayNotes: [],
        weeklyReviews: [],
        preferences: DEFAULT_PREFERENCES,
      },
    };

    const replaceRes = await storage.restoreBackup(initialBackup, 'replace');
    expect(replaceRes.success).toBe(true);

    const mergeBackup: DaymarkBackup = {
      ...initialBackup,
      data: {
        ...initialBackup.data,
        activities: [],
        tasks: [
          {
            id: 't2',
            title: 'Merged Task',
            priority: 'low',
            category: 'Personal',
            status: 'done',
            subtasks: [],
            createdAt: '2026-11-02T09:00:00.000Z',
          },
        ],
      },
    };

    const mergeRes = await storage.restoreBackup(mergeBackup, 'merge');
    expect(mergeRes.success).toBe(true);

    const exported = await storage.exportBackup('2026-11-02');
    expect(exported.data.activities).toHaveLength(1);
    expect(exported.data.tasks.map((t) => t.id).sort()).toEqual(['t1', 't2']);
    expect(exported._aiSystemSpec?.activeContextSummary.currentWeekStart).toBe('2026-11-02');
  });

  it('writes and reads master snapshot synchronously from localStorage', () => {
    saveMasterSnapshotSync({
      version: 1,
      lastSaved: '2026-11-02T10:00:00.000Z',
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
      preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' },
    });

    expect(localStorage.getItem(MASTER_STATE_KEY)).toBeTruthy();
    const snapshot = getMasterSnapshotSync();
    expect(snapshot?.preferences.theme).toBe('dark');
  });
});
