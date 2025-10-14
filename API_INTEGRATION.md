# DeepGuard API Integration Guide

## Overview

DeepGuard uses a modular API structure to connect to your AI deepfake detection backend. The system sends images and the DeepGuard prompt to your API endpoint and expects a structured JSON response.

## Environment Configuration

Add your AI API endpoint to `.env`:

```bash
VITE_AI_API_ENDPOINT=https://your-api-endpoint.com/analyze
```

## API Request Format

The frontend sends a `multipart/form-data` POST request with:

```
FormData Fields:
- file: The uploaded image file (PNG, JPG, JPEG, WEBP, TIFF, or PDF)
- system_prompt: The complete DeepGuard system prompt (see below)
- user_prompt: "Analyze this image for deepfake or AI manipulation indicators..."
```

## Expected API Response

Your API must return JSON matching this exact schema:

```json
{
  "verdict": "real | deepfake | manipulated | inconclusive",
  "confidence": 0.85,
  "method_suspected": "ai-synthesis | face-swap | compositing | unknown",
  "explanation": "Analysis explanation here (max 200 words)",
  "evidence": {
    "faces_detected": 1,
    "artifact_scores": {
      "noise_pattern": 0.72,
      "freq_anomaly": 0.65,
      "metadata_mismatch": 0.12,
      "face_swap_likelihood": 0.89
    },
    "heatmap_visual": null
  },
  "recommendation": "What the user should do next"
}
```

## DeepGuard System Prompt

The complete system prompt is available in `src/services/deepguard.ts` as `DEEPGUARD_SYSTEM_PROMPT`:

```
You are DeepGuard, an advanced AI system specialized in detecting deepfake or AI-manipulated images.

Your capabilities:

Accept uploaded files in PNG, JPG, JPEG, WEBP, TIFF, and PDF formats.

If the file is PDF, automatically extract and analyze all embedded images.

Analyze forensic indicators such as face-swap artifacts, noise inconsistencies,
GAN fingerprinting patterns, compression anomalies, metadata mismatches,
lighting/reflection inconsistency, and pixel-level frequency irregularities.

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

Do not make absolute or legal claims — instead use probability-based language
like "likely AI-generated" or "high confidence manipulation".

Always clearly state whether the image is real or deepfake/manipulated.

If PDF contains multiple images, analyze each and produce a summary verdict.

Keep tone professional, minimal, and accurate.
```

## Backend Implementation Examples

### Option 1: Using OpenAI Vision API

```python
import openai
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route('/analyze', methods=['POST'])
def analyze():
    file = request.files['file']
    system_prompt = request.form['system_prompt']
    user_prompt = request.form['user_prompt']

    # Convert image to base64
    import base64
    image_data = base64.b64encode(file.read()).decode('utf-8')

    # Call OpenAI Vision API
    response = openai.ChatCompletion.create(
        model="gpt-4-vision-preview",
        messages=[
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": user_prompt},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{image_data}"
                        }
                    }
                ]
            }
        ],
        response_format={"type": "json_object"}
    )

    return jsonify(response.choices[0].message.content)
```

### Option 2: Using Claude Vision API

```python
import anthropic
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route('/analyze', methods=['POST'])
def analyze():
    file = request.files['file']
    system_prompt = request.form['system_prompt']
    user_prompt = request.form['user_prompt']

    client = anthropic.Anthropic(api_key="your-api-key")

    # Convert image to base64
    import base64
    image_data = base64.b64encode(file.read()).decode('utf-8')

    message = client.messages.create(
        model="claude-3-5-sonnet-20241022",
        max_tokens=1024,
        system=system_prompt,
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "image",
                        "source": {
                            "type": "base64",
                            "media_type": file.content_type,
                            "data": image_data,
                        },
                    },
                    {
                        "type": "text",
                        "text": user_prompt
                    }
                ],
            }
        ],
    )

    return jsonify(message.content[0].text)
```

### Option 3: Using Custom ML Model

```python
import torch
from flask import Flask, request, jsonify
from your_model import DeepfakeDetector

app = Flask(__name__)
model = DeepfakeDetector.load('path/to/model')

@app.route('/analyze', methods=['POST'])
def analyze():
    file = request.files['file']

    # Load and process image
    image = process_image(file)

    # Run detection
    verdict, confidence, method = model.predict(image)

    # Analyze artifacts
    artifacts = model.analyze_artifacts(image)

    return jsonify({
        "verdict": verdict,
        "confidence": float(confidence),
        "method_suspected": method,
        "explanation": generate_explanation(verdict, confidence, artifacts),
        "evidence": {
            "faces_detected": detect_faces(image),
            "artifact_scores": artifacts,
            "heatmap_visual": None
        },
        "recommendation": generate_recommendation(verdict, confidence)
    })
```

## Frontend Integration Code

The integration is already implemented in `src/services/deepguard.ts`:

```typescript
export async function analyzeImage(file: File): Promise<AnalysisResult> {
  const API_ENDPOINT = import.meta.env.VITE_AI_API_ENDPOINT;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('system_prompt', DEEPGUARD_SYSTEM_PROMPT);
  formData.append('user_prompt', 'Analyze this image...');

  const response = await fetch(API_ENDPOINT, {
    method: 'POST',
    body: formData,
  });

  return await response.json();
}
```

## Testing Without API

The app gracefully handles missing API configuration and displays a message to configure the endpoint.

## CORS Configuration

Ensure your API endpoint has CORS enabled:

```python
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
```

## Error Handling

The frontend handles:
- Missing API endpoint configuration
- Network errors
- Invalid JSON responses
- HTTP error status codes

All errors are displayed to users with clear messaging.

## Database Integration

Analysis results are automatically saved to Supabase:
- Table: `analysis_history`
- Stored: filename, verdict, confidence, evidence, timestamps
- Accessible via History panel in UI

## Security Considerations

1. Never expose API keys in frontend code
2. Use environment variables for sensitive data
3. Implement rate limiting on your API
4. Validate file types and sizes
5. Sanitize all user inputs
6. Use HTTPS for API endpoints

## Next Steps

1. Set up your AI backend endpoint
2. Add `VITE_AI_API_ENDPOINT` to `.env`
3. Test with sample images
4. Monitor API performance and costs
5. Implement caching if needed for repeated analyses
