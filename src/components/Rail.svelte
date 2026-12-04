<script>
	/**
	 * A row of cards that scrolls sideways (the agenda on a wall, related items).
	 * It bleeds to the screen's edges like FilterPills, so the next card peeks in
	 * and says there is more. Each child is one card: `EventCard variant="rail"`
	 * or the app's own.
	 *
	 * @type {{ ariaLabel: string, children: import('svelte').Snippet }}
	 */
	let { ariaLabel, children } = $props();
</script>

<div class="pn-rail" role="region" aria-label={ariaLabel}>
	{@render children()}
</div>

<style>
	.pn-rail {
		display: flex;
		gap: 12px;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scroll-padding: 0 var(--pn-gutter);
		scrollbar-width: none;
		margin: 0 calc(-1 * var(--pn-gutter));
		padding: 4px var(--pn-gutter) 12px;
	}
	.pn-rail::-webkit-scrollbar {
		display: none;
	}
	.pn-rail > :global(*) {
		flex-shrink: 0;
		scroll-snap-align: start;
	}
</style>
