import { afterEach, describe, expect, it, vi } from 'vitest';
import { CLOSE_DRAG_PX, sheetDrag } from '../src/sheet-drag.js';

// A backdrop holding a card and its scrolling body, with listeners the test can fire.
function sheet({ scrollTop = 0 } = {}) {
	const on = (target) => (type, fn) => (target.listeners[type] = fn);
	const card = { style: {}, listeners: {} };
	card.addEventListener = on(card);
	card.removeEventListener = () => {};
	const body = { scrollTop };
	const node = { listeners: {}, querySelector: (sel) => (sel === '[data-sheet-card]' ? card : body) };
	node.addEventListener = on(node);
	node.removeEventListener = () => {};
	const touch = (type, y) => card.listeners[type]?.({ touches: [{ clientY: y }], target: { closest: () => null }, cancelable: true, preventDefault() {} });
	return { node, card, body, touch };
}

describe('sheetDrag', () => {
	afterEach(() => vi.unstubAllGlobals());
	const stubWindow = (wide = false) =>
		vi.stubGlobal('window', { matchMedia: () => ({ matches: wide }), addEventListener() {}, removeEventListener() {} });

	it('follows the finger and closes past the threshold', () => {
		stubWindow();
		const s = sheet();
		const close = vi.fn();
		sheetDrag(s.node, { close });
		s.touch('touchstart', 100);
		s.touch('touchmove', 110);
		s.touch('touchmove', 110 + CLOSE_DRAG_PX + 10);
		expect(s.card.style.transform).toBe(`translateY(${CLOSE_DRAG_PX + 10}px)`);
		s.card.listeners.touchend();
		expect(close).toHaveBeenCalledOnce();
	});

	it('slides back when let go short of it', () => {
		stubWindow();
		const s = sheet();
		const close = vi.fn();
		sheetDrag(s.node, { close });
		s.touch('touchstart', 100);
		s.touch('touchmove', 110);
		s.touch('touchmove', 160);
		s.card.listeners.touchend();
		expect(close).not.toHaveBeenCalled();
		expect(s.card.style.transform).toBe('translateY(0)');
	});

	it('lets the content scroll back up before the sheet moves', () => {
		stubWindow();
		const s = sheet({ scrollTop: 40 });
		sheetDrag(s.node, { close: vi.fn() });
		s.touch('touchstart', 100);
		s.touch('touchmove', 300);
		expect(s.card.style.transform).toBeUndefined();
	});

	it('stays put while it may not be dismissed, and on a wide screen', () => {
		stubWindow();
		const s = sheet();
		const close = vi.fn();
		sheetDrag(s.node, { close, enabled: false });
		s.touch('touchstart', 100);
		s.touch('touchmove', 400);
		s.node.listeners.click({ target: s.node });
		expect(close).not.toHaveBeenCalled();
		stubWindow(true);
		const w = sheet();
		sheetDrag(w.node, { close });
		w.touch('touchstart', 100);
		w.touch('touchmove', 400);
		expect(w.card.style.transform).toBeUndefined();
	});

	it('closes on a tap outside the card', () => {
		stubWindow();
		const s = sheet();
		const close = vi.fn();
		sheetDrag(s.node, { close });
		s.node.listeners.click({ target: s.node });
		expect(close).toHaveBeenCalledOnce();
	});
});
