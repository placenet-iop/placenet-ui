<script>
	/**
	 * The date of something that happens, read at a glance like a calendar
	 * page: the day big, the weekday or month small in red. The app formats
	 * both in its language ("5" · "VIE", "12" · "DIC") and gives the whole
	 * date for screen readers ("viernes 5 de diciembre").
	 *
	 * variant: tile (64px, on a row), overlay (white, on top of a picture).
	 *
	 * @type {{ day: string | number, label: string, dateLabel?: string, variant?: 'tile' | 'overlay' }}
	 */
	let { day, label, dateLabel = '', variant = 'tile' } = $props();
</script>

<span class="pn-date v-{variant}" role={dateLabel ? 'img' : undefined} aria-label={dateLabel || undefined}>
	<b aria-hidden={dateLabel ? 'true' : undefined}>{day}</b>
	<span aria-hidden={dateLabel ? 'true' : undefined}>{label}</span>
</span>

<style>
	.pn-date {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		line-height: 1.1;
		font-family: var(--pn-font);
		color: var(--pn-ink);
	}
	b {
		font-family: var(--pn-font-heading);
		font-weight: 700;
	}
	span > span {
		font-size: var(--pn-text-xs);
		font-weight: 700;
		color: var(--pn-danger);
		text-transform: uppercase;
	}
	.v-tile {
		width: 64px;
		height: 64px;
		border-radius: var(--pn-radius);
		background: var(--pn-surface-muted);
	}
	.v-tile b {
		font-size: 22px;
	}
	.v-overlay {
		min-width: 44px;
		padding: 4px 10px;
		border-radius: var(--pn-radius-sm);
		background: var(--pn-surface);
		box-shadow: var(--pn-shadow-card);
	}
	.v-overlay b {
		font-size: var(--pn-text-lg);
	}
</style>
