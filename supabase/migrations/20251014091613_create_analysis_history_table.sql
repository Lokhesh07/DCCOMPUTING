/*
  # Create Analysis History Table

  1. New Tables
    - `analysis_history`
      - `id` (uuid, primary key) - Unique identifier for each analysis
      - `filename` (text) - Original filename of the uploaded image
      - `file_url` (text) - URL to the stored file in Supabase Storage
      - `verdict` (text) - Analysis verdict: real, deepfake, manipulated, or inconclusive
      - `confidence` (numeric) - Confidence score between 0 and 1
      - `method_suspected` (text) - Suspected manipulation method
      - `explanation` (text) - Human-readable explanation of the analysis
      - `evidence` (jsonb) - JSON object containing detailed evidence and artifact scores
      - `recommendation` (text) - Recommended next steps for the user
      - `created_at` (timestamptz) - Timestamp of when the analysis was performed

  2. Security
    - Enable RLS on `analysis_history` table
    - Add policy for public read access (anyone can view analysis history)
    - Add policy for public insert access (anyone can create analysis records)

  3. Notes
    - This table stores the complete analysis results for each image processed
    - The evidence field stores the full JSON structure including faces_detected and artifact_scores
    - Public access is enabled since this is a demo application without authentication
*/

CREATE TABLE IF NOT EXISTS analysis_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filename text NOT NULL,
  file_url text NOT NULL,
  verdict text NOT NULL CHECK (verdict IN ('real', 'deepfake', 'manipulated', 'inconclusive')),
  confidence numeric NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
  method_suspected text NOT NULL CHECK (method_suspected IN ('ai-synthesis', 'face-swap', 'compositing', 'unknown')),
  explanation text NOT NULL,
  evidence jsonb NOT NULL,
  recommendation text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE analysis_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view analysis history"
  ON analysis_history
  FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create analysis records"
  ON analysis_history
  FOR INSERT
  WITH CHECK (true);
