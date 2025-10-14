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
        return 'text-green-400 bg-green-500/20 border border-green-400/30';
      case 'deepfake':
      case 'manipulated':
        return 'text-red-400 bg-red-500/20 border border-red-400/30';
      case 'inconclusive':
        return 'text-yellow-400 bg-yellow-500/20 border border-yellow-400/30';
      default:
        return 'text-gray-400 bg-gray-500/20 border border-gray-400/30';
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
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-gray-950 shadow-2xl border-l border-cyan-500/30">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b border-cyan-500/30 bg-gray-900/50">
            <h2 className="text-2xl font-bold text-white tracking-tight font-mono">SCAN HISTORY</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-cyan-500/10 rounded-lg transition-colors border border-cyan-500/30"
            >
              <X className="w-6 h-6 text-cyan-400" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 bg-gradient-to-b from-gray-950 to-black">
            {loading && (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
              </div>
            )}

            {error && (
              <div className="bg-red-950/50 border border-red-500/50 rounded-lg p-4 backdrop-blur-xl">
                <p className="text-red-300">{error}</p>
              </div>
            )}

            {!loading && !error && history.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 font-mono">NO SCAN HISTORY</p>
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
                    className="w-full text-left p-5 bg-gray-900/50 border border-cyan-500/20 rounded-lg hover:border-cyan-400/50 hover:shadow-lg hover:shadow-cyan-500/20 transition-all backdrop-blur-xl"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-cyan-100 truncate flex-1">
                        {record.filename}
                      </h3>
                      <span
                        className={`ml-2 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider ${getVerdictColor(
                          record.result.verdict
                        )}`}
                      >
                        {record.result.verdict}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-400 font-mono">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(record.created_at)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        <span>{(record.result.confidence * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-gray-400 line-clamp-2">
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
