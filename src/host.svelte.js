// The conversation with the Placenet app (the wapp) for an app that runs in its iframe
// (app-guide.md, "Starting up", "The bottom strip", "Back navigation", "Typing"; wapp docs/PROTOCOL.md).
// Call startHost() once, in the root layout's onMount: it listens before saying READY, takes the
// token and the platform from `auth`, follows the host's `goto` and `back`, keeps the bottom strip's
// height in --host-safe-bottom and starts the typing rule. Outside the wapp (a plain browser tab)
// it only starts the typing rule; `host.embedded` is false.
//
// Origin: boards src/routes/+layout.svelte, with shift's origin allowlist.
import { runBack } from './back.js';
import { trackTyping } from './typing.js';

/**
 * What the host said, reactive:
 *   token     the app's own service token (each `auth`, also the 45-min refreshes)
 *   platform  'ios' | 'android' | 'web' ('' until the first auth)
 *   backArrow the host draws the back arrow above the app: the app draws no back button of its
 *             own (BackButton hides itself). An older wapp sends no capabilities, and its arrow
 *             is the one back too.
 *   embedded  framed by the wapp
 */
export const host = $state({ token: null, platform: '', backArrow: false, embedded: false });

function isFramed() {
	try {
		return window.parent !== window;
	} catch {
		return true;
	}
}

/**
 * Whether `origin` is in `allowOrigins`: exact origins (`https://web.placenet.app`) or a wildcard for
 * the subdomains of one (`https://*.placenet.app`, the domain itself not included). Only a bare
 * origin passes (no path, user or query). Origin: shift src/lib/placenet-origin.ts.
 */
export function isAllowedOrigin(origin, allowOrigins) {
	const o = String(origin ?? '').trim();
	if (!o || o === 'null') return false;
	let url;
	try {
		url = new URL(o);
	} catch {
		return false;
	}
	if (`${url.protocol}//${url.host}` !== o) return false;
	for (const entry of allowOrigins) {
		if (entry === o) return true;
		const wildcard = /^([a-z][a-z0-9+.-]*:)\/\/\*\.(.+)$/i.exec(entry);
		if (wildcard && url.protocol === wildcard[1].toLowerCase()) {
			const base = wildcard[2].toLowerCase();
			const host = url.hostname.toLowerCase();
			if (host.endsWith(`.${base}`) && host.length > base.length + 1) return true;
		}
	}
	return false;
}

/** Posts a protocol message to the wapp; nothing outside it. */
export function postToHost(message) {
	if (isFramed()) window.parent.postMessage(message, '*');
}

/** The person picked a language in the app: the wapp switches too. */
export function postLang(lang) {
	postToHost({ type: 'LANG_CHANGED', lang });
}

/**
 * Says the view draws a bottom bar and pads the strip under it: the wapp leaves that room free and
 * answers `safe_area`. Only from views with the bar (an admin console sends nothing). Once is enough.
 */
export function padSafeArea() {
	postToHost({ type: 'PADS_SAFE_AREA' });
}

/**
 * @param {{
 *   goto: (path: string, opts?: { replaceState?: boolean }) => any,
 *   onAuth?: (data: any) => void,
 *   onGoto?: (path: string) => void,
 *   onLang?: (lang: string) => void,
 *   onMessage?: (data: any, event: MessageEvent) => void,
 *   handlesBack?: boolean,
 *   padsSafeArea?: boolean,
 *   allowOrigins?: string[] | null
 * }} opts
 *   goto:        SvelteKit's goto (navigation for auth.goto, `goto` and back targets)
 *   onAuth:      every `auth`, after host.token is set (the app stores the token, its language…)
 *   onGoto:      replaces the default for the host's `goto { path }` (e.g. to check the path)
 *   onLang:      the host's language changed
 *   onMessage:   any other message from the host (the app's own requests and answers)
 *   handlesBack: the app steps through its own screens on `back` (back.js); default true
 *   padsSafeArea:say PADS_SAFE_AREA at start-up (every view has the bar); else padSafeArea() later
 *   allowOrigins:only accept the host from these origins, exact or `https://*.domain` (isAllowedOrigin);
 *                null: any parent, as before
 * @returns {() => void} stops listening
 */
export function startHost({ goto, onAuth, onGoto, onLang, onMessage, handlesBack = true, padsSafeArea = false, allowOrigins = null }) {
	const framed = isFramed();
	host.embedded = framed;

	function receive(event) {
		if (event.source !== window.parent || !framed) return;
		if (allowOrigins && !isAllowedOrigin(event.origin, allowOrigins)) return;
		const data = event.data;
		if (!data || typeof data !== 'object') return;
		switch (data.type) {
			case 'auth': {
				host.token = data.token ?? null;
				if (typeof data.platform === 'string') host.platform = data.platform;
				const caps = data.capabilities;
				host.backArrow = !Array.isArray(caps) || caps.includes('back_arrow');
				onAuth?.(data);
				// The path to open comes with the first auth (and after a reload); a refresh has none.
				// replaceState: back never returns to the loading screen.
				if (data.goto) goto(data.goto, { replaceState: true });
				break;
			}
			case 'goto':
				if (typeof data.path !== 'string') break;
				if (onGoto) onGoto(data.path);
				else goto(data.path);
				break;
			case 'safe_area':
				if (typeof data.bottom === 'number') document.documentElement.style.setProperty('--host-safe-bottom', `${data.bottom}px`);
				break;
			case 'LANG_CHANGED':
				if (data.lang) onLang?.(data.lang);
				break;
			case 'back':
				// Up one screen, or out of the app from a root screen.
				if (handlesBack && !runBack(goto)) postToHost({ type: 'CLOSE_APP' });
				break;
			default:
				onMessage?.(data, event);
		}
	}

	// Listen first: the wapp answers READY at once.
	window.addEventListener('message', receive);
	if (framed) {
		window.parent.postMessage('READY', '*');
		if (handlesBack) postToHost({ type: 'HANDLES_BACK' });
		if (padsSafeArea) padSafeArea();
	}
	const stopTyping = trackTyping(() => host.platform === 'ios' || host.platform === 'android');

	return () => {
		window.removeEventListener('message', receive);
		stopTyping();
	};
}
