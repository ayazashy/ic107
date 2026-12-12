import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUESTIONS } from '../data/questions';
import {
  EXAM_SOURCE_BY_CODE,
  ExamConceptHighlight,
  PRIORITY_TIER_META,
  getChapterConcepts,
  getChapterPriorityStat,
} from '../data/examFrequency';
import { normalizeArabic } from '../engine/arabicNormalize';
import { StudyBlock } from '../types/ic107';
import { HighlightedStudyText } from '../components/HighlightedStudyText';
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconClose,
  IconFlame,
  IconGrid,
  IconHighlighter,
  IconLink,
  IconPen,
  IconSearch,
} from '../components/Icons';

interface StudyViewProps {
  selectedChapterId: number;
  examGoalChapters: number[];
  onSelectChapter: (chapterId: number) => void;
  readSections: Record<string, boolean>;
  onToggleSectionRead: (sectionId: string) => void;
  onPracticeChapter: (chapterId: number) => void;
  onPracticeQuestion: (chapterId: number, questionId: string) => void;
}

const BLOCK_TYPE_LABELS: Record<StudyBlock['type'], string> = {
  definition: 'تعريف ومفهوم',
  evidence: 'شاهد شرعي',
  points: 'نقاط رئيسة',
  law: 'نظام العمل والخدمة المدنية',
  note: 'تنبيه وفائدة',
};

export const StudyView: React.FC<StudyViewProps> = ({
  selectedChapterId,
  examGoalChapters,
  onSelectChapter,
  readSections,
  onToggleSectionRead,
  onPracticeChapter,
  onPracticeQuestion,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTiers, setActiveTiers] = useState<Set<1 | 2 | 3>>(() => new Set([1, 2, 3]));
  const [selectedConcept, setSelectedConcept] = useState<{
    sectionId: string;
    concept: ExamConceptHighlight;
  } | null>(null);
  const [showAllChaptersGrid, setShowAllChaptersGrid] = useState(false);
  const [canScrollStart, setCanScrollStart] = useState(false);
  const [canScrollEnd, setCanScrollEnd] = useState(false);
  const railRef = useRef<HTMLDivElement | null>(null);
  const activeTabRef = useRef<HTMLButtonElement | null>(null);
  const goalSet = new Set(examGoalChapters);

  const chapter = useMemo(
    () => CHAPTERS.find((c) => c.id === selectedChapterId) ?? CHAPTERS[0],
    [selectedChapterId]
  );

  const prevChapter = useMemo(
    () => CHAPTERS.find((c) => c.id === chapter.id - 1) ?? null,
    [chapter.id]
  );
  const nextChapter = useMemo(
    () => CHAPTERS.find((c) => c.id === chapter.id + 1) ?? null,
    [chapter.id]
  );

  const updateRailScrollState = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const scrolled = Math.abs(el.scrollLeft);
    setCanScrollStart(scrolled > 6);
    setCanScrollEnd(maxScroll - scrolled > 6);
  }, []);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;

    updateRailScrollState();
    const onScroll = () => updateRailScrollState();
    const onResize = () => updateRailScrollState();

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      if (maxScroll <= 0) return;
      const scrolled = Math.abs(el.scrollLeft);
      const canMoveForward = e.deltaY > 0 && maxScroll - scrolled > 2;
      const canMoveBackward = e.deltaY < 0 && scrolled > 2;
      if (!canMoveForward && !canMoveBackward) return;
      e.preventDefault();
      el.scrollLeft -= e.deltaY;
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', onResize);

    return () => {
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
    };
  }, [updateRailScrollState]);

  useEffect(() => {
    setSearchQuery('');
    setSelectedConcept(null);
    const raf = window.requestAnimationFrame(() => {
      activeTabRef.current?.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
      updateRailScrollState();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [chapter.id, updateRailScrollState]);

  const scrollRailBy = (direction: 'start' | 'end') => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(220, Math.round(el.clientWidth * 0.68));
    el.scrollBy({
      left: direction === 'end' ? -step : step,
      behavior: 'smooth',
    });
  };

  const handleSelectChapter = (chId: number) => {
    onSelectChapter(chId);
    setSearchQuery('');
    setSelectedConcept(null);
    setShowAllChaptersGrid(false);
  };

  const chapterPriority = useMemo(() => getChapterPriorityStat(chapter.id), [chapter.id]);
  const chapterConcepts = useMemo(() => getChapterConcepts(chapter.id), [chapter.id]);

  const toggleHighlightTier = (tier: 1 | 2 | 3) => {
    setActiveTiers((prev) => {
      const next = new Set(prev);
      if (next.has(tier)) {
        next.delete(tier);
      } else {
        next.add(tier);
      }
      return next;
    });
  };

  const filteredSections = useMemo(() => {
    const q = normalizeArabic(searchQuery);
    if (!q) return chapter.sections;
    return chapter.sections.filter((sec) => {
      const hay = normalizeArabic(
        [
          sec.title,
          ...sec.blocks.flatMap((b) => [b.title, b.body ?? '', ...(b.items ?? [])]),
        ].join(' ')
      );
      return hay.includes(q);
    });
  }, [chapter, searchQuery]);

  const selectedQuestion = useMemo(() => {
    if (!selectedConcept) return null;
    return ALL_QUESTIONS.find((q) => q.id === selectedConcept.concept.questionId) ?? null;
  }, [selectedConcept]);

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="page-title">المادة العلمية</h1>
          <p className="muted-text" style={{ margin: '4px 0 0' }}>
            {chapter.numberLabel}: {chapter.title} ({chapter.pageRange})
          </p>
        </div>

        <div className="search-box">
          <span className="search-icon">
            <IconSearch size={16} />
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث داخل الوحدة..."
            aria-label="بحث داخل المادة العلمية"
          />
        </div>
      </div>

      <section className="chapter-nav-shell" aria-label="التنقل بين الوحدات الدراسية">
        <div className="chapter-nav-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>الوحدات الدراسية</span>
            <span className="muted-text" style={{ fontSize: '0.82rem' }}>
              ({chapter.id} / {CHAPTERS.length})
            </span>
            <span className="chapter-nav-goal-hint">
              <span className="goal-dot" aria-hidden="true" />
              <span>ضمن خطة الاختبار</span>
            </span>
          </div>

          <button
            type="button"
            className={`btn btn-sm ${showAllChaptersGrid ? 'btn-primary' : ''}`}
            onClick={() => setShowAllChaptersGrid((prev) => !prev)}
            aria-expanded={showAllChaptersGrid}
          >
            <IconGrid size={14} />
            <span>{showAllChaptersGrid ? 'إغلاق الفهرس' : 'كل الوحدات (١٢)'}</span>
          </button>
        </div>

        {showAllChaptersGrid && (
          <div className="chapter-grid-drawer panel-enter" role="region" aria-label="فهرس جميع الوحدات">
            {CHAPTERS.map((ch) => {
              const chPrio = getChapterPriorityStat(ch.id);
              const totalSecs = ch.sections.length;
              const readCount = ch.sections.filter((s) => Boolean(readSections[s.id])).length;
              const isActive = ch.id === chapter.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  className={`chapter-grid-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleSelectChapter(ch.id)}
                >
                  <div className="chapter-rail-top">
                    <span className="chapter-rail-num">{ch.id}</span>
                    <span className="chapter-rail-label">{ch.numberLabel}</span>
                    <span className="chapter-rail-meta">
                      {goalSet.has(ch.id) && (
                        <span className="goal-dot" title="ضمن خطة الاختبار" aria-hidden="true" />
                      )}
                      {chPrio.priorityLevel === 'critical' && (
                        <span className="chapter-rail-prio">قصوى</span>
                      )}
                      <span className="chapter-rail-frac">
                        {readCount}/{totalSecs}
                      </span>
                    </span>
                  </div>
                  <div className="chapter-rail-title">{ch.title}</div>
                </button>
              );
            })}
          </div>
        )}

        <div
          className={`chapter-rail-wrap ${canScrollStart ? 'has-fade-start' : ''} ${
            canScrollEnd ? 'has-fade-end' : ''
          }`}
        >
          <button
            type="button"
            className={`chapter-rail-arrow is-start ${canScrollStart ? '' : 'is-hidden'}`}
            onClick={() => scrollRailBy('start')}
            disabled={!canScrollStart}
            aria-label="التمرير للوحدات السابقة"
          >
            <IconChevronRight size={17} />
          </button>

          <div
            ref={railRef}
            className="chapter-rail"
            role="tablist"
            aria-label="شريط الوحدات الدراسية"
          >
            {CHAPTERS.map((ch) => {
              const chPrio = getChapterPriorityStat(ch.id);
              const totalSecs = ch.sections.length;
              const readCount = ch.sections.filter((s) => Boolean(readSections[s.id])).length;
              const readPct = totalSecs ? Math.round((readCount / totalSecs) * 100) : 0;
              const isActive = ch.id === chapter.id;
              const isDone = totalSecs > 0 && readCount === totalSecs;

              return (
                <button
                  key={ch.id}
                  ref={isActive ? activeTabRef : undefined}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  title={`${ch.numberLabel}: ${ch.title}`}
                  className={`chapter-rail-item ${isActive ? 'active' : ''} ${
                    isDone ? 'is-completed' : ''
                  }`}
                  onClick={() => handleSelectChapter(ch.id)}
                >
                  <div className="chapter-rail-top">
                    <span className="chapter-rail-num">{ch.id}</span>
                    <span className="chapter-rail-label">{ch.numberLabel}</span>
                    <span className="chapter-rail-meta">
                      {goalSet.has(ch.id) && (
                        <span className="goal-dot" title="ضمن خطة الاختبار" aria-hidden="true" />
                      )}
                      {chPrio.priorityLevel === 'critical' && (
                        <span className="chapter-rail-prio">قصوى</span>
                      )}
                      {isDone ? (
                        <IconCheck size={14} className="chapter-rail-done-icon" />
                      ) : (
                        <span className="chapter-rail-frac">
                          {readCount}/{totalSecs}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="chapter-rail-title">{ch.title}</div>
                  <span className="chapter-rail-progress" aria-hidden="true">
                    <span
                      className="chapter-rail-progress-fill"
                      style={{ width: `${readPct}%` }}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`chapter-rail-arrow is-end ${canScrollEnd ? '' : 'is-hidden'}`}
            onClick={() => scrollRailBy('end')}
            disabled={!canScrollEnd}
            aria-label="التمرير للوحدات التالية"
          >
            <IconChevronLeft size={17} />
          </button>
        </div>
      </section>

      <div key={chapter.id} className="mode-stage">

      {/* Chapter Priority & Interactive Highlighter Legend Bar */}
      <section className="card study-priority-bar" aria-label="تظليل مصطلحات الاختبارات السابقة">
        <div className="study-priority-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              className={`badge ${
                chapterPriority.priorityLevel === 'critical'
                  ? 'tier-badge-t1'
                  : chapterPriority.priorityLevel === 'high'
                    ? 'tier-badge-t2'
                    : 'tier-badge-t3'
              }`}
            >
              {chapterPriority.priorityLevel === 'critical' && <IconFlame size={13} />}
              <span>أولوية الوحدة: {chapterPriority.priorityLabel}</span>
            </span>
            <span className="muted-text" style={{ fontSize: '0.84rem' }}>
              {chapterPriority.totalOccurrences} ظهوراً في الاختبارات السابقة ({chapterPriority.sharePercent}%) ·{' '}
              {chapterConcepts.length} مفهوماً مظللاً ومرتبطاً بالأسئلة
            </span>
          </div>

          <div className="study-hl-actions">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                setActiveTiers(activeTiers.size === 3 ? new Set() : new Set([1, 2, 3]))
              }
            >
              <IconHighlighter size={14} />
              <span>{activeTiers.size === 3 ? 'إخفاء التظليل' : 'تفعيل كل التظليلات'}</span>
            </button>
          </div>
        </div>

        <div className="study-hl-legend-pills">
          <span className="muted-text" style={{ fontSize: '0.82rem' }}>
            تظليل الاختبارات السابقة:
          </span>
          {([1, 2, 3] as const).map((tier) => {
            const on = activeTiers.has(tier);
            const meta = PRIORITY_TIER_META[tier];
            const count = chapterConcepts.filter((c) => c.priorityTier === tier).length;
            return (
              <button
                key={tier}
                type="button"
                className={`hl-filter-pill hl-pill-t${tier} ${on ? 'is-on' : 'is-off'}`}
                onClick={() => toggleHighlightTier(tier)}
                aria-pressed={on}
              >
                <span className={`hl-swatch hl-swatch-t${tier}`} aria-hidden="true" />
                <span>{meta.shortLabel} ({count})</span>
              </button>
            );
          })}
          <span className="muted-text" style={{ fontSize: '0.8rem' }}>
            — اضغط على أي نص مظلّل للانتقال إلى سؤاله
          </span>
        </div>
      </section>

      {!searchQuery && (
        <section className="card objectives-card" aria-label="أهداف الوحدة">
          <h2 className="section-title">أهداف الوحدة</h2>
          <ol className="objectives-list">
            {chapter.objectives.map((obj, idx) => (
              <li key={idx}>{obj}</li>
            ))}
          </ol>
        </section>
      )}

      {filteredSections.length === 0 ? (
        <div className="card">
          <p className="muted-text" style={{ margin: 0 }}>
            لم يُعثر على نتائج مطابقة لعبارة البحث في هذه الوحدة.
          </p>
        </div>
      ) : (
        <div className="study-sections">
          {filteredSections.map((sec) => {
            const isRead = Boolean(readSections[sec.id]);
            const secSelected =
              selectedConcept && selectedConcept.sectionId === sec.id
                ? selectedConcept.concept
                : null;

            return (
              <section key={sec.id} className="card">
                <div className="study-section-header">
                  <h2 className="section-title">{sec.title}</h2>
                  <span className="badge">{sec.pageRef}</span>
                </div>

                <div className="study-blocks">
                  {sec.blocks.map((blk, bIdx) => (
                    <div key={bIdx} className={`study-block block-${blk.type}`}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          flexWrap: 'wrap',
                          marginBottom: '6px',
                        }}
                      >
                        <h3 className="block-title" style={{ margin: 0 }}>
                          {blk.title}
                        </h3>
                        <span className="badge">{BLOCK_TYPE_LABELS[blk.type]}</span>
                      </div>

                      {blk.body && (
                        <p className="block-body">
                          <HighlightedStudyText
                            text={blk.body}
                            concepts={chapterConcepts}
                            activeTiers={activeTiers}
                            selectedConceptId={secSelected?.id ?? null}
                            onSelectConcept={(concept) =>
                              setSelectedConcept((prev) =>
                                prev?.concept.id === concept.id && prev.sectionId === sec.id
                                  ? null
                                  : { sectionId: sec.id, concept }
                              )
                            }
                          />
                        </p>
                      )}
                      {blk.items && blk.items.length > 0 && (
                        <ul className="block-items">
                          {blk.items.map((item, iIdx) => (
                            <li key={iIdx}>
                              <HighlightedStudyText
                                text={item}
                                concepts={chapterConcepts}
                                activeTiers={activeTiers}
                                selectedConceptId={secSelected?.id ?? null}
                                onSelectConcept={(concept) =>
                                  setSelectedConcept((prev) =>
                                    prev?.concept.id === concept.id && prev.sectionId === sec.id
                                      ? null
                                      : { sectionId: sec.id, concept }
                                  )
                                }
                              />
                            </li>
                          ))}
                        </ul>
                      )}
                      {blk.citation && <div className="block-citation">المرجع: {blk.citation}</div>}
                    </div>
                  ))}
                </div>

                {secSelected && (
                  <div
                    key={secSelected.id}
                    className={`concept-link-card concept-link-t${secSelected.priorityTier} panel-enter`}
                    role="region"
                    aria-label="ربط المفهوم بسؤال الاختبار"
                  >
                    <div className="concept-link-head">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span className={`badge tier-badge-t${secSelected.priorityTier}`}>
                          <IconLink size={13} />
                          <span>
                            {PRIORITY_TIER_META[secSelected.priorityTier].shortLabel} · ورد في{' '}
                            {secSelected.distinctExams} اختبارات ({secSelected.totalOccurrences}×)
                          </span>
                        </span>
                        <div className="exam-chips-cell">
                          {secSelected.examCodes.map((code) => (
                            <span key={code} className="exam-mini-chip">
                              {EXAM_SOURCE_BY_CODE[code].shortLabel}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => setSelectedConcept(null)}
                        aria-label="إغلاق بطاقة الربط"
                      >
                        <IconClose size={16} />
                      </button>
                    </div>

                    <div className="concept-link-title">{secSelected.label}</div>
                    {selectedQuestion && (
                      <p className="concept-link-prompt">
                        <strong>نص السؤال التدريبي المرتبط:</strong> {selectedQuestion.prompt}
                      </p>
                    )}

                    <div className="concept-link-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onPracticeQuestion(chapter.id, secSelected.questionId)}
                      >
                        <span>تدرّب على سؤال هذا المفهوم</span>
                        <IconArrowLeft size={14} />
                      </button>
                    </div>
                  </div>
                )}

                <div className="section-footer">
                  <button
                    type="button"
                    className={`btn btn-sm ${isRead ? 'btn-primary' : ''}`}
                    onClick={() => onToggleSectionRead(sec.id)}
                  >
                    <IconCheck size={15} />
                    <span>{isRead ? 'تمت قراءة القسم' : 'تحديد كمقروء'}</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onPracticeChapter(chapter.id)}
                  >
                    <IconPen size={15} />
                    <span>تدريب على أسئلة الوحدة</span>
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}

        {!searchQuery && (prevChapter || nextChapter) && (
          <nav className="chapter-pager" aria-label="التنقل بين الوحدات">
            {prevChapter ? (
              <button
                type="button"
                className="chapter-pager-btn is-prev"
                onClick={() => handleSelectChapter(prevChapter.id)}
              >
                <span className="chapter-pager-dir">
                  <IconArrowRight size={15} />
                  <span>الوحدة السابقة</span>
                </span>
                <span className="chapter-pager-name">
                  {prevChapter.numberLabel}: {prevChapter.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextChapter ? (
              <button
                type="button"
                className="chapter-pager-btn is-next"
                onClick={() => handleSelectChapter(nextChapter.id)}
              >
                <span className="chapter-pager-dir">
                  <span>الوحدة التالية</span>
                  <IconArrowLeft size={15} />
                </span>
                <span className="chapter-pager-name">
                  {nextChapter.numberLabel}: {nextChapter.title}
                </span>
              </button>
            ) : (
              <div />
            )}
          </nav>
        )}
      </div>
    </div>
  );
};
