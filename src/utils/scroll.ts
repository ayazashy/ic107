/**
 * Scroll the viewport to the top after React finishes committing the next frame.
 * Scheduling inside requestAnimationFrame guarantees layout heights are up-to-date
 * on both desktop and mobile browsers before scrolling begins.
 */
export function scrollToPageTop(behavior: ScrollBehavior = 'smooth'): void {
  if (typeof window === 'undefined') return;
  window.requestAnimationFrame(() => {
    window.scrollTo({ top: 0, left: 0, behavior });
  });
}

export function scrollToElementById(id: string, behavior: ScrollBehavior = 'smooth'): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  window.requestAnimationFrame(() => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior, block: 'start' });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior });
    }
  });
}
