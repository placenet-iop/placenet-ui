<script>
	/**
	 * The «···» of a screen or a card: everything that is not its main action
	 * (Denunciar, Bloquear, Editar, Borrar, the owner's and admin's options).
	 * A round 44px button that opens a BottomSheet with one row per item.
	 *
	 * - `items`: [{ key, label, icon?, tone?: 'danger', href?, onclick? }];
	 *   `{ key, divider: true }` starts a new group (the admin's options below
	 *   the user's). A destructive item asks before it acts: its onclick opens
	 *   the app's confirmation, never window.confirm.
	 * - Choosing an item slides the sheet down and runs it.
	 * - variant: plain (on the page), overlay (white circle on a picture).
	 *
	 * @type {{ label: string, title?: string, items: Array<{ key: string, label?: string,
	 *   icon?: import('./Icon.svelte').IconName, tone?: 'danger', href?: string,
	 *   onclick?: () => void, divider?: boolean }>, variant?: 'plain' | 'overlay' }}
	 */
	import BottomSheet from './BottomSheet.svelte';
	import Icon from './Icon.svelte';

	let { label, title = '', items, variant = 'plain' } = $props();
	let open = $state(false);

	function pick(item, close) {
		close();
		if (item.onclick) setTimeout(item.onclick, 0);
	}
</script>

<button type="button" class="pn-more v-{variant}" aria-label={label} aria-haspopup="dialog" aria-expanded={open} onclick={() => (open = true)}>
	<Icon name="more" size={22} />
</button>

<BottomSheet {open} {title} ariaLabel={title ? '' : label} onclose={() => (open = false)}>
	{#snippet children({ close })}
		<ul class="pn-more-list">
			{#each items as item (item.key)}
				{#if item.divider}
					<li class="divider" role="separator"></li>
				{:else}
					<li>
						{#if item.href}
							<a class="row tone-{item.tone || 'plain'}" href={item.href} onclick={() => close()}>
								{#if item.icon}<Icon name={item.icon} size={22} />{/if}{item.label}
							</a>
						{:else}
							<button type="button" class="row tone-{item.tone || 'plain'}" onclick={() => pick(item, close)}>
								{#if item.icon}<Icon name={item.icon} size={22} />{/if}{item.label}
							</button>
						{/if}
					</li>
				{/if}
			{/each}
		</ul>
	{/snippet}
</BottomSheet>

<style>
	.pn-more {
		width: var(--pn-touch);
		height: var(--pn-touch);
		flex-shrink: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--pn-ink);
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	.pn-more.v-plain:active {
		background: var(--pn-surface-muted);
	}
	.pn-more.v-overlay {
		background: color-mix(in srgb, var(--pn-surface) 92%, transparent);
		box-shadow: var(--pn-shadow-card);
	}
	.pn-more:focus-visible {
		outline: 2px solid var(--pn-accent);
		outline-offset: 2px;
	}
	.pn-more-list {
		list-style: none;
		margin: 0;
		padding: 0 0 8px;
		font-family: var(--pn-font);
	}
	.row {
		width: 100%;
		min-height: 52px;
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 0 4px;
		border: 0;
		background: none;
		color: var(--pn-ink);
		font: 500 var(--pn-text-md) var(--pn-font);
		text-align: left;
		text-decoration: none;
		cursor: pointer;
	}
	.row.tone-danger {
		color: var(--pn-danger);
	}
	.row:focus-visible {
		outline: 2px solid var(--pn-accent);
		outline-offset: -2px;
		border-radius: var(--pn-radius-sm);
	}
	.divider {
		height: 1px;
		margin: 6px 0;
		background: var(--pn-line);
	}
</style>
