import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { isEmbedded, openExternal, openCalendarFile, systemShare, canSystemShare, SHARE_ACK_TIMEOUT_MS, askShellChatReply, askShellBlock, openShellChat, vibrate, requestLocation } from '../src/shell.js';
import { host as shell } from '../src/host.svelte.js';

// A framed window: its parent is the wapp, which only understands the generic messages.
// What the wapp does on `share`: `ack` it at once (the current wapp) or not (an older
// one), then answer `reply` (share_result) at once or `replyAfterMs` later, or never.
function framed({ ack = false, reply = null, replyAfterMs = 0 } = {}) {
	const listeners = new Set();
	const send = (data) => listeners.forEach((l) => l({ source: parent, data }));
	const parent = {
		postMessage: vi.fn((msg) => {
			if (!msg || msg.type !== 'share') return;
			if (ack) queueMicrotask(() => send({ type: 'share_ack' }));
			if (!reply) return;
			if (replyAfterMs) setTimeout(() => send({ type: 'share_result', ...reply }), replyAfterMs);
			else queueMicrotask(() => send({ type: 'share_result', ...reply }));
		})
	};
	return {
		parent,
		open: vi.fn(),
		addEventListener: vi.fn((type, l) => listeners.add(l)),
		removeEventListener: vi.fn((type, l) => listeners.delete(l)),
		emit: (event) => listeners.forEach((l) => l(event)),
		listenerCount: () => listeners.size
	};
}

// A top-level tab: parent === self.
function topLevel(opened = {}) {
	const win = { open: vi.fn(() => opened) };
	win.parent = win;
	return win;
}

const ICS = 'BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n';

beforeEach(() => {
	shell.platform = '';
	vi.spyOn(console, 'info').mockImplementation(() => {});
	vi.spyOn(console, 'warn').mockImplementation(() => {});
	const anchor = { click: vi.fn(), remove: vi.fn() };
	vi.stubGlobal('document', { createElement: vi.fn(() => anchor), body: { appendChild: vi.fn() } });
});

afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

describe('isEmbedded', () => {
	it('tells a frame from a tab', () => {
		expect(isEmbedded(framed())).toBe(true);
		expect(isEmbedded(topLevel())).toBe(false);
		expect(isEmbedded(null)).toBe(false);
	});
});

describe('openExternal', () => {
	it('in the app: asks the wapp with the generic open_url, never window.open', () => {
		const win = framed();
		expect(openExternal('https://wa.me/?text=Hola', { win, reason: 'share_whatsapp' })).toBe('shell');
		expect(win.parent.postMessage).toHaveBeenCalledWith({ type: 'open_url', url: 'https://wa.me/?text=Hola' }, '*');
		expect(win.open).not.toHaveBeenCalled();
		expect(console.info).toHaveBeenCalledWith(expect.stringContaining('[placenet-ui.shell] open_url via=shell reason=share_whatsapp host=wa.me'));
	});

	it('in a browser tab: opens it, opener severed', () => {
		const opened = { opener: 'x' };
		const win = topLevel(opened);
		expect(openExternal('https://calendar.google.com/x', { win })).toBe('window');
		expect(win.open).toHaveBeenCalledWith('https://calendar.google.com/x', '_blank');
		expect(opened.opener).toBeNull();
		expect(openExternal('https://calendar.google.com/x', { win: topLevel(null) })).toBe('blocked');
	});

	it('refuses anything but http(s)', () => {
		const win = framed();
		expect(openExternal('javascript:alert(1)', { win })).toBe('refused');
		expect(win.parent.postMessage).not.toHaveBeenCalled();
	});
});

describe('systemShare', () => {
	const DATA = { title: 'Quiz 🧠', text: 'Quiz 🧠\njueves · 21:00', url: 'https://b.test/o/p/x' };

	// Settles pending promise callbacks between fake-timer steps.
	const flush = async () => {
		for (let i = 0; i < 5; i++) await Promise.resolve();
	};

	it('inside the wapp (platform known): its generic share message, the native sheet', async () => {
		shell.platform = 'android';
		const win = framed({ ack: true, reply: { ok: true, how: 'native' } });
		expect(canSystemShare(win)).toBe(true);
		expect(await systemShare(DATA, { win })).toBe('shell');
		expect(win.parent.postMessage).toHaveBeenCalledWith({ type: 'share', ...DATA }, '*');
		expect(console.info).toHaveBeenCalledWith(expect.stringContaining('[placenet-ui.shell] share via=shell how=native platform=android url=b.test acked=true'));
		expect(win.listenerCount()).toBe(0); // the reply listener is removed
	});

	it('a post without a public link goes as text, no url key', async () => {
		shell.platform = 'web';
		const win = framed({ ack: true, reply: { ok: true, how: 'web' } });
		await systemShare({ title: 'Menú', text: 'Menú del día' }, { win });
		expect(win.parent.postMessage).toHaveBeenCalledWith({ type: 'share', title: 'Menú', text: 'Menú del día' }, '*');
	});

	it('acked at once, answered after 3 s: no fallback while the sheet is open, the buttons freed on the ack', async () => {
		vi.useFakeTimers();
		shell.platform = 'android';
		const share = vi.fn(async () => {});
		vi.stubGlobal('navigator', { share });
		const onAck = vi.fn();
		const win = framed({ ack: true, reply: { ok: true, how: 'native' }, replyAfterMs: 3000 });
		let outcome = null;
		systemShare(DATA, { win, onAck }).then((o) => (outcome = o));
		await flush();
		expect(onAck).toHaveBeenCalledTimes(1);
		expect(console.info).toHaveBeenCalledWith(expect.stringContaining('[placenet-ui.shell] share acked, waiting for the sheet to close platform=android'));

		await vi.advanceTimersByTimeAsync(SHARE_ACK_TIMEOUT_MS + 500); // 2 s: past the ack timeout
		expect(outcome).toBeNull(); // still waiting: nothing copied, no second sheet
		expect(share).not.toHaveBeenCalled();
		expect(console.warn).not.toHaveBeenCalledWith(expect.stringContaining('[placenet-ui.shell] share'));

		await vi.advanceTimersByTimeAsync(1000); // 3 s: the person picked an app
		expect(outcome).toBe('shell');
		expect(share).not.toHaveBeenCalled();
		expect(win.listenerCount()).toBe(0);
	});

	it('acked, then cancelled minutes later: cancelled, no fallback', async () => {
		vi.useFakeTimers();
		shell.platform = 'ios';
		const share = vi.fn(async () => {});
		vi.stubGlobal('navigator', { share });
		const win = framed({ ack: true, reply: { ok: false, how: 'native', cancelled: true }, replyAfterMs: 4 * 60 * 1000 });
		let outcome = null;
		systemShare(DATA, { win }).then((o) => (outcome = o));
		await vi.advanceTimersByTimeAsync(3 * 60 * 1000);
		expect(outcome).toBeNull();
		await vi.advanceTimersByTimeAsync(60 * 1000);
		expect(outcome).toBe('cancelled');
		expect(share).not.toHaveBeenCalled();
		expect(console.info).toHaveBeenCalledWith(expect.stringContaining('[placenet-ui.shell] share cancelled via=shell how=native acked=true'));
	});

	it('cancelled without an ack before it (a wapp that answers at once): cancelled, no fallback', async () => {
		shell.platform = 'ios';
		const share = vi.fn(async () => {});
		vi.stubGlobal('navigator', { share });
		const win = framed({ reply: { ok: false, how: 'native', cancelled: true } });
		expect(await systemShare(DATA, { win })).toBe('cancelled');
		expect(share).not.toHaveBeenCalled();
	});

	it('acked but no result ever: nothing happens (no fallback, no copy) until a newer share replaces the wait', async () => {
		vi.useFakeTimers();
		shell.platform = 'android';
		const share = vi.fn(async () => {});
		vi.stubGlobal('navigator', { share });
		const win = framed({ ack: true }); // acks, never answers
		let first = null;
		systemShare(DATA, { win }).then((o) => (first = o));
		await vi.advanceTimersByTimeAsync(30 * 60 * 1000);
		expect(first).toBeNull();
		expect(share).not.toHaveBeenCalled();
		expect(win.listenerCount()).toBe(1);

		// A second tap: the first wait ends quietly, the second one goes on.
		const win2 = framed({ ack: true, reply: { ok: true, how: 'native' } });
		const second = systemShare(DATA, { win: win2 });
		await flush();
		expect(first).toBe('superseded');
		expect(win.listenerCount()).toBe(0);
		expect(await second).toBe('shell');
		expect(share).not.toHaveBeenCalled();
		expect(console.info).toHaveBeenCalledWith(expect.stringContaining('[placenet-ui.shell] share superseded by a newer share, no result came acked=true'));
	});

	it('the wapp could not share (unsupported / invalid): falls back to the Web Share API', async () => {
		shell.platform = 'web';
		const share = vi.fn(async () => {});
		vi.stubGlobal('navigator', { share });
		const win = framed({ ack: true, reply: { ok: false, how: 'none', error: 'unsupported' } });
		expect(await systemShare(DATA, { win })).toBe('shared');
		expect(share).toHaveBeenCalledWith(DATA);
		expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('falling back reason=unsupported how=none acked=true'));

		// 'invalid' is answered without an ack (the wapp refused the request)
		vi.stubGlobal('navigator', {});
		expect(await systemShare(DATA, { win: framed({ reply: { ok: false, how: 'none', error: 'invalid' } }) })).toBe('unavailable');
	});

	it('a parent that never acks (an older wapp): falls back after the ack timeout', async () => {
		vi.useFakeTimers();
		shell.platform = 'android';
		const share = vi.fn(async () => {});
		vi.stubGlobal('navigator', { share });
		const win = framed(); // knows nothing of share: no ack, no result
		let outcome = null;
		systemShare(DATA, { win }).then((o) => (outcome = o));
		await vi.advanceTimersByTimeAsync(SHARE_ACK_TIMEOUT_MS - 1);
		expect(outcome).toBeNull();
		await vi.advanceTimersByTimeAsync(1);
		expect(outcome).toBe('shared');
		expect(share).toHaveBeenCalledWith(DATA);
		expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('falling back reason=no_ack how=- acked=false'));
		expect(win.listenerCount()).toBe(0);
	});

	it('acks and results from other frames are ignored', async () => {
		shell.platform = 'android';
		vi.stubGlobal('navigator', {});
		const win = framed(); // never answers
		const onAck = vi.fn();
		const pending = systemShare(DATA, { win, ackTimeoutMs: 20, onAck });
		win.emit({ source: {}, data: { type: 'share_ack' } }); // not our parent
		win.emit({ source: {}, data: { type: 'share_result', ok: true } });
		expect(await pending).toBe('unavailable');
		expect(onAck).not.toHaveBeenCalled();
		expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('falling back reason=no_ack'));
		expect(win.listenerCount()).toBe(0);
	});

	it('outside the wapp, or before it said its platform: the Web Share API', async () => {
		const share = vi.fn(async () => {});
		vi.stubGlobal('navigator', { share });
		const win = framed(); // framed, but no auth message yet: platform unknown
		expect(await systemShare(DATA, { win })).toBe('shared');
		expect(share).toHaveBeenCalledWith(DATA);
		expect(win.parent.postMessage).not.toHaveBeenCalled();
	});

	it('cancelled, refused or missing: the caller copies the link instead', async () => {
		vi.stubGlobal('navigator', { share: vi.fn(async () => { throw Object.assign(new Error('x'), { name: 'AbortError' }); }) });
		expect(await systemShare(DATA, { win: topLevel() })).toBe('cancelled');
		vi.stubGlobal('navigator', { share: vi.fn(async () => { throw Object.assign(new Error('x'), { name: 'NotAllowedError' }); }) });
		expect(await systemShare(DATA, { win: topLevel() })).toBe('failed');
		vi.stubGlobal('navigator', {});
		expect(canSystemShare(topLevel())).toBe(false);
		expect(await systemShare(DATA, { win: topLevel() })).toBe('unavailable');
	});
});

describe('openCalendarFile', () => {
	it('in the phone app: CALENDAR_OPEN with the file (the system share sheet adds it)', () => {
		shell.platform = 'ios';
		const win = framed();
		expect(openCalendarFile({ url: 'https://b.test/o/p/x/event.ics', content: ICS, filename: 'quiz.ics' }, { win })).toBe('shell');
		expect(win.parent.postMessage).toHaveBeenCalledWith(
			{ type: 'CALENDAR_OPEN', url: 'https://b.test/o/p/x/event.ics', filename: 'quiz.ics', content: ICS },
			'*'
		);
		expect(document.createElement).not.toHaveBeenCalled();

		// Not public (no URL): the phone still gets the file in the message
		shell.platform = 'android';
		const win2 = framed();
		expect(openCalendarFile({ url: null, content: ICS, filename: 'quiz.ics' }, { win: win2 })).toBe('shell');
		expect(win2.parent.postMessage).toHaveBeenCalledWith({ type: 'CALENDAR_OPEN', filename: 'quiz.ics', content: ICS }, '*');
	});

	it('in the web app without a public URL: only the wapp downloads it (never two files)', () => {
		shell.platform = 'web';
		const win = framed();
		expect(openCalendarFile({ url: null, content: ICS, filename: 'quiz.ics' }, { win })).toBe('shell');
		expect(win.parent.postMessage).toHaveBeenCalledWith({ type: 'CALENDAR_OPEN', filename: 'quiz.ics', content: ICS }, '*');
		expect(document.createElement).not.toHaveBeenCalled();
	});

	it('in a browser tab: a plain download', () => {
		expect(openCalendarFile({ url: 'https://b.test/x.ics', content: ICS, filename: 'quiz.ics' }, { win: topLevel() })).toBe('download');
		expect(document.createElement).toHaveBeenCalledWith('a');
	});
});

// A wapp that answers the chat messages: `answers(msg)` gives the replies to send back.
function chatShell(answers) {
	const win = framed();
	win.parent.postMessage = vi.fn((msg) => {
		for (const reply of answers(msg)) queueMicrotask(() => win.emit({ source: win.parent, data: reply }));
	});
	return win;
}

describe('chat messages to the wapp', () => {
	it('chat_app_reply: ack, then the result for the same request', async () => {
		const win = chatShell((msg) => [
			{ type: 'chat_app_reply_result', requestId: 'someone-else', ok: true },
			{ type: 'chat_app_reply_ack', requestId: msg.requestId },
			{ type: 'chat_app_reply_result', requestId: msg.requestId, ok: true, path: '/chat/D1/dm/V1' }
		]);
		const result = await askShellChatReply({ appRef: '{"v":1}', appSig: 'ab12', text: 'Hola' }, { win });
		expect(result).toEqual({ ok: true, error: undefined, path: '/chat/D1/dm/V1' });
		expect(win.parent.postMessage.mock.calls[0][0]).toMatchObject({ type: 'chat_app_reply', app_ref: '{"v":1}', app_sig: 'ab12', text: 'Hola' });
		expect(win.listenerCount()).toBe(0);
	});

	it('chat_app_reply: no ack in time is no_answer; outside the app nothing is sent', async () => {
		vi.useFakeTimers();
		const win = chatShell(() => []);
		const pending = askShellChatReply({ appRef: '{}', appSig: 'ab12', text: 'Hola' }, { win });
		vi.advanceTimersByTime(SHARE_ACK_TIMEOUT_MS + 1);
		expect(await pending).toEqual({ ok: false, error: 'no_answer' });
		expect(await askShellChatReply({ appRef: '{}', appSig: 'ab12', text: 'x' }, { win: topLevel() })).toEqual({ ok: false, error: 'not_embedded' });
	});

	it('chat_block and open_chat answer with their own result', async () => {
		const win = chatShell((msg) =>
			msg.type === 'chat_block'
				? [{ type: 'chat_block_result', requestId: msg.requestId, ok: true }]
				: [{ type: 'chat_opened', requestId: msg.requestId, ok: true }]
		);
		expect(await askShellBlock('V9', true, { win })).toEqual({ ok: true, error: undefined });
		expect(win.parent.postMessage.mock.calls[0][0]).toMatchObject({ type: 'chat_block', avatar_id: 'V9', blocked: true });
		expect(await openShellChat('/chat/D1/g/G1', { win })).toBe(true);
		expect(win.parent.postMessage.mock.calls[1][0]).toMatchObject({ type: 'open_chat', path: '/chat/D1/g/G1' });
		expect(await openShellChat('/chat/D1/g/G1', { win: topLevel() })).toBe(false);
	});
});

describe('vibrate and location', () => {
	it('asks the wapp to vibrate inside it', () => {
		const win = framed();
		vibrate([100], { win });
		expect(win.parent.postMessage).toHaveBeenCalledWith({ type: 'VIBRATE', pattern: [100] }, '*');
	});
	it('takes the fix of the wapp inside it', async () => {
		const win = framed();
		win.parent.postMessage = vi.fn((msg) => {
			if (msg?.type === 'get_location') queueMicrotask(() => win.emit({ source: win.parent, data: { type: 'location', requestId: msg.requestId, latitude: 41.4, longitude: 2.1, accuracy: 12 } }));
		});
		expect(await requestLocation({ win })).toEqual({ coords: { latitude: 41.4, longitude: 2.1, accuracy: 12 } });
	});
	it('passes on the refusal of the wapp', async () => {
		const win = framed();
		win.parent.postMessage = vi.fn((msg) => {
			if (msg?.type === 'get_location') queueMicrotask(() => win.emit({ source: win.parent, data: { type: 'location', requestId: msg.requestId, error: 'denied' } }));
		});
		expect(await requestLocation({ win })).toEqual({ error: 'denied' });
	});
});
