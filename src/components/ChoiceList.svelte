<script>
	/**
	 * "What do you want to do?": the first step of a flow that branches
	 * (Publicar: Reseña · Foto o vídeo · Petición…). One row per choice with
	 * its icon, its name and one line of help. Rows are links (`href`) or call
	 * `onchoose(value)`.
	 *
	 * `title` heads a group ("Solo para el local"); several groups are several
	 * ChoiceLists. `muted` draws a group's icons in the neutral tile, for the
	 * options only some people see.
	 *
	 * @type {{ title?: string, muted?: boolean, items: Array<{ value: string, label: string, help?: string,
	 *   icon: import('./Icon.svelte').IconName, href?: string }>, onchoose?: (value: string) => void }}
	 */
	import Icon from './Icon.svelte';

	let { title = '', muted = false, items, onchoose } = $props();
	const uid = $props.id();
</script>

<section class="pn-choices" class:muted aria-labelledby={title ? `pn-choices-${uid}` : undefined}>
	{#if title}<h2 id="pn-choices-{uid}">{title}</h2>{/if}
	<ul>
		{#each items as item (item.value)}
			<li>
				{#if item.href}
					<a class="row" href={item.href} onclick={() => onchoose?.(item.value)}>{@render inner(item)}</a>
				{:else}
					<button type="button" class="row" onclick={() => onchoose?.(item.value)}>{@render inner(item)}</button>
				{/if}
			</li>
		{/each}
	</ul>
</section>

{#snippet inner(item)}
	<span class="tile"><Icon name={item.icon} size={22} /></span>
	<span class="text">
		<b>{item.label}</b>
		{#if item.help}<span class="help">{item.help}</span>{/if}
	</span>
	<span class="chev"><Icon name="chevron-right" size={20} /></span>
{/snippet}

<style>
	.pn-choices {
		display: flex;
		flex-direction: column;
		gap: 10px;
		font-family: var(--pn-font);
	}
	h2 {
		margin: 8px 0 0;
		font: 700 var(--pn-text-xs) var(--pn-font);
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--pn-ink-muted);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.row {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 14px;
		border: 1px solid var(--pn-line);
		border-radius: var(--pn-radius-card);
		background: var(--pn-surface);
		color: var(--pn-ink);
		font: inherit;
		text-align: left;
		text-decoration: none;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	.row:active {
		background: var(--pn-surface-muted);
	}
	.row:focus-visible {
		outline: 2px solid var(--pn-accent);
		outline-offset: 2px;
	}
	.tile {
		width: var(--pn-touch);
		height: var(--pn-touch);
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--pn-radius);
		background: var(--pn-accent-soft);
		color: var(--pn-accent-text);
	}
	.muted .tile {
		background: var(--pn-surface-muted);
		color: var(--pn-ink-muted);
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	b {
		font-size: var(--pn-text-md);
	}
	.help {
		font-size: var(--pn-text-sm);
		color: var(--pn-ink-muted);
	}
	.chev {
		color: var(--pn-ink-subtle);
		line-height: 0;
	}
</style>
