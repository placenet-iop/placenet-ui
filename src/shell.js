// How an external app asks the Placenet app (the wapp, its parent frame) for what an iframe cannot
// do on the phone (app-guide.md, "What an iframe cannot do on the phone"), and does it itself in a
// plain browser tab. Only the wapp's generic messages are used (wapp docs/PROTOCOL.md):
//   - open_url { url, inApp?, title? }       → the top frame opens it (browser, WhatsApp, Maps…);
//   - CALENDAR_OPEN { url, filename, content } → the device calendar (share sheet on the phone);
//   - share { title, text, url }             → the system share sheet; `share_ack` at once, then
//                                              `share_result` when the sheet closes;
//   - DOWNLOAD_REQUEST { dataUrl, filename } → saved on the device;
//   - VIBRATE { pattern }                    → vibrates (an iframe cannot on iOS);
//   - get_location { fresh?, requestId }     → `location`;
//   - chat_app_reply, chat_block, open_chat  → the wapp's chat.
// The platform comes from the host's `auth` (host.svelte.js).
// Origin: boards src/lib/utils/shell.js, with shift's file download and guard's vibration and location.
import { host } from './host.svelte.js';

export function isEmbedded(win = typeof window !== 'undefined' ? window : null) {
	if (!win) return false;
	try {
		return !!win.parent && win.parent !== win;
	} catch {
		return true; // a cross-origin parent we cannot even compare: we are framed
	}
}

function hostOf(url) {
	try {
		return new URL(url).host;
	} catch {
		return '?';
	}
}

/**
 * Open an http(s) URL outside the app. Returns how: 'shell' | 'window' | 'blocked' | 'refused'.
 * @param {string} url
 * @param {{ win?: Window, reason?: string, inApp?: boolean, title?: string }} [opts] reason: what it is
 *   for, for the log; inApp: on the phone, inside the app's own web view (toolbar titled `title`)
 */
export function openExternal(url, { win = window, reason = 'link', inApp = false, title = '' } = {}) {
	if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) {
		console.warn(`[placenet-ui.shell] open refused reason=${reason} cause=not_http url_start=${String(url).slice(0, 12)}`);
		return 'refused';
	}
	if (isEmbedded(win)) {
		win.parent.postMessage({ type: 'open_url', url, ...(inApp ? { inApp: true } : {}), ...(title ? { title } : {}) }, '*');
		console.info(`[placenet-ui.shell] open_url via=shell reason=${reason} host=${hostOf(url)} platform=${host.platform || '-'}`);
		return 'shell';
	}
	const opened = win.open(url, '_blank');
	if (opened) {
		opened.opener = null;
		console.info(`[placenet-ui.shell] open via=window reason=${reason} host=${hostOf(url)}`);
		return 'window';
	}
	console.warn(`[placenet-ui.shell] open blocked by the browser reason=${reason} host=${hostOf(url)}`);
	return 'blocked';
}

/**
 * Hand an .ics to the device calendar. `url` is the public .ics (null when the post is
 * not public), `content` the same calendar built by the app. Returns how: 'shell' | 'download'.
 * Inside the wapp the wapp does it all, on the web too (it downloads `content` when
 * there is no `url`): downloading here as well would give two files.
 * @param {{ url?: string|null, content: string, filename: string }} file
 * @param {{ win?: Window }} [opts]
 */
export function openCalendarFile({ url = null, content, filename }, { win = window } = {}) {
	if (isEmbedded(win)) {
		win.parent.postMessage({ type: 'CALENDAR_OPEN', ...(url ? { url } : {}), filename, content }, '*');
		console.info(`[placenet-ui.shell] calendar via=shell platform=${host.platform || '-'} public_url=${url ? 'yes' : 'no'}`);
		return 'shell';
	}
	saveBlob(new Blob([content], { type: 'text/calendar;charset=utf-8' }), filename);
	console.info(`[placenet-ui.shell] calendar via=download public_url=${url ? 'yes' : 'no'}`);
	return 'download';
}

/**
 * Copy text to the clipboard. navigator.clipboard is blocked in the wapp's cross-origin
 * iframe (no clipboard-write permission), so fall back to a hidden textarea +
 * execCommand, which works inside embedded frames. Resolves true when copied.
 * @param {string} text
 */
export async function copyText(text) {
	try {
		if (navigator.clipboard && window.isSecureContext) {
			await navigator.clipboard.writeText(text);
			return true;
		}
	} catch (err) {
		console.info(`[placenet-ui.shell] clipboard api refused, trying execCommand err=${err?.name || err}`);
	}
	try {
		const ta = document.createElement('textarea');
		ta.value = text;
		ta.style.position = 'fixed';
		ta.style.opacity = '0';
		document.body.appendChild(ta);
		ta.focus();
		ta.select();
		const ok = document.execCommand('copy');
		document.body.removeChild(ta);
		if (!ok) console.warn('[placenet-ui.shell] copy failed via=execCommand');
		return ok;
	} catch (err) {
		console.error('[placenet-ui.shell] copy failed', err);
		return false;
	}
}

/** Is the system share sheet (Web Share API) there at all? */
export function hasSystemShare() {
	return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
}

/** Inside the wapp (it said which platform it runs on): its `share` message is there. */
export function hasShellShare(win = typeof window !== 'undefined' ? window : null) {
	return isEmbedded(win) && !!host.platform;
}

/** Can "More options" open a share sheet at all (the wapp's, or the browser's)? */
export function canSystemShare(win = typeof window !== 'undefined' ? window : null) {
	return hasShellShare(win) || hasSystemShare();
}

// How long to wait for the wapp's `share_ack` (sent the moment it receives a valid
// `share`, before the sheet opens) before treating it as an older wapp that does not
// know `share` or does not ack (wapp docs/PROTOCOL.md). Only the ack is timed: once the
// wapp has acked, the sheet is open and the person may take minutes to choose.
export const SHARE_ACK_TIMEOUT_MS = 1500;

// The one share still waiting for its result after an ack. A newer share replaces it
// (its wait ends as 'superseded'), so a result that never comes leaves no listener behind.
let pendingShare = null;

/**
 * Send `share` to the wapp and follow its answers, from our parent frame only:
 *   - no `share_ack` (and no `share_result`) within ackTimeoutMs → { acked: false, result: null };
 *   - `share_ack` → the timer stops, onAck() runs, and the wait for `share_result` has
 *     no time limit (if it never comes, nothing happens until a newer share supersedes it);
 *   - `share_result` (with or without an ack before it) → { acked, result }.
 * @returns {Promise<{ acked: boolean, result: any, superseded: boolean }>}
 */
function askShellToShare(win, message, { ackTimeoutMs, onAck }) {
	if (pendingShare) pendingShare.supersede();
	return new Promise((resolve) => {
		let acked = false;
		let timer = null;
		const entry = {};
		const finish = (value) => {
			clearTimeout(timer);
			win.removeEventListener('message', onMessage);
			if (pendingShare === entry) pendingShare = null;
			resolve(value);
		};
		const onMessage = (event) => {
			if (event.source !== win.parent) return;
			const data = event.data;
			if (!data || typeof data !== 'object') return;
			if (data.type === 'share_ack') {
				if (acked) return;
				acked = true;
				clearTimeout(timer);
				try {
					onAck?.();
				} catch (err) {
					console.error('[placenet-ui.shell] share onAck failed', err);
				}
				return;
			}
			if (data.type === 'share_result') finish({ acked, result: data, superseded: false });
		};
		entry.supersede = () => finish({ acked, result: null, superseded: true });
		pendingShare = entry;
		win.addEventListener('message', onMessage); // listen before asking
		timer = setTimeout(() => finish({ acked: false, result: null, superseded: false }), ackTimeoutMs);
		win.parent.postMessage(message, '*');
	});
}

/**
 * The system share sheet. Inside the wapp: its generic `share { title, text, url }`
 * message (the native sheet on the phone). The wapp answers `share_ack` at once, then
 * `share_result { ok, how, cancelled?, error? }` when the sheet closes. No ack in time
 * (an older wapp), or a result saying it could not share (ok false, not cancelled): the
 * Web Share API is tried. After an ack it waits for the result without a time
 * limit and never falls back on time alone. Returns 'shell' | 'shared' | 'cancelled' |
 * 'superseded' (a newer share replaced one whose result never came) | 'unavailable' |
 * 'failed'; callers fall back to copying the link on 'failed' / 'unavailable' only.
 * @param {{ title?: string, text?: string, url?: string }} data
 * @param {{ win?: Window, ackTimeoutMs?: number, onAck?: () => void }} [opts] onAck: the
 *   wapp has the sheet (callers free their buttons: the result may take minutes)
 */
export async function systemShare({ title = '', text = '', url = '' } = {}, { win = window, ackTimeoutMs = SHARE_ACK_TIMEOUT_MS, onAck } = {}) {
	if (hasShellShare(win)) {
		const started = Date.now();
		const { acked, result, superseded } = await askShellToShare(
			win,
			{ type: 'share', title, text, ...(url ? { url } : {}) },
			{
				ackTimeoutMs,
				onAck: () => {
					console.info(`[placenet-ui.shell] share acked, waiting for the sheet to close platform=${host.platform} ms=${Date.now() - started}`);
					onAck?.();
				}
			}
		);
		const ms = Date.now() - started;
		if (superseded) {
			console.info(`[placenet-ui.shell] share superseded by a newer share, no result came acked=${acked} ms=${ms}`);
			return 'superseded';
		}
		if (result && result.ok) {
			console.info(`[placenet-ui.shell] share via=shell how=${result.how || '-'} platform=${host.platform} url=${url ? hostOf(url) : 'none'} acked=${acked} ms=${ms}`);
			return 'shell';
		}
		if (result && result.cancelled === true) {
			console.info(`[placenet-ui.shell] share cancelled via=shell how=${result.how || '-'} acked=${acked} ms=${ms}`);
			return 'cancelled';
		}
		console.warn(
			`[placenet-ui.shell] share via=shell failed, falling back reason=${result ? result.error || 'not_ok' : 'no_ack'} ` +
			`how=${(result && result.how) || '-'} acked=${acked} platform=${host.platform} ms=${ms}`
		);
	}
	if (!hasSystemShare()) return 'unavailable';
	try {
		await navigator.share({ title, text, ...(url ? { url } : {}) });
		return 'shared';
	} catch (err) {
		if (err?.name === 'AbortError') return 'cancelled';
		console.warn(`[placenet-ui.shell] system share failed err=${err?.name || 'unknown'} embedded=${isEmbedded(win)}`, err);
		return 'failed';
	}
}

let requestSeq = 0;

/**
 * The ask-and-wait pattern: send `message` (with a `requestId`) to the wapp and wait for its answer
 * with the same id. With an `ackType` the wapp acks at once and answers later: only the ack is timed
 * (no ack = an older wapp that does not know the message), then the result. Resolves to the answer,
 * or null when none came in time.
 */
export function askShell(win, message, { ackType = null, resultType, ackTimeoutMs = SHARE_ACK_TIMEOUT_MS, resultTimeoutMs = 20000 }) {
	return new Promise((resolve) => {
		let timer = null;
		let acked = false;
		const finish = (result) => {
			clearTimeout(timer);
			win.removeEventListener('message', onMessage);
			resolve(result);
		};
		const onMessage = (event) => {
			if (event.source !== win.parent) return;
			const data = event.data;
			if (!data || typeof data !== 'object' || data.requestId !== message.requestId) return;
			if (ackType && data.type === ackType && !acked) {
				acked = true;
				clearTimeout(timer);
				timer = setTimeout(() => finish(null), resultTimeoutMs);
				return;
			}
			if (data.type === resultType) finish(data);
		};
		win.addEventListener('message', onMessage);
		timer = setTimeout(() => finish(null), ackType ? ackTimeoutMs : resultTimeoutMs);
		win.parent.postMessage(message, '*');
	});
}

export function newRequestId(kind) {
	requestSeq += 1;
	return `pn-${kind}-${Date.now()}-${requestSeq}`;
}

/**
 * Reply to something of the app (a post) as the person: the wapp sends it as a DM carrying the
 * reference the app's server signed (app_ref / app_sig, app-guide.md "Chat"). Resolves to { ok, error?, path? }: the wapp's errors
 * (already_replied, expired_app_ref, blocked, …), or 'not_embedded' / 'no_answer' when the wapp
 * is not there or did not answer.
 * @param {{ appRef: string, appSig: string, text: string }} reply
 */
export async function askShellChatReply({ appRef, appSig, text }, { win = window, ackTimeoutMs, resultTimeoutMs } = {}) {
	if (!isEmbedded(win)) return { ok: false, error: 'not_embedded' };
	const requestId = newRequestId('reply');
	const message = { type: 'chat_app_reply', requestId, app_ref: appRef, app_sig: appSig, text };
	const result = await askShell(win, message, { ackType: 'chat_app_reply_ack', resultType: 'chat_app_reply_result', ackTimeoutMs, resultTimeoutMs });
	if (!result) {
		console.warn(`[placenet-ui.shell] chat reply got no answer request=${requestId}`);
		return { ok: false, error: 'no_answer' };
	}
	console.info(`[placenet-ui.shell] chat reply request=${requestId} ok=${!!result.ok} error=${result.error || '-'}`);
	return { ok: !!result.ok, error: result.error, path: result.path };
}

/** Block or unblock someone in the chat (the wapp's /chat/blocks). Resolves to { ok, error? }. */
export async function askShellBlock(avatarId, blocked, { win = window, resultTimeoutMs = 10000 } = {}) {
	if (!isEmbedded(win)) return { ok: false, error: 'not_embedded' };
	const message = { type: 'chat_block', requestId: newRequestId('block'), avatar_id: avatarId, blocked };
	const result = await askShell(win, message, { resultType: 'chat_block_result', resultTimeoutMs });
	if (!result) return { ok: false, error: 'no_answer' };
	console.info(`[placenet-ui.shell] chat block blocked=${blocked} ok=${!!result.ok} error=${result.error || '-'}`);
	return { ok: !!result.ok, error: result.error };
}

/**
 * Open a conversation in the wapp's chat: `/chat/<D>/dm/<V>`, `/chat/<D>/g/<G>` or
 * `/chat/<D>/c/<H>`. Resolves to true when the wapp opened it.
 */
export async function openShellChat(path, { win = window, resultTimeoutMs = 3000 } = {}) {
	if (!isEmbedded(win)) return false;
	const message = { type: 'open_chat', path, requestId: newRequestId('chat') };
	const result = await askShell(win, message, { resultType: 'chat_opened', resultTimeoutMs });
	console.info(`[placenet-ui.shell] open_chat path=${path} ok=${!!result?.ok}`);
	return !!result?.ok;
}


// A file the person keeps: through the wapp (an iframe cannot download on the phone), else here.
function saveBlob(blob, filename) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Save a file on the device. Inside the wapp: `DOWNLOAD_REQUEST { dataUrl, filename }` to
 * `targetOrigin` (the wapp's origin when the app knows it, else '*'); in a plain tab, a download.
 * Returns how: 'shell' | 'download'.
 * @param {Blob} blob
 * @param {string} filename
 * @param {{ win?: Window, targetOrigin?: string }} [opts]
 */
export async function downloadFile(blob, filename, { win = window, targetOrigin = '*' } = {}) {
	if (isEmbedded(win)) {
		const dataUrl = await new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(reader.result);
			reader.onerror = () => reject(reader.error);
			reader.readAsDataURL(blob);
		});
		win.parent.postMessage({ type: 'DOWNLOAD_REQUEST', dataUrl, filename }, targetOrigin);
		console.info(`[placenet-ui.shell] download via=shell bytes=${blob.size}`);
		return 'shell';
	}
	saveBlob(blob, filename);
	return 'download';
}

/** Vibrate: inside the wapp it does it (an iframe cannot on iOS); in a plain tab, the browser. */
export function vibrate(pattern = [200], { win = window } = {}) {
	if (isEmbedded(win)) {
		win.parent.postMessage({ type: 'VIBRATE', pattern }, '*');
		return;
	}
	try {
		navigator.vibrate?.(pattern);
	} catch {
		/* not allowed here */
	}
}

/**
 * Where the person is: the wapp's GPS fix inside it (`get_location`), the browser's geolocation in
 * a plain tab, or inside an older wapp that does not answer. Resolves to `{ coords: { latitude,
 * longitude, accuracy } }` or `{ error: 'denied' | 'unavailable' }`.
 * @param {{ fresh?: boolean, timeout?: number, win?: Window }} [opts]
 */
export async function requestLocation({ fresh = false, timeout = 8000, win = window } = {}) {
	if (isEmbedded(win)) {
		const answer = await askShell(win, { type: 'get_location', fresh, requestId: newRequestId('location') }, { resultType: 'location', resultTimeoutMs: timeout + 1000 });
		if (answer?.error) return { error: answer.error === 'denied' ? 'denied' : 'unavailable' };
		if (answer && Number.isFinite(answer.latitude) && Number.isFinite(answer.longitude)) {
			return { coords: { latitude: answer.latitude, longitude: answer.longitude, accuracy: answer.accuracy ?? null } };
		}
	}
	if (typeof navigator === 'undefined' || !navigator.geolocation) return { error: 'unavailable' };
	return new Promise((resolve) => {
		navigator.geolocation.getCurrentPosition(
			({ coords }) => resolve({ coords: { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy } }),
			(err) => resolve({ error: err?.code === 1 ? 'denied' : 'unavailable' }),
			{ enableHighAccuracy: true, timeout, maximumAge: fresh ? 0 : 60000 }
		);
	});
}
