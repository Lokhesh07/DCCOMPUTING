import { AlertCircle, CheckCircle, XCircle, HelpCircle, Shield } from 'lucide-react';
import { AnalysisResult } from '../types/analysis';

interface AnalysisResultsProps {
  result: AnalysisResult;
}

export function AnalysisResults({ result }: AnalysisResultsProps) {
  const getVerdictIcon = () => {
    switch (result.verdict) {
      case 'real':
        return <CheckCircle className="w-24 h-24 text-green-400" />;
      case 'deepfake':
      case 'manipulated':
        return <XCircle className="w-24 h-24 text-red-400" />;
      case 'inconclusive':
        return <HelpCircle className="w-24 h-24 text-yellow-400" />;
    }
  };

  const getVerdictColor = () => {
    switch (result.verdict) {
      case 'real':
        return 'text-green-400 bg-green-500/10 border-green-400/50';
      case 'deepfake':
      case 'manipulated':
        return 'text-red-400 bg-red-500/10 border-red-400/50';
      case 'inconclusive':
        return 'text-yellow-400 bg-yellow-500/10 border-yellow-400/50';
    }
  };

  const getConfidenceColor = () => {
    if (result.confidence >= 0.8) return 'text-green-400';
    if (result.confidence >= 0.6) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getVerdictGlow = () => {
    switch (result.verdict) {
      case 'real':
        return 'shadow-2xl shadow-green-500/50';
      case 'deepfake':
      case 'manipulated':
        return 'shadow-2xl shadow-red-500/50';
      case 'inconclusive':
        return 'shadow-2xl shadow-yellow-500/50';
    }
  };

  return (
    <div className={`w-full max-w-4xl bg-gray-900/90 backdrop-blur-xl rounded-lg border border-cyan-500/30 p-10 ${getVerdictGlow()}`}>
      <div className="flex flex-col items-center mb-10">
        <div className="mb-6">{getVerdictIcon()}</div>
        <h2 className="text-6xl font-black mt-2 mb-4 uppercase tracking-wider" style={{
          background: result.verdict === 'real' ? 'linear-gradient(to right, #4ade80, #22d3ee)' : 'linear-gradient(to right, #f87171, #fb923c)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>{result.verdict}</h2>
        <div className={`px-6 py-3 rounded-lg text-base font-bold ${getVerdictColor()} border-2 backdrop-blur-xl font-mono`}>
          CONFIDENCE: <span className={getConfidenceColor()}>{(result.confidence * 100).toFixed(1)}%</span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="p-5 bg-gray-950/50 rounded-lg border border-cyan-500/20 backdrop-blur-xl">
          <h3 className="font-semibold text-cyan-400 mb-3 flex items-center gap-2 font-mono text-xs tracking-wider">
            <Shield className="w-5 h-5" />
            METHOD SUSPECTED
          </h3>
          <p className="text-white text-lg uppercase tracking-wide">{result.method_suspected.replace('-', ' ')}</p>
        </div>

        <div className="p-5 bg-gray-950/50 rounded-lg border border-cyan-500/20 backdrop-blur-xl">
          <h3 className="font-semibold text-cyan-400 mb-3 flex items-center gap-2 font-mono text-xs tracking-wider">
            <AlertCircle className="w-5 h-5" />
            FACES DETECTED
          </h3>
          <p className="text-white text-lg font-bold">{result.evidence.faces_detected}</p>
        </div>
      </div>

      <div className="mb-8 p-5 bg-gray-950/30 rounded-lg border border-cyan-500/20">
        <h3 className="font-semibold text-cyan-400 mb-3 font-mono text-xs tracking-wider">ANALYSIS EXPLANATION</h3>
        <p className="text-gray-300 leading-relaxed">{result.explanation}</p>
      </div>

      <div className="mb-8 p-5 bg-gray-950/30 rounded-lg border border-cyan-500/20">
        <h3 className="font-semibold text-cyan-400 mb-4 font-mono text-xs tracking-wider">ARTIFACT FORENSICS</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Object.entries(result.evidence.artifact_scores).map(([key, value]) => (
            <div key={key} className="flex flex-col">
              <div className="flex justify-between mb-2">
                <span className="text-xs text-cyan-400/80 uppercase font-mono tracking-wider">{key.replace('_', ' ')}</span>
                <span className="text-sm font-bold text-white">{(value * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-3 border border-cyan-500/20">
                <div
                  className={`h-full rounded-full transition-all ${
                    value >= 0.7 ? 'bg-gradient-to-r from-red-500 to-red-400 shadow-lg shadow-red-500/50' :
                    value >= 0.4 ? 'bg-gradient-to-r from-yellow-500 to-yellow-400 shadow-lg shadow-yellow-500/50' :
                    'bg-gradient-to-r from-green-500 to-green-400 shadow-lg shadow-green-500/50'
                  }`}
                  style={{ width: `${value * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-5 bg-cyan-950/30 border-2 border-cyan-500/30 rounded-lg backdrop-blur-xl">
        <h3 className="font-semibold text-cyan-300 mb-3 font-mono text-xs tracking-wider">RECOMMENDATION</h3>
        <p className="text-cyan-100/90 leading-relaxed">{result.recommendation}</p>
      </div>
    </div>
  );
}
