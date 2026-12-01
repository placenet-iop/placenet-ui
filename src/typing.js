// Typing on the phone (app-guide.md, "Typing: the keyboard covers the bar"): inside the Placenet app
// the keyboard shrinks the iframe, so a bar fixed at the bottom would jump up onto it. While a text
// field has the focus <html> gets `typing`, and app-shell.css hides the bar and what floats over it.
// Only on a phone (`platform` ios/android, from host.svelte.js): a desktop has no on-screen keyboard.

const NOT_TYPED = ['button', 'checkbox', 'color', 'file', 'hidden', 'image', 'radio', 'range', 'reset', 'submit'];

export function isTextField(el) {
	if (!el) return false;
	if (el.isContentEditable || el.tagName === 'TEXTAREA') return true;
	return el.tagName === 'INPUT' && !NOT_TYPED.includes(el.type);
}

/**
 * Starts tracking; `isPhone()` says whether the app runs on a phone. Returns the call that stops it.
 */
export function trackTyping(isPhone) {
	const mark = () => {
		// After focusout the focus lands on the next field (or nowhere) a tick later.
		setTimeout(() => {
			document.documentElement.classList.toggle('typing', !!isPhone() && isTextField(document.activeElement));
		}, 0);
	};
	document.addEventListener('focusin', mark);
	document.addEventListener('focusout', mark);
	return () => {
		document.removeEventListener('focusin', mark);
		document.removeEventListener('focusout', mark);
		document.documentElement.classList.remove('typing');
	};
}
