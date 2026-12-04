# placenet-ui

Shared UI kit of the Placenet mini-apps — the **external apps** that open inside the Placenet app
(the wapp) — and their admin views (SvelteKit, Svelte 5). It holds:

- the dashboard's **tokens** and the **theme** read from the service token;
- the **components** every app uses for the same things (tab bar, sheets, back button, scroll box,
  swipe to confirm, day progress, segmented controls, filter pills, calendar, news, toasts, icons;
  walls, events and agendas, polls, posts, a detail's facts, its one main action and its «···»,
  branching flows; in the console: where you are, the inbox, tasks and policies);
- the **conversation with the Placenet app**: start-up, the bottom strip, back, typing, and what an
  iframe asks the host for (links, share, calendar, files, vibration, location, chat).

The rules those pieces apply are written in the external-app guide,
`placenet-app/external-apps/app-guide.md` in the (private)
[documentation](https://github.com/placenet-iop/documentation/blob/master/placenet-app/external-apps/app-guide.md)
repo: **the guide says what and why, this kit is where it is done.** A change of pattern goes into
the guide and into the kit together, and reaches the apps when they move to the new version.

- **How it looks and when to use what:** [STYLE_GUIDE.md](STYLE_GUIDE.md)
- **Rules, release process and which apps use it:** `placenet-app/ui-kit/design.md` in the documentation repo
- **Install in an app** (every app the same way, as boards and shift do):
  `"placenet-ui": "github:placenet-iop/placenet-ui#vX.Y.Z"` — a tag, never a branch, and never a
  copy inside the app (`vendor/*.tgz`, `file:`). The repo is private: locally `npm install` uses
  your GitHub access; the app's Dockerfile runs `npm ci` with the kit's read-only deploy key as a
  BuildKit secret (`--secret id=placenet_ui_key`, from the org secret `PLACENET_UI_DEPLOY_KEY` in
  the workflows). The exact Dockerfile step is in `design.md` § *Using it in an app*. Install with
  plain `npm install` (not `--legacy-peer-deps`) when the app's Dockerfile runs plain `npm ci`.
  Source package: no build step.
- **Develop:** `npm install --legacy-peer-deps && npm test`

Rules for changes: no hex colour inside `src/components` (a test enforces it),
no user-facing text without a prop, every component keyboard- and
screen-reader-usable, nothing specific to one app, and a new tag for every release.

## Using it in an external app

What an app needs to behave as the guide says inside the Placenet app. Boards is the reference app.

### 1. Root layout (`src/routes/+layout.svelte`)

```svelte
<script>
	import 'placenet-ui/tokens.css';
	import 'placenet-ui/app-shell.css';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { Toaster, ScrollBox, applyAppTheme } from 'placenet-ui';
	import { host, startHost } from 'placenet-ui/host';

	let { children } = $props();

	// Only the organisation's accent, from each token (the first and every refresh).
	$effect(() => applyAppTheme(host.token));

	onMount(() =>
		startHost({
			goto,
			onAuth: (data) => { /* keep the token where the app reads it, its language… */ },
			onLang: (lang) => { /* switch the app's language */ },
			padsSafeArea: true // every view has the bottom bar; else call padSafeArea() from the bar
		})
	);
</script>

<ScrollBox>{@render children()}</ScrollBox>
<Toaster />
```

And in `src/app.html`'s `<head>`, so the accent is painted before the first render, a
`<script>` with the `THEME_BOOTSTRAP` string from `placenet-ui/theme` (paste its content, or
inject it from `hooks.server.js` with `transformPageChunk`).

`startHost` (`placenet-ui/host`):
- listens first, then says `READY` and `HANDLES_BACK` (only inside the wapp);
- on `auth`: `host.token`, `host.platform`, `host.backArrow`; the first `goto` with `replaceState`;
  a refresh only renews the token;
- `goto { path }` from the host → `goto` (or your `onGoto`);
- `safe_area` → `--host-safe-bottom`, which `--safe-bottom` (tokens.css) already uses;
- `back` → the screen's registered back (`placenet-ui/back`), or `CLOSE_APP` on a root screen;
- starts the typing rule (`html.typing`, hidden bar while typing on a phone);
- `allowOrigins` limits who may drive the app (exact origins or `https://*.domain` wildcards; no list: any parent); `onMessage` gets every other message (the app's own
  requests and answers).

`host` is reactive: `host.token`, `host.platform` (`ios`/`android`/`web`), `host.backArrow`,
`host.embedded`. Outside the wapp `host.embedded` is false and the app works as a plain web page.

### 2. Screens

- **The page never scrolls; `<ScrollBox>` does.** Put the whole view inside it (the root layout
  above does). `scrollToTop()` goes back to the top (changing tab, a new screen: in SvelteKit, from
  an `afterNavigate` that skips `popstate`); `lockScroll()` is taken by sheets and dialogs.
- **Bottom bar: `<TabBar tabs active onselect more>`.** Up to 5 tabs (more go behind «Más»);
  56px + the strip, the fixed bar look, the selected tab bold in the accent. It sets
  `--pn-tabbar-h`. Content that ends at the bottom pads `calc(var(--pn-tabbar-h) + …)`.
  A tab that must look different brings its own content as `render`:
  ```svelte
  {#snippet sos({ active })}<button class="sos" onpointerdown={startHold} …>SOS</button>{/snippet}
  <TabBar tabs={[home, map, { key: 'sos', label: 'SOS', render: sos }, report, help]} {active} />
  ```
  The kit lays it out in the tab's slot within the 56px; the snippet handles its own presses.
- **Back: `<BackButton href|onclick label variant>`** on every screen with a way back (never on a
  tab nor its forms). It registers the screen's back for the host's arrow and draws nothing while
  the wapp draws that arrow (`host.backArrow`). A screen whose back is not a button calls
  `registerBack({ href } | { run })` from an `$effect` (return its result).
- **Sheets: `<BottomSheet open title onclose dismissible>`.** It moves as the Placenet app's own
  sheets: rises from below, drags down from anywhere on it once its content is at the top (mark a
  part that drags on its own with `data-sheet-nodrag`), a tap outside closes it, and every close
  slides it down. No X on a phone; `dismissible={false}` while sending; the strip padded.
  Its own buttons (Cancel, Understood) close it the same way, sliding down, with the `close` its
  content gets:
  ```svelte
  <BottomSheet open onclose={() => (show = false)} ariaLabel={title}>
      {#snippet children({ close })}
          <p>{message}</p>
          <button onclick={close}>{understood}</button>
      {/snippet}
  </BottomSheet>
  ```
  (`footer` gets it too.) Calling `onclose` directly instead makes the sheet vanish with no slide.
- **Toasts: `pushToast({ message, tone })`**, never `alert()`. Above the bar on their own.
- **Anything else at the bottom** (a floating «+»): `bottom: calc(… + var(--safe-bottom))`, and
  `data-hide-when-typing` so it hides with the bar while typing.

### 3. What an iframe cannot do (`placenet-ui/shell`)

Each asks the wapp inside it and does it itself in a plain tab:
`openExternal(url, { inApp, title })`, `systemShare({ title, text, url })`,
`openCalendarFile({ url, content, filename })`, `downloadFile(blob, filename)`, `copyText(text)`,
`vibrate(pattern)`, `requestLocation({ fresh })`, `openShellChat(path)`,
`askShellChatReply({ appRef, appSig, text })`, `askShellBlock(avatarId, blocked)`. `askShell` is
the generic ask-and-wait (a `requestId`, an optional ack, then the result) for a new message.

### 4. Moving an app to a new version

Change the tag in `package.json` (`github:placenet-iop/placenet-ui#vX.Y.Z`), plain `npm install`, then remove what the kit now does for the app
(the app's own copies of the host listener, back registry, typing, scroll box, bar or sheet
overrides). Test inside the wapp on Android and iOS and in a plain browser tab. Commit as
`placenet-ui X.Y.Z: <what the app gains>`.

## Contents

`src/tokens.css`, `src/app-shell.css`, `src/theme.js` (palette from `ui.bg` / `ui.fg` / `ui.color`,
WCAG AA; `applyAppTheme`), `src/host.svelte.js`, `src/back.js`, `src/shell.js`, `src/typing.js`,
`src/scroll.js`, `src/sheet-drag.js` (how a sheet moves, `placenet-ui/sheet-drag` for an app's own sheet), `src/dialog.js` (sheets' focus, Escape, stacking and scroll lock),
`src/calendar.js` (pure date maths), `src/toast.svelte.js`, `src/components/*`, `src/admin/*`.
