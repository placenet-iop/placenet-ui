<script>
	/**
	 * A question people answer where they see it (on a wall, in a list), not
	 * behind a tap. Before voting: one 44px button per option. After voting or
	 * once closed: each option with its share, the chosen one in the accent.
	 *
	 * `meta` is formatted by the app ("124 votos · cierra en 3 días");
	 * `chosenLabel` is read after the chosen option ("tu voto").
	 *
	 * @type {{ question: string, options: Array<{ value: string, label: string, votes?: number }>,
	 *   value?: string, closed?: boolean, meta?: string, chosenLabel?: string,
	 *   onvote?: (value: string) => void, href?: string }}
	 */
	import Icon from './Icon.svelte';

	let { question, options, value = $bindable(''), closed = false, meta = '', chosenLabel = 'Tu voto', onvote, href = '' } = $props();

	const showResults = $derived(Boolean(value) || closed);
	const total = $derived(options.reduce((sum, o) => sum + (o.votes || 0), 0));
	const share = (o) => (total ? Math.round(((o.votes || 0) / total) * 100) : 0);

	function vote(next) {
		value = next;
		onvote?.(next);
	}
</script>

<article class="pn-poll">
	{#if href}<a class="question" {href}>{question}</a>{:else}<b class="question">{question}</b>{/if}
	{#if showResults}
		<ul class="results">
			{#each options as o (o.value)}
				<li class:mine={o.value === value}>
					<span class="bar" style="width: {share(o)}%"></span>
					<span class="label">
						{#if o.value === value}<Icon name="check" size={18} label={chosenLabel} />{/if}
						{o.label}
					</span>
					<span class="pct">{share(o)} %</span>
				</li>
			{/each}
		</ul>
	{:else}
		<div class="options" role="group" aria-label={question}>
			{#each options as o (o.value)}
				<button type="button" onclick={() => vote(o.value)}>{o.label}</button>
			{/each}
		</div>
	{/if}
	{#if meta}<span class="meta">{meta}</span>{/if}
</article>

<style>
	.pn-poll {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 14px 16px;
		border-radius: var(--pn-radius-card);
		background: var(--pn-surface);
		box-shadow: var(--pn-shadow-card);
		font-family: var(--pn-font);
		color: var(--pn-ink);
	}
	.question {
		font-size: 15px;
		font-weight: 700;
		line-height: 1.3;
		color: inherit;
		text-decoration: none;
	}
	.options {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	button {
		min-height: var(--pn-touch);
		padding: 0 14px;
		border: 1px solid var(--pn-line-strong);
		border-radius: var(--pn-radius);
		background: var(--pn-surface);
		color: var(--pn-ink);
		font: 400 var(--pn-text-sm) var(--pn-font);
		text-align: left;
		cursor: pointer;
	}
	button:active {
		background: var(--pn-accent-soft);
		border-color: var(--pn-accent);
	}
	button:focus-visible,
	a:focus-visible {
		outline: 2px solid var(--pn-accent);
		outline-offset: 2px;
	}
	.results {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	li {
		position: relative;
		min-height: var(--pn-touch);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 0 14px;
		border-radius: var(--pn-radius);
		background: var(--pn-surface-muted);
		overflow: hidden;
		font-size: var(--pn-text-sm);
	}
	.bar {
		position: absolute;
		inset: 0 auto 0 0;
		background: var(--pn-line);
	}
	li.mine .bar {
		background: var(--pn-accent-soft);
	}
	li.mine {
		color: var(--pn-accent-text);
		font-weight: 600;
	}
	.label,
	.pct {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}
	.pct {
		font-weight: 600;
	}
	.meta {
		font-size: var(--pn-text-xs);
		color: var(--pn-ink-muted);
	}
</style>
