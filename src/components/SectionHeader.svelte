<script>
	/**
	 * The title of a part of a screen (Próximamente, Participa, Lo último) with
	 * at most one link to see all of it (Agenda, Ver todo).
	 *
	 * @type {{ title: string, level?: 2 | 3, actionLabel?: string, href?: string,
	 *   onclick?: (e: MouseEvent) => void }}
	 */
	let { title, level = 2, actionLabel = '', href = '', onclick } = $props();
</script>

<div class="pn-section-head">
	<svelte:element this={`h${level}`} class="title">{title}</svelte:element>
	{#if actionLabel && href}
		<a class="action" {href} {onclick}>{actionLabel}</a>
	{:else if actionLabel && onclick}
		<button type="button" class="action" {onclick}>{actionLabel}</button>
	{/if}
</div>

<style>
	.pn-section-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		font-family: var(--pn-font);
	}
	.title {
		margin: 0;
		font: 700 var(--pn-text-lg) / 1.3 var(--pn-font-heading);
		color: var(--pn-ink);
	}
	.action {
		flex-shrink: 0;
		min-height: var(--pn-touch);
		display: inline-flex;
		align-items: center;
		margin: calc((var(--pn-touch) - 1.3em) / -2) 0;
		padding: 0;
		border: 0;
		background: none;
		color: var(--pn-accent-text);
		font: 600 var(--pn-text-sm) var(--pn-font);
		text-decoration: none;
		cursor: pointer;
	}
	.action:focus-visible {
		outline: 2px solid var(--pn-accent);
		outline-offset: 2px;
	}
</style>
