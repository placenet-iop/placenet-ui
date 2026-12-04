<script>
	/**
	 * The band under LocationBar while someone from a higher level edits a
	 * lower one: "Estás editando Sala Ribera en nombre de la organización" ·
	 * Volver a la organización. Only for them: a place's own admin never sees
	 * it. `children` is the sentence (bold the place's name); `backLabel` +
	 * `backHref` (or `onback`) the way out.
	 *
	 * @type {{ children: import('svelte').Snippet, backLabel: string, backHref?: string,
	 *   onback?: (e: MouseEvent) => void }}
	 */
	import Icon from '../components/Icon.svelte';

	let { children, backLabel, backHref = '', onback } = $props();
</script>

<div class="pn-acting" role="note">
	<span class="msg"><Icon name="shield" size={20} stroke={1} />{@render children()}</span>
	{#if backHref}
		<a href={backHref} onclick={onback}><Icon name="arrow-left" size={18} stroke={1} />{backLabel}</a>
	{:else if onback}
		<button type="button" onclick={onback}><Icon name="arrow-left" size={18} stroke={1} />{backLabel}</button>
	{/if}
</div>

<style>
	.pn-acting {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 8px 16px;
		padding: 10px 24px;
		background: var(--pn-accent-soft);
		color: var(--pn-accent-text);
		font: 400 var(--pn-text-sm) / 1.4 var(--pn-font);
	}
	.msg {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
	.msg :global(b),
	.msg :global(strong) {
		font-weight: 700;
	}
	a,
	button {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 32px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: 600 var(--pn-text-sm) var(--pn-font);
		text-decoration: none;
		cursor: pointer;
	}
	a:focus-visible,
	button:focus-visible {
		outline: 2px solid var(--pn-focus);
		outline-offset: 2px;
	}
</style>
