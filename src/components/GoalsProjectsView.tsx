import React, { useState, useEffect, useMemo } from 'react';
import { useDaymark } from '../context/DaymarkContext';
import { Goal, Milestone, Project, ProjectResourceLink, Task } from '../types';
import { formatDayHeader, formatDuration, getTodayDateString } from '../utils/dateUtils';
import { ChunkySticker } from './ChunkySticker';
import { StickerCustomizerPanel } from './StickerCustomizerPanel';
import { GlassDatePicker } from './GlassDatePicker';
import { getRecommendedSticker } from '../utils/stickerEngine';
import {
  Compass,
  Plus,
  CheckCircle2,
  Circle,
  FolderKanban,
  Flag,
  Trash2,
  TrendingUp,
  Sliders,
  Calendar,
  Clock,
  Link as LinkIcon,
  ExternalLink,
  Flame,
  FileText,
  Lightbulb,
  Check,
  CalendarPlus,
  ArrowRight,
  Folder,
  Layers,
  Sparkles,
  ChevronDown,
} from 'lucide-react';

// Helper for Live Deadline Countdown Badge
function getDeadlineStatus(deadlineStr?: string) {
  if (!deadlineStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = deadlineStr.split('-').map(Number);
  if (!y || !m || !d) return null;
  const target = new Date(y, m - 1, d);
  const diffTime = target.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      text: `⚠️ Overdue by ${Math.abs(diffDays)}d`,
      isUrgent: true,
      className: 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold',
    };
  }
  if (diffDays === 0) {
    return {
      text: `🔥 Due Today!`,
      isUrgent: true,
      className: 'bg-rose-600 text-white border border-rose-400 font-extrabold animate-pulse shadow-xs',
    };
  }
  if (diffDays <= 3) {
    return {
      text: `🔥 Due in ${diffDays} day${diffDays === 1 ? '' : 's'}`,
      isUrgent: true,
      className: 'bg-rose-500/25 text-rose-300 border border-rose-500/50 font-bold shadow-xs',
    };
  }
  if (diffDays <= 7) {
    return {
      text: `⚡ ${diffDays} days left`,
      isUrgent: false,
      className: 'bg-amber-500/20 text-amber-300 border border-amber-400/40 font-semibold',
    };
  }
  return {
    text: `⏳ ${diffDays} days left`,
    isUrgent: false,
    className: 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 font-medium',
  };
}

export const GoalsProjectsView: React.FC = () => {
  const {
    goals,
    milestones,
    projects,
    tasks,
    activities,
    ideas,
    saveGoal,
    deleteGoal,
    saveMilestone,
    deleteMilestone,
    saveProject,
    deleteProject,
    saveTask,
    toggleTaskStatus,
    saveIdea,
    openTaskModal,
    openActivityModal,
  } = useDaymark();

  const [activeTab, setActiveTab] = useState<'goals' | 'projects'>('projects');
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showAddProject, setShowAddProject] = useState(false);
  const [editingGoalStickerId, setEditingGoalStickerId] = useState<string | null>(null);
  const [editingProjectStickerId, setEditingProjectStickerId] = useState<string | null>(null);

  // Selected Project for the Split-Screen Dossier
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Goal Form State
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDesc, setGoalDesc] = useState('');
  const [goalCategory, setGoalCategory] = useState('University');
  const [goalTargetDate, setGoalTargetDate] = useState('');
  const [goalProgressType, setGoalProgressType] = useState<Goal['progressType']>('milestone');
  const [goalTargetValue, setGoalTargetValue] = useState<number>(100);
  const [goalUnit, setGoalUnit] = useState('');

  // Milestone quick add
  const [addingMilestoneGoalId, setAddingMilestoneGoalId] = useState<string | null>(null);
  const [milestoneTitle, setMilestoneTitle] = useState('');

  // Project Form State
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [projectGoalId, setProjectGoalId] = useState('');
  const [projectDeadline, setProjectDeadline] = useState('');

  // Inline Project Task Quick Add State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');

  // Resource Link Form State
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [showAddLink, setShowAddLink] = useState(false);
  // Smoked-Glass Custom Dropdown States
  const [isGoalDropdownOpen, setIsGoalDropdownOpen] = useState(false);
  const [isIdeaDropdownOpen, setIsIdeaDropdownOpen] = useState(false);

  const today = getTodayDateString();

  // Auto-select the active project with nearest deadline, or first project
  useEffect(() => {
    if (projects.length === 0) {
      setSelectedProjectId(null);
      return;
    }
    if (selectedProjectId && projects.some(p => p.id === selectedProjectId)) {
      return;
    }
    const sorted = [...projects].sort((a, b) => {
      if (a.status !== 'active' && b.status === 'active') return 1;
      if (a.status === 'active' && b.status !== 'active') return -1;
      const deadA = a.deadline || a.targetDate || '9999-99-99';
      const deadB = b.deadline || b.targetDate || '9999-99-99';
      return deadA.localeCompare(deadB);
    });
    setSelectedProjectId(sorted[0]?.id || null);
  }, [projects, selectedProjectId]);

  const activeProject = useMemo(() => {
    return projects.find(p => p.id === selectedProjectId) || projects[0] || null;
  }, [projects, selectedProjectId]);

  // Project Tasks
  const activeProjectTasks = useMemo(() => {
    if (!activeProject) return { todo: [], completed: [], all: [] };
    const all = tasks.filter(t => t.projectId === activeProject.id);
    const todo = all.filter(t => t.status !== 'done');
    const completed = all.filter(t => t.status === 'done');
    return { todo, completed, all };
  }, [tasks, activeProject]);

  // Project Time Logged & Scheduled from Activities
  const activeProjectTime = useMemo(() => {
    if (!activeProject) return { plannedMinutes: 0, loggedMinutes: 0 };
    const pActs = activities.filter(a => a.projectId === activeProject.id);
    const planned = pActs.reduce((acc, a) => acc + (a.plannedDurationMinutes || 0), 0);
    const logged = pActs
      .filter(a => a.completed)
      .reduce((acc, a) => acc + (a.actualDurationMinutes || a.plannedDurationMinutes || 0), 0);
    return { plannedMinutes: planned, loggedMinutes: logged };
  }, [activities, activeProject]);

  // Connected Ideas for this project
  const projectIdeas = useMemo(() => {
    if (!activeProject) return [];
    return ideas.filter(i => i.projectId === activeProject.id);
  }, [ideas, activeProject]);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;

    const newGoal: Goal = {
      id: `goal_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: goalTitle.trim(),
      description: goalDesc.trim() || undefined,
      category: goalCategory,
      targetDate: goalTargetDate || undefined,
      progressType: goalProgressType,
      targetValue: goalProgressType === 'numeric' ? Number(goalTargetValue) : undefined,
      currentValue: goalProgressType === 'numeric' ? 0 : undefined,
      unit: goalUnit.trim() || undefined,
      manualProgress: goalProgressType === 'manual' ? 0 : undefined,
    };

    await saveGoal(newGoal);
    setGoalTitle('');
    setGoalDesc('');
    setShowAddGoal(false);
  };

  const handleCreateMilestone = async (goalId: string) => {
    if (!milestoneTitle.trim()) return;
    const newM: Milestone = {
      id: `ms_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      goalId,
      title: milestoneTitle.trim(),
      completed: false,
    };
    await saveMilestone(newM);
    setMilestoneTitle('');
    setAddingMilestoneGoalId(null);
  };

  const toggleMilestone = async (m: Milestone) => {
    await saveMilestone({ ...m, completed: !m.completed });
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectTitle.trim()) return;

    const newP: Project = {
      id: `proj_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: projectTitle.trim(),
      description: projectDesc.trim() || undefined,
      status: 'active',
      goalId: projectGoalId || undefined,
      deadline: projectDeadline || undefined,
      targetDate: projectDeadline || undefined,
      stickerShape: 'squircle',
      stickerColor: 'taro',
      stickerIcon: 'rocket',
      scratchpadNotes: '',
      resourceLinks: [],
    };

    await saveProject(newP);
    setSelectedProjectId(newP.id);
    setProjectTitle('');
    setProjectDesc('');
    setProjectDeadline('');
    setShowAddProject(false);
  };

  const handleAddProjectTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !newTaskTitle.trim()) return;

    const newTask: Task = {
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: newTaskTitle.trim(),
      priority: 'medium',
      category: 'Work',
      status: 'todo',
      projectId: activeProject.id,
      goalId: activeProject.goalId,
      dueDate: newTaskDueDate || undefined,
      subtasks: [],
      createdAt: today,
    };

    await saveTask(newTask);
    setNewTaskTitle('');
    setNewTaskDueDate('');
  };

  const handleAddResourceLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !newLinkTitle.trim() || !newLinkUrl.trim()) return;

    let url = newLinkUrl.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    const newLink: ProjectResourceLink = {
      id: `link_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: newLinkTitle.trim(),
      url,
    };

    const updatedLinks = [...(activeProject.resourceLinks || []), newLink];
    await saveProject({
      ...activeProject,
      resourceLinks: updatedLinks,
    });

    setNewLinkTitle('');
    setNewLinkUrl('');
    setShowAddLink(false);
  };

  const handleDeleteResourceLink = async (linkId: string) => {
    if (!activeProject) return;
    const updatedLinks = (activeProject.resourceLinks || []).filter(l => l.id !== linkId);
    await saveProject({
      ...activeProject,
      resourceLinks: updatedLinks,
    });
  };

  const handleScheduleTaskOnWeek = (task: Task) => {
    if (!activeProject) return;
    openActivityModal({
      title: task.title,
      category: 'Work',
      taskId: task.id,
      projectId: activeProject.id,
      date: task.dueDate || task.scheduledDate || today,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#8C705B]/20 dark:border-white/10 gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1614] dark:text-white">
              Goals & Projects
            </h2>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-400/30 font-bold">
              War Room
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#5C4D42] dark:text-stone-300 mt-1">
            Connecting semester direction with tactile project dossiers, live deadline countdowns, and scheduled execution.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'goals' ? (
            <button
              onClick={() => setShowAddGoal(!showAddGoal)}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#FAF6F2] bg-[#1E1916] hover:bg-[#332B26] border border-[#3A302A] dark:bg-white dark:text-stone-950 dark:hover:bg-stone-100 rounded-xl shadow-md transition-all whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>New Goal</span>
            </button>
          ) : (
            <button
              onClick={() => setShowAddProject(!showAddProject)}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#FAF6F2] bg-[#1E1916] hover:bg-[#332B26] border border-[#3A302A] dark:bg-white dark:text-stone-950 dark:hover:bg-stone-100 rounded-xl shadow-md transition-all whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>New Project Folder</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#EFE7DE] dark:bg-white/[0.04] border border-[#C8B3A0] dark:border-white/10 w-fit backdrop-blur-md">
        <button
          onClick={() => setActiveTab('projects')}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
            activeTab === 'projects'
              ? 'bg-[#1E1916] text-[#FAF6F2] dark:bg-white dark:text-stone-950 shadow-sm'
              : 'text-[#524339] dark:text-stone-300 hover:text-[#181310] dark:hover:text-white'
          }`}
        >
          <FolderKanban className="w-3.5 h-3.5" />
          <span>Active Projects ({projects.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('goals')}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
            activeTab === 'goals'
              ? 'bg-[#1E1916] text-[#FAF6F2] dark:bg-white dark:text-stone-950 shadow-sm'
              : 'text-[#524339] dark:text-stone-300 hover:text-[#181310] dark:hover:text-white'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Strategic Goals ({goals.length})</span>
        </button>
      </div>

      {/* Add Project Modal/Form */}
      {showAddProject && (
        <form
          onSubmit={handleCreateProject}
          className="p-5 rounded-3xl border border-stone-300 dark:border-white/15 bg-white/90 dark:bg-stone-900/90 shadow-xl space-y-4 backdrop-blur-md animate-in fade-in duration-150"
        >
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-white/10 pb-3">
            <h3 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
              <Folder className="w-4 h-4 text-cyan-500" />
              <span>Create New Project Dossier</span>
            </h3>
            <button
              type="button"
              onClick={() => setShowAddProject(false)}
              className="text-xs text-stone-500 hover:text-stone-800 dark:hover:text-white"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-mono uppercase font-bold text-stone-600 dark:text-stone-300 mb-1">
                Project Title *
              </label>
              <input
                type="text"
                value={projectTitle}
                onChange={e => setProjectTitle(e.target.value)}
                placeholder="e.g. Distributed Systems Lab / Capstone Sprint"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-950 text-stone-900 dark:text-white focus:outline-none focus:border-cyan-400"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase font-bold text-stone-600 dark:text-stone-300 mb-1">
                Deadline Date
              </label>
              <GlassDatePicker
                value={projectDeadline}
                onChange={setProjectDeadline}
                placeholder="Select deadline..."
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-mono uppercase font-bold text-stone-600 dark:text-stone-300 mb-1">
                Description / Mission
              </label>
              <input
                type="text"
                value={projectDesc}
                onChange={e => setProjectDesc(e.target.value)}
                placeholder="e.g. Build raft consensus protocol with multi-node test harness"
                className="w-full text-xs px-3.5 py-2 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-950 text-stone-900 dark:text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase font-bold text-stone-600 dark:text-stone-300 mb-1">
                Link to Goal (Optional)
              </label>
              <select
                value={projectGoalId}
                onChange={e => setProjectGoalId(e.target.value)}
                className="w-full text-xs px-3.5 py-2 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-950 text-stone-800 dark:text-stone-200 focus:outline-none font-medium"
              >
                <option value="">None (Independent Project)</option>
                {goals.map(g => (
                  <option key={g.id} value={g.id}>{g.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddProject(false)}
              className="px-4 py-2 text-xs text-stone-500 hover:text-stone-800 dark:hover:text-white rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-stone-950 dark:bg-white dark:text-stone-950 rounded-xl shadow-md hover:opacity-90"
            >
              Create Project Dossier
            </button>
          </div>
        </form>
      )}

      {/* Add Goal Form */}
      {showAddGoal && (
        <form
          onSubmit={handleCreateGoal}
          className="p-5 rounded-3xl border border-stone-300 dark:border-white/15 bg-white/90 dark:bg-stone-900/90 shadow-xl space-y-4 backdrop-blur-md"
        >
          <h3 className="text-sm font-bold text-stone-900 dark:text-white">Create Strategic Goal</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-stone-600 dark:text-stone-300 mb-1">
                Goal Title *
              </label>
              <input
                type="text"
                value={goalTitle}
                onChange={e => setGoalTitle(e.target.value)}
                placeholder="e.g. Master Distributed Systems with Distinction"
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-950 text-stone-900 dark:text-white focus:outline-none focus:border-[#615CFA]"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-600 dark:text-stone-300 mb-1">
                Category
              </label>
              <select
                value={goalCategory}
                onChange={e => setGoalCategory(e.target.value)}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-950 text-stone-800 dark:text-stone-200 font-medium focus:outline-none"
              >
                <option value="University">University</option>
                <option value="Business">Business</option>
                <option value="Health">Health</option>
                <option value="Faith">Faith</option>
                <option value="Personal">Personal</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-stone-600 dark:text-stone-300 mb-1">
                Target Date
              </label>
              <GlassDatePicker
                value={goalTargetDate}
                onChange={setGoalTargetDate}
                placeholder="Select target date..."
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-600 dark:text-stone-300 mb-1">
                Progress Calculation
              </label>
              <select
                value={goalProgressType}
                onChange={e => setGoalProgressType(e.target.value as Goal['progressType'])}
                className="w-full text-xs px-3 py-2 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-950 text-stone-800 dark:text-stone-200 font-medium focus:outline-none"
              >
                <option value="milestone">Derived from Milestones</option>
                <option value="numeric">Numeric Target (e.g. km, hours)</option>
                <option value="manual">Manual Progress %</option>
              </select>
            </div>

            {goalProgressType === 'numeric' && (
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-[11px] font-semibold text-stone-600 dark:text-stone-300 mb-1">Target</label>
                  <input
                    type="number"
                    value={goalTargetValue}
                    onChange={e => setGoalTargetValue(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-950 text-stone-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-[11px] font-semibold text-stone-600 dark:text-stone-300 mb-1">Unit</label>
                  <input
                    type="text"
                    value={goalUnit}
                    onChange={e => setGoalUnit(e.target.value)}
                    placeholder="e.g. km"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-950 text-stone-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddGoal(false)}
              className="px-3.5 py-1.5 text-xs text-stone-500 hover:text-stone-800 dark:hover:text-white rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
            >
              Save Goal
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: ACTIVE PROJECTS - SPLIT-SCREEN PROJECT DOSSIER / WAR ROOM */}
      {activeTab === 'projects' && (
        <div className="space-y-4">
          {projects.length === 0 ? (
            <div className="p-12 text-center rounded-3xl border border-dashed border-stone-300 dark:border-white/15 bg-white/50 dark:bg-white/[0.02] text-xs text-stone-500 space-y-3">
              <FolderKanban className="w-10 h-10 mx-auto text-indigo-400 opacity-60" />
              <p className="font-bold text-base text-stone-900 dark:text-white">No active projects yet</p>
              <p className="max-w-md mx-auto text-stone-600 dark:text-stone-400">
                Create your first project folder to unlock the War Room with action pipelines, live countdowns, notes, and resource vaults.
              </p>
              <button
                onClick={() => setShowAddProject(true)}
                className="px-4 py-2 rounded-xl bg-stone-950 text-white dark:bg-white dark:text-stone-950 text-xs font-bold shadow-md hover:opacity-90"
              >
                + Create First Project Dossier
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT COLUMN (40% WIDTH): NOTCHED TACTILE PROJECT FOLDERS STACK */}
              <div className="lg:col-span-5 space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    <span>PROJECT_FOLDERS ({projects.length})</span>
                  </span>
                  <button
                    onClick={() => setShowAddProject(true)}
                    className="text-xs font-mono font-bold text-cyan-500 dark:text-cyan-300 hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3 stroke-[3]" />
                    <span>NEW_FOLDER</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {projects.map((project, idx) => {
                    const isSelected = activeProject?.id === project.id;
                    const pTasks = tasks.filter(t => t.projectId === project.id);
                    const completedTasks = pTasks.filter(t => t.status === 'done');
                    const progressPercent = pTasks.length > 0
                      ? Math.round((completedTasks.length / pTasks.length) * 100)
                      : 0;

                    const deadlineStatus = getDeadlineStatus(project.deadline || project.targetDate);
                    const linkedGoal = goals.find(g => g.id === project.goalId);

                    const projShape = project.stickerShape || 'squircle';
                    const projColor = project.stickerColor || 'taro';
                    const projIcon = project.stickerIcon || 'rocket';

                    return (
                      <div
                        key={project.id}
                        onClick={() => setSelectedProjectId(project.id)}
                        className={`group relative rounded-3xl border transition-all duration-200 cursor-pointer p-4 sm:p-5 overflow-hidden ${
                          isSelected
                            ? 'bg-[#FAF6F2] dark:bg-[#231f1d]/95 border-2 border-[#9A3412] dark:border-amber-300/40 shadow-lg ring-2 ring-[#9A3412]/20 scale-[1.01]'
                            : 'bg-[#FAF6F2] dark:bg-white/[0.04] border border-[#C8B3A0] dark:border-white/10 hover:border-[#8C705B] dark:hover:bg-white/[0.08] shadow-sm'
                        }`}
                      >
                        {/* Tactile Notched Folder Top Ribbon */}
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-t-md bg-[#3A302A] text-[#FAF6F2] dark:bg-stone-800 dark:text-stone-300">
                              FLDR_{String(idx + 1).padStart(2, '0')}
                            </span>
                            {linkedGoal && (
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-400/30 truncate max-w-[140px]">
                                🎯 {linkedGoal.title}
                              </span>
                            )}
                          </div>

                          {/* Live Deadline Countdown Badge */}
                          {deadlineStatus && (
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${deadlineStatus.className}`}>
                              {deadlineStatus.text}
                            </span>
                          )}
                        </div>

                        {/* Folder Title + Chunky Sticker */}
                        <div className="flex items-start gap-3">
                          <div className="relative group/sticker shrink-0 mt-0.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingProjectStickerId(editingProjectStickerId === project.id ? null : project.id);
                              }}
                              className="focus:outline-none transition-transform hover:scale-110"
                              title="Customize project sticker badge"
                            >
                              <ChunkySticker
                                shape={projShape}
                                colorId={projColor}
                                icon={projIcon}
                                size="sm"
                                tilt={-3}
                              />
                            </button>
                            <span className="absolute -bottom-1 -right-1 p-0.5 bg-stone-900 border border-white/30 rounded-full text-[8px] text-cyan-300 opacity-0 group-hover/sticker:opacity-100 transition-opacity">
                              <Sliders className="w-2 h-2" />
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <h3 className={`font-bold text-sm sm:text-base truncate ${
                                isSelected ? 'text-[#181310] dark:text-white' : 'text-[#181310] dark:text-stone-200'
                              }`}>
                                {project.title}
                              </h3>
                              <ArrowRight className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                                isSelected ? 'translate-x-0.5 text-amber-600 dark:text-amber-300' : 'opacity-0 group-hover:opacity-60'
                              }`} />
                            </div>

                            {project.description && (
                              <p className="text-xs text-[#524339] dark:text-stone-400 line-clamp-1 mt-0.5">
                                {project.description}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Glowing 2-Color Aurora Progress Bar */}
                        <div className="mt-3.5 space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-mono text-[#524339] dark:text-stone-400 font-bold">
                            <span>{completedTasks.length}/{pTasks.length} TASKS DONE</span>
                            <span className="text-[#8C4B23] dark:text-cyan-300 font-black">{progressPercent}%</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-[#EFE7DE] dark:bg-stone-800 overflow-hidden relative">
                            <div
                              className="h-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 transition-all duration-300 shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                        </div>

                        {/* Sticker Customizer Popover */}
                        {editingProjectStickerId === project.id && (
                          <div onClick={e => e.stopPropagation()} className="mt-3">
                            <StickerCustomizerPanel
                              shape={projShape}
                              colorId={projColor}
                              icon={projIcon}
                              mode="popover"
                              onClose={() => setEditingProjectStickerId(null)}
                              onChange={(updates) => {
                                saveProject({
                                  ...project,
                                  stickerShape: updates.shape ?? project.stickerShape,
                                  stickerColor: updates.colorId ?? project.stickerColor,
                                  stickerIcon: updates.icon ?? project.stickerIcon,
                                });
                              }}
                              title={`Badge: ${project.title}`}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT COLUMN (60% WIDTH): THE OPEN PROJECT DOSSIER WORKSPACE */}
              <div className="lg:col-span-7">
                {activeProject ? (
                  <div className="rounded-3xl border border-[#C8B3A0] dark:border-white/15 bg-[#FAF6F2] dark:bg-[#1f1b19]/95 p-5 sm:p-7 shadow-xl space-y-6 backdrop-blur-md">
                    {/* Header: Project Dossier Title, Status, and Delete */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#C8B3A0]/60 dark:border-white/10">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-400/25 text-amber-950 dark:text-amber-300 border border-amber-500/40 uppercase">
                            ACTIVE_DOSSIER
                          </span>
                          {activeProject.status && (
                            <span className="font-mono text-[10px] uppercase font-bold text-[#524339] dark:text-stone-500">
                              STATUS: {activeProject.status}
                            </span>
                          )}
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black text-[#181310] dark:text-white">
                          {activeProject.title}
                        </h2>
                        {activeProject.description && (
                          <p className="text-xs text-[#524339] dark:text-stone-300">
                            {activeProject.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-start">
                        <button
                          onClick={() => deleteProject(activeProject.id)}
                          className="p-2 text-stone-500 hover:text-rose-500 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                          title="Delete this project dossier"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* MODULE 2: TIME INVESTED & DEADLINE HEADER */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#EFE7DE] dark:bg-stone-900/70 border border-[#C8B3A0] dark:border-white/10">
                      {/* Metric 1: Hours Logged vs Scheduled */}
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase text-[#524339] dark:text-stone-400 block flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#8C4B23] dark:text-cyan-400" />
                          <span>TIME INVESTED</span>
                        </span>
                        <div className="mt-1 font-mono font-bold text-sm text-[#181310] dark:text-white">
                          <span>{formatDuration(activeProjectTime.loggedMinutes)}</span>
                          <span className="text-[#524339] dark:text-stone-400 font-normal text-xs ml-1">
                            / {formatDuration(activeProjectTime.plannedMinutes)} plan
                          </span>
                        </div>
                      </div>

                      {/* Metric 2: Interactive Deadline Date Picker */}
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase text-[#524339] dark:text-stone-400 block flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-amber-700 dark:text-amber-400" />
                          <span>PROJECT DEADLINE</span>
                        </span>
                        <div className="mt-1">
                          <GlassDatePicker
                            value={activeProject.deadline || activeProject.targetDate || ''}
                            onChange={(newDate) => {
                              saveProject({
                                ...activeProject,
                                deadline: newDate,
                                targetDate: newDate,
                              });
                            }}
                            placeholder="Set deadline..."
                            className="w-full"
                          />
                        </div>
                      </div>

                      {/* Metric 3: Connected Goal Selector (Smoked-Glass Dropdown Popover) */}
                      <div className="relative">
                        <span className="font-mono text-[10px] font-bold uppercase text-stone-500 dark:text-stone-400 block flex items-center gap-1">
                          <Compass className="w-3 h-3 text-indigo-400" />
                          <span>LINKED GOAL</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsGoalDropdownOpen(!isGoalDropdownOpen)}
                          className="mt-1 w-full text-xs font-mono px-3 py-2 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-900/90 text-stone-800 dark:text-stone-200 flex items-center justify-between gap-1.5 hover:border-cyan-400 transition-colors cursor-pointer"
                        >
                          <span className="truncate">
                            {goals.find(g => g.id === activeProject.goalId)?.title || 'None (Independent)'}
                          </span>
                          <ChevronDown className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </button>

                        {isGoalDropdownOpen && (
                          <div className="absolute top-full left-0 right-0 mt-1 z-50 max-h-56 overflow-y-auto rounded-2xl border border-white/20 bg-stone-950/95 shadow-2xl backdrop-blur-xl p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-100">
                            <button
                              type="button"
                              onClick={() => {
                                saveProject({
                                  ...activeProject,
                                  goalId: undefined,
                                });
                                setIsGoalDropdownOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 text-xs font-mono rounded-xl transition-colors flex items-center justify-between ${
                                !activeProject.goalId
                                  ? 'bg-cyan-500/20 text-cyan-200 font-bold'
                                  : 'text-stone-300 hover:bg-white/10 hover:text-white'
                              }`}
                            >
                              <span>None (Independent)</span>
                              {!activeProject.goalId && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                            </button>
                            {goals.map(g => (
                              <button
                                key={g.id}
                                type="button"
                                onClick={() => {
                                  saveProject({
                                    ...activeProject,
                                    goalId: g.id,
                                  });
                                  setIsGoalDropdownOpen(false);
                                }}
                                className={`w-full text-left px-3 py-2 text-xs font-mono rounded-xl transition-colors flex items-center justify-between ${
                                  activeProject.goalId === g.id
                                    ? 'bg-cyan-500/20 text-cyan-200 font-bold'
                                    : 'text-stone-300 hover:bg-white/10 hover:text-white'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <Compass className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                                  <span className="truncate">{g.title}</span>
                                </div>
                                {activeProject.goalId === g.id && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* MODULE 1: ACTION PIPELINE (PROJECT TASKS) */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1A1614] dark:text-stone-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-[#C25E2E] dark:text-cyan-400" />
                          <span>ACTION_PIPELINE ({activeProjectTasks.todo.length} PENDING)</span>
                        </span>
                      </div>

                      {/* Inline + Add Project Task Bar */}
                      <form onSubmit={handleAddProjectTask} className="flex flex-wrap sm:flex-nowrap gap-2">
                        <input
                          type="text"
                          value={newTaskTitle}
                          onChange={e => setNewTaskTitle(e.target.value)}
                          placeholder="+ Add new project task..."
                          className="w-full sm:flex-1 text-xs px-3.5 py-2 rounded-xl border border-[#8C705B]/25 dark:border-white/15 bg-white/75 dark:bg-stone-950 text-[#1A1614] dark:text-white focus:outline-none focus:border-[#C25E2E]"
                        />
                        <GlassDatePicker
                          value={newTaskDueDate}
                          onChange={setNewTaskDueDate}
                          placeholder="Due date"
                          className="flex-1 sm:flex-none sm:w-36"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 text-xs font-bold text-[#FAF6F2] bg-[#1E1916] hover:bg-[#332B26] border border-[#3A302A] dark:bg-white dark:text-stone-950 rounded-xl shadow-xs shrink-0 transition-colors"
                        >
                          Add
                        </button>
                      </form>

                      {/* Task List */}
                      <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                        {activeProjectTasks.all.length === 0 ? (
                          <p className="text-xs text-[#524339] dark:text-stone-500 italic py-2">
                            No tasks linked yet. Add tasks above to build your action pipeline!
                          </p>
                        ) : (
                          activeProjectTasks.all.map((t) => {
                            const isDone = t.status === 'done';
                            return (
                              <div
                                key={t.id}
                                className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs transition-colors ${
                                  isDone
                                    ? 'bg-stone-100/50 dark:bg-white/[0.02] border-stone-200 dark:border-white/5 opacity-60'
                                    : 'bg-white dark:bg-stone-900/60 border border-[#C8B3A0] dark:border-white/10 shadow-xs'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                  <button
                                    onClick={() => toggleTaskStatus(t.id)}
                                    className="focus:outline-none shrink-0"
                                    title={isDone ? 'Mark to do' : 'Mark done'}
                                  >
                                    {isDone ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-500" />
                                    ) : (
                                      <Circle className="w-4 h-4 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200" />
                                    )}
                                  </button>
                                  <span className={`truncate font-semibold ${
                                    isDone ? 'line-through text-stone-400' : 'text-[#181310] dark:text-white'
                                  }`}>
                                    {t.title}
                                  </span>
                                  {t.dueDate && (
                                    <span className="font-mono text-[10px] text-[#524339] dark:text-stone-500 shrink-0">
                                      Due {t.dueDate}
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  {/* 1-Click 📅 Schedule on Week Button */}
                                  <button
                                    onClick={() => handleScheduleTaskOnWeek(t)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1E1916] hover:bg-[#332B26] text-[#FAF6F2] border border-[#3A302A] dark:bg-white/10 dark:hover:bg-white/20 dark:text-stone-200 text-[10px] font-mono font-bold tracking-tight transition-colors shadow-xs"
                                    title="Schedule as an activity block on your calendar"
                                  >
                                    <CalendarPlus className="w-3 h-3 text-amber-300 dark:text-cyan-400" />
                                    <span>Schedule on Week</span>
                                  </button>
                                  <button
                                    onClick={() => openTaskModal(t)}
                                    className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded"
                                    title="Inspect details"
                                  >
                                    <Sliders className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* MODULE 3: CONNECTED IDEA SPARKS */}
                    <div className="space-y-2.5 pt-3 border-t border-stone-200 dark:border-white/10">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                          <Lightbulb className="w-4 h-4 text-amber-400" />
                          <span>CONNECTED_IDEA_SPARKS ({projectIdeas.length})</span>
                        </span>

                        {/* Custom Smoked-Glass Quick Selector to link an idea */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setIsIdeaDropdownOpen(!isIdeaDropdownOpen)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold px-3 py-1 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-900/90 text-stone-700 dark:text-stone-200 hover:border-amber-400 hover:text-amber-300 transition-colors shadow-xs cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3 text-amber-400" />
                            <span>+ Link Idea Spark</span>
                            <ChevronDown className="w-3 h-3 text-stone-400" />
                          </button>

                          {isIdeaDropdownOpen && (
                            <div className="absolute top-full right-0 mt-1 z-50 w-64 max-h-56 overflow-y-auto rounded-2xl border border-white/20 bg-stone-950/95 shadow-2xl backdrop-blur-xl p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-100">
                              {ideas.filter(i => i.projectId !== activeProject.id).length === 0 ? (
                                <div className="p-3 text-center text-[11px] font-mono text-stone-400">
                                  No unlinked idea sparks available
                                </div>
                              ) : (
                                ideas
                                  .filter(i => i.projectId !== activeProject.id)
                                  .map(i => (
                                    <button
                                      key={i.id}
                                      type="button"
                                      onClick={() => {
                                        saveIdea({ ...i, projectId: activeProject.id });
                                        setIsIdeaDropdownOpen(false);
                                      }}
                                      className="w-full text-left px-3 py-2 text-xs font-mono rounded-xl text-stone-300 hover:bg-white/10 hover:text-white transition-colors flex items-center gap-2"
                                    >
                                      <span className="text-amber-400">💡</span>
                                      <span className="truncate">{i.title}</span>
                                    </button>
                                  ))
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {projectIdeas.length === 0 ? (
                        <p className="text-xs text-stone-500 italic">
                          No ideas connected yet. Use the selector above to link creative thoughts, scripts, or venture notes from your Idea Bank!
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {projectIdeas.map(idea => (
                            <div
                              key={idea.id}
                              className="px-3 py-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 text-stone-900 dark:text-amber-100 text-xs flex items-center gap-2 shadow-xs"
                            >
                              <span className="font-bold truncate max-w-[180px]">{idea.title}</span>
                              <button
                                onClick={() => saveIdea({ ...idea, projectId: undefined })}
                                className="text-stone-400 hover:text-rose-400 text-xs font-mono"
                                title="Unlink idea"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* MODULE 4: PROJECT SCRATCHPAD & RESOURCE LINKS VAULT */}
                    <div className="space-y-4 pt-3 border-t border-stone-200 dark:border-white/10">
                      {/* Resource Links Vault */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1A1614] dark:text-stone-300 flex items-center gap-1.5">
                            <LinkIcon className="w-3.5 h-3.5 text-[#C25E2E] dark:text-cyan-400" />
                            <span>RESOURCE_LINKS_VAULT</span>
                          </span>
                          <button
                            onClick={() => setShowAddLink(!showAddLink)}
                            className="text-[11px] font-mono font-bold text-[#C25E2E] dark:text-cyan-300 hover:underline"
                          >
                            {showAddLink ? 'Close' : '+ Add Link'}
                          </button>
                        </div>

                        {showAddLink && (
                          <form onSubmit={handleAddResourceLink} className="p-3 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-white/10 space-y-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={newLinkTitle}
                                onChange={e => setNewLinkTitle(e.target.value)}
                                placeholder="Link title (e.g. GitHub Repo, Syllabus)"
                                className="text-xs px-3 py-1.5 rounded-lg border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-950 text-stone-900 dark:text-white focus:outline-none"
                                required
                              />
                              <input
                                type="text"
                                value={newLinkUrl}
                                onChange={e => setNewLinkUrl(e.target.value)}
                                placeholder="https://..."
                                className="text-xs px-3 py-1.5 rounded-lg border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-950 text-stone-900 dark:text-white focus:outline-none"
                                required
                              />
                            </div>
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setShowAddLink(false)}
                                className="px-2.5 py-1 text-xs text-stone-500"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="px-3.5 py-1 text-xs font-bold text-white bg-cyan-600 rounded-lg shadow-xs"
                              >
                                Save Link
                              </button>
                            </div>
                          </form>
                        )}

                        <div className="flex flex-wrap gap-2">
                          {(activeProject.resourceLinks || []).length === 0 && !showAddLink ? (
                            <p className="text-xs text-stone-500 italic">
                              No links saved yet. Add GitHub repos, Google Drive folders, or syllabus links!
                            </p>
                          ) : (
                            (activeProject.resourceLinks || []).map(link => (
                              <div
                                key={link.id}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-white/5 dark:hover:bg-white/10 border border-stone-300/80 dark:border-white/10 text-xs font-semibold text-stone-800 dark:text-stone-200 group"
                              >
                                <ExternalLink className="w-3 h-3 text-cyan-400" />
                                <a
                                  href={link.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hover:underline truncate max-w-[160px]"
                                >
                                  {link.title}
                                </a>
                                <button
                                  onClick={() => handleDeleteResourceLink(link.id)}
                                  className="text-stone-400 hover:text-rose-500 ml-1"
                                  title="Delete link"
                                >
                                  ✕
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Project Scratchpad */}
                      <div className="space-y-1.5">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1A1614] dark:text-stone-300 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-[#C25E2E] dark:text-cyan-400" />
                          <span>PROJECT_SCRATCHPAD_NOTES</span>
                        </span>
                        <textarea
                          rows={4}
                          value={activeProject.scratchpadNotes || ''}
                          onChange={(e) => {
                            saveProject({
                              ...activeProject,
                              scratchpadNotes: e.target.value,
                            });
                          }}
                          placeholder="Type project scratchpad notes, meeting takeaways, command cheat sheets, architecture decisions..."
                          className="w-full text-xs p-3 rounded-2xl border border-[#C8B3A0] dark:border-white/15 bg-white dark:bg-stone-950/70 text-[#181310] dark:text-stone-200 focus:outline-none focus:border-[#1E1916] leading-relaxed font-mono placeholder:text-stone-400"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center rounded-3xl border border-stone-300 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] text-xs text-stone-500">
                    Select a project folder on the left to open its War Room workspace.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: STRATEGIC GOALS */}
      {activeTab === 'goals' && (
        <div className="space-y-4">
          {goals.map((goal) => {
            const goalMilestones = milestones.filter(m => m.goalId === goal.id);
            const completedMilestones = goalMilestones.filter(m => m.completed).length;
            const rec = getRecommendedSticker(goal.category, false, false);

            let progressPercent = 0;
            if (goal.progressType === 'milestone') {
              progressPercent = goalMilestones.length > 0 ? Math.round((completedMilestones / goalMilestones.length) * 100) : 0;
            } else if (goal.progressType === 'numeric' && goal.targetValue) {
              progressPercent = Math.min(100, Math.round(((goal.currentValue || 0) / goal.targetValue) * 100));
            } else if (goal.progressType === 'manual') {
              progressPercent = goal.manualProgress || 0;
            }

            return (
              <div
                key={goal.id}
                className="p-5 rounded-3xl border border-[#C8B3A0] dark:border-white/10 bg-[#FAF6F2] dark:bg-white/[0.04] shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <ChunkySticker
                      shape={rec.shape}
                      colorId={rec.colorId}
                      icon="flag"
                      size="md"
                      tilt={-4}
                      glow
                    />

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base text-[#181310] dark:text-white">
                          {goal.title}
                        </h3>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-800 dark:text-amber-300">
                          {goal.category}
                        </span>
                      </div>

                      {goal.description && (
                        <p className="text-xs text-[#524339] dark:text-stone-300">
                          {goal.description}
                        </p>
                      )}

                      {goal.targetDate && (
                        <p className="text-[11px] text-[#524339] font-mono font-medium">
                          Target completion: {goal.targetDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="flex items-center gap-1.5 justify-end">
                        <TrendingUp className="w-4 h-4 text-indigo-500" />
                        <span className="font-mono font-bold text-base text-[#181310] dark:text-white">
                          {progressPercent}%
                        </span>
                      </div>
                      <span className="text-[10px] font-medium text-[#524339] block">
                        {goal.progressType === 'milestone'
                          ? `${completedMilestones}/${goalMilestones.length} milestones`
                          : goal.progressType === 'numeric'
                          ? `${goal.currentValue || 0}/${goal.targetValue} ${goal.unit || ''}`
                          : 'Manual progress'}
                      </span>
                    </div>

                    <button
                      onClick={() => deleteGoal(goal.id)}
                      className="p-1.5 text-stone-400 hover:text-rose-500 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                      title="Delete goal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-[#EFE7DE] dark:bg-stone-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-cyan-500 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                {/* Milestones list */}
                <div className="pt-3 border-t border-[#C8B3A0]/60 dark:border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#524339] flex items-center gap-1.5">
                      <Flag className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Milestones ({completedMilestones}/{goalMilestones.length})</span>
                    </span>

                    <button
                      onClick={() => setAddingMilestoneGoalId(goal.id)}
                      className="text-[11px] font-semibold text-indigo-500 hover:underline"
                    >
                      + Add Milestone
                    </button>
                  </div>

                  {addingMilestoneGoalId === goal.id && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={milestoneTitle}
                        onChange={e => setMilestoneTitle(e.target.value)}
                        placeholder="Milestone title..."
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleCreateMilestone(goal.id);
                        }}
                        autoFocus
                        className="flex-1 text-xs px-3 py-1.5 rounded-lg border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-950 text-stone-900 dark:text-white focus:outline-none"
                      />
                      <button
                        onClick={() => handleCreateMilestone(goal.id)}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg"
                      >
                        Add
                      </button>
                      <button
                        onClick={() => setAddingMilestoneGoalId(null)}
                        className="px-2 text-xs text-stone-400"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    {goalMilestones.map((m) => (
                      <div
                        key={m.id}
                        className="p-2 rounded-xl border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/[0.02] flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <button
                            onClick={() => toggleMilestone(m)}
                            className="text-teal-500 hover:opacity-80 transition-opacity"
                          >
                            {m.completed ? (
                              <CheckCircle2 className="w-4 h-4 text-teal-500" />
                            ) : (
                              <Circle className="w-4 h-4 text-stone-400" />
                            )}
                          </button>
                          <span
                            className={`truncate font-medium ${
                              m.completed ? 'line-through text-stone-400' : 'text-stone-900 dark:text-white'
                            }`}
                          >
                            {m.title}
                          </span>
                        </div>

                        <button
                          onClick={() => deleteMilestone(m.id)}
                          className="p-1 text-stone-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}

          {goals.length === 0 && (
            <div className="p-12 text-center rounded-2xl border border-dashed border-stone-300 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] text-xs text-stone-500 space-y-2">
              <Compass className="w-8 h-8 mx-auto text-indigo-500 opacity-50" />
              <p className="font-bold text-sm text-stone-900 dark:text-white">No goals set</p>
              <p>Define clear semester, work, health, or personal milestones.</p>
              <button
                onClick={() => setShowAddGoal(true)}
                className="text-xs font-bold text-indigo-500 hover:underline"
              >
                + Add your first goal
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
