/**
 * Composite Ranking Algorithm for MedConnect
 * 
 * Score = (Semantic Similarity * 0.5) + (Normalized Rating * 0.3) + (Experience Score * 0.2)
 * 
 * - Semantic Similarity [0.0 - 1.0]: Distance from query embedding to doctor embedding.
 * - Normalized Rating [0.0 - 1.0]: doctor.rating / 5.0.
 * - Experience Score [0.0 - 1.0]: min(doctor.experience / 30, 1.0) (cap at 30 years).
 */

export interface RankingFactors {
  semanticSimilarity: number;
  rating: number;
  experience: number;
}

export function computeCompositeScore(factors: RankingFactors): number {
  const { semanticSimilarity, rating, experience } = factors;
  
  const normalizedRating = Math.min(Math.max(rating / 5, 0), 1);
  const normalizedExperience = Math.min(Math.max(experience / 30, 0), 1);

  // Weighted average
  const score = (semanticSimilarity * 0.5) + (normalizedRating * 0.3) + (normalizedExperience * 0.2);
  
  return Number(score.toFixed(4));
}

/**
 * Normalizes results from pgvector (1 - distance) into [0, 1] similarity.
 * pgvector cosine distance: 0 (same) to 2 (opposite).
 * Similarity = 1 - (distance / 2) ??? No, cosine distance is already [0, 2].
 * For better precision: 1 - distance (cosine distance 0 = similarity 1).
 */
export function normalizeCosineSimilarity(cosineDistance: number): number {
  return Math.max(0, 1 - cosineDistance);
}
