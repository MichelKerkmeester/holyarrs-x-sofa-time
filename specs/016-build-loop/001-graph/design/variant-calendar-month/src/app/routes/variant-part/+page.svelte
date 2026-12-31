<script lang="ts">
	// The five forms of the calendar month, one at a time (?v=now or ?v=A to E), each
	// where people meet it: the month grid of the real Month view, and under it the
	// other states that matter, each with a small label. The box is as wide as the
	// grid's place on the real page. 'now' draws the present grid with the same data.
	// The dates come from the same crafted answer as the page pictures.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { ymd } from '#lib/discover/calendar.ts';
	import { calendarProgress } from '#lib/discover/calendar-progress.svelte.ts';
	import CalMonth from '#lib/discover/CalMonth.svelte';
	import A from '#lib/variants/calendar-month/A.svelte';
	import B from '#lib/variants/calendar-month/B.svelte';
	import C from '#lib/variants/calendar-month/C.svelte';
	import D from '#lib/variants/calendar-month/D.svelte';
	import E from '#lib/variants/calendar-month/E.svelte';
	import type { VariantKey } from '#lib/variants/calendar-month/pick.ts';
	import type { CalendarEntry } from '#lib/core/types.ts';

	const today = ymd(new Date());
	const locale = appLocale();
	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const k = $derived<VariantKey | 'now'>(v === 'A' || v === 'B' || v === 'C' || v === 'D' || v === 'E' ? v : 'now');

	let dates = $state<CalendarEntry[] | null>(null);
	onMount(async () => {
		const a = await api.get<{ dates: CalendarEntry[] }>('/calendar?from=2026-11-01&to=2027-03-31');
		dates = a.dates;
		await calendarProgress.load();
	});

	const all = $derived(dates ?? []);
	const monthName = (y: number, m: number) => new Date(y, m, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' });

	// The part page never writes: the picks are no-ops here.
	const noop = () => {};
</script>

{#snippet grid(y: number, m: number, busy = false)}
	{#if k === 'now'}
		<CalMonth entries={all} year={y} month={m} {today} {busy} onpick={noop} onday={noop} />
	{:else if k === 'A'}
		<A entries={all} year={y} month={m} {today} {busy} onpick={noop} onday={noop} />
	{:else if k === 'B'}
		<B entries={all} year={y} month={m} {today} {busy} onpick={noop} onday={noop} />
	{:else if k === 'C'}
		<C entries={all} year={y} month={m} {today} {busy} onpick={noop} onday={noop} />
	{:else if k === 'D'}
		<D entries={all} year={y} month={m} {today} {busy} onpick={noop} onday={noop} />
	{:else}
		<E entries={all} year={y} month={m} {today} {busy} onpick={noop} onday={noop} />
	{/if}
{/snippet}

<svelte:head><title>{t('variants.part.monthForms')}</title></svelte:head>

{#if !dates}
	<div class="sk" aria-hidden="true"></div>
{:else}
	<div class="box" data-part>
		<section>
			<p class="lbl">{t('variants.thisMonth')} · {monthName(2026, 11)}</p>
			{@render grid(2026, 11)}
		</section>
		<section>
			<p class="lbl">{t('variants.nextMonth')} · {monthName(2027, 0)}</p>
			{@render grid(2027, 0)}
		</section>
		<section>
			<p class="lbl">{t('variants.emptyMonth')} · {monthName(2027, 1)}</p>
			{@render grid(2027, 1)}
		</section>
		<section>
			<p class="lbl">{t('variants.busy')} · {monthName(2026, 11)}</p>
			{@render grid(2026, 11, true)}
		</section>
	</div>
{/if}

<style>
	/* The box is as wide as the grid's place on the real Month view, with the page padding around it. */
	.box { display: flex; flex-direction: column; gap: var(--s-6); max-width: calc(720px + var(--s-4) * 2); padding: var(--s-4); }
	.lbl { color: var(--text-muted); font: var(--t-footnote); margin-block-end: var(--s-2); }
	.sk { height: var(--s-16); border-radius: var(--r-panel); }
</style>
