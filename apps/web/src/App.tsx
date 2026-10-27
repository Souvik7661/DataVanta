import { useState, useEffect } from 'react';
import type { ScreenView, WorkflowStepItem } from './types';
import { Sidebar } from './components/Sidebar';
import { HeaderBar } from './components/HeaderBar';
import { NavigationDock } from './components/NavigationDock';
import { MasterDesignBoard } from './components/MasterDesignBoard';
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
  const [viewMode, setViewMode] = useState<'app' | 'board'>('board');
  const [currentFilename, setCurrentFilename] = useState('Sales_March.xlsx');
  const [currentRows, setCurrentRows] = useState(12450);
  const [currentCols, setCurrentCols] = useState(18);
  const [backendOnline, setBackendOnline] = useState(false);

  const defaultSteps: WorkflowStepItem[] = [
    {
      id: 'step-1',
      stepNumber: 1,
      title: 'Inspect Dataset',
      description: 'Analyze structure and data quality metrics.',
      statusBadge: 'Dataset profile complete',
      operation: 'inspect_dataset',
      config: { sample_size: 1000, detect_anomalies: true },
    },
    {
      id: 'step-2',
      stepNumber: 2,
      title: 'Clean Data',
      description: 'Remove duplicates, handle missing values, standardize formats.',
      statusBadge: '3 data quality issues found',
      operation: 'remove_duplicates',
      config: { key_columns: ['Order ID'], keep: 'first', strip_non_printable: true },
    },
    {
      id: 'step-3',
      stepNumber: 3,
      title: 'Transform Data',
      description: 'Normalize customer names, parse dates, fix data types.',
      statusBadge: '5 transformations will be applied',
      operation: 'parse_date',
      config: { column: 'Order Date', target_format: '%Y-%m-%d', name_casing: 'titlecase' },
    },
    {
      id: 'step-4',
      stepNumber: 4,
      title: 'Aggregate & Analyze',
      description: 'Create regional summary and key performance metrics.',
      statusBadge: 'Generate summary by region',
      operation: 'aggregate',
      config: { group_by: ['Region'], metrics: ['sum(Sales Amount)', 'mean(Sales Amount)'] },
    },
    {
      id: 'step-5',
      stepNumber: 5,
      title: 'Export Results',
      description: 'Generate Excel file and insights report with formula guards.',
      statusBadge: 'Download Excel + Report',
      operation: 'export_dataset',
      config: { format: 'xlsx', sanitize_formulas: true, include_pdf: true },
    },
  ];

  const [steps, setSteps] = useState<WorkflowStepItem[]>(defaultSteps);

  useEffect(() => {
    fetch('/v1/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.status === 'healthy') setBackendOnline(true);
      })
      .catch(() => setBackendOnline(false));
  }, []);

  const handleFileLoaded = (filename: string, rows: number, cols: number) => {
    setCurrentFilename(filename);
    setCurrentRows(rows);
    setCurrentCols(cols);
  };

  const handleSelectScreenFromBoard = (screen: ScreenView) => {
    setCurrentScreen(screen);
    setViewMode('app');
  };

  const isStandaloneLayout = currentScreen === 'landing' || currentScreen === 'auth';

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 flex flex-col relative font-sans selection:bg-amber-500 selection:text-black">
      <NavigationDock
        currentScreen={currentScreen}
        onSelectScreen={(screen) => {
          setCurrentScreen(screen);
          setViewMode('app');
        }}
        viewMode={viewMode}
        onToggleViewMode={setViewMode}
      />
      {viewMode === 'board' ? (
        <main className="flex-1 w-full pb-20 transition-all duration-500 ease-in-out">
          <MasterDesignBoard
            onSelectScreen={handleSelectScreenFromBoard}
            steps={steps}
            filename={currentFilename}
            rows={currentRows}
            cols={currentCols}
          />
        </main>
      ) : isStandaloneLayout ? (
        <div className="flex-1 w-full flex flex-col transition-all duration-300 ease-in-out">
          {currentScreen === 'landing' && <LandingScreen onNavigate={setCurrentScreen} />}
          {currentScreen === 'auth' && <AuthScreen onNavigate={setCurrentScreen} />}
        </div>
      ) : (
        <div className="flex-1 flex flex-row overflow-hidden min-h-screen transition-all duration-300 ease-in-out">
          <Sidebar currentScreen={currentScreen} onNavigate={setCurrentScreen} />
          <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-20">
            <HeaderBar backendOnline={backendOnline} />
            <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
              {currentScreen === 'dashboard' && <DashboardScreen onNavigate={setCurrentScreen} />}
              {currentScreen === 'upload' && (
                <UploadScreen onNavigate={setCurrentScreen} onFileLoaded={handleFileLoaded} />
              )}
              {currentScreen === 'profile' && (
                <DatasetProfileScreen
                  onNavigate={setCurrentScreen}
                  filename={currentFilename}
                  rows={currentRows}
                  cols={currentCols}
                />
              )}
              {currentScreen === 'builder' && (
                <WorkflowBuilderScreen onNavigate={setCurrentScreen} onStepsUpdated={setSteps} />
              )}
              {currentScreen === 'approve' && (
                <ReviewApproveScreen
                  onNavigate={setCurrentScreen}
                  steps={steps}
                  onStartExecution={() => setCurrentScreen('execution')}
                />
              )}
              {currentScreen === 'execution' && (
                <ExecutionProgressScreen onNavigate={setCurrentScreen} steps={steps} />
              )}
              {currentScreen === 'results' && <ResultsDownloadScreen onNavigate={setCurrentScreen} />}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
