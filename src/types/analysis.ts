export interface ArtifactScores {
  noise_pattern: number;
  freq_anomaly: number;
  metadata_mismatch: number;
  face_swap_likelihood: number;
}

export interface Evidence {
  faces_detected: number;
  artifact_scores: ArtifactScores;
  heatmap_visual: string | null;
}

export interface AnalysisResult {
  verdict: 'real' | 'deepfake' | 'manipulated' | 'inconclusive';
  confidence: number;
  method_suspected: 'ai-synthesis' | 'face-swap' | 'compositing' | 'unknown';
  explanation: string;
  evidence: Evidence;
  recommendation: string;
}

export interface AnalysisRecord {
  id: string;
  filename: string;
  file_url: string;
  result: AnalysisResult;
  created_at: string;
}
