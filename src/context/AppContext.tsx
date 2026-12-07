import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { LANGUAGES, TRANSLATIONS, type SupportedLanguage } from '../i18n/translations';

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
  completedDates: string[];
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

export function createEmptyWorkspace(): UserWorkspaceData {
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

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: 'member' | 'admin';
  emailVerified: boolean;
  accessTier: 'free';
  preferences: {
    theme: 'dark' | 'light';
    language: SupportedLanguage;
    reducedMotion: boolean;
    preferredCurrency: string;
    preferredTimezone: string;
  };
  savedTools: string[];
  bookmarks: string[];
  createdAt: string;
}

interface IntegrationFlags {
  geminiConfigured: boolean;
  supabaseConfigured: boolean;
  freeLaunchMode?: boolean;
}

interface AppContextValue {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  setTheme: (t: 'dark' | 'light') => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (typeof TRANSLATIONS)['en'];
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  user: UserProfile | null;
  authToken: string | null;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signInDemo: () => Promise<void>;
  signOut: () => void;
  toggleSavedTool: (toolSlug: string) => Promise<void>;
  toggleBookmark: (articleSlug: string) => Promise<void>;
  updatePreferences: (prefs: Partial<UserProfile['preferences']> & { fullName?: string }) => Promise<void>;
  verifyEmail: () => Promise<void>;
  integrations: IntegrationFlags;
  workspace: UserWorkspaceData;
  workspaceLoading: boolean;
  saveWorkspace: (patch: Partial<UserWorkspaceData>) => Promise<UserWorkspaceData>;
  refreshWorkspace: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<'dark' | 'light'>('dark');
  const [language, setLanguageState] = useState<SupportedLanguage>('en');
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  // Bearer token held strictly in React memory (securecoder-persona compliant)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [integrations, setIntegrations] = useState<IntegrationFlags>({
    geminiConfigured: false,
    supabaseConfigured: false,
    freeLaunchMode: true,
  });

  const [workspace, setWorkspace] = useState<UserWorkspaceData>(() => createEmptyWorkspace());
  const [workspaceLoading, setWorkspaceLoading] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const langMeta = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
    document.documentElement.lang = langMeta.code;
    document.documentElement.dir = langMeta.dir;
  }, [language]);

  useEffect(() => {
    const root = document.documentElement;
    if (reducedMotion) root.classList.add('reduce-motion');
    else root.classList.remove('reduce-motion');
  }, [reducedMotion]);

  useEffect(() => {
    fetch('/api/config/integrations')
      .then((r) => r.json())
      .then((data) => {
        if (data && typeof data.geminiConfigured === 'boolean') {
          setIntegrations(data);
        }
      })
      .catch(() => {});
  }, []);

  const refreshWorkspace = useCallback(async () => {
    if (!authToken) {
      setWorkspace(createEmptyWorkspace());
      return;
    }
    setWorkspaceLoading(true);
    try {
      const res = await fetch('/api/workspace', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.workspace) {
          setWorkspace(data.workspace);
        }
      }
    } catch {
      // Keep current state on network hiccup
    } finally {
      setWorkspaceLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    void refreshWorkspace();
  }, [refreshWorkspace]);

  const saveWorkspace = useCallback(
    async (patch: Partial<UserWorkspaceData>): Promise<UserWorkspaceData> => {
      let nextLocal: UserWorkspaceData = createEmptyWorkspace();
      setWorkspace((prev) => {
        nextLocal = {
          ...prev,
          ...patch,
          learningProgress: patch.learningProgress
            ? { ...prev.learningProgress, ...patch.learningProgress }
            : prev.learningProgress,
          dashboardConfig: patch.dashboardConfig
            ? { ...prev.dashboardConfig, ...patch.dashboardConfig }
            : prev.dashboardConfig,
        };
        return nextLocal;
      });

      if (!authToken) {
        return nextLocal;
      }

      const res = await fetch('/api/workspace', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Unable to save workspace changes.');
      }
      const data = await res.json();
      if (data?.workspace) {
        setWorkspace(data.workspace);
        return data.workspace;
      }
      return nextLocal;
    },
    [authToken],
  );

  const setTheme = useCallback((t: 'dark' | 'light') => {
    setThemeState(t);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Sign in failed.');
    setAuthToken(data.token);
    setUser(data.user);
    setAuthModalOpen(false);
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, fullName }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Account creation failed.');
    setAuthToken(data.token);
    setUser(data.user);
    setAuthModalOpen(false);
  }, []);

  const signInDemo = useCallback(async () => {
    const res = await fetch('/api/auth/demo-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Demo sign in failed.');
    setAuthToken(data.token);
    setUser(data.user);
    setAuthModalOpen(false);
  }, []);

  const signOut = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    setWorkspace(createEmptyWorkspace());
  }, []);

  const toggleSavedTool = useCallback(
    async (toolSlug: string) => {
      if (!authToken) {
        setAuthModalOpen(true);
        return;
      }
      const res = await fetch('/api/user/saved-tools', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ toolSlug }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser((prev) => (prev ? { ...prev, savedTools: data.savedTools } : prev));
      }
    },
    [authToken],
  );

  const toggleBookmark = useCallback(
    async (articleSlug: string) => {
      if (!authToken) {
        setAuthModalOpen(true);
        return;
      }
      const res = await fetch('/api/user/bookmarks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ articleSlug }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser((prev) => (prev ? { ...prev, bookmarks: data.bookmarks } : prev));
      }
    },
    [authToken],
  );

  const updatePreferences = useCallback(
    async (prefs: Partial<UserProfile['preferences']> & { fullName?: string }) => {
      if (prefs.theme) setThemeState(prefs.theme);
      if (prefs.language) setLanguageState(prefs.language);
      if (prefs.reducedMotion !== undefined) setReducedMotion(prefs.reducedMotion);
      if (!authToken) return;
      const res = await fetch('/api/user/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(prefs),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    },
    [authToken],
  );

  const verifyEmail = useCallback(async () => {
    if (!authToken) return;
    const res = await fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
    }
  }, [authToken]);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        reducedMotion,
        setReducedMotion,
        user,
        authToken,
        authModalOpen,
        setAuthModalOpen,
        signIn,
        signUp,
        signInDemo,
        signOut,
        toggleSavedTool,
        toggleBookmark,
        updatePreferences,
        verifyEmail,
        integrations,
        workspace,
        workspaceLoading,
        saveWorkspace,
        refreshWorkspace,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
