<script>
	/**
	 * "Para hoy": what waits for the admin, one row per kind, each with the
	 * link that fixes it (Revisar, Añadir en Muro). The count leads in bold
	 * (`strong`: "2 publicaciones"), the rest follows (`text`: "esperan
	 * aprobación"). Nothing to do → `empty` instead of an empty list.
	 *
	 * @type {{ items: Array<{ key: string, icon: import('../components/Icon.svelte').IconName,
	 *   tone?: 'accent' | 'warn' | 'danger' | 'ok', strong?: string, text: string, actionLabel?: string,
	 *   href?: string, onclick?: (e: MouseEvent) => void }>, empty?: string }}
	 */
	import Icon from '../components/Icon.svelte';

	let { items, empty = '' } = $props();
</script>

{#if items.length}
	<ul class="pn-tasks">
		{#each items as item (item.key)}
			<li>
				<span class="tile tone-{item.tone || 'accent'}"><Icon name={item.icon} size={20} stroke={1} /></span>
				<span class="text">{#if item.strong}<b>{item.strong}</b>{" "}{/if}{item.text}</span>
				{#if item.actionLabel && item.href}
					<a href={item.href} onclick={item.onclick}>{item.actionLabel}</a>
				{:else if item.actionLabel && item.onclick}
					<button type="button" onclick={item.onclick}>{item.actionLabel}</button>
				{/if}
			</li>
		{/each}
	</ul>
{:else if empty}
	<p class="pn-tasks-empty"><Icon name="check" size={20} stroke={1} />{empty}</p>
{/if}

<style>
	.pn-tasks {
		list-style: none;
		margin: 0;
		padding: 0;
		font-family: var(--pn-font);
	}
	li {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 12px 0;
		border-top: 1px solid var(--pn-line);
		font-size: var(--pn-text-md);
		color: var(--pn-ink);
	}
	.tile {
		width: 36px;
		height: 36px;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--pn-radius-sm);
	}
	.tone-accent {
		background: var(--pn-accent-soft);
		color: var(--pn-accent-text);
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
	.text {
		flex: 1;
		min-width: 0;
	}
	a,
	button {
		flex-shrink: 0;
		padding: 0;
		border: 0;
		background: none;
		color: var(--pn-accent-text);
		font: 600 var(--pn-text-sm) var(--pn-font);
		text-decoration: none;
		cursor: pointer;
	}
	a:focus-visible,
	button:focus-visible {
		outline: 2px solid var(--pn-focus);
		outline-offset: 2px;
	}
	.pn-tasks-empty {
		margin: 0;
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--pn-ok);
		font: 500 var(--pn-text-sm) var(--pn-font);
	}
</style>
