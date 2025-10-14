import { useEffect, useState } from 'react';
import { X, Calendar, TrendingUp } from 'lucide-react';
import { AnalysisRecord } from '../types/analysis';
import { getAnalysisHistory } from '../services/storage';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRecord: (record: AnalysisRecord) => void;
}

export function HistoryPanel({ isOpen, onClose, onSelectRecord }: HistoryPanelProps) {
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadHistory();
    }
  }, [isOpen]);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const records = await getAnalysisHistory(50);
      setHistory(records);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case 'real':
        return 'text-green-700 bg-green-100';
      case 'deepfake':
      case 'manipulated':
        return 'text-red-700 bg-red-100';
      case 'inconclusive':
        return 'text-yellow-700 bg-yellow-100';
      default:
        return 'text-gray-700 bg-gray-100';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b border-slate-200">
            <h2 className="text-2xl font-bold text-slate-900">Analysis History</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-slate-600" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {loading && (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700">{error}</p>
              </div>
            )}

            {!loading && !error && history.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-600">No analysis history yet</p>
              </div>
            )}

            {!loading && !error && history.length > 0 && (
              <div className="space-y-4">
                {history.map((record) => (
                  <button
                    key={record.id}
                    onClick={() => {
                      onSelectRecord(record);
                      onClose();
                    }}
                    className="w-full text-left p-4 bg-white border border-slate-200 rounded-lg hover:border-blue-400 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-slate-900 truncate flex-1">
                        {record.filename}
                      </h3>
                      <span
                        className={`ml-2 px-2 py-1 rounded text-xs font-medium capitalize ${getVerdictColor(
                          record.result.verdict
                        )}`}
                      >
                        {record.result.verdict}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(record.created_at)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-4 h-4" />
                        <span>{(record.result.confidence * 100).toFixed(0)}% confidence</span>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-slate-700 line-clamp-2">
                      {record.result.explanation}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
