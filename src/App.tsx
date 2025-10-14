import { useState } from 'react';
import { Shield, History } from 'lucide-react';
import { FileUpload } from './components/FileUpload';
import { AnalysisResults } from './components/AnalysisResults';
import { HistoryPanel } from './components/HistoryPanel';
import { analyzeImage } from './services/deepguard';
import { AnalysisResult, AnalysisRecord } from './types/analysis';

function App() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const handleFileSelect = async (file: File) => {
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const analysisResult = await analyzeImage(file);
      setResult(analysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during analysis');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNewAnalysis = () => {
    setResult(null);
    setError(null);
  };

  const handleSelectHistoryRecord = (record: AnalysisRecord) => {
    setResult(record.result);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">DeepGuard</h1>
                <p className="text-sm text-slate-600">Advanced AI Deepfake Detection</p>
              </div>
            </div>
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <History className="w-5 h-5" />
              <span className="font-medium">History</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!result && !error && (
          <div className="flex flex-col items-center">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                Upload an Image for Analysis
              </h2>
              <p className="text-slate-600 max-w-2xl">
                Our advanced AI system analyzes images for deepfake indicators including face-swap artifacts,
                noise inconsistencies, GAN fingerprinting patterns, and metadata anomalies.
              </p>
            </div>
            <FileUpload onFileSelect={handleFileSelect} isAnalyzing={isAnalyzing} />
            {isAnalyzing && (
              <div className="mt-8 flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-slate-600 font-medium">Analyzing image...</p>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <h3 className="text-red-900 font-semibold mb-2">Analysis Error</h3>
              <p className="text-red-700 mb-4">{error}</p>
              <button
                onClick={handleNewAnalysis}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {result && (
          <div className="flex flex-col items-center">
            <AnalysisResults result={result} />
            <button
              onClick={handleNewAnalysis}
              className="mt-8 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Analyze Another Image
            </button>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-slate-600 text-sm">
            <p className="mb-2">
              DeepGuard uses advanced forensic analysis to detect AI-manipulated media
            </p>
            <p className="text-slate-500">
              Results are probability-based and should be used as guidance, not absolute proof
            </p>
          </div>
        </div>
      </footer>

      <HistoryPanel
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onSelectRecord={handleSelectHistoryRecord}
      />
    </div>
  );
}

export default App;
