export type DashboardWidgetId =
  | 'weather'
  | 'clock'
  | 'tasks'
  | 'tools'
  | 'currency'
  | 'learning';

export interface DashboardWidgetConfig {
  id: DashboardWidgetId;
  label: string;
  enabled: boolean;
}

export interface WorkspaceTask {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  timeBlock: string;
  completed: boolean;
  createdAt: string;
}

export interface WorkspaceNote {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  updatedAt: string;
}

export interface WorkspaceHabit {
  id: string;
  name: string;
  completedDates: string[]; // YYYY-MM-DD
}

export interface WorkspaceGoal {
  id: string;
  title: string;
  current: number;
  target: number;
  unit: string;
}

export interface SavedTrip {
  id: string;
  destination: string;
  countryCode: string;
  days: number;
  estimatedBudgetUsd: number;
  notes: string;
  createdAt: string;
}

export interface WritingDraft {
  id: string;
  mode: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface QuizAttempt {
  id: string;
  topic: string;
  score: number;
  total: number;
  takenAt: string;
}

export interface UserWorkspaceData {
  tasks: WorkspaceTask[];
  notes: WorkspaceNote[];
  habits: WorkspaceHabit[];
  goals: WorkspaceGoal[];
  savedTrips: SavedTrip[];
  writingDrafts: WritingDraft[];
  learningProgress: {
    completedArticleSlugs: string[];
    masteredVocabIds: string[];
    quizHistory: QuizAttempt[];
  };
  dashboardConfig: {
    density: 'comfortable' | 'compact';
    weatherCity: string;
    baseCurrency: string;
    targetCurrency: string;
    focusMinutes: number;
    widgets: DashboardWidgetConfig[];
  };
}

export const DEFAULT_WIDGETS: DashboardWidgetConfig[] = [
  { id: 'weather', label: 'Live Weather', enabled: true },
  { id: 'clock', label: 'Local & World Time', enabled: true },
  { id: 'tasks', label: 'Daily Tasks & Habits', enabled: true },
  { id: 'tools', label: 'Saved Tools', enabled: true },
  { id: 'currency', label: 'Currency Watch', enabled: true },
  { id: 'learning', label: 'Learning Progress', enabled: true },
];

function createDefaultWorkspace(): UserWorkspaceData {
  return {
    tasks: [],
    notes: [],
    habits: [],
    goals: [],
    savedTrips: [],
    writingDrafts: [],
    learningProgress: {
      completedArticleSlugs: [],
      masteredVocabIds: [],
      quizHistory: [],
    },
    dashboardConfig: {
      density: 'comfortable',
      weatherCity: 'London',
      baseCurrency: 'USD',
      targetCurrency: 'EUR',
      focusMinutes: 25,
      widgets: DEFAULT_WIDGETS.map((w) => ({ ...w })),
    },
  };
}

const workspaceByUser = new Map<string, UserWorkspaceData>();

export function getUserWorkspace(userId: string): UserWorkspaceData {
  let ws = workspaceByUser.get(userId);
  if (!ws) {
    ws = createDefaultWorkspace();
    workspaceByUser.set(userId, ws);
  }
  return ws;
}

export function updateUserWorkspace(
  userId: string,
  patch: Partial<UserWorkspaceData>,
): UserWorkspaceData {
  const current = getUserWorkspace(userId);

  if (Array.isArray(patch.tasks)) {
    current.tasks = patch.tasks.slice(0, 100).map((t) => ({
      id: String(t.id || `tsk-${Date.now()}`).slice(0, 64),
      title: String(t.title || '').trim().slice(0, 200),
      priority: ['high', 'medium', 'low'].includes(t.priority) ? t.priority : 'medium',
      timeBlock: String(t.timeBlock || '').slice(0, 32),
      completed: Boolean(t.completed),
      createdAt: String(t.createdAt || new Date().toISOString()),
    }));
  }

  if (Array.isArray(patch.notes)) {
    current.notes = patch.notes.slice(0, 100).map((n) => ({
      id: String(n.id || `note-${Date.now()}`).slice(0, 64),
      title: String(n.title || 'Untitled Note').trim().slice(0, 140),
      body: String(n.body || '').slice(0, 8000),
      pinned: Boolean(n.pinned),
      updatedAt: String(n.updatedAt || new Date().toISOString()),
    }));
  }

  if (Array.isArray(patch.habits)) {
    current.habits = patch.habits.slice(0, 40).map((h) => ({
      id: String(h.id || `hab-${Date.now()}`).slice(0, 64),
      name: String(h.name || '').trim().slice(0, 120),
      completedDates: Array.isArray(h.completedDates)
        ? Array.from(
            new Set(
              h.completedDates
                .map((d) => String(d))
                .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)),
            ),
          ).slice(-365)
        : [],
    }));
  }

  if (Array.isArray(patch.goals)) {
    current.goals = patch.goals.slice(0, 40).map((g) => ({
      id: String(g.id || `goal-${Date.now()}`).slice(0, 64),
      title: String(g.title || '').trim().slice(0, 140),
      current: Math.max(0, Number(g.current) || 0),
      target: Math.max(1, Number(g.target) || 1),
      unit: String(g.unit || 'units').trim().slice(0, 30),
    }));
  }

  if (Array.isArray(patch.savedTrips)) {
    current.savedTrips = patch.savedTrips.slice(0, 30).map((trip) => ({
      id: String(trip.id || `trip-${Date.now()}`).slice(0, 64),
      destination: String(trip.destination || '').trim().slice(0, 120),
      countryCode: String(trip.countryCode || 'US').slice(0, 3).toUpperCase(),
      days: Math.max(1, Math.min(90, Number(trip.days) || 3)),
      estimatedBudgetUsd: Math.max(0, Number(trip.estimatedBudgetUsd) || 0),
      notes: String(trip.notes || '').slice(0, 4000),
      createdAt: String(trip.createdAt || new Date().toISOString()),
    }));
  }

  if (Array.isArray(patch.writingDrafts)) {
    current.writingDrafts = patch.writingDrafts.slice(0, 50).map((d) => ({
      id: String(d.id || `draft-${Date.now()}`).slice(0, 64),
      mode: String(d.mode || 'email').slice(0, 40),
      title: String(d.title || 'Draft').trim().slice(0, 140),
      content: String(d.content || '').slice(0, 12000),
      createdAt: String(d.createdAt || new Date().toISOString()),
    }));
  }

  if (patch.learningProgress && typeof patch.learningProgress === 'object') {
    const lp = patch.learningProgress;
    if (Array.isArray(lp.completedArticleSlugs)) {
      current.learningProgress.completedArticleSlugs = Array.from(
        new Set(lp.completedArticleSlugs.map((s) => String(s).slice(0, 140))),
      ).slice(0, 200);
    }
    if (Array.isArray(lp.masteredVocabIds)) {
      current.learningProgress.masteredVocabIds = Array.from(
        new Set(lp.masteredVocabIds.map((s) => String(s).slice(0, 80))),
      ).slice(0, 300);
    }
    if (Array.isArray(lp.quizHistory)) {
      current.learningProgress.quizHistory = lp.quizHistory.slice(0, 50).map((q) => ({
        id: String(q.id || `quiz-${Date.now()}`).slice(0, 64),
        topic: String(q.topic || 'General').slice(0, 80),
        score: Math.max(0, Number(q.score) || 0),
        total: Math.max(1, Number(q.total) || 1),
        takenAt: String(q.takenAt || new Date().toISOString()),
      }));
    }
  }

  if (patch.dashboardConfig && typeof patch.dashboardConfig === 'object') {
    const dc = patch.dashboardConfig;
    if (dc.density === 'comfortable' || dc.density === 'compact') {
      current.dashboardConfig.density = dc.density;
    }
    if (typeof dc.weatherCity === 'string' && dc.weatherCity.trim()) {
      current.dashboardConfig.weatherCity = dc.weatherCity.trim().slice(0, 80);
    }
    if (typeof dc.baseCurrency === 'string' && /^[A-Za-z]{3}$/.test(dc.baseCurrency.trim())) {
      current.dashboardConfig.baseCurrency = dc.baseCurrency.trim().toUpperCase();
    }
    if (typeof dc.targetCurrency === 'string' && /^[A-Za-z]{3}$/.test(dc.targetCurrency.trim())) {
      current.dashboardConfig.targetCurrency = dc.targetCurrency.trim().toUpperCase();
    }
    if (dc.focusMinutes !== undefined) {
      current.dashboardConfig.focusMinutes = Math.max(5, Math.min(90, Number(dc.focusMinutes) || 25));
    }
    if (Array.isArray(dc.widgets)) {
      const validIds = new Set<DashboardWidgetId>(DEFAULT_WIDGETS.map((w) => w.id));
      const sanitized: DashboardWidgetConfig[] = [];
      const seen = new Set<DashboardWidgetId>();
      for (const w of dc.widgets) {
        if (w && validIds.has(w.id) && !seen.has(w.id)) {
          seen.add(w.id);
          const def = DEFAULT_WIDGETS.find((d) => d.id === w.id)!;
          sanitized.push({
            id: w.id,
            label: def.label,
            enabled: Boolean(w.enabled),
          });
        }
      }
      for (const def of DEFAULT_WIDGETS) {
        if (!seen.has(def.id)) sanitized.push({ ...def });
      }
      current.dashboardConfig.widgets = sanitized;
    }
  }

  return current;
}
