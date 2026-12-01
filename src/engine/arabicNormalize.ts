/**
 * Arabic text normalization, conservative light stemming, fuzzy similarity,
 * and LCS utilities tailored for grading Arabic essay answers in IC107.
 */

export const NEGATION_WORDS = new Set([
  'لا',
  'لم',
  'لن',
  'ليس',
  'ليست',
  'غير',
  'دون',
  'بدون',
  'بلا',
  'عدم',
  'تنتفي',
  'ينعدم',
  'منفي',
  'نفي',
]);

export const ARABIC_STOPWORDS = new Set([
  'في',
  'من',
  'على',
  'الى',
  'إلى',
  'عن',
  'مع',
  'بين',
  'عند',
  'منذ',
  'حتى',
  'او',
  'أو',
  'ام',
  'أم',
  'ثم',
  'بل',
  'لكن',
  'ان',
  'أن',
  'إن',
  'انه',
  'أنه',
  'انها',
  'أنها',
  'التي',
  'الذي',
  'الذين',
  'اللاتي',
  'اللواتي',
  'هذا',
  'هذه',
  'ذلك',
  'تلك',
  'هؤلاء',
  'اولئك',
  'هو',
  'هي',
  'هم',
  'هن',
  'نحن',
  'انا',
  'انت',
  'قد',
  'لقد',
  'كان',
  'كانت',
  'يكون',
  'تكون',
  'ما',
  'ماذا',
  'منها',
  'منه',
  'فيه',
  'فيها',
  'عليه',
  'عليها',
  'اليه',
  'إليه',
  'به',
  'بها',
  'له',
  'لها',
  'لهم',
  'عنها',
  'عنه',
  'حيث',
  'كما',
  'كل',
  'بكل',
  'اي',
  'أي',
  'جدا',
  'فقط',
  'ايضا',
  'أيضاً',
  'نحو',
  'مثل',
  'قال',
  'يقول',
  'تعالى',
  'سبحانه',
  'عز',
  'وجل',
  'صلى',
  'الله',
  'وسلم',
  'رضي',
]);

const ARABIC_INDIC_MAP: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

/** Remove Arabic harakat, tatweel, Quranic annotation marks, and directional controls. */
export function stripDiacritics(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200E\u200F\u202A-\u202E]/g, '')
    .replace(/\uFDF2/g, 'الله');
}

/** Normalize Arabic orthography for fair comparison regardless of hamza/ta-marbuta/alef-maqsura style. */
export function normalizeArabic(text: string): string {
  let out = stripDiacritics(text);
  out = out
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, (ch) => ARABIC_INDIC_MAP[ch] ?? ch)
    // Remove punctuation and symbols, keep Arabic/Latin letters and digits
    .replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  return out;
}

/** Split normalized text into all tokens (including negation cues and stopwords). */
export function tokenizeAll(text: string): string[] {
  const norm = normalizeArabic(text);
  if (!norm) return [];
  return norm.split(' ').filter(Boolean);
}

/** Split into meaningful content tokens (keeping negation words, removing filler stopwords). */
export function tokenizeMeaningful(text: string): string[] {
  return tokenizeAll(text).filter((t) => !ARABIC_STOPWORDS.has(t));
}

const PREFIXES = ['وال', 'بال', 'كال', 'فال', 'لل', 'ال', 'و', 'ف', 'ب', 'ك', 'ل'];
const SUFFIXES = [
  'هما',
  'كما',
  'هم',
  'هن',
  'كم',
  'كن',
  'نا',
  'ها',
  'ون',
  'ين',
  'ان',
  'ات',
  'يه',
  'ه',
  'ي',
  'ت',
];

/** Conservative Arabic light stemmer that preserves at least 3 root/stem characters. */
export function lightStemArabic(token: string): string {
  let w = normalizeArabic(token);
  if (w.length <= 3 || NEGATION_WORDS.has(w)) return w;

  for (const pref of PREFIXES) {
    if (w.startsWith(pref) && w.length - pref.length >= 3) {
      w = w.slice(pref.length);
      break;
    }
  }

  for (const suf of SUFFIXES) {
    if (w.endsWith(suf) && w.length - suf.length >= 3) {
      w = w.slice(0, w.length - suf.length);
      break;
    }
  }

  return w;
}

/** Bounded Levenshtein edit distance for minor Arabic spelling mistakes. */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) dp[j] = j;

  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

/** Generate character n-grams (default trigrams) with word boundary padding. */
export function charNgrams(text: string, n = 3): Set<string> {
  const norm = normalizeArabic(text);
  const grams = new Set<string>();
  if (!norm) return grams;
  const padded = ` ${norm} `;
  if (padded.length < n) {
    grams.add(padded);
    return grams;
  }
  for (let i = 0; i <= padded.length - n; i++) {
    grams.add(padded.slice(i, i + n));
  }
  return grams;
}

/** Sorensen-Dice coefficient between two sets. */
export function diceCoefficient(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection++;
  }
  return (2 * intersection) / (a.size + b.size);
}

/**
 * Word-level Longest Common Subsequence recall ratio against a reference text
 * (useful for Quranic verses and Prophetic Hadiths).
 */
export function wordLcsRatio(studentTokens: string[], refTokens: string[]): number {
  if (refTokens.length === 0 || studentTokens.length === 0) return 0;
  const m = studentTokens.length;
  const n = refTokens.length;
  const dp: number[] = new Array(n + 1).fill(0);

  for (let i = 1; i <= m; i++) {
    let prev = 0;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (
        studentTokens[i - 1] === refTokens[j - 1] ||
        lightStemArabic(studentTokens[i - 1]) === lightStemArabic(refTokens[j - 1])
      ) {
        dp[j] = prev + 1;
      } else {
        dp[j] = Math.max(dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n] / n;
}

