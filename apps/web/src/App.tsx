import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import type {
  ScreenView,
  WorkflowStepItem,
  ColumnInsight,
  PlanWorkflowResult,
  JobExecutionResult,
  EmployeeSession,
} from './types';
import { apiClient } from './api/client';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeProvider } from './components/ThemeContext';
import { Sidebar } from './components/Sidebar';
import { HeaderBar } from './components/HeaderBar';
import { Breadcrumbs } from './components/ui/Breadcrumbs';
import { CookieConsentBanner } from './components/ui/CookieConsentBanner';
import { LandingScreen } from './components/screens/LandingScreen';
import { WelcomeSplashScreen } from './components/landing/WelcomeSplashScreen';
import { SCREEN_PATHS, pathToScreen } from './utils/routing';
import { usePageSeo } from './hooks/usePageSeo';
import { firebaseService } from './lib/firebaseService';

const AuthScreen = lazy(() =>
  import('./components/screens/AuthScreen').then((m) => ({ default: m.AuthScreen }))
);
const DashboardScreen = lazy(() =>
  import('./components/screens/DashboardScreen').then((m) => ({ default: m.DashboardScreen }))
);
const UploadScreen = lazy(() =>
  import('./components/screens/UploadScreen').then((m) => ({ default: m.UploadScreen }))
);
const DatasetProfileScreen = lazy(() =>
  import('./components/screens/DatasetProfileScreen').then((m) => ({
    default: m.DatasetProfileScreen,
  }))
);
const WorkflowBuilderScreen = lazy(() =>
  import('./components/screens/WorkflowBuilderScreen').then((m) => ({
    default: m.WorkflowBuilderScreen,
  }))
);
const ReviewApproveScreen = lazy(() =>
  import('./components/screens/ReviewApproveScreen').then((m) => ({
    default: m.ReviewApproveScreen,
  }))
);
const ExecutionProgressScreen = lazy(() =>
  import('./components/screens/ExecutionProgressScreen').then((m) => ({
    default: m.ExecutionProgressScreen,
  }))
);
const ResultsDownloadScreen = lazy(() =>
  import('./components/screens/ResultsDownloadScreen').then((m) => ({
    default: m.ResultsDownloadScreen,
  }))
);
const LegalScreen = lazy(() =>
  import('./components/screens/LegalScreen').then((m) => ({
    default: m.LegalScreen,
  }))
);
const NotFoundScreen = lazy(() =>
  import('./components/screens/NotFoundScreen').then((m) => ({
    default: m.NotFoundScreen,
  }))
);

const ScreenFallback = () => (
  <div className="w-full py-20 flex flex-col items-center justify-center gap-3 text-xs text-slate-300">
    <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
    <span>Loading workspace view...</span>
  </div>
);

export function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenView>(() =>
    typeof window !== 'undefined' ? pathToScreen(window.location.pathname) : 'landing'
  );
  const [showWelcomeSplash, setShowWelcomeSplash] = useState<boolean>(() =>
    typeof window !== 'undefined' ? pathToScreen(window.location.pathname) === 'landing' : true
  );
  const [cookieModalForced, setCookieModalForced] = useState<boolean>(false);
  const [employeeSession, setEmployeeSession] = useState<EmployeeSession | null>(() => {
    try {
      const raw =
        localStorage.getItem('datavanta_current_session') ||
        sessionStorage.getItem('datavanta_current_session');
      if (raw) {
        return JSON.parse(raw) as EmployeeSession;
      }
      const legacyId =
        localStorage.getItem('datavanta_current_employee') ||
        sessionStorage.getItem('datavanta_current_employee');
      if (legacyId) {
        return {
          employeeId: legacyId,
          employeeName: legacyId,
          workspaceDb: `emp_${legacyId.toLowerCase()}`,
        };
      }
      return null;
    } catch {
      return null;
    }
  });
  const [currentFilename, setCurrentFilename] = useState<string | null>(null);
  const [currentFileId, setCurrentFileId] = useState<string | null>(null);
  const [currentRows, setCurrentRows] = useState<number>(0);
  const [currentCols, setCurrentCols] = useState<number>(0);
  const [currentFileSize, setCurrentFileSize] = useState<string>('');
  const [currentQualityScore, setCurrentQualityScore] = useState<number | undefined>(undefined);
  const [currentDuplicateCount, setCurrentDuplicateCount] = useState<number>(0);
  const [currentAnomalies, setCurrentAnomalies] = useState<string[]>([]);
  const [columnInsights, setColumnInsights] = useState<ColumnInsight[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, any>[]>([]);

  const [workflowId, setWorkflowId] = useState<string | null>(null);
  const [contentHash, setContentHash] = useState<string | null>(null);
  const [steps, setSteps] = useState<WorkflowStepItem[]>([]);
  const [jobResult, setJobResult] = useState<JobExecutionResult | null>(null);

  const [datasetCount, setDatasetCount] = useState<number>(0);
  const [workflowsRunCount, setWorkflowsRunCount] = useState<number>(0);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);

  // Clean URL navigation synchronized with History API
  const navigateTo = useCallback((nextScreen: ScreenView) => {
    setCurrentScreen(nextScreen);
    if (typeof window !== 'undefined') {
      const targetPath = SCREEN_PATHS[nextScreen] || '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ screen: nextScreen }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Force HTTPS in deployed non-local production environments
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.protocol === 'http:') {
      const host = window.location.hostname;
      const isLocal =
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host.startsWith('192.168.') ||
        host.startsWith('10.');
      if (!isLocal) {
        window.location.replace(window.location.href.replace(/^http:/, 'https:'));
      }
    }
  }, []);

  // Browser back/forward button support
  useEffect(() => {
    const onPopState = () => {
      setCurrentScreen(pathToScreen(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Dynamic per-page SEO title, description, canonical, OpenGraph, and consent-gated analytics
  usePageSeo(currentScreen);

  useEffect(() => {
    apiClient.checkHealth().then(setBackendOnline);
    const unsub = firebaseService.subscribeAuth((fbUser) => {
      if (fbUser && employeeSession?.employeeId) {
        apiClient.setActiveEmployeeId(employeeSession.employeeId);
      }
    });
    return () => unsub();
  }, [employeeSession?.employeeId]);

  const handleAuthSuccess = (session: EmployeeSession) => {
    setEmployeeSession(session);
    apiClient.setActiveEmployeeId(session.employeeId);
    try {
      localStorage.setItem('datavanta_current_session', JSON.stringify(session));
      localStorage.setItem('datavanta_current_employee', session.employeeId);
      sessionStorage.setItem('datavanta_current_session', JSON.stringify(session));
      sessionStorage.setItem('datavanta_current_employee', session.employeeId);
    } catch {
      // ignore storage restrictions
    }
  };

  const handleLogout = () => {
    setEmployeeSession(null);
    apiClient.setActiveEmployeeId(null);
    firebaseService.logout();
    try {
      localStorage.removeItem('datavanta_current_session');
      localStorage.removeItem('datavanta_current_employee');
      sessionStorage.removeItem('datavanta_current_session');
      sessionStorage.removeItem('datavanta_current_employee');
    } catch {
      // ignore storage restrictions
    }
    navigateTo('landing');
  };

  const handleFileLoaded = (
    filename: string,
    rows: number,
    cols: number,
    fileSize: string,
    insights?: ColumnInsight[],
    rowsData?: Record<string, any>[],
    fileId?: string,
    qualityScore?: number,
    duplicateCount?: number,
    anomalies?: string[]
  ) => {
    setCurrentFilename(filename);
    setCurrentFileId(fileId || null);
    setCurrentRows(rows);
    setCurrentCols(cols);
    setCurrentFileSize(fileSize);
    setCurrentQualityScore(qualityScore);
    setCurrentDuplicateCount(duplicateCount ?? 0);
    setCurrentAnomalies(anomalies || []);
    setColumnInsights(insights || []);
    setRawRows(rowsData || []);
    setSteps([]);
    setWorkflowId(null);
    setContentHash(null);
    setJobResult(null);
    setDatasetCount((prev) => prev + 1);
  };

  const handlePlanGenerated = (plan: PlanWorkflowResult) => {
    setWorkflowId(plan.workflowId);
    setContentHash(plan.contentHash);
    setSteps(plan.steps);
  };

  const handleExecutionCompleted = (result?: JobExecutionResult) => {
    if (result) {
      setJobResult(result);
    }
    setWorkflowsRunCount((prev) => prev + 1);
  };

  const isStandaloneLayout =
    currentScreen === 'landing' ||
    currentScreen === 'auth' ||
    currentScreen === 'privacy' ||
    currentScreen === 'terms' ||
    currentScreen === 'notfound';

  const screenVariants = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' as const } },
    exit: { opacity: 0, y: -8, transition: { duration: 0.15, ease: 'easeIn' as const } },
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[#07080D] text-slate-100 flex flex-col relative font-sans selection:bg-red-500 selection:text-white overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-amber-400 focus:text-slate-950 focus:font-bold focus:text-xs"
        >
          Skip to main content
        </a>

        {showWelcomeSplash ? (
          <AnimatePresence mode="wait">
            <WelcomeSplashScreen
              key="welcome-splash"
              durationMs={2000}
              onComplete={() => setShowWelcomeSplash(false)}
            />
          </AnimatePresence>
        ) : isStandaloneLayout ? (
          <div className="flex-1 w-full flex flex-col">
            <Suspense fallback={<ScreenFallback />}>
              <AnimatePresence mode="wait">
                {currentScreen === 'landing' && (
                  <motion.div
                    key="landing"
                    variants={screenVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="w-full"
                  >
                    <LandingScreen
                      onNavigate={navigateTo}
                      onAuthSuccess={handleAuthSuccess}
                      onOpenCookieSettings={() => setCookieModalForced(true)}
                    />
                  </motion.div>
                )}
                {currentScreen === 'auth' && (
                  <motion.div
                    key="auth"
                    variants={screenVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="w-full"
                  >
                    <AuthScreen onNavigate={navigateTo} onAuthSuccess={handleAuthSuccess} />
                  </motion.div>
                )}
                {(currentScreen === 'privacy' || currentScreen === 'terms') && (
                  <motion.div
                    key={currentScreen}
                    variants={screenVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="w-full"
                  >
                    <LegalScreen docType={currentScreen} onNavigate={navigateTo} />
                  </motion.div>
                )}
                {currentScreen === 'notfound' && (
                  <motion.div
                    key="notfound"
                    variants={screenVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="w-full"
                  >
                    <NotFoundScreen onNavigate={navigateTo} />
                  </motion.div>
                )}
              </AnimatePresence>
            </Suspense>
          </div>
        ) : (
          <div className="flex-1 flex flex-row overflow-hidden min-h-screen">
            <Sidebar
              currentScreen={currentScreen}
              onNavigate={navigateTo}
              onLogout={handleLogout}
              artifactsCount={jobResult?.artifacts?.length || 0}
            />
            <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-8">
              <HeaderBar
                backendOnline={backendOnline}
                employeeId={employeeSession?.employeeId}
                employeeName={employeeSession?.employeeName}
              />
              <main id="main-content" className="flex-1 p-4 sm:p-7 max-w-7xl w-full mx-auto">
                <Breadcrumbs currentScreen={currentScreen} onNavigate={navigateTo} />
                <Suspense fallback={<ScreenFallback />}>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentScreen}
                      variants={screenVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="w-full"
                    >
                      {currentScreen === 'dashboard' && (
                        <DashboardScreen
                          onNavigate={navigateTo}
                          datasetCount={datasetCount}
                          workflowsRunCount={workflowsRunCount}
                          lastActiveFile={currentFilename}
                          employeeId={employeeSession?.employeeId}
                          employeeName={employeeSession?.employeeName}
                          workspaceDb={employeeSession?.workspaceDb}
                          currentRows={currentRows}
                          currentCols={currentCols}
                          columnInsights={columnInsights}
                          lastJobResult={jobResult}
                        />
                      )}
                      {currentScreen === 'upload' && (
                        <UploadScreen onNavigate={navigateTo} onFileLoaded={handleFileLoaded} />
                      )}
                      {currentScreen === 'profile' && (
                        <DatasetProfileScreen
                          onNavigate={navigateTo}
                          filename={currentFilename}
                          rows={currentRows}
                          cols={currentCols}
                          fileSize={currentFileSize}
                          qualityScore={currentQualityScore}
                          duplicateCount={currentDuplicateCount}
                          anomalies={currentAnomalies}
                          columnInsights={columnInsights}
                          rawRows={rawRows}
                        />
                      )}
                      {currentScreen === 'builder' && (
                        <WorkflowBuilderScreen
                          onNavigate={navigateTo}
                          onStepsUpdated={setSteps}
                          onPlanGenerated={handlePlanGenerated}
                          currentSteps={steps}
                          filename={currentFilename}
                          fileId={currentFileId}
                        />
                      )}
                      {currentScreen === 'approve' && (
                        <ReviewApproveScreen
                          onNavigate={navigateTo}
                          steps={steps}
                          workflowId={workflowId}
                          contentHash={contentHash}
                          onStartExecution={() => navigateTo('execution')}
                        />
                      )}
                      {currentScreen === 'execution' && (
                        <ExecutionProgressScreen
                          onNavigate={navigateTo}
                          steps={steps}
                          workflowId={workflowId}
                          fileId={currentFileId}
                          filename={currentFilename}
                          onExecutionCompleted={handleExecutionCompleted}
                        />
                      )}
                      {currentScreen === 'results' && (
                        <ResultsDownloadScreen
                          onNavigate={navigateTo}
                          filename={currentFilename}
                          stepsCount={steps.length}
                          jobResult={jobResult}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </Suspense>
              </main>
            </div>
          </div>
        )}

        {!showWelcomeSplash && (
          <CookieConsentBanner
            onNavigate={navigateTo}
            forceOpen={cookieModalForced}
            onDismissForce={() => setCookieModalForced(false)}
          />
        )}
      </div>
    </ThemeProvider>
  );
}

export default App;
