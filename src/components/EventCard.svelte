<script>
	/**
	 * Something that happens on a date: a concert, a class, a shift swap.
	 * The date is what the eye looks for, so it leads (DateBadge); then the
	 * title, then "21:00 · Sala grande · 18 €" (`meta`, formatted by the app).
	 *
	 * variant:
	 * - rail: 220px wide, the picture on top with the date over it, for a Rail.
	 * - row:  full width, the date tile on the left and, optionally, the one
	 *         action the event asks for on the right (Apuntarme).
	 *
	 * The whole card opens the event (`href` / `onclick`); the action is its own
	 * button above that link, never nested in it.
	 *
	 * @type {{ variant?: 'rail' | 'row', title: string, meta?: string, day: string | number,
	 *   dayLabel: string, dateLabel?: string, image?: string, href?: string,
	 *   onclick?: (e: MouseEvent) => void, badge?: string, badgeTone?: 'neutral' | 'warn' | 'danger' | 'ok',
	 *   action?: { label: string, href?: string, onclick?: (e: MouseEvent) => void, pressed?: boolean } }}
	 */
	import DateBadge from './DateBadge.svelte';

	let {
		variant = 'row',
		title,
		meta = '',
		day,
		dayLabel,
		dateLabel = '',
		image = '',
		href = '#',
		onclick,
		badge = '',
		badgeTone = 'warn',
		action
	} = $props();
</script>

<article class="pn-event v-{variant}">
	{#if variant === 'rail'}
		<div class="hero">
			{#if image}<img src={image} alt="" loading="lazy" decoding="async" />{/if}
			<span class="date"><DateBadge {day} label={dayLabel} {dateLabel} variant="overlay" /></span>
		</div>
	{:else}
		<DateBadge {day} label={dayLabel} {dateLabel} variant="tile" />
	{/if}
	<div class="body">
		<a class="title" {href} {onclick}>{title}</a>
		{#if meta}<span class="meta">{meta}</span>{/if}
	</div>
	{#if badge}<span class="badge tone-{badgeTone}">{badge}</span>{/if}
	{#if action && variant === 'row'}
		{#if action.href}
			<a class="action" href={action.href} onclick={action.onclick}>{action.label}</a>
		{:else}
			<button type="button" class="action" class:on={action.pressed} aria-pressed={action.pressed} onclick={action.onclick}>{action.label}</button>
		{/if}
	{/if}
</article>

<style>
	.pn-event {
		position: relative;
		display: flex;
		background: var(--pn-surface);
		border-radius: var(--pn-radius-card);
		box-shadow: var(--pn-shadow-card);
		font-family: var(--pn-font);
		color: var(--pn-ink);
		overflow: hidden;
	}
	.v-rail {
		width: 220px;
		flex-direction: column;
	}
	.v-row {
		align-items: center;
		gap: 12px;
		padding: 12px;
	}
	.hero {
		position: relative;
		height: 96px;
		background: var(--pn-accent-soft);
	}
	.hero img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.date {
		position: absolute;
		left: 10px;
		top: 10px;
	}
	.body {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 3px;
	}
	.v-rail .body {
		padding: 10px 12px 12px;
	}
	.title {
		color: inherit;
		text-decoration: none;
		font-size: 15px;
		font-weight: 700;
		line-height: 1.3;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	/* The whole card is the link; the action sits above it. */
	.title::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
	}
	.title:focus-visible {
		outline: none;
	}
	.title:focus-visible::after {
		outline: 2px solid var(--pn-accent);
		outline-offset: -2px;
	}
	.meta {
		font-size: var(--pn-text-sm);
		color: var(--pn-ink-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.badge {
		flex-shrink: 0;
		align-self: center;
		padding: 4px 8px;
		border-radius: 999px;
		font-size: var(--pn-text-xs);
		font-weight: 600;
	}
	.v-rail .badge {
		position: absolute;
		right: 10px;
		top: 10px;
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
	.action {
		position: relative;
		z-index: 1;
		flex-shrink: 0;
		min-height: var(--pn-touch);
		padding: 0 14px;
		border: 0;
		border-radius: var(--pn-radius);
		background: var(--pn-accent-soft);
		color: var(--pn-accent-text);
		font: 600 var(--pn-text-sm) var(--pn-font);
		display: inline-flex;
		align-items: center;
		text-decoration: none;
		cursor: pointer;
	}
	.action.on {
		background: var(--pn-accent);
		color: var(--pn-on-accent);
	}
	.action:focus-visible {
		outline: 2px solid var(--pn-accent);
		outline-offset: 2px;
	}
</style>
