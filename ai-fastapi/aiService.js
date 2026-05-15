/**
 * Belibiji AI Service Integration
 * Drop this file into your Express.js server (e.g. services/aiService.js)
 * and call it from your review routes.
 */

const AI_BASE_URL = process.env.AI_SERVICE_URL || "http://localhost:8001";

/**
 * Analyze sentiment for a single review.
 * Call this right after a review is created/confirmed as paid.
 *
 * @param {string} reviewText
 * @param {string} [reviewId]
 * @returns {Promise<{sentiment, confidence, probabilities, emoji, color}>}
 */
async function analyzeSentiment(reviewText, reviewId = null) {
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

/**
 * Analyze sentiment for multiple reviews at once.
 *
 * @param {Array<{text, review_id?}>} reviews
 * @returns {Promise<{total, results, summary}>}
 */
async function analyzeSentimentBatch(reviews) {
  const res = await fetch(`${AI_BASE_URL}/api/sentiment/analyze-batch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reviews }),
  });

  if (!res.ok) throw new Error(`AI batch error: ${res.statusText}`);
  return res.json();
}

/**
 * Generate a summary for a product's reviews.
 *
 * @param {string} productName
 * @param {Array<{text, sentiment?, confidence?}>} reviews
 * @returns {Promise<Object>} summary with star_rating, aspect_analysis, recommendation, etc.
 */
async function summarizeProduct(productName, reviews) {
  const res = await fetch(`${AI_BASE_URL}/api/summary/product`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      entity_name: productName,
      reviews,
      auto_analyze: true, // will analyze reviews without sentiment field
    }),
  });

  if (!res.ok) throw new Error(`AI summary error: ${res.statusText}`);
  return res.json();
}

/**
 * Generate a summary for a seed/biji variety.
 */
async function summarizeSeedVariety(varietyName, reviews) {
  const res = await fetch(`${AI_BASE_URL}/api/summary/seed-variety`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ entity_name: varietyName, reviews, auto_analyze: true }),
  });

  if (!res.ok) throw new Error(`AI summary error: ${res.statusText}`);
  return res.json();
}

/**
 * Generate a summary for a supplier.
 */
async function summarizeSupplier(supplierName, reviews) {
  const res = await fetch(`${AI_BASE_URL}/api/summary/supplier`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ entity_name: supplierName, reviews, auto_analyze: true }),
  });

  if (!res.ok) throw new Error(`AI summary error: ${res.statusText}`);
  return res.json();
}

// ─── Example: Express route integration ──────────────────────────────────────
//
// router.post("/reviews", authenticateUser, async (req, res) => {
//   const { orderId, productId, text, rating } = req.body;
//
//   // 1. Save raw review to DB
//   const review = await Review.create({ orderId, productId, text, rating });
//
//   // 2. Analyze sentiment (fire and don't await for fast response)
//   analyzeSentiment(text, review.id)
//     .then(async (aiResult) => {
//       await Review.update(review.id, {
//         sentiment: aiResult.sentiment,
//         sentiment_confidence: aiResult.confidence,
//         sentiment_emoji: aiResult.emoji,
//       });
//     })
//     .catch(console.error);
//
//   res.status(201).json(review);
// });

module.exports = {
  analyzeSentiment,
  analyzeSentimentBatch,
  summarizeProduct,
  summarizeSeedVariety,
  summarizeSupplier,
};
