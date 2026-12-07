import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  StickyNote,
  Flame,
  Timer,
  Target,
  Plus,
  Trash2,
  Pin,
  Play,
  Pause,
  RotateCcw,
} from 'lucide-react';
import {
  useApp,
  type WorkspaceGoal,
  type WorkspaceHabit,
  type WorkspaceNote,
  type WorkspaceTask,
} from '../context/AppContext';

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function computeStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const set = new Set(dates);
  let streak = 0;
  const cursor = new Date();
  // Check today; if not checked today yet, start checking from yesterday
  if (!set.has(cursor.toISOString().slice(0, 10))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  while (set.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

function playFocusChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  } catch {
    // Ignore audio context restrictions
  }
}

export function ProductivityPage() {
  const { user, setAuthModalOpen, workspace, saveWorkspace } = useApp();
  const [tab, setTab] = useState<'tasks' | 'notes' | 'habits' | 'focus' | 'goals'>('tasks');

  // Task inputs
  const [taskTitle, setTaskTitle] = useState('');
  const [taskTime, setTaskTime] = useState('09:00');
  const [taskPriority, setTaskPriority] = useState<'high' | 'medium' | 'low'>('medium');

  // Note inputs
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  // Habit inputs
  const [habitName, setHabitName] = useState('');

  // Goal inputs
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState(10);
  const [goalUnit, setGoalUnit] = useState('hours');

  // Focus timer
  const defaultFocus = workspace.dashboardConfig.focusMinutes || 25;
  const [focusMinutes, setFocusMinutes] = useState(defaultFocus);
  const [secondsLeft, setSecondsLeft] = useState(defaultFocus * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playFocusChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const next: WorkspaceTask = {
      id: `tsk-${Date.now()}`,
      title: taskTitle.trim(),
      priority: taskPriority,
      timeBlock: taskTime,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTaskTitle('');
    await saveWorkspace({ tasks: [next, ...workspace.tasks] });
  };

  const toggleTask = async (id: string) => {
    await saveWorkspace({
      tasks: workspace.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    });
  };

  const deleteTask = async (id: string) => {
    await saveWorkspace({ tasks: workspace.tasks.filter((t) => t.id !== id) });
  };

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteBody.trim()) return;
    const next: WorkspaceNote = {
      id: `note-${Date.now()}`,
      title: noteTitle.trim() || 'Untitled Note',
      body: noteBody.trim(),
      pinned: false,
      updatedAt: new Date().toISOString(),
    };
    setNoteTitle('');
    setNoteBody('');
    await saveWorkspace({ notes: [next, ...workspace.notes] });
  };

  const togglePinNote = async (id: string) => {
    await saveWorkspace({
      notes: workspace.notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)),
    });
  };

  const deleteNote = async (id: string) => {
    await saveWorkspace({ notes: workspace.notes.filter((n) => n.id !== id) });
  };

  const addHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName.trim()) return;
    const next: WorkspaceHabit = {
      id: `hab-${Date.now()}`,
      name: habitName.trim(),
      completedDates: [],
    };
    setHabitName('');
    await saveWorkspace({ habits: [...workspace.habits, next] });
  };

  const toggleHabitToday = async (id: string) => {
    const today = todayIsoDate();
    await saveWorkspace({
      habits: workspace.habits.map((h) => {
        if (h.id !== id) return h;
        const exists = h.completedDates.includes(today);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== today)
            : [...h.completedDates, today],
        };
      }),
    });
  };

  const deleteHabit = async (id: string) => {
    await saveWorkspace({ habits: workspace.habits.filter((h) => h.id !== id) });
  };

  const addGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const next: WorkspaceGoal = {
      id: `goal-${Date.now()}`,
      title: goalTitle.trim(),
      current: 0,
      target: Math.max(1, goalTarget),
      unit: goalUnit.trim() || 'units',
    };
    setGoalTitle('');
    await saveWorkspace({ goals: [...workspace.goals, next] });
  };

  const updateGoalProgress = async (id: string, delta: number) => {
    await saveWorkspace({
      goals: workspace.goals.map((g) =>
        g.id === id ? { ...g, current: Math.max(0, Math.min(g.target * 2, g.current + delta)) } : g,
      ),
    });
  };

  const deleteGoal = async (id: string) => {
    await saveWorkspace({ goals: workspace.goals.filter((g) => g.id !== id) });
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const today = todayIsoDate();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Module 04 · Personal Productivity</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Personal Productivity Suite
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Daily time-blocked planner, quick notes, habit streaks, focus timer, and goal progress tracking.
          </p>
        </div>

        {!user && (
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Sign In to Sync Across Sessions
          </button>
        )}
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#080E20] p-1.5">
        {[
          { id: 'tasks', label: `Daily Planner (${workspace.tasks.length})`, icon: CheckSquare },
          { id: 'notes', label: `Notes (${workspace.notes.length})`, icon: StickyNote },
          { id: 'habits', label: `Habits (${workspace.habits.length})`, icon: Flame },
          { id: 'focus', label: 'Focus Timer', icon: Timer },
          { id: 'goals', label: `Goals (${workspace.goals.length})`, icon: Target },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TASKS / DAILY PLANNER */}
      {tab === 'tasks' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-5">
          <form onSubmit={addTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Add a task or time-blocked priority..."
              className="sm:col-span-6 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs"
            />
            <input
              type="time"
              value={taskTime}
              onChange={(e) => setTaskTime(e.target.value)}
              className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
            />
            <select
              value={taskPriority}
              onChange={(e) => setTaskPriority(e.target.value as 'high' | 'medium' | 'low')}
              className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            >
              <option value="high">High Priority</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Task</span>
            </button>
          </form>

          {workspace.tasks.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No tasks scheduled yet. Add your first task above.</p>
          ) : (
            <ul className="space-y-2">
              {workspace.tasks.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-xs"
                >
                  <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={t.completed}
                      onChange={() => void toggleTask(t.id)}
                      className="h-4 w-4 accent-blue-600"
                    />
                    <span className={`font-medium truncate ${t.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                      {t.title}
                    </span>
                  </label>
                  <div className="flex items-center gap-3 shrink-0">
                    {t.timeBlock && <span className="font-mono text-[11px] text-slate-500 tabular-nums">{t.timeBlock}</span>}
                    <span className={`text-[11px] font-semibold capitalize ${
                      t.priority === 'high' ? 'text-rose-500' : t.priority === 'medium' ? 'text-amber-500' : 'text-slate-400'
                    }`}>
                      {t.priority}
                    </span>
                    <button type="button" onClick={() => void deleteTask(t.id)} className="text-slate-400 hover:text-rose-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* NOTES */}
      {tab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={addNote} className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-5 space-y-3 h-fit">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">New Note</h2>
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note title..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs"
            />
            <textarea
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              rows={6}
              placeholder="Write meeting notes, ideas, or quick reminders..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs"
            />
            <button type="submit" className="w-full rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500">
              Save Note
            </button>
          </form>

          <section className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 h-fit">
            {workspace.notes.length === 0 ? (
              <div className="sm:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-8 text-center text-xs text-slate-500">
                No notes yet. Create a note on the left.
              </div>
            ) : (
              [...workspace.notes]
                .sort((a, b) => Number(b.pinned) - Number(a.pinned))
                .map((n) => (
                  <div key={n.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-4 space-y-2 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">{n.title}</h3>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => void togglePinNote(n.id)} className={`p-1 ${n.pinned ? 'text-blue-500' : 'text-slate-400'}`}>
                            <Pin className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={() => void deleteNote(n.id)} className="p-1 text-slate-400 hover:text-rose-500">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 whitespace-pre-wrap leading-relaxed">{n.body}</p>
                    </div>
                    <p className="text-[10px] text-slate-400 pt-2">Updated {new Date(n.updatedAt).toLocaleDateString()}</p>
                  </div>
                ))
            )}
          </section>
        </div>
      )}

      {/* HABITS */}
      {tab === 'habits' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-5">
          <form onSubmit={addHabit} className="flex gap-2.5 max-w-lg">
            <input
              type="text"
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="Add daily habit (e.g., 20 min reading, 8k steps)..."
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs"
            />
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500">
              Add Habit
            </button>
          </form>

          {workspace.habits.length === 0 ? (
            <p className="text-xs text-slate-500">No habits tracked yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {workspace.habits.map((h) => {
                const doneToday = h.completedDates.includes(today);
                const streak = computeStreak(h.completedDates);
                return (
                  <div key={h.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">{h.name}</h3>
                        <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                          Streak: {streak} {streak === 1 ? 'day' : 'days'} · Total: {h.completedDates.length}
                        </p>
                      </div>
                      <button type="button" onClick={() => void deleteHabit(h.id)} className="text-slate-400 hover:text-rose-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleHabitToday(h.id)}
                      className={`w-full rounded-lg py-2 text-xs font-semibold transition-colors ${
                        doneToday
                          ? 'bg-emerald-600 text-white'
                          : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {doneToday ? 'Completed Today' : 'Mark Complete Today'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* FOCUS TIMER */}
      {tab === 'focus' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-8 max-w-xl mx-auto text-center space-y-6">
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">Deep Focus Session</p>
            <p className="mt-3 font-mono text-6xl font-bold text-slate-900 dark:text-white tabular-nums">
              {mm}:{ss}
            </p>
          </div>

          <div className="flex justify-center gap-2">
            {[15, 25, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setFocusMinutes(m);
                  setSecondsLeft(m * 60);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-mono font-semibold ${
                  focusMinutes === m
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>

          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setTimerRunning((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{timerRunning ? 'Pause' : 'Start Focus'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(focusMinutes * 60);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </section>
      )}

      {/* GOALS */}
      {tab === 'goals' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-6 space-y-5">
          <form onSubmit={addGoal} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="Goal title (e.g., Read 12 books, Save $1000)..."
              className="sm:col-span-6 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs"
            />
            <input
              type="number"
              min={1}
              value={goalTarget}
              onChange={(e) => setGoalTarget(Number(e.target.value) || 1)}
              className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
            />
            <input
              type="text"
              value={goalUnit}
              onChange={(e) => setGoalUnit(e.target.value)}
              placeholder="Unit (books, hrs)"
              className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <button type="submit" className="sm:col-span-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500">
              Add Goal
            </button>
          </form>

          {workspace.goals.length === 0 ? (
            <p className="text-xs text-slate-500">No goals defined yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workspace.goals.map((g) => {
                const pct = Math.min(100, Math.round((g.current / g.target) * 100));
                return (
                  <div key={g.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">{g.title}</h3>
                        <p className="font-mono text-xs text-slate-500 tabular-nums">
                          {g.current} / {g.target} {g.unit} ({pct}%)
                        </p>
                      </div>
                      <button type="button" onClick={() => void deleteGoal(g.id)} className="text-slate-400 hover:text-rose-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-blue-600 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void updateGoalProgress(g.id, -1)}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-mono"
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateGoalProgress(g.id, 1)}
                        className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-mono text-white"
                      >
                        +1 {g.unit}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
