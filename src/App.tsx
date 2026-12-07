import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { WorldkitLogo } from './components/WorldkitLogo';
import { HomePage } from './pages/HomePage';
import { ToolsPage } from './pages/ToolsPage';
import { WorldInfoPage } from './pages/WorldInfoPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { FreeTierPage } from './pages/PricingPage';
import { ProfilePage, SettingsPage } from './pages/ProfileSettingsPages';
import { AboutPage, ContactPage, NotFoundPage, PrivacyPage, TermsPage } from './pages/CompanyLegalPages';
import { SeoProvider } from './components/SeoManager';

// Code-split expansion modules on dedicated routes to keep initial bundle light
const DocumentIntelligencePage = lazy(() =>
  import('./pages/DocumentIntelligencePage').then((m) => ({ default: m.DocumentIntelligencePage })),
);
const TravelAssistantPage = lazy(() =>
  import('./pages/TravelAssistantPage').then((m) => ({ default: m.TravelAssistantPage })),
);
const WritingStudioPage = lazy(() =>
  import('./pages/WritingStudioPage').then((m) => ({ default: m.WritingStudioPage })),
);
const ProductivityPage = lazy(() =>
  import('./pages/ProductivityPage').then((m) => ({ default: m.ProductivityPage })),
);
const LearningHubPage = lazy(() =>
  import('./pages/LearningHubPage').then((m) => ({ default: m.LearningHubPage })),
);
const NewsDiscoverPage = lazy(() =>
  import('./pages/NewsDiscoverPage').then((m) => ({ default: m.NewsDiscoverPage })),
);
const WorldKnowledgeMapPage = lazy(() =>
  import('./pages/WorldKnowledgeMapPage').then((m) => ({ default: m.WorldKnowledgeMapPage })),
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const VoiceAiPage = lazy(() =>
  import('./pages/VoiceAiPage').then((m) => ({ default: m.VoiceAiPage })),
);
const CustomWorkspacePage = lazy(() =>
  import('./pages/CustomWorkspacePage').then((m) => ({ default: m.CustomWorkspacePage })),
);

function ModuleRouteFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1224] p-8 text-sm text-slate-500 dark:text-slate-400">
        Loading module...
      </div>
    </div>
  );
}

function IntroSplash() {
  const [visible, setVisible] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => setVisible(false), 650);
    return () => clearTimeout(t);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050814] transition-opacity duration-300"
    >
      <WorldkitLogo size="lg" animated />
      <p className="mt-3 text-xs tracking-widest uppercase text-blue-400">One World. One Platform.</p>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <SeoProvider>
          <IntroSplash />
          <Layout>
          <Suspense fallback={<ModuleRouteFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/tools" element={<ToolsPage />} />
              <Route path="/tools/:category" element={<ToolsPage />} />
              <Route path="/weather" element={<WorldInfoPage defaultTab="weather" />} />
              <Route path="/world" element={<WorldInfoPage defaultTab="countries" />} />
              <Route path="/ai-assistant" element={<AiAssistantPage />} />

              {/* 10 Lazy-Loaded Expansion Modules */}
              <Route path="/documents" element={<DocumentIntelligencePage />} />
              <Route path="/travel" element={<TravelAssistantPage />} />
              <Route path="/writing" element={<WritingStudioPage />} />
              <Route path="/productivity" element={<ProductivityPage />} />
              <Route path="/learning" element={<LearningHubPage />} />
              <Route path="/news" element={<NewsDiscoverPage />} />
              <Route path="/knowledge-map" element={<WorldKnowledgeMapPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/voice-ai" element={<VoiceAiPage />} />
              <Route path="/workspace" element={<CustomWorkspacePage />} />

              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/resources/:slug" element={<ResourcesPage />} />
              <Route path="/free-tier" element={<FreeTierPage />} />
              <Route path="/pricing" element={<FreeTierPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </Layout>
        </SeoProvider>
      </BrowserRouter>
    </AppProvider>
  );
}
