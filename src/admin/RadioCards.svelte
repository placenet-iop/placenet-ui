<script>
	/**
	 * One choice among 2–4 policies that each need a line to explain
	 * ("Quién puede publicar": Cualquiera · Con tu aprobación · Solo
	 * verificadas). Real radio inputs, so it posts in a form and saves with
	 * `autosubmit` like any other field; the chosen card takes the accent.
	 * Shorter choices without help are a select (Field) or a SegmentedControl.
	 *
	 * @type {{ name: string, legend: string, options: Array<{ value: string, label: string, help?: string }>,
	 *   value?: string, disabled?: boolean, hideLegend?: boolean, onchange?: (value: string) => void }}
	 */
	let { name, legend, options, value = $bindable(''), disabled = false, hideLegend = false, onchange } = $props();
</script>

<fieldset class="pn-radio-cards" {disabled}>
	<legend class:pn-sr-only={hideLegend}>{legend}</legend>
	{#each options as option (option.value)}
		<label class:on={value === option.value}>
			<input type="radio" {name} value={option.value} bind:group={value} onchange={() => onchange?.(option.value)} />
			<span class="text">
				<b>{option.label}</b>
				{#if option.help}<span class="help">{option.help}</span>{/if}
			</span>
		</label>
	{/each}
</fieldset>

<style>
	.pn-radio-cards {
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
		font-family: var(--pn-font);
		color: var(--pn-ink);
	}
	legend {
		padding: 0;
		margin-bottom: 4px;
		font: 500 var(--pn-text-sm) var(--pn-font);
	}
	label {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 12px 14px;
		border: 1px solid var(--pn-line-strong);
		border-radius: var(--pn-radius);
		background: var(--pn-surface);
		font-size: var(--pn-text-sm);
		cursor: pointer;
	}
	label.on {
		border-color: var(--pn-accent);
		box-shadow: inset 0 0 0 1px var(--pn-accent);
		background: var(--pn-accent-soft);
	}
	input {
		width: 18px;
		height: 18px;
		margin: 1px 0 0;
		flex-shrink: 0;
		accent-color: var(--pn-accent);
		cursor: pointer;
	}
	input:focus-visible {
		outline: 2px solid var(--pn-focus);
		outline-offset: 2px;
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.help {
		color: var(--pn-ink-muted);
	}
	fieldset:disabled label {
		cursor: not-allowed;
		opacity: 0.6;
	}
</style>
