<script>
	/**
	 * The small actions on a post: Me gusta, Guardar, Compartir, Añadir al
	 * calendario, Responder. Always the same icons, so the same action looks the
	 * same in every app: Me gusta is a heart (`like` / `liked`), Guardar is a
	 * bookmark (`save` / `saved`) — never a star, which is a rating.
	 *
	 * An item with `pressed` is a toggle (aria-pressed) and shows its filled icon
	 * while on. `iconOnly` hides the label (still read aloud). `count` sits after
	 * the label ("86").
	 *
	 * variant: chips (bordered, 40px, under a detail's title), plain (no border,
	 * in a card's footer).
	 *
	 * @type {{ items: Array<{ key: string, label: string, icon: import('./Icon.svelte').IconName,
	 *   iconOn?: import('./Icon.svelte').IconName, pressed?: boolean, count?: number | string,
	 *   iconOnly?: boolean, href?: string, onclick?: (e: MouseEvent) => void }>,
	 *   variant?: 'chips' | 'plain', ariaLabel?: string }}
	 */
	import Icon from './Icon.svelte';

	let { items, variant = 'chips', ariaLabel = '' } = $props();
</script>

<div class="pn-actions v-{variant}" role="group" aria-label={ariaLabel || undefined}>
	{#each items as item (item.key)}
		{@const icon = item.pressed && item.iconOn ? item.iconOn : item.icon}
		{#if item.href}
			<a class="item" class:icon-only={item.iconOnly} href={item.href} onclick={item.onclick} aria-label={item.iconOnly ? item.label : undefined}>
				<Icon name={icon} size={20} />
				{#if !item.iconOnly}<span>{item.label}</span>{/if}
				{#if item.count !== undefined}<span class="count">{item.count}</span>{/if}
			</a>
		{:else}
			<button
				type="button"
				class="item"
				class:icon-only={item.iconOnly}
				class:on={item.pressed}
				aria-pressed={item.pressed === undefined ? undefined : item.pressed}
				aria-label={item.iconOnly ? item.label : undefined}
				onclick={item.onclick}
			>
				<Icon name={icon} size={20} />
				{#if !item.iconOnly}<span>{item.label}</span>{/if}
				{#if item.count !== undefined}<span class="count">{item.count}</span>{/if}
			</button>
		{/if}
	{/each}
</div>

<style>
	.pn-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		font-family: var(--pn-font);
	}
	.v-chips {
		gap: 8px;
	}
	.v-plain {
		gap: 4px;
		margin: 0 -10px;
	}
	.item {
		min-height: var(--pn-touch);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 0 12px;
		border: 1px solid var(--pn-line);
		border-radius: var(--pn-radius);
		background: var(--pn-surface);
		color: var(--pn-ink);
		font: 500 var(--pn-text-sm) var(--pn-font);
		text-decoration: none;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	.v-chips .item.icon-only {
		width: var(--pn-touch);
		padding: 0;
	}
	.v-plain .item {
		border-color: transparent;
		background: none;
		padding: 0 10px;
		color: var(--pn-ink-muted);
	}
	.item.on {
		color: var(--pn-accent-text);
		border-color: color-mix(in srgb, var(--pn-accent) 40%, var(--pn-line));
		background: var(--pn-accent-soft);
	}
	.v-plain .item.on {
		background: none;
	}
	.count {
		font-weight: 600;
	}
	.item:focus-visible {
		outline: 2px solid var(--pn-accent);
		outline-offset: 2px;
	}
</style>
