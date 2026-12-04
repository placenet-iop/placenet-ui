<script>
	/**
	 * Things in the order they happen, grouped by when (Hoy · Este fin de
	 * semana · Más adelante): the time on the left, the title and where on
	 * the right, a state badge ("Últimas") or a chevron. The app groups and
	 * formats; this draws.
	 *
	 * - `when`: the bold first line of the left column ("20:00", "VIE 5");
	 *   `whenDetail` the second ("21:00").
	 * - Rows are links (`href`) or call `onselect(item)`.
	 * - `empty`: the line shown when no group has items.
	 *
	 * @type {{ groups: Array<{ key: string, label: string, items: Array<{ id: string, when: string,
	 *   whenDetail?: string, title: string, meta?: string, href?: string, badge?: string,
	 *   badgeTone?: 'neutral' | 'warn' | 'danger' | 'ok' }> }>, headingLevel?: 2 | 3,
	 *   onselect?: (item: any) => void, empty?: string }}
	 */
	import Icon from './Icon.svelte';

	let { groups, headingLevel = 2, onselect, empty = '' } = $props();
	const visible = $derived(groups.filter((g) => g.items.length));
</script>

<div class="pn-agenda">
	{#each visible as group (group.key)}
		<section>
			<svelte:element this={`h${headingLevel}`} class="group">{group.label}</svelte:element>
			<ul>
				{#each group.items as item (item.id)}
					<li>
						{#if item.href}
							<a class="row" href={item.href} onclick={() => onselect?.(item)}>{@render inner(item, true)}</a>
						{:else if onselect}
							<button type="button" class="row" onclick={() => onselect(item)}>{@render inner(item, true)}</button>
						{:else}
							<div class="row">{@render inner(item, false)}</div>
						{/if}
					</li>
				{/each}
			</ul>
		</section>
	{:else}
		{#if empty}<p class="empty">{empty}</p>{/if}
	{/each}
</div>

{#snippet inner(item, linked)}
	<span class="when">
		<b>{item.when}</b>
		{#if item.whenDetail}<span>{item.whenDetail}</span>{/if}
	</span>
	<span class="what">
		<b>{item.title}</b>
		{#if item.meta}<span class="meta">{item.meta}</span>{/if}
	</span>
	{#if item.badge}
		<span class="badge tone-{item.badgeTone || 'warn'}">{item.badge}</span>
	{:else if linked}
		<span class="chev"><Icon name="chevron-right" size={20} /></span>
	{/if}
{/snippet}

<style>
	.pn-agenda {
		display: flex;
		flex-direction: column;
		gap: 16px;
		font-family: var(--pn-font);
		color: var(--pn-ink);
	}
	.group {
		margin: 0;
		font: 700 var(--pn-text-sm) var(--pn-font);
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--pn-ink-muted);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		border-bottom: 1px solid var(--pn-line);
	}
	.row {
		width: 100%;
		min-height: 60px;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
		text-decoration: none;
	}
	a.row,
	button.row {
		cursor: pointer;
	}
	.row:focus-visible {
		outline: 2px solid var(--pn-accent);
		outline-offset: 2px;
	}
	.when {
		width: 56px;
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		line-height: 1.2;
	}
	.when b {
		font-size: 15px;
	}
	.when span,
	.meta {
		font-size: var(--pn-text-sm);
		color: var(--pn-ink-muted);
	}
	.what {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.what b {
		font-size: 15px;
	}
	.badge {
		flex-shrink: 0;
		padding: 4px 8px;
		border-radius: 999px;
		font-size: var(--pn-text-xs);
		font-weight: 600;
	}
	.tone-neutral {
		background: var(--pn-surface-muted);
		color: var(--pn-ink-muted);
	}
	.tone-warn {
		background: var(--pn-warn-soft);
		color: var(--pn-warn);
	}
	.tone-danger {
		background: var(--pn-danger-soft);
		color: var(--pn-danger);
	}
	.tone-ok {
		background: var(--pn-ok-soft);
		color: var(--pn-ok);
	}
	.chev {
		color: var(--pn-ink-subtle);
		line-height: 0;
	}
	.empty {
		margin: 0;
		padding: 24px 0;
		text-align: center;
		color: var(--pn-ink-muted);
		font-size: var(--pn-text-sm);
	}
</style>
