<script lang="ts">
	// The five forms of the calendar details, one at a time (?v=now or ?v=A to E).
	// The box shows the component as people meet it: the status and action line in
	// three real List rows with different titles, the details sheet once drawn
	// inline, and under them the other states that matter, each with a small label.
	// The rows are the real parts of the app; the address also carries
	// ?variant= so they draw the chosen form inside their own shell. 'now' draws the
	// present components with the same data. The dates come from the same crafted
	// answer as the page pictures.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { ymd } from '#lib/discover/calendar.ts';
	import { groupDates, type CalGroup } from '#lib/discover/calendar-groups.ts';
	import { DEFAULT_LOOK, type CaptionLook } from '#lib/discover/calendar-captions.ts';
	import { calendarProgress } from '#lib/discover/calendar-progress.svelte.ts';
	import CalListRows from '#lib/discover/CalListRows.svelte';
	import CalWindow from '#lib/discover/CalWindow.svelte';
	import Details from '#lib/variants/calendar-details/Details.svelte';
	import type { VariantKey } from '#lib/variants/calendar-details/pick.ts';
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
	// The list part: three rows with different titles and statuses, in the order the page would draw them.
	const listDays = $derived.by(() => {
		const bd = of('Below Deck', '2026-12-28');
		const hostiles = of('Hostiles', '2026-12-20');
		const exp = of('Expedition Unknown', '2026-12-30');
		if (!bd || !hostiles || !exp) return [];
		return [
			{ day: bd.day, items: [...bd.entries] },
			{ day: hostiles.day, items: [...hostiles.entries] },
			{ day: exp.day, items: [...exp.entries] }
		];
	});
	// The sheet part and the states, each one group of the crafted dates.
	const sheetGroup = $derived(of('Below Deck', '2026-12-28'));
	const states = $derived(
		[
			{ label: 'variants.part.done', g: of('Home Town', '2026-12-31'), face: 'line' },
			{ label: 'variants.part.failed', g: of("It's Florida, Man", '2026-12-30'), face: 'line' },
			{ label: 'variants.part.waiting', g: of('Wednesday', '2026-12-29'), face: 'line' },
			{ label: 'variants.part.longName', g: of('Everything Everywhere All at Once', '2027-01-16'), face: 'line' },
			{ label: 'variants.part.album', g: of('Coldplay', '2027-01-07'), face: 'sheet' },
			{ label: 'variants.part.movie', g: of("Don't Look Up", '2026-12-28'), face: 'sheet' }
		].filter((s) => s.g) as { label: string; g: CalGroup; face: 'line' | 'sheet' }[]
	);

	// The part page never writes: the bell and the changed dates are no-ops here.
	const noop = () => {};
</script>

<svelte:head><title>{t('variants.part.forms')}</title></svelte:head>

{#if !dates || !sheetGroup || !listDays.length}
	<div class="sk" aria-hidden="true"></div>
{:else}
	<div class="box" data-part>
		<section>
			<p class="lbl">{t('variants.part.inList')}</p>
			<CalListRows days={listDays} layout={1} {today} {look} follows="mine" onfollow={noop} onchanged={noop} />
		</section>

		<section>
			<p class="lbl">{t('variants.part.details')}</p>
			{#if k === 'now'}
				<CalWindow g={sheetGroup} {today} {look} open={true} inline />
			{:else}
				<Details k={k} face="sheet" inline g={sheetGroup} {today} {look} />
			{/if}
		</section>

		{#each states as s (s.label)}
			<section>
				<p class="lbl">{t(s.label)}</p>
				{#if s.face === 'sheet'}
					{#if k === 'now'}
						<CalWindow g={s.g} {today} {look} open={true} inline />
					{:else}
						<Details k={k} face="sheet" inline g={s.g} {today} {look} />
					{/if}
				{:else}
					<CalListRows days={[{ day: s.g.day, items: s.g.entries }]} layout={1} {today} {look} follows="mine" onfollow={noop} onchanged={noop} />
				{/if}
			</section>
		{/each}
	</div>
{/if}

<style>
	/* The box is as wide as a List row on the real page, with the page padding around it. */
	.box { display: flex; flex-direction: column; gap: var(--s-6); max-width: calc(1020px + var(--s-4) * 2); padding: var(--s-4); }
	.lbl { color: var(--text-muted); font: var(--t-footnote); margin-block-end: var(--s-2); }
	.sk { height: var(--s-16); border-radius: var(--r-panel); }
</style>
