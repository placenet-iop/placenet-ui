<script>
	/**
	 * A person or a place: their picture, or their initials on the accent.
	 * Decorative by default (the name is written next to it); `label` makes it
	 * an image read aloud when it stands alone.
	 *
	 * @type {{ name: string, src?: string, initials?: string, size?: number, label?: string }}
	 */
	let { name, src = '', initials = '', size = 40, label = '' } = $props();

	let failed = $state(false);
	const letters = $derived(
		initials ||
			name
				.split(/\s+/)
				.filter(Boolean)
				.slice(0, 2)
				.map((w) => w[0])
				.join('')
				.toUpperCase()
	);
</script>

<span
	class="pn-avatar"
	style="--size: {size}px"
	role={label ? 'img' : undefined}
	aria-label={label || undefined}
	aria-hidden={label ? undefined : 'true'}
>
	{#if src && !failed}
		<img {src} alt="" loading="lazy" decoding="async" onerror={() => (failed = true)} />
	{:else}
		{letters}
	{/if}
</span>

<style>
	.pn-avatar {
		width: var(--size);
		height: var(--size);
		flex-shrink: 0;
		border-radius: 50%;
		overflow: hidden;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		background: var(--pn-accent);
		color: var(--pn-on-accent);
		font: 700 calc(var(--size) * 0.38) / 1 var(--pn-font-heading);
	}
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
</style>
