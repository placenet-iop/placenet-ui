<script>
	/**
	 * Stars of a review, read-only. One image for screen readers, with the
	 * app's own words ("4 de 5 estrellas"). Half values round to the nearest
	 * star.
	 *
	 * @type {{ value: number, max?: number, label: string, size?: number }}
	 */
	import Icon from './Icon.svelte';

	let { value, max = 5, label, size = 16 } = $props();
	const filled = $derived(Math.max(0, Math.min(max, Math.round(value))));
</script>

<span class="pn-rating" role="img" aria-label={label}>
	{#each { length: max } as _, i (i)}
		<span class:on={i < filled}><Icon name={i < filled ? 'star-filled' : 'star'} {size} /></span>
	{/each}
</span>

<style>
	.pn-rating {
		display: inline-flex;
		gap: 1px;
		flex-shrink: 0;
		color: var(--pn-line-strong);
		line-height: 0;
	}
	.on {
		color: var(--pn-star);
	}
</style>
