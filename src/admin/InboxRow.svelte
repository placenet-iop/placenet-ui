<script>
	/**
	 * One thing that waits for a decision (a post to approve, a report, an
	 * AutoMod flag) or one person with a restriction. The kind leads in its
	 * tone ("PARA APROBAR · Evento", "DENUNCIA · Mercado"), then the title and
	 * "who · when"; the decisions on the right (`actions`: Rechazar + Aprobar,
	 * at most one filled). `children` opens under the row (a ConfirmInline
	 * that says what will happen). Group rows inside a Section with FilterPills
	 * above them for the kinds.
	 *
	 * Left: `image` (a thumbnail), `person` (an Avatar with that name) or `icon`.
	 *
	 * @type {{ title: string, kind?: string, tone?: 'neutral' | 'accent' | 'warn' | 'danger',
	 *   meta?: string, image?: string, person?: string, icon?: import('../components/Icon.svelte').IconName,
	 *   href?: string, flagged?: boolean, actions?: import('svelte').Snippet, children?: import('svelte').Snippet }}
	 */
	import Avatar from '../components/Avatar.svelte';
	import Icon from '../components/Icon.svelte';

	let { title, kind = '', tone = 'neutral', meta = '', image = '', person = '', icon, href = '', flagged = false, actions, children } = $props();
</script>

<div class="pn-inbox-row" class:flagged>
	<div class="main">
		{#if image}
			<img class="thumb" src={image} alt="" loading="lazy" decoding="async" />
		{:else if person}
			<Avatar name={person} size={40} />
		{:else}
			<span class="thumb icon">{#if icon}<Icon name={icon} size={24} stroke={1} />{/if}</span>
		{/if}
		<div class="text">
			{#if kind}<span class="kind tone-{tone}">{kind}</span>{/if}
			{#if href}<a class="title" {href}>{title}</a>{:else}<b class="title">{title}</b>{/if}
			{#if meta}<span class="meta">{meta}</span>{/if}
		</div>
		{#if actions}<div class="actions">{@render actions()}</div>{/if}
	</div>
	{#if children}<div class="more">{@render children()}</div>{/if}
</div>

<style>
	.pn-inbox-row {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 16px 24px;
		border-top: 1px solid var(--pn-line);
		font-family: var(--pn-font);
		color: var(--pn-ink);
	}
	.pn-inbox-row.flagged {
		background: color-mix(in srgb, var(--pn-danger-soft) 50%, var(--pn-surface));
	}
	.main {
		display: flex;
		align-items: center;
		gap: 14px;
		flex-wrap: wrap;
	}
	.thumb {
		width: 56px;
		height: 56px;
		flex-shrink: 0;
		border-radius: var(--pn-radius-sm);
		object-fit: cover;
		background: var(--pn-surface-muted);
	}
	.thumb.icon {
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--pn-ink-subtle);
	}
	.text {
		flex: 1 1 220px;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 3px;
	}
	.kind {
		font-size: var(--pn-text-xs);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.02em;
	}
	.tone-neutral {
		color: var(--pn-ink-muted);
	}
	.tone-accent {
		color: var(--pn-accent-text);
	}
	.tone-warn {
		color: var(--pn-warn);
	}
	.tone-danger {
		color: var(--pn-danger);
	}
	.title {
		font-size: 15px;
		font-weight: 700;
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	a.title:hover {
		color: var(--pn-accent-text);
	}
	a.title:focus-visible {
		outline: 2px solid var(--pn-focus);
		outline-offset: 2px;
	}
	.meta {
		font-size: var(--pn-text-sm);
		color: var(--pn-ink-muted);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-left: auto;
	}
	.more {
		margin-left: 70px;
	}
	@media (max-width: 560px) {
		.more {
			margin-left: 0;
		}
	}
</style>
