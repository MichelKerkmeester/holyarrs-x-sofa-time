<script lang="ts">
	// The five forms of the calendar entry, one at a time (?v=now or ?v=A to E), each
	// where people meet it: three entries of one day in a list, one entry alone as a
	// card, and under them the other states that matter, each with a small label.
	// The box is as wide as the list row on the real page; the card stands in a
	// column as wide as a Cards tile. 'now' draws the present components with the
	// same data. The dates come from the same crafted answer as the page pictures.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { ymd } from '#lib/discover/calendar.ts';
	import { groupDates, type CalGroup } from '#lib/discover/calendar-groups.ts';
	import { DEFAULT_LOOK, type CaptionLook } from '#lib/discover/calendar-captions.ts';
	import { calendarProgress } from '#lib/discover/calendar-progress.svelte.ts';
	import CalListRows from '#lib/discover/CalListRows.svelte';
	import CalTile from '#lib/discover/CalTile.svelte';
	import Entry from '#lib/variants/calendar-entry/Entry.svelte';
	import type { VariantKey } from '#lib/variants/calendar-entry/pick.ts';
	import type { CalendarEntry } from '#lib/core/types.ts';

	const look: CaptionLook = { ...DEFAULT_LOOK, region: 'global' };
	const today = ymd(new Date());
	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const k = $derived<VariantKey | 'now'>(v === 'A' || v === 'B' || v === 'C' || v === 'D' || v === 'E' ? v : 'now');

	let dates = $state<CalendarEntry[] | null>(null);
	onMount(async () => {
		const a = await api.get<{ dates: CalendarEntry[] }>('/calendar?from=2026-12-01&to=2027-02-28');
		dates = a.dates;
		await calendarProgress.load();
	});

	const groups = $derived(dates ? groupDates(dates) : []);
	const of = (name: string, day: string) => groups.find((g) => g.lead.name === name && g.day === day);
	// The list part: the three titles of one coming day, in the order the page draws them.
	const listDay = '2026-12-29';
	const listGroups = $derived(groups.filter((g) => g.day === listDay));
	const listItems = $derived(listGroups.flatMap((g) => g.entries));
	// The single part and the states, each one group of the crafted dates.
	const card = $derived(of('Wonka', '2027-01-12'));
	const states = $derived(
		[
			{ label: 'variants.part.done', g: of('Home Town', '2026-12-31'), place: 'row' },
			{ label: 'variants.part.busy', g: of('Expedition Unknown', '2026-12-30'), place: 'row' },
			{ label: 'variants.part.failed', g: of("It's Florida, Man", '2026-12-30'), place: 'row' },
			{ label: 'variants.part.longName', g: of('Everything Everywhere All at Once', '2027-01-16'), place: 'card' },
			{ label: 'variants.part.notKept', g: of('Below Deck', '2026-12-28'), place: 'row' },
			{ label: 'variants.part.missing', g: of('Below Deck', '2026-12-27'), place: 'row' }
		].filter((s) => s.g) as { label: string; g: CalGroup; place: 'row' | 'card' }[]
	);

	// The part page never writes: the bell and the changed dates are no-ops here.
	const noop = () => {};
</script>

<svelte:head><title>{t('variants.part.entryForms')}</title></svelte:head>

{#if !dates || !card}
	<div class="sk" aria-hidden="true"></div>
{:else}
	<div class="box" data-part>
		<section>
			<p class="lbl">{t('variants.part.inList')}</p>
			{#if k === 'now'}
				<CalListRows days={[{ day: listDay, items: listItems }]} layout={1} {today} {look} follows="mine" noHead onfollow={noop} onchanged={noop} />
			{:else}
				<div class="stack">
					{#each listGroups as g (g.key)}
						<Entry k={k} {g} {today} place="row" {look} mode="mine" onfollow={noop} onchanged={noop} />
					{/each}
				</div>
			{/if}
		</section>

		<section>
			<p class="lbl">{t('variants.part.alone')}</p>
			<div class="alone-outer">
				<div class="alone-inner">
					{#if k === 'now'}
						<CalTile g={card} {today} mode="mine" {look} onfollow={noop} onchanged={noop} />
					{:else}
						<Entry k={k} g={card} {today} place="card" {look} mode="mine" onfollow={noop} onchanged={noop} />
					{/if}
				</div>
			</div>
		</section>

		{#each states as s (s.label)}
			<section>
				<p class="lbl">{t(s.label)}</p>
				{#if s.place === 'card'}
					<div class="alone-outer">
						<div class="alone-inner">
							{#if k === 'now'}
								<CalTile g={s.g} {today} mode="mine" {look} onfollow={noop} onchanged={noop} />
							{:else}
								<Entry k={k} g={s.g} {today} place="card" {look} mode="mine" onfollow={noop} onchanged={noop} />
							{/if}
						</div>
					</div>
				{:else if k === 'now'}
					<CalListRows days={[{ day: s.g.day, items: s.g.entries }]} layout={1} {today} {look} follows="mine" noHead onfollow={noop} onchanged={noop} />
				{:else}
					<div class="stack">
						<Entry k={k} g={s.g} {today} place="row" {look} mode="mine" onfollow={noop} onchanged={noop} />
					</div>
				{/if}
			</section>
		{/each}
	</div>
{/if}

<style>
	/* The box is as wide as a List row on the real page, with the page padding around it. */
	.box { display: flex; flex-direction: column; gap: var(--s-6); max-width: calc(848px + var(--s-4) * 2); padding: var(--s-4); }
	.lbl { color: var(--text-muted); font: var(--t-footnote); margin-block-end: var(--s-2); }
	.stack { display: flex; flex-direction: column; min-width: 0; }
	/* The entry roots are list items; outside a list they would draw a marker. */
	.stack :global(li) { list-style: none; }
	/* The single part stands in a column as wide as a Cards tile on the real page.
	   The outer wrapper is the named container the card words read, as wide as the view. */
	.alone-outer { container: words-outer / inline-size; min-width: 0; }
	.alone-inner { max-width: 204px; min-width: 0; }
	.sk { height: var(--s-16); border-radius: var(--r-panel); }
</style>
