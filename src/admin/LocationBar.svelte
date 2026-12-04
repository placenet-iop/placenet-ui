<script>
	/**
	 * Where the admin is, always on screen: "Grupo Ribera / Sala Ribera ·
	 * Local". The levels above are links back up; the last one is the place
	 * being edited, with its kind (`kind`: Local, Organización). Replaces any
	 * "Ámbito" select: a place is entered from its parent's list, and left
	 * from here.
	 *
	 * `actions`: at most one or two links on the right (Ver el muro).
	 *
	 * @type {{ trail?: Array<{ label: string, href: string, icon?: import('../components/Icon.svelte').IconName }>,
	 *   current: string, kind?: string, label?: string, actions?: import('svelte').Snippet }}
	 */
	import Icon from '../components/Icon.svelte';

	let { trail = [], current, kind = '', label = 'Dónde estás', actions } = $props();
</script>

<header class="pn-location">
	<nav aria-label={label}>
		<ol>
			{#each trail as step (step.href)}
				<li>
					<a href={step.href}>
						{#if step.icon}<Icon name={step.icon} size={18} stroke={1} />{/if}{step.label}
					</a>
					<span class="sep" aria-hidden="true">/</span>
				</li>
			{/each}
			<li aria-current="page" class="current">
				<span class="name">{current}</span>
				{#if kind}<span class="kind">{kind}</span>{/if}
			</li>
		</ol>
	</nav>
	{#if actions}<div class="actions">{@render actions()}</div>{/if}
</header>

<style>
	.pn-location {
		min-height: 60px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 8px 16px;
		padding: 10px 24px;
		background: var(--pn-surface);
		border-bottom: 1px solid var(--pn-line);
		font-family: var(--pn-font);
		color: var(--pn-ink);
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 10px;
	}
	li {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		font-size: var(--pn-text-sm);
	}
	a {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 32px;
		color: var(--pn-ink-muted);
		text-decoration: none;
	}
	a:hover {
		color: var(--pn-accent-text);
	}
	a:focus-visible {
		outline: 2px solid var(--pn-focus);
		outline-offset: 2px;
		border-radius: var(--pn-radius-xs);
	}
	.sep {
		color: var(--pn-line-strong);
	}
	.name {
		font: 600 var(--pn-text-lg) var(--pn-font-heading);
		color: var(--pn-ink-strong);
	}
	.kind {
		padding: 3px 8px;
		border-radius: 999px;
		background: var(--pn-surface-muted);
		color: var(--pn-ink-muted);
		font-size: var(--pn-text-xs);
		font-weight: 500;
	}
	.actions {
		display: flex;
		align-items: center;
		gap: 8px;
	}
</style>
