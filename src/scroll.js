// The box that scrolls an external app's page (app-guide.md, "The bar stays still when the page
// bounces"): the page itself never scrolls, so a bounce never drags the fixed bars. ScrollBox.svelte
// mounts it; these helpers act on it, or on the window when there is none.

const SELECTOR = '[data-pn-scroll]';

/** The element that scrolls the page: the ScrollBox when there is one, else the document's. */
export function scroller() {
	if (typeof document === 'undefined') return null;
	return document.querySelector(SELECTOR) ?? document.scrollingElement ?? document.documentElement;
}

/** Back to the top of the page (changing tab, a new screen). */
export function scrollToTop() {
	scroller()?.scrollTo({ top: 0, behavior: 'instant' });
}

// Counted: the first lock saves the overflow, the last unlock restores it, so nested sheets
// never unlock the page under each other.
let locks = 0;
let saved = '';
let locked = null;

/** Stops the page scrolling behind a sheet or dialog. Returns the call that releases it. */
export function lockScroll() {
	if (typeof document === 'undefined') return () => {};
	if (locks === 0) {
		locked = scroller();
		saved = locked.style.overflow;
		locked.style.overflow = 'hidden';
	}
	locks += 1;
	let released = false;
	return () => {
		if (released) return;
		released = true;
		locks -= 1;
		if (locks === 0 && locked) {
			locked.style.overflow = saved;
			locked = null;
		}
	};
}
