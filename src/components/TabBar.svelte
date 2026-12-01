<script>
	/**
	 * The bottom tab bar of an external app (app-guide.md, "The bottom strip and the app's own bar"):
	 * edge to edge, 56px of buttons with the phone's bottom strip padded under them, the Placenet
	 * app's own bar colours, the selected tab in the accent and bold. Up to 5 tabs; with more (or
	 * with `more` items) 4 are shown and the rest go behind "Más", in a BottomSheet.
	 *
	 * A tab is a link (`href`) or an action (`onselect(key)`), with a kit <Icon> and an optional
	 * badge. A tab that must look different (an emergency button held to send) brings its own
	 * content as `render`, a snippet given `{ active }`: the kit lays it out in the tab's slot and
	 * the bar's 56px, and knows nothing else about it (the snippet handles its own presses).
	 *
	 * The bar is `.pn-tabbar`: app-shell.css hides it while typing on the phone. While mounted it
	 * sets --pn-tabbar-h (its height, the strip included) so toasts sit above it.
	 *
	 * Origin: shift/src/lib/ui/TabBar.svelte; look from boards' BottomNavTabs; `render` for guard's SOS.
	 *
	 * @typedef {{ key: string, label: string, icon?: import('./Icon.svelte').IconName, href?: string,
	 *   badge?: number, render?: import('svelte').Snippet<[{ active: boolean }]> }} Tab
	 * @typedef {Tab & { onselect?: () => void }} MoreItem
	 * @type {{ tabs: Tab[], active: string, onselect?: (key: string) => void,
	 *   more?: MoreItem[], moreLabel?: string, closeLabel?: string }}
	 */
	import Icon from './Icon.svelte';
	import BottomSheet from './BottomSheet.svelte';

	let { tabs, active, onselect, more = [], moreLabel = 'Más', closeLabel = 'Cerrar' } = $props();

	const MAX = 5;
	let moreOpen = $state(false);
	const fits = $derived(tabs.length <= MAX && more.length === 0);
	const shown = $derived(fits ? tabs : tabs.slice(0, MAX - 1));
	const overflow = $derived(fits ? [] : [...tabs.slice(MAX - 1), ...more]);
	const moreActive = $derived(overflow.some((item) => item.key === active));
	const morePending = $derived(overflow.some((item) => (item.badge ?? 0) > 0));

	$effect(() => {
		const root = document.documentElement.style;
		root.setProperty('--pn-tabbar-h', 'calc(var(--pn-bar-h) + var(--safe-bottom))');
		return () => root.removeProperty('--pn-tabbar-h');
	});

	function pick(event, item) {
		if (item.onselect) {
			event.preventDefault();
			item.onselect();
		} else if (!item.href && onselect) {
			event.preventDefault();
			onselect(item.key);
		}
	}
	function pickMore(event, item) {
		moreOpen = false;
		pick(event, item);
	}
</script>

<nav class="pn-tabbar">
	<div class="row">
		{#each shown as tab (tab.key)}
			{#if tab.render}
				<div class="item custom">{@render tab.render({ active: active === tab.key })}</div>
			{:else}
				<a
					class="item"
					class:active={active === tab.key}
					href={tab.href ?? '#'}
					aria-current={active === tab.key ? 'page' : undefined}
					onclick={(e) => pick(e, tab)}
				>
					<span class="icon">
						{#if tab.icon}<Icon name={tab.icon} size={24} stroke={active === tab.key ? 2.25 : 1.5} />{/if}
						{#if (tab.badge ?? 0) > 0}<span class="badge">{tab.badge}</span>{/if}
					</span>
					<span class="label">{tab.label}</span>
				</a>
			{/if}
		{/each}
		{#if overflow.length}
			<button type="button" class="item" class:active={moreActive} aria-haspopup="dialog" aria-expanded={moreOpen} onclick={() => (moreOpen = true)}>
				<span class="icon">
					<Icon name="more" size={24} stroke={moreActive ? 2.25 : 1.5} />
					{#if morePending}<span class="dot"></span>{/if}
				</span>
				<span class="label">{moreLabel}</span>
			</button>
		{/if}
	</div>
</nav>

<BottomSheet open={moreOpen} ariaLabel={moreLabel} {closeLabel} onclose={() => (moreOpen = false)}>
	<ul class="more">
		{#each overflow as item (item.key)}
			<li>
				<a class="more-item" class:active={active === item.key} href={item.href ?? '#'} onclick={(e) => pickMore(e, item)}>
					{#if item.icon}<Icon name={item.icon} size={22} />{/if}
					<span class="more-label">{item.label}</span>
					{#if (item.badge ?? 0) > 0}<span class="badge static">{item.badge}</span>{/if}
				</a>
			</li>
		{/each}
	</ul>
</BottomSheet>

<style>
	.pn-tabbar {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 50;
		box-sizing: border-box;
		height: calc(var(--pn-bar-h) + var(--safe-bottom));
		padding-bottom: var(--safe-bottom);
		background: var(--pn-bar-bg);
		border-top: 1px solid var(--pn-bar-line);
		font-family: var(--pn-font);
	}
	.row {
		display: flex;
		align-items: stretch;
		height: var(--pn-bar-h);
		max-width: 640px;
		margin: 0 auto;
	}
	.item {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 2px;
		border: 0;
		background: none;
		color: var(--pn-bar-ink);
		text-decoration: none;
		font: 600 0.75rem / 1 var(--pn-font);
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	.item.active {
		color: var(--pn-accent-text);
		font-weight: 700;
	}
	/* A tab with its own content: laid out in the slot, under the bar's top line. */
	.item.custom {
		cursor: default;
		overflow: visible;
	}
	.icon {
		position: relative;
		display: inline-flex;
	}
	.label {
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.badge {
		position: absolute;
		top: -4px;
		right: -10px;
		min-width: 18px;
		height: 18px;
		padding: 0 5px;
		box-sizing: border-box;
		border-radius: 999px;
		background: var(--pn-danger);
		color: var(--pn-on-strong);
		font-size: 11px;
		font-weight: 700;
		line-height: 18px;
		text-align: center;
	}
	.badge.static {
		position: static;
	}
	.dot {
		position: absolute;
		top: -1px;
		right: -3px;
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--pn-danger);
		border: 2px solid var(--pn-bar-bg);
	}
	.more {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
	}
	.more-item {
		display: flex;
		align-items: center;
		gap: 14px;
		min-height: 52px;
		padding: 0 4px;
		color: var(--pn-ink);
		text-decoration: none;
		font-size: var(--pn-text-md);
		border-bottom: 1px solid var(--pn-line);
	}
	.more-item.active {
		color: var(--pn-accent-text);
		font-weight: 600;
	}
	.more-label {
		flex: 1;
	}
</style>
