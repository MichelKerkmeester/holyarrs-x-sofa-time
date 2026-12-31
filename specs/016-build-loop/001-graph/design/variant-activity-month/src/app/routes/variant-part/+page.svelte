<script lang="ts">
	// The part page of the month grid forms. ?v=now shows the present grid,
	// ?v=A to ?v=E shows one variant alone in one box, with its other states
	// under it. The box stands in the same column as the month card of the real
	// page, so on desktop it is as wide as the place of the component there.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import DayPlays from '#lib/mediaservers/DayPlays.svelte';
	import Slot from '#lib/variants/activity-month/Slot.svelte';
	import { browserTimeZone, shiftMonth, currentMonth, monthLabel, type MonthAnswer } from '#lib/mediaservers/month.svelte.ts';

	const LETTERS = ['A', 'B', 'C', 'D', 'E'];
	const asked = $derived(page.url.searchParams.get('v') ?? 'now');
	const variant = $derived(LETTERS.includes(asked) ? asked : null);

	const tz = browserTimeZone();
	const MAIN = '2026-12';
	// The other states that matter, each with the month that draws it.
	const STATES = [
		{ key: 'past', month: '2026-11', label: 'mediaservers.month.variant.pastMonth' },
		{ key: 'empty', month: '2025-12', label: 'mediaservers.month.variant.emptyMonth' },
		{ key: 'busy', month: '2026-10', label: 'mediaservers.month.variant.busyMonth' },
		{ key: 'short', month: '2026-02', label: 'mediaservers.month.variant.shortMonth' }
	];

	let mainMonth = $state(MAIN);
	let answers = $state<Record<string, MonthAnswer | null>>({});
	let dayDate = $state<string | null>(null);
	let dayPlays = $state(0);
	let dayMonth = $state(MAIN);

	async function load(m: string): Promise<void> {
		try {
			answers[m] = await api.get<MonthAnswer>(`/my/month?month=${m}&tz=${encodeURIComponent(tz)}`);
		} catch {
			answers[m] = null;
		}
	}

	onMount(() => {
		void load(mainMonth);
		for (const s of STATES) void load(s.month);
	});

	function openDay(date: string, m: string) {
		dayPlays = answers[m]?.days.find((d) => d.date === date)?.plays ?? 0;
		dayMonth = m;
		dayDate = date;
	}

	function shift(delta: number) {
		const next = shiftMonth(mainMonth, delta);
		if (next > currentMonth()) return;
		mainMonth = next;
		void load(next);
	}

	const main = $derived(answers[mainMonth] ?? null);
	const dayAnswer = $derived(answers[dayMonth] ?? null);
</script>

<div class="place">
	<div class="part" data-part>
		<p class="label">{variant ? t('mediaservers.month.variant.letter', { v: variant }) : t('mediaservers.month.variant.now')}</p>
		<div class="box">
			<div class="card-head">
				<h2 class="month-name">{monthLabel(mainMonth)}</h2>
				<span class="arrows">
					<IconButton icon="chevronLeft" label={t('mediaservers.month.previous')} onclick={() => shift(-1)} />
					<IconButton icon="chevronRight" label={t('mediaservers.month.next')} disabled={mainMonth >= currentMonth()} onclick={() => shift(1)} />
				</span>
			</div>
			{#if main}
				<Slot {variant} month={mainMonth} days={main.days} onday={(date) => openDay(date, mainMonth)} onmonth={shift} />
			{/if}
		</div>
		{#each STATES as s (s.key)}
			<p class="label">{t(s.label)}</p>
			<div class="box">
				{#if answers[s.month]}
					<Slot {variant} month={s.month} days={answers[s.month].days} onday={(date) => openDay(date, s.month)} />
				{/if}
			</div>
		{/each}
	</div>
	<div class="side" aria-hidden="true"></div>
</div>

<DayPlays
	date={dayDate}
	plays={dayPlays}
	monthSource={dayAnswer?.source ?? 'plays'}
	historyEnabled={dayAnswer?.history_enabled ?? true}
	exactDays={dayAnswer?.exact_days ?? true}
	{tz}
	onclose={() => (dayDate = null)}
	onstale={() => void load(dayMonth)}
/>

<style>
	.place {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--s-4);
	}
	@media (min-width: 768px) {
		/* The same columns as the real page, so the box keeps the width of the
		   month card there. The second column stays empty. */
		.place {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			align-items: start;
		}
	}
	.part {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		padding: var(--s-4);
	}
	.label {
		font: var(--t-footnote);
		color: var(--text-muted);
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
	}
	.box {
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.card-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		margin-bottom: var(--s-3);
	}
	.month-name {
		font: var(--t-title3);
	}
	.arrows {
		display: inline-flex;
		gap: var(--s-1);
	}
</style>
