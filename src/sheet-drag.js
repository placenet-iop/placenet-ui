// How a bottom sheet moves, as the Placenet app's own sheets do (wapp routes/nav/catalogSheetDrag.js;
// app-guide.md, "Sheets and dialogs"). Used as an action on the backdrop that holds the sheet:
//   <div use:sheetDrag={{ close, enabled }}><div data-sheet-card>…<div data-sheet-scroll>…</div></div></div>
//
// - The drag can start anywhere on the sheet, but only once its scrolling part is at the top: until
//   then a downward swipe scrolls it back up. A part that drags on its own (a map, a slider) is marked
//   [data-sheet-nodrag].
// - It follows the finger; let go past CLOSE_DRAG_PX it slides down and closes, else it slides back.
// - A tap on the backdrop slides it down too. The drag's final click is swallowed.
// `close()` asks to close; the sheet slides down first (slideClosed) and calls it once out of sight.
// `enabled: false` (while sending) keeps it in place.

export const CLOSE_DRAG_PX = 105;
export const SLIDE_MS = 220;
// Closed a bit before the slide ends, once the sheet is out of sight.
export const CLOSE_AFTER_MS = 180;
const SLIDE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/** Slides `card` down out of sight, then runs `done`. */
export function slideClosed(card, done) {
	card.style.willChange = 'transform';
	card.style.transition = `transform ${SLIDE_MS}ms ${SLIDE_EASE}`;
	card.style.transform = 'translateY(100%)';
	setTimeout(done, CLOSE_AFTER_MS);
}

export function sheetDrag(node, params) {
	let { close, enabled = true } = params;
	const card = () => node.querySelector('[data-sheet-card]');
	const scroller = () => node.querySelector('[data-sheet-scroll]');
	let startY = null;
	let dy = 0;
	let dragging = false;
	let swallowClick = false;

	// Wide screens show a centred card: it does not move.
	const wide = () => window.matchMedia('(min-width: 640px)').matches;

	function start(y, target) {
		if (!enabled || wide() || target?.closest?.('[data-sheet-nodrag]')) {
			startY = null;
			return;
		}
		startY = y;
		dy = 0;
		dragging = false;
	}
	// True while the sheet follows the finger, so the caller stops the scroll.
	function move(y) {
		if (startY == null) return false;
		const el = card();
		if (!dragging) {
			if (y - startY <= 6 || scroller()?.scrollTop > 0) return false;
			dragging = true;
			startY = y;
			el.style.willChange = 'transform';
			el.style.transition = 'none';
		}
		dy = Math.max(0, y - startY);
		el.style.transform = `translateY(${dy}px)`;
		return true;
	}
	function end() {
		startY = null;
		if (!dragging) return;
		dragging = false;
		swallowClick = true;
		setTimeout(() => (swallowClick = false), 0);
		const el = card();
		if (dy > CLOSE_DRAG_PX) {
			close();
			return;
		}
		el.style.transition = `transform ${SLIDE_MS}ms ${SLIDE_EASE}`;
		el.style.transform = 'translateY(0)';
		setTimeout(() => {
			if (!dragging) el.style.willChange = '';
		}, SLIDE_MS);
	}

	const onTouchStart = (e) => start(e.touches[0].clientY, e.target);
	const onTouchMove = (e) => {
		if (move(e.touches[0].clientY) && e.cancelable) e.preventDefault();
	};
	// Touch has its own handlers; the pointer ones serve the mouse.
	const onMouseDown = (e) => {
		if (e.pointerType === 'mouse' && e.button === 0) start(e.clientY, e.target);
	};
	const onMouseMove = (e) => {
		if (e.pointerType === 'mouse') move(e.clientY);
	};
	const onMouseUp = (e) => {
		if (e.pointerType === 'mouse') end();
	};
	const onClickCapture = (e) => {
		if (swallowClick) {
			e.stopPropagation();
			e.preventDefault();
		}
	};
	const onBackdropClick = (e) => {
		if (e.target === node && enabled) close();
	};

	const el = card();
	node.addEventListener('click', onBackdropClick);
	el.addEventListener('click', onClickCapture, true);
	el.addEventListener('touchstart', onTouchStart, { passive: true });
	el.addEventListener('touchmove', onTouchMove, { passive: false });
	el.addEventListener('touchend', end);
	el.addEventListener('touchcancel', end);
	el.addEventListener('pointerdown', onMouseDown);
	window.addEventListener('pointermove', onMouseMove);
	window.addEventListener('pointerup', onMouseUp);
	return {
		update(next) {
			({ close, enabled = true } = next);
		},
		destroy() {
			node.removeEventListener('click', onBackdropClick);
			el.removeEventListener('click', onClickCapture, true);
			el.removeEventListener('touchstart', onTouchStart);
			el.removeEventListener('touchmove', onTouchMove);
			el.removeEventListener('touchend', end);
			el.removeEventListener('touchcancel', end);
			el.removeEventListener('pointerdown', onMouseDown);
			window.removeEventListener('pointermove', onMouseMove);
			window.removeEventListener('pointerup', onMouseUp);
		}
	};
}
