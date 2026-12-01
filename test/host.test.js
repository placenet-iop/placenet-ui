import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { host, isAllowedOrigin, startHost } from '../src/host.svelte.js';
import { backTarget, registerBack } from '../src/back.js';
import { lockScroll } from '../src/scroll.js';

// A page framed by the wapp: its parent records what the app says, and `fromHost` delivers a
// message as the wapp would.
function framedPage() {
	const listeners = new Set();
	const parent = { postMessage: vi.fn() };
	const props = new Map();
	const classes = new Set();
	const win = {
		parent,
		addEventListener: (type, l) => type === 'message' && listeners.add(l),
		removeEventListener: (type, l) => listeners.delete(l)
	};
	const doc = {
		documentElement: {
			style: { setProperty: (k, v) => props.set(k, v), removeProperty: (k) => props.delete(k) },
			classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)), remove: (c) => classes.delete(c), add: (c) => classes.add(c) }
		},
		addEventListener: () => {},
		removeEventListener: () => {},
		querySelector: () => null,
		scrollingElement: { style: { overflow: '' }, scrollTo: () => {} }
	};
	vi.stubGlobal('window', win);
	vi.stubGlobal('document', doc);
	const fromHost = (data, source = parent) => listeners.forEach((l) => l({ source, origin: 'https://web.test', data }));
	const sent = () => parent.postMessage.mock.calls.map(([msg]) => msg);
	return { fromHost, sent, props, doc };
}

describe('startHost', () => {
	let page;
	let goto;
	let stop;
	beforeEach(() => {
		page = framedPage();
		goto = vi.fn();
	});
	afterEach(() => {
		stop?.();
		vi.unstubAllGlobals();
	});

	it('listens, then says READY and HANDLES_BACK; PADS_SAFE_AREA only when asked', () => {
		stop = startHost({ goto });
		expect(page.sent()).toEqual(['READY', { type: 'HANDLES_BACK' }]);
		stop();
		page = framedPage();
		stop = startHost({ goto, padsSafeArea: true });
		expect(page.sent()).toContainEqual({ type: 'PADS_SAFE_AREA' });
	});

	it('takes the token and opens the first path without leaving the loader in the history', () => {
		const onAuth = vi.fn();
		stop = startHost({ goto, onAuth });
		page.fromHost({ type: 'auth', token: 't1', goto: '/new', platform: 'ios', capabilities: ['back_arrow'] });
		expect(host).toMatchObject({ token: 't1', platform: 'ios', backArrow: true, embedded: true });
		expect(goto).toHaveBeenCalledWith('/new', { replaceState: true });
		expect(onAuth).toHaveBeenCalledOnce();
		page.fromHost({ type: 'auth', token: 't2' });
		expect(host.token).toBe('t2');
		expect(goto).toHaveBeenCalledOnce(); // a refresh does not navigate
	});

	it('draws its own back only when the host lists capabilities without back_arrow', () => {
		stop = startHost({ goto });
		page.fromHost({ type: 'auth', token: 't', capabilities: ['SET_TITLE'] });
		expect(host.backArrow).toBe(false);
		page.fromHost({ type: 'auth', token: 't' }); // an older wapp: its arrow is the one back
		expect(host.backArrow).toBe(true);
	});

	it('goes up one screen on back, and leaves from a root screen', () => {
		stop = startHost({ goto });
		const clear = registerBack({ href: '/board' });
		page.fromHost({ type: 'back' });
		expect(goto).toHaveBeenCalledWith('/board');
		clear();
		expect(backTarget()).toBeNull();
		page.fromHost({ type: 'back' });
		expect(page.sent()).toContainEqual({ type: 'CLOSE_APP' });
	});

	it('keeps the bottom strip the host measures', () => {
		stop = startHost({ goto });
		page.fromHost({ type: 'safe_area', bottom: 24 });
		expect(page.props.get('--host-safe-bottom')).toBe('24px');
	});

	it('ignores what does not come from its parent, or from an origin not allowed', () => {
		stop = startHost({ goto, allowOrigins: ['https://other.test'] });
		page.fromHost({ type: 'auth', token: 'x', goto: '/evil' });
		expect(goto).not.toHaveBeenCalled();
		stop();
		page = framedPage();
		stop = startHost({ goto });
		page.fromHost({ type: 'goto', path: '/evil' }, { postMessage() {} });
		expect(goto).not.toHaveBeenCalled();
	});
});

describe('registerBack', () => {
	it('clears only its own target, so a screen that already left cannot wipe the next one', () => {
		const clearA = registerBack({ href: '/a' });
		const clearB = registerBack({ href: '/b' });
		clearA();
		expect(backTarget()).toEqual({ href: '/b' });
		clearB();
		expect(backTarget()).toBeNull();
	});
});

describe('lockScroll', () => {
	afterEach(() => vi.unstubAllGlobals());
	it('locks the scroll box and only the last release unlocks it', () => {
		const box = { style: { overflow: 'auto' } };
		vi.stubGlobal('document', { querySelector: () => box });
		const a = lockScroll();
		const b = lockScroll();
		expect(box.style.overflow).toBe('hidden');
		a();
		expect(box.style.overflow).toBe('hidden');
		b();
		expect(box.style.overflow).toBe('auto');
	});
});

describe('isAllowedOrigin', () => {
	const list = ['https://web.placenet.app', 'https://*.llocs.dev'];
	it('takes exact origins and the subdomains of a wildcard', () => {
		expect(isAllowedOrigin('https://web.placenet.app', list)).toBe(true);
		expect(isAllowedOrigin('https://web.llocs.dev', list)).toBe(true);
		expect(isAllowedOrigin('https://a.b.llocs.dev', list)).toBe(true);
	});
	it('refuses the wildcard base itself, other schemes, lookalikes and anything not a bare origin', () => {
		expect(isAllowedOrigin('https://llocs.dev', list)).toBe(false);
		expect(isAllowedOrigin('http://web.llocs.dev', list)).toBe(false);
		expect(isAllowedOrigin('https://evilllocs.dev', list)).toBe(false);
		expect(isAllowedOrigin('https://web.placenet.app/x', list)).toBe(false);
		expect(isAllowedOrigin('null', list)).toBe(false);
	});
});

describe('startHost with a wildcard allowlist', () => {
	afterEach(() => vi.unstubAllGlobals());
	it('accepts the host from a subdomain of the wildcard', () => {
		const page = framedPage();
		const goto = vi.fn();
		const stop = startHost({ goto, allowOrigins: ['https://*.test'] });
		page.fromHost({ type: 'auth', token: 't', goto: '/x' });
		expect(goto).toHaveBeenCalledWith('/x', { replaceState: true });
		stop();
	});
});

