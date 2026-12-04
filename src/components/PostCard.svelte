<script>
	/**
	 * What a person wrote: a review, a comment, a request. Author on top
	 * (Avatar, name, "Reseña · hace 2 h"), the stars when it is a review, the
	 * text, then the app's own footer (usually ActionRow variant="plain").
	 * No empty picture slot: a post with a picture or a video is a NewsCard
	 * featured, not this.
	 *
	 * `href` opens the post: the text is the link and the whole card answers;
	 * the footer's buttons sit above it.
	 *
	 * @type {{ author: string, avatar?: string, meta?: string, text?: string, title?: string,
	 *   rating?: number, ratingLabel?: string, kicker?: string, tone?: 'card' | 'muted',
	 *   href?: string, onclick?: (e: MouseEvent) => void,
	 *   children?: import('svelte').Snippet, footer?: import('svelte').Snippet }}
	 */
	import Avatar from './Avatar.svelte';
	import Rating from './Rating.svelte';

	let {
		author,
		avatar = '',
		meta = '',
		text = '',
		title = '',
		rating,
		ratingLabel = '',
		kicker = '',
		tone = 'card',
		href = '',
		onclick,
		children,
		footer
	} = $props();
</script>

<article class="pn-post tone-{tone}">
	{#if kicker}
		<span class="kicker">{kicker}</span>
	{:else}
		<header>
			<Avatar name={author} src={avatar} size={32} />
			<span class="who">
				<b>{author}</b>
				{#if meta}<span class="meta">{meta}</span>{/if}
			</span>
			{#if rating !== undefined}<Rating value={rating} label={ratingLabel || `${rating} / 5`} />{/if}
		</header>
	{/if}
	{#if title || text}
		{#if href}
			<a class="content link" {href} {onclick}>{@render content()}</a>
		{:else}
			<div class="content">{@render content()}</div>
		{/if}
	{/if}
	{#if children}{@render children()}{/if}
	{#if footer}<footer>{@render footer()}</footer>{/if}
</article>

{#snippet content()}
	{#if title}<b class="title">{title}</b>{/if}
	{#if text}<p>{text}</p>{/if}
{/snippet}

<style>
	.pn-post {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 14px 16px;
		border-radius: var(--pn-radius-card);
		font-family: var(--pn-font);
		color: var(--pn-ink);
	}
	.tone-card {
		background: var(--pn-surface);
		box-shadow: var(--pn-shadow-card);
	}
	.tone-muted {
		background: var(--pn-surface-muted);
	}
	header {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.who {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.who b {
		font-size: var(--pn-text-sm);
	}
	.meta {
		font-size: var(--pn-text-xs);
		color: var(--pn-ink-muted);
	}
	.kicker {
		font-size: var(--pn-text-xs);
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--pn-ink-muted);
	}
	.content {
		display: flex;
		flex-direction: column;
		gap: 4px;
		color: inherit;
		text-decoration: none;
	}
	.content.link::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
	}
	.content.link:focus-visible {
		outline: none;
	}
	.content.link:focus-visible::after {
		outline: 2px solid var(--pn-accent);
		outline-offset: -2px;
	}
	.title {
		font-size: 15px;
		line-height: 1.3;
	}
	p {
		margin: 0;
		font-size: var(--pn-text-sm);
		line-height: 1.45;
		display: -webkit-box;
		-webkit-line-clamp: 4;
		line-clamp: 4;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	footer {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
</style>
