import { useState, useEffect } from 'react';
import type { ScreenView, WorkflowStepItem, ColumnInsight } from './types';
import { Sidebar } from './components/Sidebar';
import { HeaderBar } from './components/HeaderBar';
import { NavigationDock } from './components/NavigationDock';
import { LandingScreen } from './components/screens/LandingScreen';
import { AuthScreen } from './components/screens/AuthScreen';
import { DashboardScreen } from './components/screens/DashboardScreen';
import { UploadScreen } from './components/screens/UploadScreen';
import { DatasetProfileScreen } from './components/screens/DatasetProfileScreen';
import { WorkflowBuilderScreen } from './components/screens/WorkflowBuilderScreen';
import { ReviewApproveScreen } from './components/screens/ReviewApproveScreen';
import { ExecutionProgressScreen } from './components/screens/ExecutionProgressScreen';
import { ResultsDownloadScreen } from './components/screens/ResultsDownloadScreen';

export function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenView>('landing');
  const [currentFilename, setCurrentFilename] = useState<string | null>(null);
  const [currentRows, setCurrentRows] = useState<number>(0);
  const [currentCols, setCurrentCols] = useState<number>(0);
  const [currentFileSize, setCurrentFileSize] = useState<string>('0 KB');
  const [columnInsights, setColumnInsights] = useState<ColumnInsight[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, any>[]>([]);
  const [steps, setSteps] = useState<WorkflowStepItem[]>([]);
  const [datasetCount, setDatasetCount] = useState<number>(0);
  const [workflowsRunCount, setWorkflowsRunCount] = useState<number>(0);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);

  useEffect(() => {
    fetch('/v1/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.status === 'healthy') setBackendOnline(true);
      })
      .catch(() => setBackendOnline(false));
  }, []);

  const handleFileLoaded = (
    filename: string,
    rows: number,
    cols: number,
    fileSize: string,
    insights?: ColumnInsight[],
    rowsData?: Record<string, any>[]
  ) => {
    setCurrentFilename(filename);
    setCurrentRows(rows);
    setCurrentCols(cols);
    setCurrentFileSize(fileSize);
    if (insights) setColumnInsights(insights);
    if (rowsData) setRawRows(rowsData);
    setDatasetCount((prev) => prev + 1);
  };

  const handleExecutionCompleted = () => {
    setWorkflowsRunCount((prev) => prev + 1);
  };

  const isStandaloneLayout = currentScreen === 'landing' || currentScreen === 'auth';

  return (
    <div className="min-h-screen bg-[#08080a] text-zinc-100 flex flex-col relative font-sans selection:bg-amber-500 selection:text-black">
      <NavigationDock
        currentScreen={currentScreen}
        onSelectScreen={(screen) => setCurrentScreen(screen)}
      />
      {isStandaloneLayout ? (
        <div className="flex-1 w-full flex flex-col transition-all duration-300 ease-in-out">
          {currentScreen === 'landing' && <LandingScreen onNavigate={setCurrentScreen} />}
          {currentScreen === 'auth' && <AuthScreen onNavigate={setCurrentScreen} />}
        </div>
      ) : (
        <div className="flex-1 flex flex-row overflow-hidden min-h-screen transition-all duration-300 ease-in-out">
          <Sidebar currentScreen={currentScreen} onNavigate={setCurrentScreen} />
          <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-20">
            <HeaderBar backendOnline={backendOnline} />
            <main className="flex-1 p-5 md:p-7 max-w-7xl w-full mx-auto">
              {currentScreen === 'dashboard' && (
                <DashboardScreen
                  onNavigate={setCurrentScreen}
                  datasetCount={datasetCount}
                  workflowsRunCount={workflowsRunCount}
                  lastActiveFile={currentFilename}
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
                  columnInsights={columnInsights}
                  rawRows={rawRows}
                />
              )}
              {currentScreen === 'builder' && (
                <WorkflowBuilderScreen
                  onNavigate={setCurrentScreen}
                  onStepsUpdated={setSteps}
                  currentSteps={steps}
                  filename={currentFilename}
                />
              )}
              {currentScreen === 'approve' && (
                <ReviewApproveScreen
                  onNavigate={setCurrentScreen}
                  steps={steps}
                  onStartExecution={() => setCurrentScreen('execution')}
                />
              )}
              {currentScreen === 'execution' && (
                <ExecutionProgressScreen
                  onNavigate={setCurrentScreen}
                  steps={steps}
                  filename={currentFilename}
                  onExecutionCompleted={handleExecutionCompleted}
                />
              )}
              {currentScreen === 'results' && (
                <ResultsDownloadScreen
                  onNavigate={setCurrentScreen}
                  filename={currentFilename}
                  stepsCount={steps.length || 5}
                />
              )}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
