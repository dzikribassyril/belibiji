/**
 * AI service client for sentiment analysis.
 */

const AI_BASE_URL = process.env.AI_SERVICE_URL || "http://localhost:8001";

export async function analyzeSentiment(reviewText, reviewId = null) {
  const res = await fetch(`${AI_BASE_URL}/api/sentiment/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: reviewText,
      review_id: reviewId,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`AI service error: ${err.detail || res.statusText}`);
  }

  return res.json();
}
