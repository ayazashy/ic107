import React, { useMemo } from 'react';
import {
  ExamConceptHighlight,
  PRIORITY_TIER_META,
} from '../data/examFrequency';
import { buildHighlightedSpans } from '../utils/arabicHighlight';

interface HighlightedStudyTextProps {
  text: string;
  concepts: ExamConceptHighlight[];
  activeTiers: Set<1 | 2 | 3>;
  selectedConceptId?: string | null;
  onSelectConcept: (concept: ExamConceptHighlight) => void;
}

export const HighlightedStudyText: React.FC<HighlightedStudyTextProps> = ({
  text,
  concepts,
  activeTiers,
  selectedConceptId,
  onSelectConcept,
}) => {
  const spans = useMemo(
    () => buildHighlightedSpans(text, concepts, activeTiers),
    [text, concepts, activeTiers]
  );

  return (
    <>
      {spans.map((span, idx) => {
        if (!span.concept) {
          return <React.Fragment key={idx}>{span.text}</React.Fragment>;
        }
        const c = span.concept;
        const meta = PRIORITY_TIER_META[c.priorityTier];
        const isSelected = selectedConceptId === c.id;

        return (
          <button
            key={`${c.id}-${span.start}`}
            type="button"
            className={`exam-hl exam-hl-t${c.priorityTier} ${isSelected ? 'is-selected' : ''}`}
            onClick={() => onSelectConcept(c)}
            title={`${meta.shortLabel} — تكرر في ${c.distinctExams} من ٨ نماذج اختبارات (${c.totalOccurrences}×) · اضغط للانتقال للسؤال`}
            aria-label={`${span.text} (${meta.shortLabel}، ورد ${c.distinctExams} مرات بالاختبارات السابقة)`}
          >
            <mark className="exam-hl-mark">{span.text}</mark>
            <span className="exam-hl-count" aria-hidden="true">
              {c.distinctExams}×
            </span>
          </button>
        );
      })}
    </>
  );
};
