<script lang="ts">
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import type { Follows } from './calendar.ts';
	import { byDay } from './calendar.ts';
	import { groupDates } from './calendar-groups.ts';
	import { DEFAULT_LOOK, type CaptionLook } from './calendar-captions.ts';
	import CalTile from './CalTile.svelte';
	import Entry from '#lib/variants/calendar-entry/Entry.svelte';
	import { variantKey } from '#lib/variants/calendar-entry/pick.ts';
	import CalEmpty from './CalEmpty.svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { onDestroy } from 'svelte';
	import type { CalendarEntry } from '#lib/core/types.ts';

	// Cards view: days stand side by side as columns, each with its heading word and the full date,
	// and its tiles stacked under it. Today starts a new line of columns, so past days never stand
	// left of it. On phones the days stack under a one-line heading, three tiles across.
	let {
		entries,
		today,
		onlater,
		mode = 'library',
		look = { ...DEFAULT_LOOK, region: 'global' },
		onfollow,
		onchanged
	}: { entries: CalendarEntry[]; today: string; onlater: () => void; mode?: Follows; look?: CaptionLook; onfollow?: (e: CalendarEntry, on: boolean) => void; onchanged?: () => void } = $props();

	// The address asks for one of the five forms: ?variant=A to E puts it in every tile.
	const vk = $derived(variantKey());
	const locale = $derived(appLocale());
	const fmt = $derived({
		weekday: new Intl.DateTimeFormat(locale, { weekday: 'long' }),
		fullDate: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' })
	});
	const at = (day: string) => new Date(day + 'T00:00:00');
	const word = (day: string) => {
		const n = Math.round((at(day).getTime() - at(today).getTime()) / 86400000);
		if (n === 0) return t('discover.calendarGroups.today');
		if (n === 1) return t('discover.calendarGroups.tomorrow');
		return fmt.weekday.format(at(day));
	};
	// Past days flow in their own grid; the first day from today on starts a new line of columns.
	const days = $derived(byDay(entries).map((d) => ({ ...d, groups: groupDates(d.items), word: word(d.day), date: fmt.fullDate.format(at(d.day)) })));
	const past = $derived(days.filter((d) => d.day < today));
	const from = $derived(days.filter((d) => d.day >= today));

	// Only days near the screen get real tiles; the rest hold plain boxes of the same size.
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

{#if !days.length}
	<CalEmpty {onlater} />
{:else}
	<div class="cs" data-testid="cal-cards">
		{#each [past, from] as line, li (li)}
			{#if line.length}
				<div class="line" class:past-line={li === 0}>
					{#each line as d (d.day)}
						<section class="day" use:near data-day={d.day} class:today={d.day === today} class:past={d.day < today}>
							<header class="dh">
								<span class="wide-h"><span class="dow">{d.word}</span><span class="date">{d.date}</span></span>
								<span class="phone-h">{d.word}, {d.date}</span>
							</header>
							<div class="tiles" class:vars={!!vk}>
								{#if vk || drawn.has(d.day)}
									{#each d.groups as g (g.key)}{#if vk}<Entry k={vk} {g} {today} place="card" {mode} {look} {onfollow} {onchanged} />{:else}<CalTile {g} {today} {mode} {look} {onfollow} {onchanged} />{/if}{/each}
								{:else}
									{#each d.groups as g (g.key)}<div class="ph" aria-hidden="true"><span class="pa"></span><span class="pc"></span><span class="ps"></span></div>{/each}
								{/if}
							</div>
						</section>
					{/each}
				</div>
			{/if}
		{/each}
	</div>
{/if}

<style>
	.cs { display: flex; flex-direction: column; gap: 28px; container: words-outer / inline-size; }
	/* Days stand side by side as columns; each column holds one day's tiles. */
	.line { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 28px 20px; align-items: start; }
	.day { min-width: 0; display: flex; flex-direction: column; gap: 12px; }
	.dh { display: flex; flex-direction: column; gap: 2px; }
	.dh .wide-h { display: flex; flex-direction: column; gap: 2px; }
	.dh .phone-h { display: none; }
	.dh .dow { font: var(--t-title3); letter-spacing: var(--t-title3-track); color: var(--text); }
	.dh .date { color: var(--text-muted); font: var(--t-footnote); }
	.tiles { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
	/* A chosen form carries its own space between entries; the column gap of the phone grid stays. */
	.tiles.vars { row-gap: 0; }
	/* The stand-in for an undrawn tile has the tile's box: poster, caption lines, status area. */
	.ph { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
	.pa { display: block; aspect-ratio: 2 / 3; margin-bottom: 8px; border-radius: var(--r-card); background: var(--surface-1); }
	.pc { display: block; height: 38px; }
	.ps { display: block; height: 56px; }
	/* Phones: the days stack under a one-line heading, three tiles across. */
	@container (max-width: 640px) {
		.cs { gap: 24px; }
		.line { grid-template-columns: minmax(0, 1fr); gap: 24px; }
		.dh { flex-direction: row; align-items: baseline; gap: 8px; }
		.dh .wide-h { display: none; }
		.dh .phone-h { display: inline; font: var(--t-title3); letter-spacing: var(--t-title3-track); color: var(--text); }
		.tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px 10px; align-items: start; }
	}
</style>
