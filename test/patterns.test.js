import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import ActionBar from '../src/components/ActionBar.svelte';
import ActionRow from '../src/components/ActionRow.svelte';
import AgendaList from '../src/components/AgendaList.svelte';
import Avatar from '../src/components/Avatar.svelte';
import ChoiceList from '../src/components/ChoiceList.svelte';
import DateBadge from '../src/components/DateBadge.svelte';
import Disclosure from '../src/components/Disclosure.svelte';
import EventCard from '../src/components/EventCard.svelte';
import InfoList from '../src/components/InfoList.svelte';
import MoreMenu from '../src/components/MoreMenu.svelte';
import PinnedCard from '../src/components/PinnedCard.svelte';
import PollCard from '../src/components/PollCard.svelte';
import PostCard from '../src/components/PostCard.svelte';
import Rail from '../src/components/Rail.svelte';
import Rating from '../src/components/Rating.svelte';
import SectionHeader from '../src/components/SectionHeader.svelte';
import ActingAs from '../src/admin/ActingAs.svelte';
import BarList from '../src/admin/BarList.svelte';
import ConfirmInline from '../src/admin/ConfirmInline.svelte';
import InboxRow from '../src/admin/InboxRow.svelte';
import LocationBar from '../src/admin/LocationBar.svelte';
import RadioCards from '../src/admin/RadioCards.svelte';
import TaskList from '../src/admin/TaskList.svelte';

const html = (Component, props) => render(Component, { props }).body;
const text = (s) => createRawSnippet(() => ({ render: () => `<span>${s}</span>` }));

describe('wall', () => {
	it('a section title has at most one link to see all of it', () => {
		const out = html(SectionHeader, { title: 'Próximamente', actionLabel: 'Agenda', href: '/agenda' });
		expect(out).toMatch(/<h2[^>]*>Próximamente(<!---->)?<\/h2>/);
		expect(out).toMatch(/<a[^>]*href="\/agenda"[^>]*>Agenda<\/a>/);
		expect(html(SectionHeader, { title: 'Lo último', level: 3 })).not.toContain('<a');
	});
	it('a rail is a named region that scrolls sideways', () => {
		const out = html(Rail, { ariaLabel: 'Próximos eventos', children: text('card') });
		expect(out).toContain('role="region"');
		expect(out).toContain('aria-label="Próximos eventos"');
	});
	it('the pinned notice is a link only with href', () => {
		expect(html(PinnedCard, { title: 'Nuevo horario', text: 'Desde el lunes' })).not.toContain('<a');
		expect(html(PinnedCard, { title: 'Nuevo horario', href: '/p/1' })).toMatch(/<a class="pn-pinned[^"]*" href="\/p\/1"/);
	});
});

describe('events', () => {
	it('a date reads as one image with the whole date', () => {
		const out = html(DateBadge, { day: 5, label: 'VIE', dateLabel: 'viernes 5 de diciembre' });
		expect(out).toContain('role="img"');
		expect(out).toContain('aria-label="viernes 5 de diciembre"');
	});
	it('a rail card has its picture with the date over it', () => {
		const out = html(EventCard, { variant: 'rail', title: 'Los Lunes', meta: '21:00 · Sala grande', day: 5, dayLabel: 'VIE', image: '/a.jpg', href: '/e/1' });
		expect(out).toContain('v-overlay');
		expect(out).toContain('src="/a.jpg"');
		expect(out).toMatch(/<a class="title[^"]*" href="\/e\/1"/);
	});
	it("a row's action is its own button, never inside the card's link", () => {
		const out = html(EventCard, { title: 'Taller de DJ', day: 12, dayLabel: 'DIC', href: '/e/2', action: { label: 'Apuntarme', pressed: false, onclick() {} } });
		expect(out).toContain('v-tile');
		expect(out).toMatch(/<\/a>[\s\S]*<button[^>]*aria-pressed="false"[^>]*>Apuntarme<\/button>/);
		expect(out.match(/<a /g)).toHaveLength(1);
	});
	it('the agenda groups by when, skips empty groups and shows a badge in place of the chevron', () => {
		const out = html(AgendaList, {
			groups: [
				{ key: 'today', label: 'Hoy · jueves 4', items: [{ id: '1', when: '20:00', title: 'Jam session', meta: 'Bar · gratis', href: '/e/1' }] },
				{ key: 'week', label: 'Esta semana', items: [] },
				{ key: 'later', label: 'Más adelante', items: [{ id: '2', when: 'VIE 5', whenDetail: '21:00', title: 'Los Lunes', href: '/e/2', badge: 'Últimas' }] }
			]
		});
		expect(out.match(/<h2/g)).toHaveLength(2);
		expect(out).not.toContain('Esta semana');
		expect(out).toContain('Últimas');
		expect(out).toContain('tone-warn');
	});
	it('an empty agenda says so', () => {
		expect(html(AgendaList, { groups: [{ key: 'a', label: 'Hoy', items: [] }], empty: 'No hay eventos' })).toContain('No hay eventos');
	});
});

describe('posts', () => {
	const options = [
		{ value: 'a', label: 'Rumba de barrio', votes: 3 },
		{ value: 'b', label: 'Trío de jazz', votes: 1 }
	];
	it('a poll is voted from the card', () => {
		const out = html(PollCard, { question: '¿Qué banda?', options, meta: '4 votos' });
		expect(out).toContain('role="group"');
		expect(out.match(/<button/g)).toHaveLength(2);
		expect(out).not.toContain('%');
	});
	it('after voting it shows the shares and marks the chosen one', () => {
		const out = html(PollCard, { question: '¿Qué banda?', options, value: 'b', chosenLabel: 'Tu voto' });
		expect(out).not.toContain('<button');
		expect(out).toContain('75 %');
		expect(out).toMatch(/class="[^"]*mine[^"]*"[\s\S]*Tu voto[\s\S]*Trío de jazz/);
	});
	it('a review shows its stars as one image, with no empty picture', () => {
		const out = html(PostCard, { author: 'Ana M.', meta: 'Reseña · hace 2 h', rating: 4, ratingLabel: '4 de 5 estrellas', text: 'Buen sonido' });
		expect(out).toContain('aria-label="4 de 5 estrellas"');
		expect(out).not.toContain('<img');
		expect(out).toContain('AM');
	});
	it('stars round and stay within the maximum', () => {
		const out = html(Rating, { value: 7, label: '5 de 5' });
		expect(out.match(/ on"/g)).toHaveLength(5);
		expect(html(Rating, { value: 3.6, label: 'x' }).match(/ on"/g)).toHaveLength(4);
	});
	it('the avatar falls back to initials', () => {
		expect(html(Avatar, { name: 'sala ribera' })).toContain('SR');
		expect(html(Avatar, { name: 'Sala Ribera', src: '/a.png' })).toContain('src="/a.png"');
	});
	it('a request uses the muted tone and a kicker instead of an author', () => {
		const out = html(PostCard, { author: 'x', kicker: 'Petición del público', title: 'Que vuelva la noche de vinilos', tone: 'muted' });
		expect(out).toContain('tone-muted');
		expect(out).toContain('Petición del público');
		expect(out).not.toContain('pn-avatar');
	});
});

describe('details', () => {
	it('like is a heart and save a bookmark, as toggles that fill while on', () => {
		const items = [
			{ key: 'save', label: 'Guardar', icon: 'save', iconOn: 'saved', pressed: true },
			{ key: 'like', label: 'Me gusta', icon: 'like', iconOn: 'liked', pressed: false, count: 86 },
			{ key: 'cal', label: 'Añadir al calendario', icon: 'calendar-add', iconOnly: true }
		];
		const out = html(ActionRow, { items });
		expect(out).toMatch(/aria-pressed="true"[^>]*>[\s\S]*tabler-icon-bookmark-filled/);
		expect(out).toMatch(/aria-pressed="false"[^>]*>[\s\S]*tabler-icon-heart /);
		expect(out).toContain('86');
		expect(out).toContain('aria-label="Añadir al calendario"');
		const icons = readFileSync(new URL('../src/components/Icon.svelte', import.meta.url), 'utf8');
		expect(icons).toMatch(/\bsave: Bookmark,/);
		expect(icons).toMatch(/\blike: Heart,/);
	});
	it('key facts are rows; a row that leads somewhere is a link with a chevron', () => {
		const out = html(InfoList, {
			items: [
				{ key: 'when', icon: 'calendar', title: 'Viernes 5 dic · 21:00', detail: 'Puertas 20:15' },
				{ key: 'where', icon: 'place', title: 'Sala grande', detail: 'Ver en el mapa', href: 'https://maps', external: true }
			]
		});
		expect(out.match(/<li/g)).toHaveLength(2);
		expect(out).toMatch(/<div class="row[^"]*">/);
		expect(out).toContain('target="_blank"');
		expect(out.match(/tabler-icon-chevron-right/g)).toHaveLength(1);
	});
	it('the action bar sticks at the bottom over the phone strip with one main button', () => {
		const out = html(ActionBar, { label: 'Comprar entradas', href: '/t', note: '14 van' });
		expect(out).toMatch(/<a class="primary[^"]*" href="\/t">Comprar entradas<\/a>/);
		expect(out).toContain('14 van');
		const css = readFileSync(new URL('../src/components/ActionBar.svelte', import.meta.url), 'utf8');
		expect(css).toContain('position: sticky');
		expect(css).toContain('var(--safe-bottom)');
	});
	it('a disabled action bar is a disabled button, not a link', () => {
		const out = html(ActionBar, { label: 'Publicar', href: '/x', disabled: true });
		expect(out).not.toContain('href');
		expect(out).toContain('disabled');
	});
	it('the more menu is a labelled button that opens a dialog', () => {
		const out = html(MoreMenu, { label: 'Más opciones', items: [{ key: 'r', label: 'Denunciar', tone: 'danger', onclick() {} }] });
		expect(out).toContain('aria-label="Más opciones"');
		expect(out).toContain('aria-haspopup="dialog"');
		expect(out).toContain('aria-expanded="false"');
		expect(out).not.toContain('Denunciar'); // in the sheet, which is closed
	});
});

describe('flows', () => {
	it('a choice is a row with its icon, its help and a chevron', () => {
		const out = html(ChoiceList, {
			title: 'Solo para el local',
			muted: true,
			items: [
				{ value: 'review', label: 'Reseña', help: 'Cuenta qué te pareció', icon: 'review', href: '/new/review' },
				{ value: 'poll', label: 'Encuesta', icon: 'poll' }
			]
		});
		expect(out).toMatch(/<h2[^>]*>Solo para el local<\/h2>/);
		expect(out).toContain('muted');
		expect(out).toMatch(/<a class="row[^"]*" href="\/new\/review">/);
		expect(out).toMatch(/<button type="button" class="row/);
	});
	it('more options fold in a native details', () => {
		const out = html(Disclosure, { label: 'Más opciones', hint: 'Etiquetas, caducidad', children: text('campos') });
		expect(out).toContain('<details');
		expect(out).toContain('<summary');
		expect(out).toContain('Etiquetas, caducidad');
	});
});

describe('admin console', () => {
	it('the location bar says where you are, the levels above as links', () => {
		const out = html(LocationBar, { trail: [{ label: 'Grupo Ribera', href: '/org', icon: 'building' }], current: 'Sala Ribera', kind: 'Local' });
		expect(out).toContain('aria-label="Dónde estás"');
		expect(out).toMatch(/<a href="\/org"/);
		expect(out).toMatch(/aria-current="page"[\s\S]*Sala Ribera[\s\S]*Local/);
	});
	it('acting on behalf of the organisation is a note with a way back', () => {
		const out = html(ActingAs, { backLabel: 'Volver a la organización', backHref: '/org', children: text('Estás editando <b>Sala Ribera</b>') });
		expect(out).toContain('role="note"');
		expect(out).toMatch(/<a href="\/org"[^>]*>[\s\S]*Volver a la organización/);
	});
	it('an inbox row leads with its kind and keeps its decisions on the right', () => {
		const actions = createRawSnippet(() => ({ render: () => '<button>Aprobar</button>' }));
		const out = html(InboxRow, { kind: 'Para aprobar · Evento', tone: 'warn', title: 'Jam session', meta: 'Jordi P. · hace 3 h', actions });
		expect(out).toContain('tone-warn');
		expect(out).toMatch(/class="actions[^"]*"><button>Aprobar<\/button>/);
		expect(html(InboxRow, { title: 'Marta R.', person: 'Marta R.' })).toContain('pn-avatar');
	});
	it('a confirmation with a detail opens as a box that says what will happen', () => {
		const out = html(ConfirmInline, { label: 'Expulsar', question: '¿Expulsar a Marta R.?', detail: 'Se borrarán sus 6 publicaciones.', confirmLabel: 'Expulsar y borrar 6' });
		expect(out).toContain('Expulsar'); // closed: the trigger
		const src = readFileSync(new URL('../src/admin/ConfirmInline.svelte', import.meta.url), 'utf8');
		expect(src).toContain('class:boxed={detail}');
	});
	it('tasks lead with the count and link to the fix; nothing to do says so', () => {
		const out = html(TaskList, { items: [{ key: 'p', icon: 'clock', tone: 'warn', strong: '2 publicaciones', text: 'esperan aprobación', actionLabel: 'Revisar', href: '?tab=review' }] });
		expect(out).toMatch(/<b>2 publicaciones<\/b> (<!--\]-->)?esperan aprobación/);
		expect(out).toMatch(/<a href="\?tab=review"[^>]*>Revisar<\/a>/);
		expect(html(TaskList, { items: [], empty: 'Todo al día' })).toContain('Todo al día');
	});
	it('bars write their number and sort longest first', () => {
		const out = html(BarList, { ariaLabel: 'Por tipo', items: [{ key: 'r', label: 'Reseñas', value: 13 }, { key: 'e', label: 'Eventos', value: 22 }] });
		expect(out.indexOf('Eventos')).toBeLessThan(out.indexOf('Reseñas'));
		expect(out).toContain('width: 100%');
		expect(out).toMatch(/<b[^>]*>13<\/b>/);
	});
	it('radio cards are real radios in a fieldset', () => {
		const out = html(RadioCards, {
			name: 'posting',
			legend: 'Quién puede publicar',
			value: 'approval',
			options: [
				{ value: 'anyone', label: 'Cualquiera', help: 'Se publica al momento.' },
				{ value: 'approval', label: 'Con tu aprobación' }
			]
		});
		expect(out).toContain('<fieldset');
		expect(out.match(/type="radio"/g)).toHaveLength(2);
		expect(out).toMatch(/<label class="[^"]*\bon"><input[^>]*value="approval"/);
	});
});
