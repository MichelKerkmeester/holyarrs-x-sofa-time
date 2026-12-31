<script lang="ts">
	// The earlier months of the shown month, as lines under the panel numbers:
	// the two calendar months before it when the wrapped answer has them, then
	// the total of its year. Nothing is drawn while the wrapped read runs or failed.
	import { appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { shiftMonth } from './month.svelte.ts';
	import { wrappedState, wrappedCounts } from './wrapped.svelte.ts';

	let { month }: { month: string } = $props();

	// A bare month name for a line: 'November', without its year.
	const monthName = (m: string): string => {
		const [y, mo] = m.split('-').map(Number);
		return new Intl.DateTimeFormat(appLocale(), { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, mo - 1, 1)));
	};

	const lines = $derived.by(() => {
		const data = wrappedState.answer;
		if (!data) return [];
		const out: { key: string; name: string; counts: string }[] = [];
		for (const m of [shiftMonth(month, -1), shiftMonth(month, -2)]) {
			const hit = data.months.find((x) => x.month === m);
			if (hit) out.push({ key: m, name: monthName(m), counts: wrappedCounts(hit.episodes, hit.movies) });
		}
		const year = data.years.find((x) => x.year === Number(month.slice(0, 4)));
		if (year) out.push({ key: `year-${year.year}`, name: String(year.year), counts: wrappedCounts(year.episodes, year.movies) });
		return out;
	});
</script>

{#if lines.length}
	<div class="earlier">
		{#each lines as line (line.key)}
			<div class="line">
				<span class="name muted">{line.name}</span>
				<span class="counts">{line.counts}</span>
			</div>
		{/each}
	</div>
{/if}

<style>
	.earlier {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		margin-top: var(--s-4);
		padding-top: var(--s-3);
		border-top: 1px solid var(--line);
	}
	.line {
		display: flex;
		justify-content: space-between;
		gap: var(--s-3);
		font: var(--t-footnote);
	}
	.counts {
		text-align: end;
	}
</style>
