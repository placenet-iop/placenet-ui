<script>
	/**
	 * What the place pinned at the top of a wall or a list: one notice on the
	 * soft accent, with its icon. A link when `href` is set. At most one per
	 * screen; more pinned items are a section of their own. `onclick` only
	 * applies with `href`.
	 *
	 * @type {{ title: string, text?: string, icon?: import('./Icon.svelte').IconName,
	 *   href?: string, onclick?: (e: MouseEvent) => void }}
	 */
	import Icon from './Icon.svelte';

	let { title, text = '', icon = 'pin', href = '', onclick } = $props();
</script>

{#if href}
	<a class="pn-pinned" {href} {onclick}>{@render inner()}</a>
{:else}
	<div class="pn-pinned">{@render inner()}</div>
{/if}

{#snippet inner()}
	<span class="icon"><Icon name={icon} size={22} /></span>
	<span class="body">
		<b>{title}</b>
		{#if text}<span class="text">{text}</span>{/if}
	</span>
{/snippet}

<style>
	.pn-pinned {
		display: flex;
		gap: 12px;
		align-items: flex-start;
		padding: 14px 16px;
		border-radius: var(--pn-radius-card);
		background: var(--pn-accent-soft);
		color: var(--pn-ink);
		font-family: var(--pn-font);
		text-decoration: none;
	}
	a.pn-pinned:focus-visible {
		outline: 2px solid var(--pn-accent);
		outline-offset: 2px;
	}
	.icon {
		color: var(--pn-accent-text);
		line-height: 0;
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}
	b {
		font-size: 15px;
		font-weight: 700;
	}
	.text {
		font-size: var(--pn-text-sm);
		line-height: 1.4;
	}
</style>
