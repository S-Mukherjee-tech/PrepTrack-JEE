import { useEffect } from 'react';

const INTERACTIVE_SELECTOR = [
  'button',
  'a',
  'input',
  'textarea',
  'select',
  'option',
  'label',
  'summary',
  '[role="button"]',
  '[role="tab"]',
  '[role="slider"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[contenteditable="true"]',
  '.recharts-wrapper',
  '.no-drag-scroll',
  '[data-no-drag="true"]',
].join(',');

function findScrollableContainer(startEl: Element | null): HTMLElement | null {
  let el: HTMLElement | null = startEl instanceof HTMLElement ? startEl : startEl?.parentElement ?? null;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const isScrollableStyle = overflowY === 'auto' || overflowY === 'scroll';
    if (isScrollableStyle && el.scrollHeight > el.clientHeight + 2) {
      return el;
    }
    el = el.parentElement;
  }
  return null;
}

export function DesktopDragScroll() {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const desktopFineQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const coarseQuery = window.matchMedia('(pointer: coarse)');

    const isDesktopCapable = () => desktopFineQuery.matches && !coarseQuery.matches;

    let isPointerDown = false;
    let isDragging = false;
    let activePointerId: number | null = null;
    let startY = 0;
    let startX = 0;
    let startScrollTop = 0;
    let targetScrollTop = 0;
    let currentScrollTop = 0;
    let scrollTarget: HTMLElement | null = null; // null => window scrollingElement
    let velocity = 0; // px per frame (~16.67ms normalized)
    let lastSampleY = 0;
    let lastSampleTime = 0;
    let rafId: number | null = null;
    let lastRafTime = 0;
    let suppressNextClick = false;

    const DRAG_THRESHOLD_PX = 6;
    const FRICTION_PER_FRAME = 0.925;
    const MIN_VELOCITY = 0.18;

    const getScrollElement = () =>
      (scrollTarget ?? (document.scrollingElement as HTMLElement) ?? document.documentElement);

    const getMaxScroll = (el: HTMLElement) =>
      Math.max(0, el.scrollHeight - (el === document.scrollingElement || el === document.documentElement ? window.innerHeight : el.clientHeight));

    const readScrollTop = (el: HTMLElement) =>
      el === document.scrollingElement || el === document.documentElement ? window.scrollY : el.scrollTop;

    const writeScrollTop = (el: HTMLElement, nextY: number) => {
      if (el === document.scrollingElement || el === document.documentElement) {
        window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
      } else {
        el.scrollTop = nextY;
      }
    };

    const stopAnimation = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      velocity = 0;
      document.documentElement.classList.remove('is-drag-inertia');
    };

    const endDragClasses = () => {
      document.documentElement.classList.remove('is-drag-scrolling');
    };

    const tick = (now: number) => {
      const dt = lastRafTime ? Math.min(34, Math.max(4, now - lastRafTime)) : 16.666;
      lastRafTime = now;
      const frameScale = dt / 16.666;

      const el = getScrollElement();
      if (scrollTarget && !scrollTarget.isConnected) {
        stopAnimation();
        return;
      }
      const maxScroll = getMaxScroll(el);

      if (isDragging) {
        // Clamp target within scrollable bounds
        targetScrollTop = Math.max(0, Math.min(maxScroll, targetScrollTop));
        // Silky low-latency exponential approach during drag
        const lerpAlpha = 1 - Math.pow(0.62, frameScale);
        currentScrollTop += (targetScrollTop - currentScrollTop) * lerpAlpha;

        if (Math.abs(targetScrollTop - currentScrollTop) < 0.25) {
          currentScrollTop = targetScrollTop;
        }
        writeScrollTop(el, currentScrollTop);

        // Decay stale velocity gently if user pauses mouse while holding down
        if (now - lastSampleTime > 48) {
          velocity *= Math.pow(0.84, frameScale);
        }

        rafId = requestAnimationFrame(tick);
        return;
      }

      // Momentum inertia phase after pointer release
      if (Math.abs(velocity) > MIN_VELOCITY) {
        const nextY = currentScrollTop + velocity * frameScale;
        const clampedY = Math.max(0, Math.min(maxScroll, nextY));
        currentScrollTop = clampedY;
        writeScrollTop(el, clampedY);

        // Stop cleanly at top/bottom bounds
        if (clampedY <= 0.5 || clampedY >= maxScroll - 0.5) {
          velocity = 0;
        } else {
          velocity *= Math.pow(FRICTION_PER_FRAME, frameScale);
        }

        rafId = requestAnimationFrame(tick);
      } else {
        stopAnimation();
      }
    };

    const ensureLoop = () => {
      if (rafId === null) {
        lastRafTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!isDesktopCapable()) return;
      if (e.pointerType !== 'mouse' || e.button !== 0) return;

      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;

      // Never intercept native scrollbar grabs near viewport edge
      if (e.clientX >= document.documentElement.clientWidth - 2) return;

      // Never disturb interactive elements, links, buttons, inputs, or charts
      if (target.closest(INTERACTIVE_SELECTOR)) return;

      // If user already started selecting text or holds modifier keys, don't interfere
      if (e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;

      // Interrupt any residual inertia cleanly
      stopAnimation();

      const candidateContainer = findScrollableContainer(target);
      if (candidateContainer) {
        // Also ignore clicks on inner element's scrollbar edge
        const rect = candidateContainer.getBoundingClientRect();
        if (e.clientX >= rect.right - 14) return;
        scrollTarget = candidateContainer;
      } else {
        scrollTarget = null;
      }

      const el = getScrollElement();
      startScrollTop = readScrollTop(el);
      currentScrollTop = startScrollTop;
      targetScrollTop = startScrollTop;

      isPointerDown = true;
      isDragging = false;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastSampleY = e.clientY;
      lastSampleTime = performance.now();
      velocity = 0;
      suppressNextClick = false;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isPointerDown || e.pointerId !== activePointerId) return;
      if (!isDesktopCapable()) {
        isPointerDown = false;
        isDragging = false;
        endDragClasses();
        return;
      }

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!isDragging) {
        // Check vertical-dominant drag beyond gentle threshold
        if (Math.abs(dy) >= DRAG_THRESHOLD_PX && Math.abs(dy) >= Math.abs(dx) * 0.85) {
          // Only hijack if there's actually somewhere to scroll in this direction (or fall back to window)
          let el = getScrollElement();
          let maxScroll = getMaxScroll(el);
          const canInnerScrollInDir =
            scrollTarget !== null &&
            maxScroll > 2 &&
            ((dy > 0 && startScrollTop > 1) || (dy < 0 && startScrollTop < maxScroll - 1));

          if (scrollTarget && !canInnerScrollInDir) {
            scrollTarget = null;
            el = getScrollElement();
            startScrollTop = readScrollTop(el);
            currentScrollTop = startScrollTop;
            maxScroll = getMaxScroll(el);
          }
          if (maxScroll <= 2) {
            isPointerDown = false;
            return;
          }

          isDragging = true;
          suppressNextClick = true;
          // Clear any accidental partial selection started in the first few pixels
          window.getSelection()?.removeAllRanges();
          document.documentElement.classList.add('is-drag-scrolling', 'is-drag-inertia');
          ensureLoop();
        } else if (Math.abs(dx) > DRAG_THRESHOLD_PX * 1.8 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          // Horizontal drag (likely user selecting inline text horizontally) — step aside!
          isPointerDown = false;
          return;
        } else {
          return;
        }
      }

      const now = performance.now();
      const dt = Math.max(1, now - lastSampleTime);
      const stepDy = e.clientY - lastSampleY;

      // Update target scroll (drag down => scroll up, drag up => scroll down)
      targetScrollTop = startScrollTop - dy;

      // Instantaneous velocity sample smoothed with EMA for silky non-jittery release glide
      const instantVelocity = (-stepDy / dt) * 16.666;
      const clampedInstant = Math.max(-55, Math.min(55, instantVelocity));
      velocity = velocity * 0.55 + clampedInstant * 0.45;

      lastSampleY = e.clientY;
      lastSampleTime = now;
    };

    const finishPointer = (e: PointerEvent) => {
      if (!isPointerDown || (activePointerId !== null && e.pointerId !== activePointerId)) return;

      const wasDragging = isDragging;
      isPointerDown = false;
      isDragging = false;
      activePointerId = null;
      endDragClasses();

      if (wasDragging) {
        const now = performance.now();
        // If user paused mouse > 110ms before releasing, drop momentum so it stops where held
        if (now - lastSampleTime > 110) {
          velocity = 0;
        }

        if (Math.abs(velocity) > MIN_VELOCITY) {
          document.documentElement.classList.add('is-drag-inertia');
          ensureLoop();
        } else {
          stopAnimation();
        }

        // Clear suppress flag right after the browser's click task fires
        window.setTimeout(() => {
          suppressNextClick = false;
        }, 80);
      }
    };

    const handleClickCapture = (e: MouseEvent) => {
      if (suppressNextClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressNextClick = false;
      }
    };

    const cancelOnExternalScroll = () => {
      if (!isDragging && rafId !== null) {
        stopAnimation();
      }
    };

    const handleBlur = () => {
      isPointerDown = false;
      isDragging = false;
      activePointerId = null;
      suppressNextClick = false;
      endDragClasses();
      stopAnimation();
    };

    const handleActiveDragGuard = (e: Event) => {
      if (isDragging) {
        e.preventDefault();
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', finishPointer, { passive: true });
    window.addEventListener('pointercancel', finishPointer, { passive: true });
    window.addEventListener('click', handleClickCapture, { capture: true });
    window.addEventListener('selectstart', handleActiveDragGuard);
    window.addEventListener('dragstart', handleActiveDragGuard);
    window.addEventListener('wheel', cancelOnExternalScroll, { passive: true });
    window.addEventListener('keydown', cancelOnExternalScroll, { passive: true });
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', finishPointer);
      window.removeEventListener('pointercancel', finishPointer);
      window.removeEventListener('click', handleClickCapture, { capture: true });
      window.removeEventListener('selectstart', handleActiveDragGuard);
      window.removeEventListener('dragstart', handleActiveDragGuard);
      window.removeEventListener('wheel', cancelOnExternalScroll);
      window.removeEventListener('keydown', cancelOnExternalScroll);
      window.removeEventListener('blur', handleBlur);
      endDragClasses();
      stopAnimation();
    };
  }, []);

  return null;
}

export default DesktopDragScroll;
