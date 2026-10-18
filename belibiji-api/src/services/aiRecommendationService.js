/** Client for the ML-based agronomic ranking service. */

const AI_BASE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8001';
const REQUEST_TIMEOUT_MS = 3000;

export async function scoreAgronomicCandidates(conditions, candidates) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${AI_BASE_URL}/api/recommendations/agronomic-score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conditions, candidates }),
      signal: controller.signal,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || `AI service returned ${response.status}`);
    }
    return response.json();
  } finally {
    clearTimeout(timeout);
  }
}
