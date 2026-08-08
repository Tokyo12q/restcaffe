import type { Place } from '../types';

/**
 * Normalizes string by trimming, lowercasing, and removing punctuation
 */
function normalizeStr(str: string): string {
  return (str || '')
    .toLowerCase()
    .replace(/[^\w\s]/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Creates trigrams for a given string
 */
function getTrigrams(str: string): Set<string> {
  const normalized = `  ${normalizeStr(str)} `;
  const trigrams = new Set<string>();
  for (let i = 0; i < normalized.length - 2; i++) {
    trigrams.add(normalized.substring(i, i + 3));
  }
  return trigrams;
}

/**
 * Trigram similarity score (0.0 to 1.0)
 */
export function calculateTrigramSimilarity(str1: string, str2: string): number {
  const norm1 = normalizeStr(str1);
  const norm2 = normalizeStr(str2);

  if (!norm1 || !norm2) return 0;
  if (norm1 === norm2) return 1.0;
  if (norm1.includes(norm2) || norm2.includes(norm1)) return 0.85;

  const tri1 = getTrigrams(norm1);
  const tri2 = getTrigrams(norm2);

  let intersection = 0;
  tri1.forEach((t) => {
    if (tri2.has(t)) intersection++;
  });

  const union = tri1.size + tri2.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  matchedPlace?: Place;
  confidenceScore: number; // 0 to 100
  matchReason?: string;
}

/**
 * Checks a draft place against existing approved/pending places
 */
export function findPotentialDuplicate(
  draft: {
    name: string;
    category_id: string;
    neighborhood?: string;
    address_text?: string;
    google_maps_link?: string;
  },
  existingPlaces: Place[]
): DuplicateCheckResult {
  if (!draft.name || existingPlaces.length === 0) {
    return { isDuplicate: false, confidenceScore: 0 };
  }

  const normDraftName = normalizeStr(draft.name);
  const normDraftMaps = (draft.google_maps_link || '').trim().toLowerCase();
  const normDraftAddress = normalizeStr(draft.address_text || '');
  const normDraftNeighborhood = normalizeStr(draft.neighborhood || '');

  let highestScore = 0;
  let bestMatch: Place | undefined = undefined;
  let bestReason = '';

  for (const place of existingPlaces) {
    let score = 0;
    let reasons: string[] = [];

    // 1. Exact or close Maps Link match
    const normPlaceMaps = (place.google_maps_link || '').trim().toLowerCase();
    if (normDraftMaps && normPlaceMaps && normDraftMaps === normPlaceMaps) {
      score += 80;
      reasons.push('Identical Google Maps Link');
    } else if (normDraftMaps && normPlaceMaps && (normDraftMaps.includes(normPlaceMaps) || normPlaceMaps.includes(normDraftMaps))) {
      score += 50;
      reasons.push('Similar Google Maps location');
    }

    // 2. Name Similarity
    const nameSim = calculateTrigramSimilarity(draft.name, place.name);
    if (nameSim >= 0.8) {
      score += 60;
      reasons.push(`High name similarity (${Math.round(nameSim * 100)}%)`);
    } else if (nameSim >= 0.5) {
      score += 35;
      reasons.push(`Moderate name similarity (${Math.round(nameSim * 100)}%)`);
    }

    // 3. Category Match
    if (draft.category_id && draft.category_id === place.category_id) {
      score += 15;
    }

    // 4. Address / Neighborhood Match
    const placeAddress = normalizeStr(place.address_text || '');
    const placeNeighborhood = normalizeStr(place.neighborhood || '');

    if (normDraftNeighborhood && placeNeighborhood && normDraftNeighborhood === placeNeighborhood) {
      score += 15;
      reasons.push('Same neighborhood');
    }

    if (normDraftAddress && placeAddress && (normDraftAddress.includes(placeAddress) || placeAddress.includes(normDraftAddress))) {
      score += 20;
      reasons.push('Same street address');
    }

    if (score > highestScore) {
      highestScore = score;
      bestMatch = place;
      bestReason = reasons.join(', ');
    }
  }

  // Threshold for warning: score >= 60
  if (highestScore >= 60 && bestMatch) {
    return {
      isDuplicate: true,
      matchedPlace: bestMatch,
      confidenceScore: Math.min(highestScore, 99),
      matchReason: bestReason,
    };
  }

  return { isDuplicate: false, confidenceScore: highestScore };
}
