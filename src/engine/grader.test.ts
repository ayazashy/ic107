import { describe, expect, it } from 'vitest';
import { ALL_QUESTIONS } from '../data/questions';
import { lightStemArabic, normalizeArabic, wordLcsRatio } from './arabicNormalize';
import { evaluateAnswer } from './grader';

describe('Arabic normalization & stemming', () => {
  it('strips diacritics and unifies hamza, teh marbuta, alef maqsura', () => {
    expect(normalizeArabic('أَخْلَاقِيَّاتُ الْمِهْنَةِ')).toBe('اخلاقيات المهنه');
    expect(normalizeArabic('إِخْلَاصٌ وَصِدْقٌ وَأَمَانَةٌ')).toBe('اخلاص وصدق وامانه');
    expect(normalizeArabic('مُنْتَهَى السَّجِيَّة')).toBe('منتهي السجيه');
  });

  it('conservatively stems common prefixes and suffixes without over-stripping', () => {
    expect(lightStemArabic('والسجايا')).toBe('سجايا');
    expect(lightStemArabic('بسهولة')).toBe('سهول');
    expect(lightStemArabic('علم')).toBe('علم');
  });

  it('computes high LCS ratio for Quranic verse regardless of diacritics', () => {
    const ref = ['الذين', 'صبروا', 'ابتغاء', 'وجه', 'ربهم', 'ويدرءون', 'بالحسنة', 'السيئة'];
    const stu = ['والذين', 'صبروا', 'ابتغاء', 'وجه', 'ربهم', 'ويدرءون', 'بالحسنه', 'السيئه'];
    expect(wordLcsRatio(stu, ref)).toBeGreaterThan(0.85);
  });
});

describe('Arabic Essay Grading Engine', () => {
  it('returns 0 for empty or trivial answers', () => {
    const q = ALL_QUESTIONS[0];
    expect(evaluateAnswer(q, '').score).toBe(0);
    expect(evaluateAnswer(q, '   ').score).toBe(0);
    expect(evaluateAnswer(q, 'لا أعلم').score).toBe(0);
    expect(evaluateAnswer(q, 'نعم نعم نعم').score).toBe(0);
  });

  it('handles minor spelling typos fairly', () => {
    const q = ALL_QUESTIONS.find((item) => item.id === 'ch1-q01')!;
    const answerWithTypos =
      'الاخلاق لغه جمع خلق وهو السجيه والطبع. وعرفها الغزالي بانها هيئه راسخه في النفس تصدر الافعال بسهوله ويسر من غير حاجه الى فكر ورويه، وقسمها الى حسنه وقبيحه.';
    const res = evaluateAnswer(q, answerWithTypos);
    expect(res.score).toBeGreaterThanOrEqual(88);
  });

  it('detects missing negation polarity (e.g. omitting من غير in Ghazali definition)', () => {
    const q = ALL_QUESTIONS.find((item) => item.id === 'ch1-q01')!;
    const inverted =
      'الأخلاق جمع خلق وهو السجية والطبع. وعرفها الغزالي أنها هيئة في النفس راسخة تصدر عنها الأفعال بسهولة ويسر بحاجة إلى فكر وروية، وتنقسم إلى حسنة وقبيحة.';
    const res = evaluateAnswer(q, inverted);
    const p4 = res.pointResults.find((p) => p.pointId === 'p4')!;
    expect(p4.polarityIssue).toBe(true);
    expect(p4.score).toBeLessThan(0.5);
  });

  it('rewards minRequiredPoints subset questions with 100% when required N points are satisfied', () => {
    const q = ALL_QUESTIONS.find((item) => item.id === 'ch1-q05')!;
    expect(q.rubric.minRequiredPoints).toBe(5);
    const fiveValidPoints =
      '١- الخلق الحسن أعظم صفات الإيمان (أكمل المؤمنين إيماناً أحسنهم خلقاً). ٢- أقرب الناس إلى النبي مجلساً يوم القيامة. ٣- يجعل المسلم من خيار الناس. ٤- أثقل شيء في ميزان المؤمن يوم القيامة. ٥- يدرك به درجة الصائم القائم.';
    const res = evaluateAnswer(q, fiveValidPoints);
    expect(res.score).toBeGreaterThanOrEqual(92);
  });

  it('grades student paraphrase using synonym concept groups accurately', () => {
    const q = ALL_QUESTIONS.find((item) => item.id === 'ch4-q05')!;
    const paraphrase =
      'الإخلاص في اللغة يدل على الصفاء والنقاء والخلو من الشوائب والبعد عن الرياء، وفي الاصطلاح هو قصد وجه الله وحده في الطاعة.';
    const res = evaluateAnswer(q, paraphrase);
    expect(res.score).toBeGreaterThanOrEqual(85);
  });

  it('passes full self-consistency audit across all questions in Chapters 1-12 and validates MCQs', () => {
    const failures: string[] = [];
    const lazyPhrases = ['جميع ما سبق', 'كل ما سبق', 'لا شيء مما سبق', 'أ وب معاً'];
    for (const q of ALL_QUESTIONS) {
      const modelRes = evaluateAnswer(q, q.modelAnswer);
      const emptyRes = evaluateAnswer(q, '');
      const idkRes = evaluateAnswer(q, 'لا أعلم الإجابة');

      if (modelRes.score < 92) {
        const missing = modelRes.pointResults
          .filter((p) => p.status !== 'matched')
          .map((p) => `${p.pointId}(${p.score.toFixed(2)})`)
          .join(', ');
        failures.push(`${q.id}: modelAnswer scored ${modelRes.score} [issues: ${missing}]`);
      }
      if (emptyRes.score !== 0) {
        failures.push(`${q.id}: empty scored ${emptyRes.score}`);
      }
      if (idkRes.score > 15) {
        failures.push(`${q.id}: idk scored ${idkRes.score}`);
      }
      if (!q.mcq || q.mcq.options.length !== 3) {
        failures.push(`${q.id}: expected 3 MCQ options`);
      } else {
        const unique = new Set(q.mcq.options.map((o) => o.trim()));
        if (unique.size !== 3) {
          failures.push(`${q.id}: duplicate MCQ options`);
        }
        if (q.mcq.correctIndex < 0 || q.mcq.correctIndex > 2) {
          failures.push(`${q.id}: invalid MCQ correctIndex`);
        }
        if (!q.mcq.explanation?.trim()) {
          failures.push(`${q.id}: missing MCQ explanation`);
        }
        if (!q.mcq.bankSource) {
          for (const opt of q.mcq.options) {
            if (lazyPhrases.some((bad) => opt.includes(bad))) {
              failures.push(`${q.id}: lazy MCQ option "${opt}"`);
            }
          }
        }
      }
    }
    expect(failures).toEqual([]);
  });
});

