# Placenet UI — Style guide

The one look of every Placenet mini-app. It replaces the per-repo copies of
`STYLE_GUIDE.md` (boards, factorial, sharepoint, bookit had drifted apart):
an app's own `docs/STYLE_GUIDE.md` is now a pointer here plus what is truly
its own.

**Rule of thumb:** if two apps show the same kind of thing (a calendar, a news
item, a filter, a tab bar, a confirmation), they use the same component from
this kit. Apps do not draw their own.

## 1. Setup in an app

An app that opens inside the Placenet app (an **external app**) follows the
external-app guide (`documentation/placenet-app/external-apps/app-guide.md`):
the step-by-step setup is in [README.md](README.md) § *Using it in an external
app*. In short:

```js
// package.json
"placenet-ui": "github:placenet-iop/placenet-ui#v0.5.0"
```

```svelte
<!-- src/routes/+layout.svelte -->
<script>
  import 'placenet-ui/tokens.css';
  import 'placenet-ui/app-shell.css';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { Toaster, ScrollBox, applyAppTheme } from 'placenet-ui';
  import { host, startHost } from 'placenet-ui/host';
  let { children } = $props();
  $effect(() => applyAppTheme(host.token)); // the organisation's accent only
  onMount(() => startHost({ goto, padsSafeArea: true }));
</script>
<ScrollBox>{@render children()}</ScrollBox>
<Toaster />
```

In `src/app.html`, paste the string `THEME_BOOTSTRAP` (from `placenet-ui/theme`)
inside a `<script>` in `<head>`: the first paint already has the accent.

Inside the Placenet app every external app looks the same whatever domain it
was opened from: white page and top bars, the fixed tab bar, and only the
organisation's accent (`applyAppTheme`, app-shell.css). A view that is not an
external app (a page of its own that takes the domain's colours) still uses
`applyTheme(themeFromUi(uiFromToken(token)))` + `rememberTheme`.

Use `--pn-*` custom properties for anything the app draws itself, and
`--safe-bottom` for the phone's bottom strip (never `env(safe-area-inset-bottom)`
alone: inside the app's iframe it reads 0 on Android). No hex colours in app
components: every colour is a token.

## 2. Colour

| Token | Comes from | Use |
| --- | --- | --- |
| `--pn-bg` | `ui.bg` (domain) | page background |
| `--pn-ink` | `ui.fg` (domain), walked to AA | text |
| `--pn-ink-muted` | ink faded toward bg, still AA | secondary text |
| `--pn-accent` | `ui.color` (organisation), else `#635FE5` | buttons, active tab, selected day, chosen pill |
| `--pn-on-accent` | derived | text on the accent |
| `--pn-accent-text` | accent walked to 3:1 on bg | accent used as text/icon |
| `--pn-accent-soft` | accent 10% on surface | tinted backgrounds (range days, source pill) |
| `--pn-surface` / `-muted` | fixed | cards / segmented track, chips |
| `--pn-line` / `-strong` | fixed | separators / grips, disabled fills |
| `--pn-ok/warn/danger/info` (+`-soft`) | fixed | states; text on its soft bg clears AA |

Admin views (`.well-known/placenet/*`) are seen inside the dashboard, so they
keep the dashboard's page (background, lines, text) and take only the
**organisation's accent**, as the dashboard tints its own primary buttons:
`applyTokenTheme(token, { admin: true })`. The domain's bg/fg never apply there.

## 3. Type, shape, touch

The kit's defaults ARE the dashboard's theme (`dashboard/theme/theme.tsx`).

- Fonts: **Roboto** for text, **Rethink Sans** for titles, as in the dashboard (bundled by the kit; no Google Fonts request). Sizes 12 / 14 (body, Mantine md) / 16 / 18 / 20 (section and panel titles, Mantine h4) / 26 (user screen titles). Nothing under 12 px.
- Radius: inputs 4 (dashboard default), buttons 12, cards 16, sheets 24. User-view cards are white with `--pn-shadow-card`; admin sections are white with a `--pn-line` border, like the dashboard's papers.
- Every tappable thing is at least 44 px (`--pn-touch`); admin inputs are 40 px tall, buttons 50 (dashboard size lg).

## 4. Icons

Only `<Icon name="…" />`: **Tabler**, the dashboard's set (`@tabler/icons-react`
there, `@tabler/icons-svelte-runes` here), outline. Stroke 1.5 in user views
(small phone screens), `stroke={1}` in admin views to match the dashboard's
1px. 24 px in the tab bar, 20–22 px in rows. Semantic names keep apps aligned:
`clock` (fichar), `shifts`, `timeoff`, `documents`, `payroll`, `news`, `org`,
`people`, `notifications`, `chat`, `settings`, `more`… Add an icon in
`src/components/Icon.svelte`, never paste SVG paths into an app.

## 5. Components and when to use them

| Need | Component | Notes |
| --- | --- | --- |
| Navigate the app | `TabBar` | Up to 5 tabs; with more, 4 + "Más" (sheet with the rest). 56px + the strip, the fixed bar look, active tab bold in the accent. A tab that must look different (an emergency button) passes its own content as `render`. |
| Go back from a screen that has a way back | `BackButton` | Never on a tab nor its forms. Registers the screen's back for the Placenet app's arrow and hides while that arrow is there. `variant="pill"` above a detail's first section. |
| The page's scroll | `ScrollBox` | Wraps the view: the page never scrolls, so the bars stay still. `scrollToTop()`, `lockScroll()`. |
| A one-tap action that must not happen by accident | `SwipeConfirm` | Sliding is the confirmation: no dialog after it. `tone="forward"` (start/accept), `"back"` (stop/close). Long press and a hidden button keep it accessible. |
| How much is left today | `DayProgress` | One bar, never a list of segments. No bar on a day off. |
| Say something happened (optionally undo) | `pushToast()` + `<Toaster/>` | Never `alert()`/`confirm()`. |
| A form, a menu, a detail | `BottomSheet` | If it does not fit in a sheet it is a page. Primary action in `footer`. Moves as the Placenet app's sheets: rises from below, drags down from anywhere (content at the top), tap outside closes, every close slides it down; no X on a phone (`closeLabel` shows one on wide screens); `dismissible={false}` while sending. Its own buttons close it sliding down with the `close` that `children` / `footer` get (`{#snippet children({ close })}`). |
| 2–4 views of the same thing | `SegmentedControl` | Nóminas · Horarios · Otros; Chat \| Guía; Día · Semana · Mes. |
| Filter a list | `FilterPills` | Todas · per source. Scrolls sideways. |
| Pick a day / a range / show days | `Calendar` | `mode` single · range · view; `isDisabled`, `isStruck` (holidays), `markers`. Today and holidays come from the app. |
| News, posts, guide entries | `NewsList`, `NewsCard`, `NewsDetail` | Featured first, rows with same-size thumbnails, unread dot; detail with hero, source pill and one secondary action. |
| A screen made of parts (a wall: Fijado · Próximamente · Participa · Lo último) | `SectionHeader`, `Rail`, `PinnedCard` | Sections, not one grid ordered by creation. One title per part, at most one "see all" link. `Rail` scrolls sideways and lets the next card peek in. One pinned notice per screen. |
| Something on a date | `EventCard`, `DateBadge`, `AgendaList` | The date leads (day big, weekday in red). `EventCard` `rail` (picture + date over it) or `row` (date tile + its one action: Apuntarme). `AgendaList` groups by when (Hoy · Este fin de semana · Más adelante), ordered by the event's date, never by when it was created. |
| A question to answer | `PollCard` | Voted from where it is shown; after voting, the shares with the chosen option marked. |
| What a person wrote (review, comment, request) | `PostCard`, `Rating`, `Avatar` | Author on top, stars for a review, no empty picture slot. A request: `kicker` + `tone="muted"`. |
| The small actions on a post | `ActionRow` | **Me gusta = heart** (`like`/`liked`), **Guardar = bookmark** (`save`/`saved`), everywhere. A star is only a rating. `chips` under a detail's title, `plain` in a card's footer. |
| A detail's key facts | `InfoList` | One row per fact with its icon (when, where, price); a row that leads somewhere is a link with a chevron. |
| The main action of a screen | `ActionBar` | **One per screen**, in the accent, fixed at thumb height (sticky, over the strip). Everything else is secondary (`ActionRow`) or in `MoreMenu`. |
| Everything that is not the main action | `MoreMenu` | The «···»: report, block, edit, delete, the owner's and admin's options (after a `divider`). A sheet; destructive items ask first. |
| A flow that branches | `ChoiceList` | Step 1 "¿Qué quieres publicar?": icon, name, one line of help. Options only some see go in a second list with `title` and `muted`. |
| What most people skip in a form | `Disclosure` | "Más opciones", "Opciones del local": folded, with a `hint` of what is inside. Errors show only after trying to send. |

The kit has **no words of its own**: every label is a prop, in the app's
language (Spanish defaults only as a fallback).

## 6. Admin views (`placenet-ui/admin`)

The admin of every app is opened from the dashboard (the app's config drawer,
or the organisation page), so it is built with the dashboard's pieces:

| Need | Component | Like the dashboard's |
| --- | --- | --- |
| Page with tabs (Inicio · Contenido · Notificaciones · Dominios · Conexión) | `AdminShell` | Tabs: 14px, padding 16, active in accent with underline. `?tab=` in the address. No big title (the drawer has it). |
| State on arrival + what needs a look | `StatusSummary` | 3–4 cards; "Requiere atención" links to the fix. |
| One question of the page | `Section` | Title (Rethink Sans), one line of help, save state on the right; `collapsible` for Avanzado / Conexión. |
| "Follows the organisation unless changed here" | `InheritField` | *Como la organización* · Personalizar / *Personalizado* · Restablecer. Never tri-state selects. |
| Save state | `SaveIndicator` + `saveState` / `saveForm` / `autosubmit` | Like the dashboard's autosave: "Guardando… / Guardado / No se guardó · Reintentar". Sections save on change through their existing form action; credentials and legal settings keep an explicit `Button type="submit"`. |
| A list to work through | `DataTable` | Table module: headers gray.7, cells 16/24, hovered row in accent; search, selection with Shift+click and a bulk bar; cards on a phone. |
| Edit a row without leaving | `SidePanel` | Drawer from the right, h4 title, blurred page behind. |
| Inputs | `Field` (text, url, email, number, textarea, select, secret, copy), `Switch` | Mantine md inputs (40px, radius 4), 48×24 switch. Secrets show "•••• Guardado · Cambiar". |
| Buttons, states, notices | `Button`, `Badge`, `Callout`, `ConfirmInline`, `EmptyState` | Buttons radius 12; confirmations in place, never `window.confirm`. `ConfirmInline detail="…"` opens a box that says what will happen ("Se borrarán sus 6 publicaciones"). |
| Where you are | `LocationBar`, `ActingAs` | Always on screen: "Organización / Local · Local", levels above as links. No "Ámbito" select: a place is entered from its parent's list. `ActingAs` only for someone editing a lower level on behalf of a higher one, with the way back. |
| What waits for a decision | `InboxRow` + `FilterPills` | One inbox (to approve, reports, AutoMod), oldest first, filtered by kind; the kind leads in its tone, decisions on the right (one filled), the confirmation opens under the row. Also people with a restriction (`person`). |
| What to do today, how it splits | `TaskList`, `BarList` | `TaskList`: count in bold + the link that fixes it; nothing pending says so. `BarList`: a few kinds with bar and number. |
| One policy among 2–4 that need explaining | `RadioCards` | Real radios: post and autosave like any field. |

## 7. Five rules for every screen

1. **Only the kit.** Buttons, fields, pills, sheets and icons come from placenet-ui: no coloured Tailwind, no pasted SVG, no 10 or 6px radii (4 · 8 · 12 · 16 · 24 only), nothing under 12px.
2. **One main button.** One accent action per screen (`ActionBar` on a user detail, one `filled` Button per admin section). The rest are secondary or in «···».
3. **One word per thing.** Organización, Local, Muro, Guardar, Me gusta, Expulsar — never tenant, ámbito, tablón, banear.
4. **You always see where you are.** `LocationBar` in every console; `ActingAs` when acting on someone else's behalf.
5. **Nothing destructive without warning.** A confirmation in place that says what will happen (`ConfirmInline detail`, or a `BottomSheet`), then a toast with «Deshacer».

## 8. Writing

- To admins: *Organización*, *Dominio*, *Pestañas*, *Personalizado* /
  *Restablecer*, *Conexión propia*, *Personas*, *Rol*. Never "tenant",
  "espacio", "sobrescribe", "override", "slug", "OAuth" (except naming a menu
  of another product).
- One line of help under a title; more goes behind a link.
- Saving: admin sections save on change with a "Guardando… / Guardado"
  indicator; credentials and legal settings keep an explicit button.

## Dark domains (0.3.1)

On a domain whose background is dark, `themeFromUi` also sets `--pn-surface`,
`--pn-surface-muted`, `--pn-line`, `--pn-line-strong` and `--pn-ink-subtle` to
lighter shades of that background, so cards, sheets, the tab bar and pills keep
the page's light ink readable. It also writes the accent's tones
(`--pn-accent-soft`, `--pn-accent-press`, `--pn-focus`) as values, so they follow
an accent applied on any element, not only `:root`. Apps should drop local
"white-on-white" workarounds once on 0.3.1.

## External apps (0.4.0)

The kit now does what the external-app guide asks of every app inside the
Placenet app, so the apps stop copying it:

- `placenet-ui/host` — `startHost()`: READY, `auth` (token, platform,
  `back_arrow`, first `goto` with `replaceState`), `goto`, `safe_area` →
  `--host-safe-bottom`, `LANG_CHANGED`, `HANDLES_BACK` + `back`; `host` state.
- `placenet-ui/back` — `registerBack` / `runBack` (a plain module variable).
- `placenet-ui/shell` — `openExternal`, `systemShare`, `openCalendarFile`,
  `downloadFile`, `copyText`, `vibrate`, `requestLocation`, the chat messages,
  `askShell`.
- `placenet-ui/typing`, `placenet-ui/scroll`, `ScrollBox`, `BackButton`,
  `app-shell.css`, `--safe-bottom`, the `--pn-bar-*` tokens, `applyAppTheme`.
- `BottomSheet` moves as the Placenet app's own sheets (`src/sheet-drag.js`): it
  rises from below the screen, drags down from anywhere on it once its content is
  at the top, closes past 105px sliding down, and every close slides it out.
- `TabBar` changed: full width, 56px + `--safe-bottom`, the fixed bar colours,
  up to 5 tabs before "Más", per-tab `render`; `--pn-tabbar-h` now includes the
  strip. `BottomSheet`: white, no X on a phone, `subtitle`, `header`,
  `--safe-bottom`; dialogs lock the scroll box, not `body`. `Toaster`
  sits above the bar or the strip without counting the strip twice.

Moving to 0.4.0: remove the app's own copies of all of the above and its
`.pn-tabbar` overrides (README § *Using it in an external app*).

## A sheet's own buttons (0.4.1)

`BottomSheet` passes `{ close }` to `children` and `footer`: a button of the
sheet (Cancel, Understood, Close) calls it and the sheet slides down as a drag
closes it, instead of vanishing when the app sets `open` to false itself.

## Host origins with a wildcard (0.4.2)

`startHost({ allowOrigins })` takes exact origins and wildcards for the
subdomains of one (`https://*.placenet.app`), checked by `isAllowedOrigin`. An
app that passes no list accepts its parent frame as before.

## Walls, details, flows and the console (0.5.0)

From the Boards UI proposal (Diagnóstico y plan · Administración · Usuario), the
pieces every app needs to show a wall, an agenda, a detail and a publishing flow,
and to run a console with two levels:

- User views: `SectionHeader`, `Rail`, `PinnedCard`, `DateBadge`, `EventCard`,
  `AgendaList`, `PollCard`, `PostCard`, `Rating`, `Avatar`, `ActionRow`,
  `InfoList`, `ActionBar`, `MoreMenu`, `ChoiceList`, `Disclosure`.
- Admin views (`placenet-ui/admin`): `LocationBar`, `ActingAs`, `InboxRow`,
  `TaskList`, `BarList`, `RadioCards`; `Avatar` and `FilterPills` are exported
  there too. `ConfirmInline` takes `detail`.
- Icons: `like`/`liked` (heart), `save`/`saved` (bookmark), `calendar-add`,
  `pin`, `play`, `poll`, `review`, `request`, `market`, `announcement`,
  `ticket`, `video`, `expel`, `ban`, `hide`, `undo`, `shield`, `star-filled`,
  `more-vertical`.
- Token: `--pn-star` (amber that clears 3:1 on white) for ratings.

Nothing was removed or renamed: moving to 0.5.0 only adds. Apps replace their
own versions of these pieces when they adopt them.
