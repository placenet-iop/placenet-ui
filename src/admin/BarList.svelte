<script>
	/**
	 * How one count splits across a few kinds ("En el muro por tipo"): a row
	 * per kind with its bar and its number, longest first. The number is
	 * always written: the bar only helps compare. More than ~8 kinds, or a
	 * count over time, is a chart, not this.
	 *
	 * @type {{ items: Array<{ key: string, label: string, value: number, display?: string }>,
	 *   ariaLabel: string, sort?: boolean }}
	 */
	let { items, ariaLabel, sort = true } = $props();

	const rows = $derived(sort ? [...items].sort((a, b) => b.value - a.value) : items);
	const max = $derived(Math.max(1, ...items.map((i) => i.value)));
</script>

<dl class="pn-bars" aria-label={ariaLabel}>
	{#each rows as row (row.key)}
		<div class="row">
			<dt>{row.label}</dt>
			<dd>
				<span class="track" aria-hidden="true"><span class="bar" style="width: {(row.value / max) * 100}%"></span></span>
				<b>{row.display ?? row.value}</b>
			</dd>
		</div>
	{/each}
</dl>

<style>
	.pn-bars {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
		font: 400 var(--pn-text-sm) var(--pn-font);
		color: var(--pn-ink);
	}
	.row {
		display: grid;
		grid-template-columns: minmax(90px, 30%) minmax(0, 1fr);
		gap: 14px;
		align-items: center;
	}
	dt {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	dd {
		margin: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr) 48px;
		gap: 14px;
		align-items: center;
	}
	.track {
		height: 10px;
		border-radius: var(--pn-radius-sm);
		background: var(--pn-surface-muted);
		overflow: hidden;
	}
	.bar {
		display: block;
		height: 100%;
		border-radius: var(--pn-radius-sm);
		background: var(--pn-accent);
	}
	b {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
</style>
