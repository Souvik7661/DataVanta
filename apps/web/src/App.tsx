import { useState, useEffect, lazy, Suspense } from 'react';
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
import { WelcomePopup } from './components/ui/WelcomePopup';
import { LandingScreen } from './components/screens/LandingScreen';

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

const ScreenFallback = () => (
  <div className="w-full py-20 flex flex-col items-center justify-center gap-3 text-xs text-slate-400">
    <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
    <span>Loading workspace view...</span>
  </div>
);

export function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenView>('landing');
  const [employeeSession, setEmployeeSession] = useState<EmployeeSession | null>(() => {
    try {
      const raw = sessionStorage.getItem('datavanta_current_session');
      if (raw) {
        return JSON.parse(raw) as EmployeeSession;
      }
      const legacyId = sessionStorage.getItem('datavanta_current_employee');
      if (legacyId) {
        return {
          employeeId: legacyId,
          employeeName: legacyId,
          workspaceDb: `emp_work_${legacyId.toLowerCase()}`,
        };
      }
      return null;
    } catch {
      return null;
    }
  });
  const [showWelcomePopup, setShowWelcomePopup] = useState<boolean>(false);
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

  useEffect(() => {
    apiClient.checkHealth().then(setBackendOnline);
  }, []);

  const handleAuthSuccess = (session: EmployeeSession) => {
    setEmployeeSession(session);
    apiClient.setActiveEmployeeId(session.employeeId);
    setShowWelcomePopup(true);
    try {
      sessionStorage.setItem('datavanta_current_session', JSON.stringify(session));
      sessionStorage.setItem('datavanta_current_employee', session.employeeId);
    } catch {
      // ignore storage restrictions
    }
  };

  const handleLogout = () => {
    setEmployeeSession(null);
    setShowWelcomePopup(false);
    apiClient.setActiveEmployeeId(null);
    try {
      sessionStorage.removeItem('datavanta_current_session');
      sessionStorage.removeItem('datavanta_current_employee');
    } catch {
      // ignore storage restrictions
    }
    setCurrentScreen('landing');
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
    // Reset old workflow & execution when a new dataset is ingested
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

  const isStandaloneLayout = currentScreen === 'landing' || currentScreen === 'auth';

  const screenVariants = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' as const } },
    exit: { opacity: 0, y: -8, transition: { duration: 0.15, ease: 'easeIn' as const } },
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[#07080D] text-slate-100 flex flex-col relative font-sans selection:bg-red-500 selection:text-white overflow-x-hidden">
        <WelcomePopup
          session={employeeSession}
          open={showWelcomePopup}
          onClose={() => setShowWelcomePopup(false)}
        />
        {isStandaloneLayout ? (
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
                  <LandingScreen onNavigate={setCurrentScreen} onAuthSuccess={handleAuthSuccess} />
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
                  <AuthScreen onNavigate={setCurrentScreen} onAuthSuccess={handleAuthSuccess} />
                </motion.div>
              )}
              </AnimatePresence>
            </Suspense>
          </div>
        ) : (
          <div className="flex-1 flex flex-row overflow-hidden min-h-screen">
            <Sidebar
              currentScreen={currentScreen}
              onNavigate={setCurrentScreen}
              onLogout={handleLogout}
              artifactsCount={jobResult?.artifacts?.length || 0}
            />
            <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-8">
              <HeaderBar
                backendOnline={backendOnline}
                employeeId={employeeSession?.employeeId}
                employeeName={employeeSession?.employeeName}
              />
              <main className="flex-1 p-5 sm:p-7 max-w-7xl w-full mx-auto">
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
                        onNavigate={setCurrentScreen}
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
                      <UploadScreen onNavigate={setCurrentScreen} onFileLoaded={handleFileLoaded} />
                    )}
                    {currentScreen === 'profile' && (
                      <DatasetProfileScreen
                        onNavigate={setCurrentScreen}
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
                        onNavigate={setCurrentScreen}
                        onStepsUpdated={setSteps}
                        onPlanGenerated={handlePlanGenerated}
                        currentSteps={steps}
                        filename={currentFilename}
                        fileId={currentFileId}
                      />
                    )}
                    {currentScreen === 'approve' && (
                      <ReviewApproveScreen
                        onNavigate={setCurrentScreen}
                        steps={steps}
                        workflowId={workflowId}
                        contentHash={contentHash}
                        onStartExecution={() => setCurrentScreen('execution')}
                      />
                    )}
                    {currentScreen === 'execution' && (
                      <ExecutionProgressScreen
                        onNavigate={setCurrentScreen}
                        steps={steps}
                        workflowId={workflowId}
                        fileId={currentFileId}
                        filename={currentFilename}
                        onExecutionCompleted={handleExecutionCompleted}
                      />
                    )}
                    {currentScreen === 'results' && (
                      <ResultsDownloadScreen
                        onNavigate={setCurrentScreen}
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
      </div>
    </ThemeProvider>
  );
}

export default App;
