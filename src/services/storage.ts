import { supabase } from '../lib/supabase';
import { AnalysisResult, AnalysisRecord } from '../types/analysis';

export async function saveAnalysisToHistory(
  filename: string,
  fileUrl: string,
  result: AnalysisResult
): Promise<void> {
  const { error } = await supabase.from('analysis_history').insert({
    filename,
    file_url: fileUrl,
    verdict: result.verdict,
    confidence: result.confidence,
    method_suspected: result.method_suspected,
    explanation: result.explanation,
    evidence: result.evidence,
    recommendation: result.recommendation,
  });

  if (error) {
    console.error('Error saving analysis to history:', error);
    throw new Error('Failed to save analysis to history');
  }
}

export async function getAnalysisHistory(limit: number = 50): Promise<AnalysisRecord[]> {
  const { data, error } = await supabase
    .from('analysis_history')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching analysis history:', error);
    throw new Error('Failed to fetch analysis history');
  }

  return data.map((record) => ({
    id: record.id,
    filename: record.filename,
    file_url: record.file_url,
    result: {
      verdict: record.verdict,
      confidence: record.confidence,
      method_suspected: record.method_suspected,
      explanation: record.explanation,
      evidence: record.evidence,
      recommendation: record.recommendation,
    },
    created_at: record.created_at,
  }));
}
