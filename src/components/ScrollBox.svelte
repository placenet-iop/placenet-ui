<script>
	/**
	 * The box that scrolls an external app's page (app-guide.md, "The bar stays still when the
	 * page bounces"): fixed to the screen, it scrolls and bounces instead of the page, so the tab
	 * bar and the fixed top bars never move. Put the whole view inside it, bars included (they are
	 * position: fixed and stay put). While it is mounted <html> gets `doc-locked` (app-shell.css).
	 * scrollToTop() / lockScroll() (scroll.js) act on it.
	 *
	 * Origin: boards src/routes/+layout.svelte (.app-scroll).
	 *
	 * @type {{ children: import('svelte').Snippet, class?: string }}
	 */
	let { children, class: className = '' } = $props();

	$effect(() => {
		document.documentElement.classList.add('doc-locked');
		return () => document.documentElement.classList.remove('doc-locked');
	});
</script>

<div class="pn-scroll {className}" data-pn-scroll>
	{@render children()}
</div>

<style>
	.pn-scroll {
		position: fixed;
		inset: 0;
		overflow-y: auto;
		overscroll-behavior-y: contain;
	}
</style>
