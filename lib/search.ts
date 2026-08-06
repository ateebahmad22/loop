import { db } from "./db";

/**
 * Generates a simple 32-dimensional TF-IDF/frequency embedding vector representation for a given text.
 * Works deterministically in any node environment without external services.
 */
export function generateEmbeddingVector(text: string): number[] {
  const vocabulary = [
    "onboarding", "invite", "team", "billing", "invoice", "timeout", "download",
    "dashboard", "fast", "gorgeous", "slow", "performance", "mobile", "sso",
    "export", "feature", "bug", "crash", "support", "ticket", "nps", "price",
    "login", "auth", "permission", "role", "app", "review", "chat", "sales",
    "customer", "ux"
  ];

  const lower = text.toLowerCase();
  const words = lower.split(/\W+/);
  const total = words.length || 1;

  const vector = vocabulary.map((vocabTerm) => {
    const count = words.filter((w) => w === vocabTerm || (vocabTerm.length > 4 && w.startsWith(vocabTerm.slice(0, 4)))).length;
    return Number((count / total).toFixed(4));
  });

  // Normalize vector length
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0)) || 1;
  return vector.map((v) => Number((v / magnitude).toFixed(4)));
}

/**
 * Calculates Cosine Similarity between two numeric vectors
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Performs Semantic Vector Retrieval over a workspace's feedback entries
 */
export async function searchRelevantFeedback(
  workspaceId: string,
  query: string,
  topK: number = 5
) {
  const queryVector = generateEmbeddingVector(query);

  const feedbacks = await db.feedback.findMany({
    where: { workspaceId },
    include: { embedding: true },
  });

  const scored = feedbacks.map((item) => {
    let score = 0;
    if (item.embedding?.vectorJson) {
      try {
        const itemVec = JSON.parse(item.embedding.vectorJson);
        score = cosineSimilarity(queryVector, itemVec);
      } catch (e) {
        score = 0;
      }
    }

    // Keyword boost
    const queryLower = query.toLowerCase();
    const contentLower = item.content.toLowerCase();
    const words = queryLower.split(/\W+/).filter((w) => w.length > 2);
    let keywordHits = 0;
    for (const w of words) {
      if (contentLower.includes(w)) keywordHits++;
    }
    score += keywordHits * 0.25;

    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, topK).map((s) => s.item);
}
