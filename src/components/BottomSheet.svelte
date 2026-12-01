<script>
	/**
	 * The one "window" of the user views (app-guide.md, "Sheets and dialogs"): a sheet from the
	 * bottom, moving as the Placenet app's own sheets do (src/sheet-drag.js), and a centred card on
	 * wide screens. Forms, menus ("Más"), details. If it does not fit in a sheet it is a page, not a
	 * modal. Admin views use SidePanel.
	 *
	 * - It rises from below the screen. It closes by a tap outside or by dragging it down from
	 *   anywhere on it (once its content is scrolled to the top), sliding down out of sight; let go
	 *   short of that, it slides back. Escape closes it too. No close X on a phone: `closeLabel`
	 *   shows one on wide screens only.
	 * - `dismissible={false}` while something is being sent: nothing closes it.
	 * - A button of its own (Cancel, Understood) closes it the same way, sliding down: `children`
	 *   and `footer` get `{ close }` — `{#snippet children({ close })}<button onclick={close}>…`.
	 * - `footer` stays fixed at thumb height; the body scrolls above it. The bottom strip
	 *   (--safe-bottom) is padded by the footer, or by the body without one.
	 * - Focus, Tab trap, Escape, stacking and the page's scroll lock: src/dialog.js.
	 *
	 * Origin: the Placenet app's sheets (wapp routes/nav/catalogSheetDrag.js, NotificationList).
	 *
	 * @type {{ open: boolean, title?: string, subtitle?: string, ariaLabel?: string, closeLabel?: string,
	 *   dismissible?: boolean, onclose: () => void, header?: import('svelte').Snippet,
	 *   children: import('svelte').Snippet<[{ close: () => void }]>,
	 *   footer?: import('svelte').Snippet<[{ close: () => void }]> }}
	 */
	import { modal } from '../dialog.js';
	import { sheetDrag, slideClosed } from '../sheet-drag.js';

	let { open, title = '', subtitle = '', ariaLabel = '', closeLabel = '', dismissible = true, onclose, header, children, footer } = $props();
	const uid = $props.id();

	let card = $state();
	let closing = false;
	$effect(() => {
		if (open) closing = false;
	});

	// Every way out slides it down first; a wide screen's card just goes. `force`: the sheet's own
	// button asked (it may close even while not dismissible, e.g. Cancel once a send failed).
	function requestClose(force = false) {
		if ((!dismissible && force !== true) || closing) return;
		if (!card || window.matchMedia('(min-width: 640px)').matches) return onclose();
		closing = true;
		slideClosed(card, onclose);
	}

	// What the sheet's own buttons call: closes it as a drag would, sliding down.
	const close = () => requestClose(true);

	const hasHead = $derived(Boolean(header || title || subtitle || closeLabel));
</script>

{#if open}
	<div class="pn-sheet-backdrop" role="presentation" use:sheetDrag={{ close: requestClose, enabled: dismissible }}>
		<div
			bind:this={card}
			class="pn-sheet"
			data-sheet-card
			role="dialog"
			aria-modal="true"
			aria-labelledby={title && !header ? `pn-sheet-${uid}` : undefined}
			aria-label={title && !header ? undefined : ariaLabel || title || undefined}
			tabindex="-1"
			use:modal={{ onclose: requestClose, dismissible }}
		>
			<span class="grip" aria-hidden="true"></span>
			{#if hasHead}
				<header class="head">
					<div class="head-main">
						{#if header}
							{@render header()}
						{:else}
							{#if title}<h2 id="pn-sheet-{uid}" class="title">{title}</h2>{/if}
							{#if subtitle}<p class="subtitle">{subtitle}</p>{/if}
						{/if}
					</div>
					{#if closeLabel}
						<button type="button" class="close" aria-label={closeLabel} onclick={requestClose} disabled={!dismissible}>
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
						</button>
					{/if}
				</header>
			{/if}
			<div class="body" data-sheet-scroll>{@render children({ close })}</div>
			{#if footer}<footer class="foot">{@render footer({ close })}</footer>{/if}
		</div>
	</div>
{/if}

<style>
	.pn-sheet-backdrop {
		position: fixed;
		inset: 0;
		z-index: 80;
		display: flex;
		align-items: flex-end;
		background: var(--pn-sheet-overlay);
		animation: pn-fade 0.22s ease-out;
	}
	.pn-sheet {
		position: relative;
		width: 100%;
		max-height: 92dvh;
		display: flex;
		flex-direction: column;
		background: var(--pn-surface);
		color: var(--pn-ink);
		border-radius: var(--pn-radius-sheet) var(--pn-radius-sheet) 0 0;
		box-shadow: var(--pn-shadow-float);
		font-family: var(--pn-font);
		outline: none;
		animation: pn-sheet-in 0.32s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.grip {
		align-self: center;
		flex: none;
		width: 40px;
		height: 4px;
		margin: 10px 0 6px;
		border-radius: 999px;
		background: var(--pn-line-strong);
	}
	.head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		padding: 6px var(--pn-gutter) 4px;
	}
	.head-main {
		flex: 1;
		min-width: 0;
	}
	.title {
		margin: 0;
		font: 700 var(--pn-text-title) / 1.3 var(--pn-font-heading);
	}
	.subtitle {
		margin: 2px 0 0;
		color: var(--pn-ink-muted);
		font-size: var(--pn-text-sm);
	}
	/* No X on a phone sheet: it closes by a tap outside or by dragging it down. */
	.close {
		display: none;
		width: var(--pn-touch);
		height: var(--pn-touch);
		border-radius: 50%;
		border: 0;
		background: var(--pn-surface-muted);
		color: var(--pn-ink);
		align-items: center;
		justify-content: center;
		flex: none;
		cursor: pointer;
	}
	.body {
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 12px var(--pn-gutter) 20px;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.pn-sheet:not(:has(.foot)) .body {
		padding-bottom: calc(20px + var(--safe-bottom));
	}
	.foot {
		padding: 12px var(--pn-gutter) calc(16px + var(--safe-bottom));
		border-top: 1px solid var(--pn-line);
	}
	@media (min-width: 640px) {
		.pn-sheet-backdrop {
			align-items: center;
			justify-content: center;
		}
		.pn-sheet {
			width: min(480px, 92vw);
			border-radius: var(--pn-radius-sheet);
			animation: pn-fade 0.2s ease-out;
		}
		.grip {
			display: none;
		}
		.close {
			display: flex;
		}
	}
	@keyframes pn-sheet-in {
		from {
			transform: translateY(100%);
		}
	}
	@keyframes pn-fade {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pn-sheet,
		.pn-sheet-backdrop {
			animation: none;
		}
	}
</style>
