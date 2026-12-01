import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import * as kit from '../src/index.js';

// What the apps import. Removing or renaming any of it breaks them: a minor version with a
// migration note (design.md), never a patch.
describe('the public API', () => {
	it('every subpath in package.json points at a file', () => {
		const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
		for (const [key, target] of Object.entries(pkg.exports)) {
			const file = typeof target === 'string' ? target : target.default;
			if (key.endsWith('/*')) continue;
			expect(existsSync(new URL(`../${file}`, import.meta.url)), key).toBe(true);
		}
	});
	it('the root keeps exporting what the apps use', () => {
		for (const name of [
			'Icon', 'Toaster', 'BottomSheet', 'TabBar', 'FilterPills', 'SegmentedControl', 'SwipeConfirm', 'BackButton', 'ScrollBox',
			'pushToast', 'applyTheme', 'applyTokenTheme', 'applyAppTheme', 'uiFromToken', 'THEME_BOOTSTRAP',
			'host', 'startHost', 'postLang', 'padSafeArea', 'registerBack', 'runBack', 'trackTyping', 'scrollToTop', 'lockScroll'
		]) {
			expect(kit[name], name).toBeDefined();
		}
	});
});
