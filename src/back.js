// Back inside the Placenet app (app-guide.md, "Back navigation"): the host's header arrow, Android's
// back and the iOS edge swipe post `back` to the app (host.svelte.js). Each screen with a way back
// registers where it goes while it is shown; a root screen (a tab) registers none, and back then
// leaves the app.
//
// A plain module variable, never $state: kept in reactive state the target would be a proxy, the
// "is it still mine?" check on clearing would never match, a stale target would survive its screen
// and back would walk the history instead of leaving.

let target = null;

/**
 * Registers the screen's back: `{ href }`, `{ run }` or a function. Returns the call that clears it
 * when the screen goes (return it from an $effect).
 */
export function registerBack(next) {
	target = typeof next === 'function' ? { run: next } : next;
	const mine = target;
	return () => {
		if (target === mine) target = null;
	};
}

/** The screen's back, or null on a root screen. */
export function backTarget() {
	return target;
}

/**
 * Runs the screen's back. `go(href)` navigates (SvelteKit's goto). Returns false on a root screen,
 * where the app should leave (host.svelte.js posts CLOSE_APP).
 */
export function runBack(go) {
	if (!target) return false;
	if (target.href) go(target.href);
	else target.run?.();
	return true;
}
