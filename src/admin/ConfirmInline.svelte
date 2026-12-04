<script>
	/**
	 * Remove / unlink / reset that asks first, in place: "¿Desvincular a X?
	 * Sí, desvincular · Cancelar". Never window.confirm (a WebView may not show
	 * it). The confirm button posts `action` with `fields` as hidden inputs
	 * (SvelteKit form action), or calls `onconfirm`.
	 *
	 * `detail`: what will happen, when the question alone does not say it
	 * ("Se borrarán sus 6 publicaciones… Podrás deshacerlo desde Personas").
	 * With it the question opens as a box under the row, the buttons at its end.
	 *
	 * @type {{ label: string, question: string, confirmLabel: string, cancelLabel?: string,
	 *   action?: string, fields?: Record<string, string>, onconfirm?: () => void | Promise<void>,
	 *   enhance?: (form: HTMLFormElement, submit?: any) => any, busy?: boolean, tone?: 'danger'|'neutral',
	 *   detail?: string }}
	 */
	let {
		label,
		question,
		confirmLabel,
		cancelLabel = 'Cancelar',
		action = '',
		fields = {},
		onconfirm,
		enhance = () => {},
		busy = false,
		tone = 'danger',
		detail = ''
	} = $props();
	let asking = $state(false);
	let working = $state(false);

	async function run() {
		working = true;
		try {
			await onconfirm?.();
		} finally {
			working = false;
			asking = false;
		}
	}
</script>

{#if !asking}
	<button type="button" class="trigger tone-{tone}" onclick={() => (asking = true)} data-no-autosave>{label}</button>
{:else if action}
	<form class="ask tone-{tone}" class:boxed={detail} method="POST" {action} use:enhance data-no-autosave>
		{#each Object.entries(fields) as [name, value] (name)}<input type="hidden" {name} {value} />{/each}
		{@render words()}
		<span class="buttons">
			{#if detail}<button type="button" class="no" onclick={() => (asking = false)}>{cancelLabel}</button>{/if}
			<button type="submit" class="yes tone-{tone}" disabled={busy}>{confirmLabel}</button>
			{#if !detail}<button type="button" class="no" onclick={() => (asking = false)}>{cancelLabel}</button>{/if}
		</span>
	</form>
{:else}
	<span class="ask tone-{tone}" class:boxed={detail} role="group" aria-label={question}>
		{@render words()}
		<span class="buttons">
			{#if detail}<button type="button" class="no" onclick={() => (asking = false)}>{cancelLabel}</button>{/if}
			<button type="button" class="yes tone-{tone}" disabled={busy || working} onclick={run}>{confirmLabel}</button>
			{#if !detail}<button type="button" class="no" onclick={() => (asking = false)}>{cancelLabel}</button>{/if}
		</span>
	</span>
{/if}

{#snippet words()}
	{#if detail}
		<b class="question">{question}</b>
		<span class="detail">{detail}</span>
	{:else}
		<span>{question}</span>
	{/if}
{/snippet}

<style>
	.trigger,
	.yes,
	.no {
		min-height: 32px;
		padding: 0 12px;
		border: 0;
		border-radius: var(--pn-radius-sm);
		font: 600 var(--pn-text-sm) var(--pn-font);
		cursor: pointer;
	}
	.trigger {
		background: none;
		padding: 0 4px;
	}
	.trigger.tone-danger {
		color: var(--pn-danger);
	}
	.trigger.tone-neutral {
		color: var(--pn-ink-muted);
	}
	.ask {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		font: 400 var(--pn-text-sm) var(--pn-font);
		color: var(--pn-ink);
	}
	.buttons {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.ask.boxed {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 10px;
		padding: 14px 16px;
		border-radius: var(--pn-radius);
		border: 1px solid var(--pn-line-strong);
		background: var(--pn-surface-muted);
	}
	.ask.boxed.tone-danger {
		border-color: color-mix(in srgb, var(--pn-danger) 30%, var(--pn-danger-soft));
		background: var(--pn-danger-soft);
	}
	.boxed .question {
		font-size: var(--pn-text-sm);
	}
	.boxed.tone-danger .question {
		color: var(--pn-danger);
	}
	.boxed .detail {
		line-height: 1.45;
	}
	.boxed .buttons {
		justify-content: flex-end;
	}
	.boxed .yes,
	.boxed .no {
		min-height: 38px;
		padding: 0 14px;
		border-radius: var(--pn-radius);
	}
	.boxed .no {
		background: var(--pn-surface);
		border: 1px solid var(--pn-line-strong);
	}
	.yes.tone-danger {
		background: var(--pn-danger);
		color: var(--pn-on-strong);
	}
	.yes.tone-neutral {
		background: var(--pn-accent);
		color: var(--pn-on-accent);
	}
	.yes:disabled {
		opacity: 0.6;
		cursor: progress;
	}
	.no {
		background: var(--pn-surface-muted);
		color: var(--pn-ink);
		font-weight: 500;
	}
	button:focus-visible {
		outline: 2px solid var(--pn-focus);
		outline-offset: 2px;
	}
</style>
