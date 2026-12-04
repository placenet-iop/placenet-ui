<script>
	/**
	 * The key facts of a detail, one per row with its icon: when, where, how
	 * much, who. `title` is the fact ("Viernes 5 dic · 21:00"), `detail` the
	 * line under it ("Puertas 20:15"). A row with `href` / `onclick` is a link
	 * (Ver en el mapa) and shows a chevron.
	 *
	 * @type {{ items: Array<{ key: string, icon: import('./Icon.svelte').IconName, title: string,
	 *   detail?: string, href?: string, external?: boolean, onclick?: (e: MouseEvent) => void }> }}
	 */
	import Icon from './Icon.svelte';

	let { items } = $props();
</script>

<ul class="pn-info">
	{#each items as item (item.key)}
		<li>
			{#if item.href}
				<a
					class="row"
					href={item.href}
					target={item.external ? '_blank' : undefined}
					rel={item.external ? 'noopener noreferrer' : undefined}
					onclick={item.onclick}>{@render inner(item, true)}</a
				>
			{:else if item.onclick}
				<button type="button" class="row" onclick={item.onclick}>{@render inner(item, true)}</button>
			{:else}
				<div class="row">{@render inner(item, false)}</div>
			{/if}
		</li>
	{/each}
</ul>

{#snippet inner(item, linked)}
	<span class="icon"><Icon name={item.icon} size={22} /></span>
	<span class="text">
		<b>{item.title}</b>
		{#if item.detail}<span class="detail">{item.detail}</span>{/if}
	</span>
	{#if linked}<span class="chev"><Icon name="chevron-right" size={20} /></span>{/if}
{/snippet}

<style>
	.pn-info {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: 1px solid var(--pn-line);
		font-family: var(--pn-font);
	}
	li {
		border-bottom: 1px solid var(--pn-line);
	}
	.row {
		width: 100%;
		min-height: var(--pn-touch);
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 11px 0;
		border: 0;
		background: none;
		color: var(--pn-ink);
		font: inherit;
		font-size: var(--pn-text-sm);
		text-align: left;
		text-decoration: none;
	}
	button.row,
	a.row {
		cursor: pointer;
	}
	.row:focus-visible {
		outline: 2px solid var(--pn-accent);
		outline-offset: 2px;
	}
	.icon {
		color: var(--pn-accent-text);
		line-height: 0;
		flex-shrink: 0;
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	b {
		font-size: 15px;
	}
	.detail {
		color: var(--pn-ink-muted);
	}
	a .detail,
	button .detail {
		color: var(--pn-accent-text);
	}
	.chev {
		color: var(--pn-ink-subtle);
		line-height: 0;
	}
</style>
