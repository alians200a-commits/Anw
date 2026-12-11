let installed = false;

/**
 * Stop the page from bouncing or pull-to-refreshing at the edges.
 *
 * Pinch-to-zoom is deliberately left alone: readers with low vision need to
 * enlarge drug doses and tables, and blocking zoom fails WCAG 1.4.4.
 */
export function installViewportGestureGuard() {
  if (installed || typeof window === 'undefined' || typeof document === 'undefined') return;
  installed = true;

  const lockOverscroll = () => {
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.overscrollBehavior = 'none';

    const root = document.getElementById('root');
    if (root) root.style.minHeight = '100%';
  };

  lockOverscroll();
  window.addEventListener('load', lockOverscroll, { once: true });
}
