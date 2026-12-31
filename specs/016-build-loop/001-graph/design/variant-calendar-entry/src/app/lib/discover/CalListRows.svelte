<script lang="ts">
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { entryHref, type Follows } from './calendar.ts';
	import { groupDates, entryTitle, type CalGroup } from './calendar-groups.ts';
	import { seasonCount, clockTime, type CaptionLook } from './calendar-captions.ts';
	import { secondLine } from './calendar-status.ts';
	import FollowWho from './FollowWho.svelte';
	import CalThumb from './CalThumb.svelte';
	import CalStatus from './CalStatus.svelte';
	import CalWindow from './CalWindow.svelte';
	import Entry from '#lib/variants/calendar-entry/Entry.svelte';
	import { variantKey } from '#lib/variants/calendar-entry/pick.ts';
	import type { CalendarEntry } from '#lib/core/types.ts';
	import { to } from '#lib/core/paths.ts';
	import { SvelteSet } from 'svelte/reactivity';
	import { onDestroy } from 'svelte';

	// The List view: each day has a heading on the left (Today, Tomorrow or the weekday, with the full
	// date under it), and each row has a 2:3 poster, the title, a second line, then on the right the
	// status words and the safe actions. On phones the heading is one line and the status sits at the
	// bottom of the card, with Download beside the words. A click opens the same details window.
	let {
		days,
		layout,
		today,
		look,
		follows,
		flipping = null,
		ahead = '',
		side = false,
		noHead = false,
		onfollow,
		onchanged
	}: {
		days: { day: string; items: CalendarEntry[] }[];
		layout: 1 | 2 | 3;
		today: string;
		look: CaptionLook;
		follows: Follows;
		flipping?: number | null;
		/** A closing line under the list ("Nothing from today on"), kept to the list's width. */ ahead?: string;
		/** The agenda beside the month grid: one line headings, small cards, no bell, Keep only on today's card. */
		side?: boolean;
		/** A sheet already names the day, so its list drops the day heading. */
		noHead?: boolean;
		onfollow: (e: CalendarEntry, on: boolean) => void;
		onchanged?: () => void;
	} = $props();

	const locale = $derived(appLocale());
	const fmt = $derived({
		weekday: new Intl.DateTimeFormat(locale, { weekday: 'long' }),
		fullDate: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }),
		shortDate: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
	});
	const at = (day: string) => new Date(day + 'T00:00:00');
	// The heading word: Today, Tomorrow, else the weekday name.
	const word = (day: string) => {
		const n = Math.round((at(day).getTime() - at(today).getTime()) / 86400000);
		if (n === 0) return t('discover.calendarGroups.today');
		if (n === 1) return t('discover.calendarGroups.tomorrow');
		return fmt.weekday.format(at(day));
	};
	const rows = $derived(days.map((d) => ({ day: d.day, groups: groupDates(d.items), word: word(d.day), date: fmt.fullDate.format(at(d.day)), dateNy: fmt.shortDate.format(at(d.day)) })));
	// The address asks for one of the five forms: ?variant=A to E puts it in every place.
	const vk = $derived(variantKey());
	let sel = $state<CalGroup | null>(null);
	let open = $state(false);

	function pick(ev: MouseEvent, g: CalGroup) {
		if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
		ev.preventDefault();
		sel = g;
		open = true;
	}

	// Only days near the screen mount real rows; off-screen days keep a same-height placeholder.
	const drawn = new SvelteSet<string>();
	const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(
		(es) => {
			for (const e of es) if (e.isIntersecting) {
				const d = (e.target as HTMLElement).dataset.day;
				if (d) drawn.add(d);
				io?.unobserve(e.target);
			}
		},
		{ rootMargin: '1200px 0px' }
	);
	function near(node: HTMLElement) {
		if (!io) return void (node.dataset.day && drawn.add(node.dataset.day));
		io.observe(node);
		return { destroy: () => io.unobserve(node) };
	}
	onDestroy(() => io?.disconnect());
</script>

{#if side}
	<!-- The agenda beside the month grid: every day drawn, one line headings, small cards. -->
	<div class="ag" data-testid="cal-agenda">
		{#each rows as d (d.day)}
			<section class="ag-day" class:today={d.day === today} data-day={d.day}>
				<header class="ag-h"><span>{d.word},{' '}</span><span class="ag-y">{d.date}</span><span class="ag-ny">{d.dateNy}</span></header>
				<ul class="ag-cards {vk ? `v${vk}` : ''}" class:vars={!!vk}>
					{#each d.groups as g (g.key)}
						{#if vk}
							<Entry k={vk} {g} {today} place="agenda" {look} {onchanged} />
						{:else}
						{@const e = g.lead}
						{@const time = clockTime(e)}
						<li class="ag-card" class:today={d.day === today} data-testid="cal-item">
							<a class="hit" href={to(entryHref(e))} onclick={(ev) => pick(ev, g)} aria-haspopup="dialog" aria-label="{entryTitle(e)}, {secondLine(g, time)}"></a>
							<span class="ag-pic"><CalThumb {e} w={120} shape="poster" /></span>
							<span class="ag-main">
								<span class="ttl">{entryTitle(e)}</span>
								<span class="sub">{secondLine(g, time)}</span>
							</span>
							<span class="ag-status"><CalStatus {g} {today} variant={d.day === today ? 'agenda' : 'row'} named allowKeep={d.day === today} onchanged={onchanged} /></span>
						</li>
						{/if}
					{/each}
				</ul>
			</section>
		{/each}
	</div>
{:else}
<div class="lr lay{layout}" data-testid="cal-list" data-layout={layout}>
	{#each rows as d (d.day)}
		<section class="day" class:nohead={noHead} use:near class:today={d.day === today} data-day={d.day}>
			{#if !noHead}
				<header class="dh">
					<span class="wide-h"><span class="dow">{d.word}</span><span class="date">{d.date}</span></span>
					<span class="phone-h">{d.word}, {d.date}</span>
				</header>
			{/if}
			<ul class="rws {vk ? `v${vk}` : ''}" class:vars={!!vk}>
				{#if vk || !io || drawn.has(d.day)}
					{#each d.groups as g (g.key)}
						{#if vk}
							<Entry k={vk} {g} {today} place="row" {look} mode={follows} {flipping} {onfollow} {onchanged} />
						{:else}
						{@const e = g.lead}
						{@const time = clockTime(e)}
						{@const season = seasonCount(g)}
						<li class="rw k-{e.kind}" class:today={d.day === today} data-testid="cal-item">
							<a class="hit" href={to(entryHref(e))} onclick={(ev) => pick(ev, g)} aria-haspopup="dialog" aria-label="{entryTitle(e)}, {secondLine(g, time)}"></a>
							<span class="pic"><CalThumb {e} w={220} shape="poster" /></span>
							<span class="main">
								<span class="ttl">{entryTitle(e)}</span>
								<span class="sub" data-testid="cal-cap">{secondLine(g, time)}{#if follows === 'everyone'}<span class="who"><FollowWho {e} size={14} /></span>{/if}</span>
								{#if season}<span class="season" class:full={season.full} data-testid="cal-season">{season.words}</span>{/if}
							</span>
							<span class="status"><CalStatus {g} {today} variant="row" named onchanged={onchanged} /></span>
							<span class="bell" class:on={e.following}>
								<IconButton icon={e.following ? 'bellOn' : 'bell'} size="sm" tipSide="below-end" label={e.following ? t('discover.calListRows.unfollow', { name: e.name }) : t('discover.calListRows.follow', { name: e.name })} aria-pressed={!!e.following} disabled={flipping === e.title_id} onclick={() => onfollow(e, !e.following)} data-testid="cal-follow" />
							</span>
						</li>
						{/if}
					{/each}
				{:else}
					<li class="ph" aria-hidden="true" style="--n: {d.groups.length}"></li>
				{/if}
			</ul>
		</section>
	{/each}
	{#if ahead}<p class="none" data-testid="cal-nothing-ahead"><i aria-hidden="true"></i>{ahead}</p>{/if}
</div>
{/if}

{#if sel}<CalWindow bind:open g={sel} {today} {look} />{/if}

<style>
	.lr { container-type: inline-size; display: flex; flex-direction: column; gap: 22px; max-width: 1020px; }
	.day { min-width: 0; display: grid; grid-template-columns: 150px minmax(0, 1fr); column-gap: 22px; align-items: start; }
	.day.nohead { grid-template-columns: minmax(0, 1fr); }
	/* Day heading: the word on top, the full date under it; one line on phones. */
	.dh { display: flex; flex-direction: column; gap: 2px; padding: 12px 0 0 4px; }
	.dh .wide-h { display: flex; flex-direction: column; gap: 2px; }
	.dh .phone-h { display: none; }
	.dh .dow { font: var(--t-title3); letter-spacing: var(--t-title3-track); color: var(--text); }
	.dh .date { color: var(--text-muted); font: var(--t-footnote); }
	.rws { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
	/* A chosen form carries its own space between entries. */
	.rws.vars, .ag-cards.vars { gap: 0; }
	/* Framed entries stand apart; the open rows of A and E meet. */
	.rws:is(.vC, .vD), .ag-cards:is(.vB, .vC, .vD) { gap: var(--s-3); }
	/* Scenes stand two abreast where there is room; an odd last one takes the whole row. */
	.rws.vB { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr)); gap: var(--s-3); }
	.rws.vB > :global(li:last-child:nth-child(odd)) { grid-column: 1 / -1; }
	.rw { position: relative; display: grid; grid-template-columns: 74px minmax(0, 1fr) auto 36px; column-gap: 16px; align-items: center; padding: 12px 14px 12px 12px; border-radius: var(--r-panel); background: var(--surface-1); outline: 1px solid var(--line); box-shadow: var(--shadow-card); }
	.rw:hover { background: var(--surface-2); }
	/* Today's row is tinted and outlined, as the concept pictures show. */
	.rw.today { background: color-mix(in srgb, var(--accent-fill) 7%, var(--surface-1)); outline: 1px solid color-mix(in srgb, var(--accent-fill) 42%, transparent); }
	.rw.today:hover { background: color-mix(in srgb, var(--accent-fill) 10%, var(--surface-1)); }
	.hit { position: absolute; inset: 0; z-index: 1; border-radius: inherit; }
	.hit:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.pic { display: block; width: 74px; aspect-ratio: 2 / 3; border-radius: calc(10px * var(--radius-scale, 1)); overflow: hidden; }
	.main { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
	.ttl { font: var(--t-headline); font-size: 15px; line-height: 20px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.rw:hover .ttl { text-decoration: underline; text-underline-offset: 3px; }
	.sub { color: var(--text-muted); font: var(--t-footnote); line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.who { margin-left: 8px; }
	.season { color: var(--text-muted); font: var(--t-caption); line-height: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.season.full { color: var(--ok-text, var(--ok)); }
	.status { justify-self: end; min-width: 0; }
	.bell { position: relative; z-index: 2; justify-self: center; }
	.bell :global(.ui-ibtn) { color: var(--text-faint); transition: color var(--dur-fast) var(--ease-out); }
	.rw:hover .bell :global(.ui-ibtn), .bell :global(.ui-ibtn:focus-visible) { color: var(--text-muted); }
	.bell.on :global(.ui-ibtn) { color: var(--text); }
	.ph { height: calc(var(--n) * 134px + (var(--n) - 1) * 10px); border-radius: var(--r-panel); background: var(--surface-1); }
	.none { display: block; margin: -8px 0 0 172px; color: var(--text-muted); font: var(--t-footnote); }
	.none i { display: inline-block; width: 6px; height: 6px; margin-right: 8px; border-radius: 50%; background: var(--surface-3); vertical-align: 1px; }

	/* Phones: the heading is one line, the poster fills the card's left, the status sits at the bottom. */
	@container (max-width: 640px) {
		.lr { gap: 20px; }
		.day { grid-template-columns: minmax(0, 1fr); row-gap: 8px; }
		.dh { flex-direction: row; align-items: baseline; gap: 8px; padding: 0 0 0 4px; }
		.dh .wide-h { display: none; }
		.dh .phone-h { display: inline; font: var(--t-title3); letter-spacing: var(--t-title3-track); color: var(--text); }
		.rw { grid-template-columns: 104px minmax(0, 1fr); grid-template-rows: auto 1fr auto; column-gap: 14px; row-gap: 6px; padding: 10px; align-items: start; }
		.pic { grid-column: 1; grid-row: 1 / -1; width: 104px; align-self: stretch; aspect-ratio: auto; }
		/* Room for the bell: 44px wide on a touch screen at 8px from the edge, so the words wrap or end before it. */
		.main { grid-column: 2; grid-row: 1; padding-right: 52px; }
		.ttl { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; }
		.sub { white-space: normal; }
		.status { grid-column: 2; grid-row: 3; justify-self: start; }
		.bell { position: absolute; top: 8px; right: 8px; }
		.ph { height: calc(var(--n) * 186px + (var(--n) - 1) * 10px); }
		.none { margin-left: 4px; }
	}

	/* The agenda beside the month grid. Its panel is as narrow on a desktop as on a phone, so its rules turn on the window's width, not a container's. */
	.ag { display: flex; flex-direction: column; gap: 18px; min-width: 0; }
	.ag-day { min-width: 0; display: flex; flex-direction: column; gap: 8px; }
	.ag-h { font: var(--t-subhead); font-weight: 600; color: var(--text); padding-left: 2px; }
	.ag-ny { display: none; }
	.ag-cards { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
	.ag-card { position: relative; display: grid; grid-template-columns: 56px minmax(0, 1fr); column-gap: 12px; row-gap: 6px; align-items: start; padding: 10px; border-radius: var(--r-panel); background: var(--surface-1); outline: 1px solid var(--line); box-shadow: var(--shadow-card); }
	.ag-card:hover { background: var(--surface-2); }
	.ag-card.today { background: color-mix(in srgb, var(--accent-fill) 7%, var(--surface-1)); outline: 1px solid color-mix(in srgb, var(--accent-fill) 42%, transparent); }
	.ag-card.today:hover { background: color-mix(in srgb, var(--accent-fill) 10%, var(--surface-1)); }
	.ag-pic { grid-column: 1; grid-row: 1 / span 2; display: block; width: 56px; aspect-ratio: 2 / 3; border-radius: calc(8px * var(--radius-scale, 1)); overflow: hidden; }
	.ag-main { grid-column: 2; grid-row: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
	.ag-status { grid-column: 2; grid-row: 2; min-width: 0; }
	.ag .ttl { font-size: 14px; line-height: 19px; }
	.ag-card:hover .ttl { text-decoration: underline; text-underline-offset: 3px; }

	@media (max-width: 1023px) {
		.ag-y { display: none; }
		.ag-ny { display: inline; }
		/* The phone agenda card is the phone List card: the poster fills the left, the status sits at the bottom. */
		.ag-card { grid-template-columns: 104px minmax(0, 1fr); grid-template-rows: auto 1fr auto; column-gap: 14px; }
		.ag-pic { grid-column: 1; grid-row: 1 / -1; width: 104px; align-self: stretch; aspect-ratio: auto; }
		.ag-main { grid-column: 2; grid-row: 1; }
		.ag-status { grid-column: 2; grid-row: 3; justify-self: start; }
		.ag .ttl { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; }
		.ag .sub { white-space: normal; }
	}
</style>
