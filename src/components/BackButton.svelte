<script>
	/**
	 * The back of a screen that has one (app-guide.md, "Back navigation"): a detail, a section's
	 * subpage. Never on a root screen (a tab of the bar) nor its forms. While shown it registers
	 * where back goes (back.js), so the Placenet app's header arrow and Android's back do the same;
	 * inside the Placenet app, which draws that arrow (`host.backArrow`), it draws nothing.
	 *
	 * Goes to `href`, runs `onclick`, or goes back in the history. `variant`: 'icon' (a chevron,
	 * for a top bar) or 'pill' (a small "‹ Back" above the first section of a detail).
	 *
	 * Origin: boards src/lib/components/BackButton.svelte (+ the pill of its post detail).
	 *
	 * @type {{ href?: string | null, onclick?: (() => void) | null, label?: string,
	 *   variant?: 'icon' | 'pill', class?: string }}
	 */
	import Icon from './Icon.svelte';
	import { host } from '../host.svelte.js';
	import { registerBack } from '../back.js';

	let { href = null, onclick = null, label = 'Volver', variant = 'icon', class: className = '' } = $props();

	$effect(() => registerBack(onclick ? { run: onclick } : href ? { href } : { run: () => window.history.back() }));

	function click(event) {
		if (onclick) {
			event.preventDefault();
			onclick();
		} else if (!href) {
			event.preventDefault();
			window.history.back();
		}
	}
</script>

{#if !host.backArrow}
	<a class="pn-back {variant} {className}" href={href ?? '#'} aria-label={variant === 'icon' ? label : undefined} onclick={click}>
		<Icon name="back" size={variant === 'icon' ? 22 : 16} />
		{#if variant === 'pill'}<span>{label}</span>{/if}
	</a>
{/if}

<style>
	.pn-back {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex: none;
		color: var(--pn-ink);
		text-decoration: none;
		font-family: var(--pn-font);
		-webkit-tap-highlight-color: transparent;
	}
	.pn-back.icon {
		width: var(--pn-touch);
		height: var(--pn-touch);
		margin-left: -10px;
		border-radius: 50%;
	}
	.pn-back.icon:hover {
		background: var(--pn-surface-muted);
	}
	.pn-back.pill {
		gap: 4px;
		height: 28px;
		padding: 0 12px 0 8px;
		margin-bottom: 12px;
		border-radius: var(--pn-radius-sm);
		background: var(--pn-line);
		font-size: var(--pn-text-xs);
		font-weight: 600;
	}
	.pn-back.pill:hover {
		background: var(--pn-line-strong);
	}
</style>
