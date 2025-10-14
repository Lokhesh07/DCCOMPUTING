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
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black">
      <header className="bg-gray-950/50 backdrop-blur-xl border-b border-cyan-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg shadow-lg shadow-cyan-500/50">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">DEEPGUARD</h1>
                <p className="text-sm text-cyan-400 font-mono">AI DETECTION SYSTEM</p>
              </div>
            </div>
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 rounded-lg transition-all border border-cyan-500/30 hover:border-cyan-400/50"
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
              <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
                UPLOAD IMAGE FOR ANALYSIS
              </h2>
              <p className="text-gray-400 max-w-2xl text-sm">
                Advanced forensic analysis detecting face-swap artifacts, GAN patterns, noise inconsistencies, and metadata anomalies
              </p>
            </div>
            <FileUpload onFileSelect={handleFileSelect} isAnalyzing={isAnalyzing} />
            {isAnalyzing && (
              <div className="mt-8 flex flex-col items-center">
                <div className="relative">
                  <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-500"></div>
                  <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-2 border-cyan-500 opacity-20"></div>
                </div>
                <p className="mt-6 text-cyan-400 font-mono text-sm tracking-wider">SCANNING IMAGE...</p>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-red-950/50 border border-red-500/50 rounded-lg p-6 backdrop-blur-xl">
              <h3 className="text-red-400 font-semibold mb-2 font-mono">ANALYSIS ERROR</h3>
              <p className="text-red-300 mb-4">{error}</p>
              <button
                onClick={handleNewAnalysis}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all shadow-lg shadow-red-600/50"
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
              className="mt-8 px-8 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-medium rounded-lg hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg shadow-cyan-600/50 border border-cyan-400/30"
            >
              SCAN ANOTHER IMAGE
            </button>
          </div>
        )}
      </main>

      <footer className="bg-gray-950/50 backdrop-blur-xl border-t border-cyan-500/20 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500 text-xs font-mono">
            <p className="mb-2 text-cyan-400/70">
              DEEPGUARD // ADVANCED FORENSIC ANALYSIS SYSTEM
            </p>
            <p className="text-gray-600">
              PROBABILITY-BASED DETECTION // NOT ABSOLUTE PROOF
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
