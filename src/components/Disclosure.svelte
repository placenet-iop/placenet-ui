<script>
	/**
	 * What most people skip, folded: "Más opciones" in a form, "Opciones del
	 * local" for admins. Native <details>, so it works without JavaScript and
	 * with any keyboard. `hint` says what is inside while closed ("Etiquetas,
	 * caducidad").
	 *
	 * @type {{ label: string, hint?: string, open?: boolean, children: import('svelte').Snippet }}
	 */
	import Icon from './Icon.svelte';

	let { label, hint = '', open = $bindable(false), children } = $props();
</script>

<details class="pn-disclosure" bind:open>
	<summary>
		<span class="text">
			<b>{label}</b>
			{#if hint && !open}<span class="hint">{hint}</span>{/if}
		</span>
		<span class="chev"><Icon name="chevron-down" size={20} /></span>
	</summary>
	<div class="body">{@render children()}</div>
</details>

<style>
	.pn-disclosure {
		border-top: 1px solid var(--pn-line);
		border-bottom: 1px solid var(--pn-line);
		font-family: var(--pn-font);
		color: var(--pn-ink);
	}
	summary {
		min-height: 52px;
		display: flex;
		align-items: center;
		gap: 12px;
		list-style: none;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary:focus-visible {
		outline: 2px solid var(--pn-accent);
		outline-offset: 2px;
	}
	.text {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	b {
		font-size: 15px;
		font-weight: 600;
	}
	.hint {
		font-size: var(--pn-text-sm);
		color: var(--pn-ink-muted);
	}
	.chev {
		color: var(--pn-ink-muted);
		line-height: 0;
		transition: transform 0.2s;
	}
	details[open] .chev {
		transform: rotate(180deg);
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding: 4px 0 20px;
	}
	@media (prefers-reduced-motion: reduce) {
		.chev {
			transition: none;
		}
	}
</style>
