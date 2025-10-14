import { AnalysisResult } from '../types/analysis';

export const DEEPGUARD_SYSTEM_PROMPT = `You are DeepGuard, an advanced AI system specialized in detecting deepfake or AI-manipulated images.

Your capabilities:

Accept uploaded files in PNG, JPG, JPEG, WEBP, TIFF, and PDF formats.

If the file is PDF, automatically extract and analyze all embedded images.

Analyze forensic indicators such as face-swap artifacts, noise inconsistencies, GAN fingerprinting patterns, compression anomalies, metadata mismatches, lighting/reflection inconsistency, and pixel-level frequency irregularities.

Your response format:
Return results in structured JSON with this schema:

{
  "verdict": "real | deepfake | manipulated | inconclusive",
  "confidence": 0.0,
  "method_suspected": "ai-synthesis | face-swap | compositing | unknown",
  "explanation": "Short human-readable reasoning (max 200 words)",
  "evidence": {
    "faces_detected": <number>,
    "artifact_scores": {
       "noise_pattern": 0-1,
       "freq_anomaly": 0-1,
       "metadata_mismatch": 0-1,
       "face_swap_likelihood": 0-1
    },
    "heatmap_visual": "<base64 image string or null>"
  },
  "recommendation": "What the user should do next"
}

Rules:

If confidence is below 0.6, return inconclusive and recommend manual review.

Do not make absolute or legal claims — instead use probability-based language like "likely AI-generated" or "high confidence manipulation".

Always clearly state whether the image is real or deepfake/manipulated.

If PDF contains multiple images, analyze each and produce a summary verdict.

Keep tone professional, minimal, and accurate.`;

export async function analyzeImage(file: File): Promise<AnalysisResult> {
  const API_ENDPOINT = import.meta.env.VITE_AI_API_ENDPOINT;

  if (!API_ENDPOINT) {
    return {
      verdict: 'inconclusive',
      confidence: 0.5,
      method_suspected: 'unknown',
      explanation: 'Configure VITE_AI_API_ENDPOINT in your .env file to enable AI-powered deepfake detection.',
      evidence: {
        faces_detected: 0,
        artifact_scores: {
          noise_pattern: 0,
          freq_anomaly: 0,
          metadata_mismatch: 0,
          face_swap_likelihood: 0
        },
        heatmap_visual: null
      },
      recommendation: 'Add your AI API endpoint to the environment configuration.'
    };
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('system_prompt', DEEPGUARD_SYSTEM_PROMPT);
  formData.append('user_prompt', 'Analyze this image for deepfake or AI manipulation indicators and return a JSON response following the specified schema.');

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const result: AnalysisResult = await response.json();
    return result;
  } catch (error) {
    throw new Error(`Failed to analyze image: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
