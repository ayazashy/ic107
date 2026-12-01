import React, { useMemo, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { normalizeArabic } from '../engine/arabicNormalize';
import { StudyBlock } from '../types/ic107';
import { IconCheck, IconPen, IconSearch } from '../components/Icons';

interface StudyViewProps {
  selectedChapterId: number;
  examGoalChapters: number[];
  onSelectChapter: (chapterId: number) => void;
  readSections: Record<string, boolean>;
  onToggleSectionRead: (sectionId: string) => void;
  onPracticeChapter: (chapterId: number) => void;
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
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const goalSet = new Set(examGoalChapters);

  const chapter = useMemo(
    () => CHAPTERS.find((c) => c.id === selectedChapterId) ?? CHAPTERS[0],
    [selectedChapterId]
  );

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

      <div className="chapter-tabs-scroll" role="tablist" aria-label="الوحدات الدراسية">
        {CHAPTERS.map((ch) => (
          <button
            key={ch.id}
            type="button"
            role="tab"
            aria-selected={ch.id === chapter.id}
            className={`tab-btn snap-tab ${ch.id === chapter.id ? 'active' : ''}`}
            onClick={() => {
              onSelectChapter(ch.id);
              setSearchQuery('');
            }}
          >
            <span>{ch.numberLabel}</span>
            {goalSet.has(ch.id) && (
              <span
                className="goal-dot"
                title="ضمن وحدات الاختبار القادم"
                aria-label="ضمن وحدات الاختبار"
              />
            )}
          </button>
        ))}
      </div>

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

                      {blk.body && <p className="block-body">{blk.body}</p>}
                      {blk.items && blk.items.length > 0 && (
                        <ul className="block-items">
                          {blk.items.map((item, iIdx) => (
                            <li key={iIdx}>{item}</li>
                          ))}
                        </ul>
                      )}
                      {blk.citation && <div className="block-citation">المرجع: {blk.citation}</div>}
                    </div>
                  ))}
                </div>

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
    </div>
  );
};
