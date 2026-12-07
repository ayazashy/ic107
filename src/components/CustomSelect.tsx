import React, { useEffect, useId, useRef, useState } from 'react';
import { IconCheck, IconChevronDown } from './Icons';

export interface CustomSelectOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
}

interface CustomSelectProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: CustomSelectOption<T>[];
  ariaLabel: string;
  labelPrefix?: string;
  className?: string;
  fullWidth?: boolean;
}

/**
 * Standardized accessible custom dropdown replacing native browser <select> menus
 * across desktop and mobile viewports.
 */
export function CustomSelect<T extends string = string>({
  value,
  onChange,
  options,
  ariaLabel,
  labelPrefix,
  className = '',
  fullWidth = false,
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listboxId = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const selected = options[selectedIndex] ?? options[0];
  const [highlightedIdx, setHighlightedIdx] = useState(selectedIndex);

  useEffect(() => {
    setHighlightedIdx(selectedIndex);
  }, [selectedIndex, open]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (opt: CustomSelectOption<T>) => {
    onChange(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      const delta = e.key === 'ArrowDown' ? 1 : -1;
      setHighlightedIdx((prev) => (prev + delta + options.length) % options.length);
    } else if (e.key === 'Home' && open) {
      e.preventDefault();
      setHighlightedIdx(0);
    } else if (e.key === 'End' && open) {
      e.preventDefault();
      setHighlightedIdx(options.length - 1);
    } else if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault();
      const chosen = options[highlightedIdx];
      if (chosen) handleSelect(chosen);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`custom-select ${open ? 'is-open' : ''} ${fullWidth ? 'is-full' : ''} ${className}`.trim()}
    >
      <button
        ref={triggerRef}
        type="button"
        className="custom-select-trigger"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="custom-select-value">
          {labelPrefix && <span className="custom-select-prefix">{labelPrefix}:</span>}
          <span className="custom-select-label">{selected?.label ?? ''}</span>
        </span>
        <span className={`custom-select-chevron ${open ? 'is-rotated' : ''}`}>
          <IconChevronDown size={15} />
        </span>
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className="custom-select-menu"
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIdx;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                className={`custom-select-option ${isSelected ? 'is-selected' : ''} ${
                  isHighlighted ? 'is-highlighted' : ''
                }`}
                onMouseEnter={() => setHighlightedIdx(idx)}
                onClick={() => handleSelect(opt)}
              >
                <span className="custom-select-option-main">
                  <span className="custom-select-option-label">{opt.label}</span>
                  {opt.hint && <span className="custom-select-option-hint">{opt.hint}</span>}
                </span>
                {isSelected && (
                  <span className="custom-select-check" aria-hidden="true">
                    <IconCheck size={14} />
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
