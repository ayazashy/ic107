import {
  ConceptGroup,
  EssayQuestion,
  EvaluationBand,
  EvaluationResult,
  RubricPoint,
  RubricPointResult,
} from '../types/ic107';
import {
  NEGATION_WORDS,
  charNgrams,
  diceCoefficient,
  levenshtein,
  lightStemArabic,
  normalizeArabic,
  tokenizeAll,
  tokenizeMeaningful,
  wordLcsRatio,
} from './arabicNormalize';

interface TokenMatch {
  score: number;
  index: number; // start token index in studentAllTokens
}

function getBand(score: number): { band: EvaluationBand; label: string } {
  if (score >= 90) return { band: 'excellent', label: 'ممتاز' };
  if (score >= 75) return { band: 'very_good', label: 'جيد جداً' };
  if (score >= 60) return { band: 'good', label: 'جيد' };
  if (score >= 40) return { band: 'needs_work', label: 'يحتاج تعزيزاً' };
  return { band: 'review', label: 'إعادة مراجعة' };
}

function isFuzzyStemEqual(a: string, b: string): boolean {
  if (a === b) return true;
  const sa = lightStemArabic(a);
  const sb = lightStemArabic(b);
  if (sa === sb) return true;
  const minLen = Math.min(sa.length, sb.length);
  const maxLen = Math.max(sa.length, sb.length);
  if (minLen < 4 || maxLen < 5) return false;
  const maxDist = maxLen >= 8 ? 2 : 1;
  return levenshtein(sa, sb) <= maxDist;
}

function isNegationToken(tok: string): boolean {
  if (NEGATION_WORDS.has(tok)) return true;
  if (tok.length >= 3 && (tok.startsWith('و') || tok.startsWith('ف') || tok.startsWith('ب') || tok.startsWith('ل'))) {
    return NEGATION_WORDS.has(tok.slice(1));
  }
  return false;
}

/** Check if a negation word appears in studentAllTokens within `lookback` words before `idx`. */
function hasNegationBefore(studentAllTokens: string[], idx: number, lookback: number): boolean {
  if (idx < 0) return false;
  const start = Math.max(0, idx - lookback);
  for (let i = start; i <= idx && i < studentAllTokens.length; i++) {
    if (isNegationToken(studentAllTokens[i])) {
      return true;
    }
  }
  return false;
}

/** Score a single phrase variant against the student's answer across 4 matching tiers. */
function matchTermVariant(
  term: string,
  studentNorm: string,
  studentAllTokens: string[],
  studentStems: string[],
  studentContentTokens: string[]
): TokenMatch {
  const normTerm = normalizeArabic(term);
  if (!normTerm) return { score: 0, index: -1 };

  // Tier 1: Direct normalized substring match
  const subPos = studentNorm.indexOf(normTerm);
  if (subPos !== -1) {
    const prefixWordCount = studentNorm.slice(0, subPos).trim().split(/\s+/).filter(Boolean).length;
    return { score: 1.0, index: prefixWordCount };
  }

  // Filter meaningful tokens from term (excluding stopwords, keeping negation cues if part of term)
  const termTokens = tokenizeMeaningful(term);
  if (termTokens.length === 0) return { score: 0, index: -1 };
  const termStems = termTokens.map(lightStemArabic);

  // Tier 2 & 3: Stem / fuzzy match across student tokens within a local proximity window
  const matchPositions: number[] = [];
  let exactStems = 0;
  let fuzzyStems = 0;

  for (let ti = 0; ti < termTokens.length; ti++) {
    const tTok = termTokens[ti];
    const tStem = termStems[ti];
    let foundIdx = -1;
    let isExact = false;

    for (let si = 0; si < studentAllTokens.length; si++) {
      if (studentStems[si] === tStem || studentAllTokens[si] === tTok) {
        foundIdx = si;
        isExact = true;
        break;
      }
      if (foundIdx === -1 && isFuzzyStemEqual(studentAllTokens[si], tTok)) {
        foundIdx = si;
      }
    }

    if (foundIdx !== -1) {
      matchPositions.push(foundIdx);
      if (isExact) exactStems++;
      else fuzzyStems++;
    }
  }

  if (matchPositions.length === termTokens.length) {
    const minPos = Math.min(...matchPositions);
    const maxPos = Math.max(...matchPositions);
    const span = maxPos - minPos + 1;
    const allowedWindow = Math.max(7, termTokens.length * 4);
    const proximityFactor = span <= allowedWindow ? 1.0 : 0.85;
    const base = fuzzyStems === 0 ? 0.96 : 0.86;
    return { score: base * proximityFactor, index: minPos };
  }

  // Partial multi-word token recall (if at least 60% of tokens in a >=3 token phrase matched)
  let bestScore = 0;
  let bestIndex = matchPositions.length > 0 ? Math.min(...matchPositions) : -1;
  if (termTokens.length >= 3) {
    const ratio = (exactStems + fuzzyStems * 0.85) / termTokens.length;
    if (ratio >= 0.6) {
      bestScore = Math.max(bestScore, ratio * 0.78);
    }
  }

  // Tier 4: Character trigram Dice similarity over sliding windows
  if (studentContentTokens.length >= 3) {
    const termGrams = charNgrams(normTerm, 3);
    const winSize = Math.min(studentAllTokens.length, Math.max(termTokens.length + 2, 3));
    for (let i = 0; i <= studentAllTokens.length - winSize; i++) {
      const slice = studentAllTokens.slice(i, i + winSize).join(' ');
      const dice = diceCoefficient(termGrams, charNgrams(slice, 3));
      if (dice >= 0.56) {
        const mapped = Math.min(0.82, 0.45 + (dice - 0.56) * 0.9);
        if (mapped > bestScore) {
          bestScore = mapped;
          bestIndex = i;
        }
      }
    }
  }

  return { score: bestScore, index: bestIndex };
}

function scoreConceptGroup(
  group: ConceptGroup,
  studentNorm: string,
  studentAllTokens: string[],
  studentStems: string[],
  studentContentTokens: string[]
): { score: number; matchedTerm: string | null; polarityIssue: boolean } {
  let bestScore = 0;
  let bestIndex = -1;
  let bestTerm: string | null = null;

  for (const term of group.terms) {
    const res = matchTermVariant(
      term,
      studentNorm,
      studentAllTokens,
      studentStems,
      studentContentTokens
    );
    if (res.score > bestScore) {
      bestScore = res.score;
      bestIndex = res.index;
      bestTerm = term;
    }
  }

  let polarityIssue = false;
  if (bestScore >= 0.45 && bestIndex >= 0) {
    if (group.requireNegation) {
      // Check if negation appears inside the matched phrase itself or within 4 tokens before it
      const hasNegInside = bestTerm
        ? tokenizeAll(bestTerm).some((t) => isNegationToken(t)) &&
          hasNegationBefore(studentAllTokens, Math.min(studentAllTokens.length - 1, bestIndex + 3), 4)
        : false;
      const hasNegNearby = hasNegationBefore(studentAllTokens, bestIndex, 4);
      if (!hasNegInside && !hasNegNearby) {
        bestScore *= 0.25;
        polarityIssue = true;
      }
    } else if (group.forbidNegation) {
      if (hasNegationBefore(studentAllTokens, bestIndex, 2)) {
        bestScore *= 0.25;
        polarityIssue = true;
      }
    }
  }

  return { score: bestScore, matchedTerm: bestTerm, polarityIssue };
}

function scoreEvidenceTexts(
  evidenceTexts: string[],
  studentAllTokens: string[],
  studentNorm: string
): number {
  let best = 0;
  const studentGrams = charNgrams(studentNorm, 3);
  const studentStems = new Set(studentAllTokens.map(lightStemArabic));

  for (const ref of evidenceTexts) {
    const refNorm = normalizeArabic(ref);
    if (!refNorm) continue;
    if (studentNorm.includes(refNorm)) return 1.0;

    const refTokens = tokenizeMeaningful(ref);
    const lcs = wordLcsRatio(studentAllTokens, refTokens);
    const dice = diceCoefficient(studentGrams, charNgrams(refNorm, 3));

    // Also measure recall of non-stopword stems in the reference verse/hadith
    const refStems = refTokens.map(lightStemArabic);
    const hits = refStems.filter((s) => studentStems.has(s)).length;
    const recall = refStems.length > 0 ? hits / refStems.length : 0;

    if (hits < 2 && recall < 0.25) continue;

    const combined = Math.max(0.55 * lcs + 0.25 * recall + 0.2 * dice, 0.7 * recall + 0.3 * lcs);
    if (combined > best) best = combined;
  }

  // Smooth boost when >= 80% of a Quranic/Hadith evidence matches cleanly
  if (best >= 0.82) return 1.0;
  if (best >= 0.65) return 0.75 + ((best - 0.65) / 0.17) * 0.25;
  return best;
}

function evaluateRubricPoint(
  point: RubricPoint,
  studentNorm: string,
  studentAllTokens: string[],
  studentStems: string[],
  studentContentTokens: string[]
): RubricPointResult {
  const matchedTerms: string[] = [];
  let polarityIssue = false;

  let conceptsScore = 0;
  if (point.concepts.length > 0) {
    let total = 0;
    for (const group of point.concepts) {
      const res = scoreConceptGroup(
        group,
        studentNorm,
        studentAllTokens,
        studentStems,
        studentContentTokens
      );
      total += res.score;
      if (res.matchedTerm && res.score >= 0.45) {
        matchedTerms.push(res.matchedTerm);
      }
      if (res.polarityIssue) polarityIssue = true;
    }
    conceptsScore = total / point.concepts.length;
  }

  let evidenceScore = 0;
  if (point.evidenceTexts && point.evidenceTexts.length > 0) {
    evidenceScore = scoreEvidenceTexts(point.evidenceTexts, studentAllTokens, studentNorm);
  }

  let pointScore = 0;
  if (point.concepts.length > 0 && point.evidenceTexts && point.evidenceTexts.length > 0) {
    pointScore = Math.max(conceptsScore, evidenceScore * 0.95);
  } else if (point.evidenceTexts && point.evidenceTexts.length > 0) {
    pointScore = evidenceScore;
  } else {
    pointScore = conceptsScore;
  }

  const clamped = Math.max(0, Math.min(1, pointScore));
  const status: RubricPointResult['status'] =
    clamped >= 0.72 ? 'matched' : clamped >= 0.35 ? 'partial' : 'missing';

  return {
    pointId: point.id,
    label: point.label,
    weight: point.weight,
    score: clamped,
    status,
    matchedTerms,
    polarityIssue,
  };
}

function buildFeedbackSummary(
  score: number,
  pointResults: RubricPointResult[],
  minRequired?: number
): string {
  const matched = pointResults.filter((p) => p.status === 'matched');
  const partial = pointResults.filter((p) => p.status === 'partial');
  const missing = pointResults.filter((p) => p.status === 'missing');
  const polarityWarnings = pointResults.filter((p) => p.polarityIssue);

  const parts: string[] = [];

  if (minRequired) {
    parts.push(
      `تم استيفاء ${matched.length} نقاط كاملة${partial.length ? ` و${partial.length} جزئية` : ''} من أصل ${minRequired} مطلوبة.`
    );
  } else {
    parts.push(
      `تحققت ${matched.length} من أصل ${pointResults.length} عناصر تقييم${partial.length ? ` (مع ${partial.length} عناصر جزئية)` : ''}.`
    );
  }

  if (polarityWarnings.length > 0) {
    parts.push(
      `انتبه إلى صياغة النفي أو الإثبات في: ${polarityWarnings.map((p) => p.label).join('، ')}.`
    );
  }

  if (score < 90 && missing.length > 0 && (!minRequired || matched.length < minRequired)) {
    const toMention = missing.slice(0, 3).map((p) => p.label);
    parts.push(`لرفع الدرجة ركّز على: ${toMention.join('، ')}.`);
  } else if (score >= 90) {
    parts.push('إجابة وافية ومطابقة لعناصر المنهج المعتمدة.');
  }

  return parts.join(' ');
}

export function evaluateAnswer(question: EssayQuestion, rawAnswer: string): EvaluationResult {
  const studentNorm = normalizeArabic(rawAnswer);
  const studentAllTokens = tokenizeAll(rawAnswer);
  const studentContentTokens = tokenizeMeaningful(rawAnswer);
  const studentStems = studentAllTokens.map(lightStemArabic);

  // Guard against empty or non-substantive input
  const uniqueContent = new Set(studentContentTokens);
  if (!studentNorm || studentContentTokens.length < 2 || uniqueContent.size < 2) {
    return {
      score: 0,
      band: 'review',
      bandLabel: 'إعادة مراجعة',
      pointResults: question.rubric.points.map((p) => ({
        pointId: p.id,
        label: p.label,
        weight: p.weight,
        score: 0,
        status: 'missing',
        matchedTerms: [],
        polarityIssue: false,
      })),
      feedbackSummary: 'لم تُكتب إجابة كافية للتقييم؛ اكتب الفكرة الرئيسة بجملة واضحة.',
      wordCount: studentAllTokens.length,
    };
  }

  const pointResults = question.rubric.points.map((pt) =>
    evaluateRubricPoint(pt, studentNorm, studentAllTokens, studentStems, studentContentTokens)
  );

  let rawScore = 0;
  const minReq = question.rubric.minRequiredPoints;
  if (minReq && minReq > 0) {
    const sorted = [...pointResults].sort((a, b) => b.score - a.score);
    const topN = sorted.slice(0, Math.min(minReq, sorted.length));
    const totalWeight = topN.reduce((acc, p) => acc + p.weight, 0) || topN.length;
    const earned = topN.reduce((acc, p) => acc + p.score * p.weight, 0);
    rawScore = (earned / totalWeight) * 100;
  } else {
    const totalWeight = pointResults.reduce((acc, p) => acc + p.weight, 0) || 100;
    const earned = pointResults.reduce((acc, p) => acc + p.score * p.weight, 0);
    rawScore = (earned / totalWeight) * 100;
  }

  // Modest calibration boost when overall semantic alignment with model answer is high
  const matchedOrPartial = pointResults.filter((p) => p.status !== 'missing').length;
  if (matchedOrPartial >= Math.ceil(pointResults.length / 2)) {
    const modelDice = diceCoefficient(
      charNgrams(studentContentTokens.join(' '), 3),
      charNgrams(tokenizeMeaningful(question.modelAnswer).join(' '), 3)
    );
    if (modelDice >= 0.55) {
      rawScore += Math.min(4, (modelDice - 0.55) * 12);
    }
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(rawScore)));
  const { band, label: bandLabel } = getBand(finalScore);
  const feedbackSummary = buildFeedbackSummary(finalScore, pointResults, minReq);

  return {
    score: finalScore,
    band,
    bandLabel,
    pointResults,
    feedbackSummary,
    wordCount: studentAllTokens.length,
  };
}
