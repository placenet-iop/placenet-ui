<script>
	/**
	 * The one main action of a screen, fixed at thumb height: Comprar entradas,
	 * Apuntarme, Votar, Publicar. One per screen, in the accent; every other
	 * action is secondary (ActionRow) or goes in MoreMenu.
	 *
	 * Put it last inside the screen: it sticks to the bottom of the ScrollBox
	 * and pads the phone's bottom strip (--safe-bottom). A screen with the tab
	 * bar does not need it (its main action lives in the content).
	 *
	 * `note` is the short fact next to the button ("14 van · quedan pocas").
	 * `children` replaces the button (two buttons of the same weight, a
	 * SwipeConfirm).
	 *
	 * @type {{ label?: string, href?: string, onclick?: (e: MouseEvent) => void, type?: 'button' | 'submit',
	 *   form?: string, disabled?: boolean, loading?: boolean, note?: string,
	 *   children?: import('svelte').Snippet }}
	 */
	let { label = '', href = '', onclick, type = 'button', form, disabled = false, loading = false, note = '', children } = $props();
</script>

<div class="pn-action-bar">
	{#if note}<span class="note">{note}</span>{/if}
	{#if children}
		{@render children()}
	{:else if href && !disabled}
		<a class="primary" {href} {onclick}>{label}</a>
	{:else}
		<button class="primary" {type} {form} disabled={disabled || loading} aria-busy={loading || undefined} {onclick}>
			{#if loading}<span class="spin" aria-hidden="true"></span>{/if}{label}
		</button>
	{/if}
</div>

<style>
	.pn-action-bar {
		position: sticky;
		bottom: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		gap: 12px;
		margin: 16px calc(-1 * var(--pn-gutter)) 0;
		padding: 12px var(--pn-gutter) calc(12px + var(--safe-bottom));
		background: var(--pn-surface);
		border-top: 1px solid var(--pn-line);
		font-family: var(--pn-font);
	}
	.note {
		max-width: 40%;
		font-size: var(--pn-text-sm);
		line-height: 1.3;
		color: var(--pn-ink-muted);
	}
	.primary {
		flex: 1;
		min-height: 50px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 0 20px;
		border: 0;
		border-radius: var(--pn-radius);
		background: var(--pn-accent);
		color: var(--pn-on-accent);
		font: 600 var(--pn-text-md) var(--pn-font);
		text-decoration: none;
		cursor: pointer;
	}
	.primary:active {
		background: var(--pn-accent-press);
	}
	.primary:disabled {
		background: var(--pn-line-strong);
		color: var(--pn-ink-muted);
		cursor: not-allowed;
	}
	.primary[aria-busy] {
		cursor: progress;
	}
	.primary:focus-visible {
		outline: 3px solid var(--pn-focus);
		outline-offset: 2px;
	}
	.spin {
		width: 16px;
		height: 16px;
		border-radius: 50%;
		border: 2px solid currentColor;
		border-right-color: transparent;
		animation: pn-spin 0.8s linear infinite;
	}
	@keyframes pn-spin {
		to {
			transform: rotate(360deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.spin {
			animation-duration: 2s;
		}
	}
</style>
