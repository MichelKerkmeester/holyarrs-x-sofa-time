<!--
	The month grid every form of the date sheet shares. The heading opens the
	month and year choice, the chevrons move one month, and a day press chooses
	it. The chosen day is filled, today is ringed and days after today are off.
	The week runs Monday to Sunday. No panel chrome of its own: each form wraps
	the grid the way it wants.
-->
<script lang="ts">
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { daysInMonth, monthOf, shiftMonth, todayDay } from '#lib/mediafiles/month-picker.ts';
	import type { Snippet } from 'svelte';

	let {
		month,
		value = '',
		min,
		max = todayDay(),
		onpick,
		onheading,
		onmonth,
		sub,
		headless = false
	}: {
		month: string;
		value?: string;
		min: string;
		max?: string;
		onpick: (day: string) => void;
		onheading: () => void;
		onmonth: (month: string) => void;
		sub?: Snippet;
		/** No heading row of its own, for a form that labels the month itself. */
		headless?: boolean;
	} = $props();

	const locale = $derived(appLocale());
	const year = $derived(Number(month.slice(0, 4)));
	const mon = $derived(Number(month.slice(5, 7)));
	const heading = $derived(
		new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, mon - 1, 1)))
	);
	// Weekday names from Monday to Sunday, taken from one reference week.
	const weekdays = $derived(
		Array.from({ length: 7 }, (_, i) =>
			new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 10, 30 + i)))
		)
	);
	// Monday-first offset of the first day of the month.
	const lead = $derived((new Date(Date.UTC(year, mon - 1, 1)).getUTCDay() + 6) % 7);
	const days = $derived(Array.from({ length: daysInMonth(month) }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`));
	const today = todayDay();

	const full = (day: string) =>
		new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
			new Date(`${day}T00:00:00Z`)
		);

	function move(delta: number) {
		const next = shiftMonth(month, delta);
		if (next < monthOf(min) || next > monthOf(max)) return;
		onmonth(next);
	}
</script>

<div class="grid" role="grid" aria-label={heading}>
	{#if !headless}
		<div class="head">
			<button type="button" class="heading" onclick={onheading} aria-label={t('mediafiles.date.chooseMonth', { month: heading })}>
				{heading}
				<Icon name="chevronDown" size={16} />
			</button>
			<span class="nav">
				<IconButton icon="chevronLeft" label={t('mediafiles.date.previousMonth')} variant="plain" size="sm" tooltip={false} onclick={() => move(-1)} disabled={shiftMonth(month, -1) < monthOf(min)} />
				<IconButton icon="chevronRight" label={t('mediafiles.date.nextMonth')} variant="plain" size="sm" tooltip={false} onclick={() => move(1)} disabled={shiftMonth(month, 1) > monthOf(max)} />
			</span>
		</div>
		{#if sub}<div class="sub">{@render sub()}</div>{/if}
	{/if}
	<div class="week" role="row">
		{#each weekdays as w, i (i)}<span role="columnheader">{w}</span>{/each}
	</div>
	<div class="days">
		{#each Array(lead) as _, i (i)}<span class="pad"></span>{/each}
		{#each days as day (day)}
			<button
				type="button"
				class="day"
				class:chosen={value === day}
				class:today={day === today}
				aria-pressed={value === day}
				aria-current={day === today ? 'date' : undefined}
				aria-label={full(day)}
				data-day={day}
				disabled={day < min || day > max}
				onclick={() => onpick(day)}
			>
				{Number(day.slice(8, 10))}
			</button>
		{/each}
	</div>
</div>

<style>
	.grid {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-2);
	}
	.heading {
		display: inline-flex;
		align-items: center;
		gap: var(--s-1);
		border: 0;
		background: none;
		color: var(--text);
		font: var(--t-headline);
		font-weight: 700;
		cursor: pointer;
		padding: var(--s-1) var(--s-1);
		border-radius: var(--r-sm);
	}
	.nav {
		display: inline-flex;
		gap: var(--s-1);
	}
	/* Chevrons point to the side the month moves to, also in right-to-left. */
	:global([dir='rtl']) .nav :global(svg) {
		transform: scaleX(-1);
	}
	.sub {
		padding: 0 var(--s-1);
	}
	.week,
	.days {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: var(--s-1);
	}
	.week span {
		text-align: center;
		color: var(--text-muted);
		font: var(--t-footnote);
		padding: var(--s-1) 0;
	}
	.day {
		display: grid;
		place-items: center;
		/* No aspect-ratio here: with the tap minimum below it would force every
		   column at least as wide as it is tall and overflow a narrow sheet. */
		min-block-size: var(--s-10);
		border: 0;
		border-radius: var(--r-pill);
		background: none;
		color: var(--text);
		font: var(--t-callout);
		cursor: pointer;
	}
	.day:hover:not(:disabled):not(.chosen) {
		background: var(--surface-3);
	}
	.day.chosen {
		background: var(--accent-fill);
		color: var(--text-on-red);
		font-weight: 700;
	}
	.day.today:not(.chosen) {
		box-shadow: inset 0 0 0 1.5px var(--text-muted);
	}
	.day:disabled {
		color: var(--text-faint);
		opacity: 0.5;
		cursor: default;
	}
	.day:focus-visible,
	.heading:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	@media (pointer: coarse) {
		.day {
			min-block-size: var(--tap);
		}
	}
</style>
