import React, { useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { IconArrowLeft, IconCheck, IconScale } from './Icons';

interface OnboardingModalProps {
  initialName: string;
  initialGoalTitle: string;
  initialGoalChapters: number[];
  initialDailyGoal: number;
  onComplete: (
    name: string,
    examGoalTitle: string,
    examGoalChapters: number[],
    dailyGoal: number
  ) => void;
}

const PRESETS: { label: string; title: string; chapters: number[] }[] = [
  { label: 'الوحدات ١ – ٥', title: 'الاختبار الفصلي الأول', chapters: [1, 2, 3, 4, 5] },
  { label: 'الوحدات ٦ – ١٢', title: 'الاختبار الفصلي الثاني', chapters: [6, 7, 8, 9, 10, 11, 12] },
  {
    label: 'جميع الوحدات (١ – ١٢)',
    title: 'الاختبار النهائي الشامل',
    chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  initialName,
  initialGoalTitle,
  initialGoalChapters,
  initialDailyGoal,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState(initialName);
  const [nameError, setNameError] = useState('');
  const [goalTitle, setGoalTitle] = useState(initialGoalTitle || 'الاختبار الفصلي الأول');
  const [selectedChapters, setSelectedChapters] = useState<number[]>(
    initialGoalChapters.length > 0 ? initialGoalChapters : [1, 2, 3, 4, 5]
  );
  const [dailyGoal, setDailyGoal] = useState(initialDailyGoal || 5);
  const [chapterError, setChapterError] = useState('');

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameError('يرجى كتابة اسمك للمتابعة.');
      return;
    }
    setNameError('');
    setStep(2);
  };

  const toggleChapter = (chId: number) => {
    setChapterError('');
    setSelectedChapters((prev) =>
      prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId].sort((a, b) => a - b)
    );
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedChapters.length === 0) {
      setChapterError('اختر وحدة واحدة على الأقل لاختبارك القادم.');
      return;
    }
    onComplete(name.trim(), goalTitle.trim() || 'الاختبار القادم', selectedChapters, dailyGoal);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
      <div className="card modal-card">
        <div className="onboarding-head">
          <div className="brand-icon" style={{ width: 40, height: 40 }}>
            <IconScale size={20} />
          </div>
          <div>
            <div className="muted-text" style={{ fontSize: '0.84rem' }}>
              إعداد خطة الدراسة · الخطوة {step} من ٢
            </div>
            <h1 id="onboarding-title" className="page-title" style={{ fontSize: '1.3rem', marginTop: '2px' }}>
              {step === 1 ? 'مرحباً بك في منصة سلم ١٠٧' : 'حدّد هدف اختبارك القادم'}
            </h1>
          </div>
        </div>

        {step === 1 ? (
          <form onSubmit={handleNextStep} className="onboarding-form">
            <p className="muted-text" style={{ margin: 0 }}>
              أدخل اسمك لنخصّص لوحة المتابعة ومسار المراجعة لك على هذا الجهاز.
            </p>

            <div className="form-field">
              <label htmlFor="onboarding-name">ما اسمك؟</label>
              <input
                id="onboarding-name"
                type="text"
                className="text-input"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setNameError('');
                }}
                placeholder="مثال: عبد الله محمد"
                autoFocus
              />
              {nameError && (
                <span style={{ color: 'var(--missing)', fontSize: '0.86rem' }}>{nameError}</span>
              )}
            </div>

            <div className="onboarding-actions">
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                <span>التالي: تحديد وحدات الاختبار</span>
                <IconArrowLeft size={17} />
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleFinish} className="onboarding-form">
            <p className="muted-text" style={{ margin: 0 }}>
              اختر الوحدات المقررة في اختبارك القادم لنوجّهك إليها مباشرة (ويمكنك تعديلها لاحقاً من ملف الطالب).
            </p>

            <div className="preset-row">
              {PRESETS.map((p) => {
                const isSelected =
                  p.chapters.length === selectedChapters.length &&
                  p.chapters.every((c, idx) => selectedChapters[idx] === c);
                return (
                  <button
                    key={p.label}
                    type="button"
                    className={`tab-btn ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedChapters(p.chapters);
                      setGoalTitle(p.title);
                      setChapterError('');
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="chapter-checklist">
              {CHAPTERS.map((ch) => {
                const checked = selectedChapters.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    className={`check-chip ${checked ? 'checked' : ''}`}
                    onClick={() => toggleChapter(ch.id)}
                    aria-pressed={checked}
                  >
                    <span className="check-box">
                      {checked && <IconCheck size={14} />}
                    </span>
                    <span className="check-label">
                      <strong>{ch.numberLabel}:</strong> {ch.title}
                    </span>
                  </button>
                );
              })}
            </div>
            {chapterError && (
              <span style={{ color: 'var(--missing)', fontSize: '0.86rem' }}>{chapterError}</span>
            )}

            <div className="form-grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
              <div className="form-field">
                <label htmlFor="onboarding-goal-title">اسم الاختبار القادم</label>
                <input
                  id="onboarding-goal-title"
                  type="text"
                  className="text-input"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="الاختبار الفصلي الأول"
                />
              </div>
              <div className="form-field">
                <label htmlFor="onboarding-daily-goal">الهدف اليومي</label>
                <input
                  id="onboarding-daily-goal"
                  type="number"
                  min={1}
                  max={50}
                  className="text-input"
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(Math.max(1, Math.min(50, Number(e.target.value) || 5)))}
                />
              </div>
            </div>

            <div className="onboarding-actions">
              <button type="button" className="btn" onClick={() => setStep(1)}>
                رجوع
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                <span>ابدأ الدراسة الآن</span>
                <IconArrowLeft size={17} />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

