import { AlertCircle, CheckCircle, XCircle, HelpCircle, Shield } from 'lucide-react';
import { AnalysisResult } from '../types/analysis';

interface AnalysisResultsProps {
  result: AnalysisResult;
}

export function AnalysisResults({ result }: AnalysisResultsProps) {
  const getVerdictIcon = () => {
    switch (result.verdict) {
      case 'real':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'deepfake':
      case 'manipulated':
        return <XCircle className="w-16 h-16 text-red-500" />;
      case 'inconclusive':
        return <HelpCircle className="w-16 h-16 text-yellow-500" />;
    }
  };

  const getVerdictColor = () => {
    switch (result.verdict) {
      case 'real':
        return 'text-green-700 bg-green-50 border-green-200';
      case 'deepfake':
      case 'manipulated':
        return 'text-red-700 bg-red-50 border-red-200';
      case 'inconclusive':
        return 'text-yellow-700 bg-yellow-50 border-yellow-200';
    }
  };

  const getConfidenceColor = () => {
    if (result.confidence >= 0.8) return 'text-green-600';
    if (result.confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="w-full max-w-4xl bg-white rounded-lg shadow-lg p-8">
      <div className="flex flex-col items-center mb-8">
        {getVerdictIcon()}
        <h2 className="text-3xl font-bold mt-4 mb-2 capitalize">{result.verdict}</h2>
        <div className={`px-4 py-2 rounded-full text-sm font-medium ${getVerdictColor()} border`}>
          Confidence: <span className={getConfidenceColor()}>{(result.confidence * 100).toFixed(1)}%</span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Method Suspected
          </h3>
          <p className="text-gray-900 capitalize">{result.method_suspected.replace('-', ' ')}</p>
        </div>

        <div className="p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Faces Detected
          </h3>
          <p className="text-gray-900">{result.evidence.faces_detected}</p>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="font-semibold text-gray-700 mb-3">Explanation</h3>
        <p className="text-gray-700 leading-relaxed">{result.explanation}</p>
      </div>

      <div className="mb-6">
        <h3 className="font-semibold text-gray-700 mb-3">Artifact Analysis</h3>
        <div className="grid grid-cols-2 gap-4">
          {Object.entries(result.evidence.artifact_scores).map(([key, value]) => (
            <div key={key} className="flex flex-col">
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-600 capitalize">{key.replace('_', ' ')}</span>
                <span className="text-sm font-medium text-gray-900">{(value * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    value >= 0.7 ? 'bg-red-500' : value >= 0.4 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${value * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">Recommendation</h3>
        <p className="text-blue-800">{result.recommendation}</p>
      </div>
    </div>
  );
}
