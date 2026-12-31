<!--
	The variant showcase for the history day. ?v=now shows the present day,
	?v=A to ?v=E show one variant. The box with data-part holds the day as
	people meet it: a day with three plays, a day with one play, and under
	them the other states that matter with a small label above each.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { todayDay } from '#lib/mediafiles/month-picker.ts';
	import type { HistoryEntryView } from '#lib/mediafiles/plays.ts';
	import type { HistoryDayProps } from '#lib/variants/history-day/types.ts';
	import Now from '#lib/variants/history-day/Now.svelte';
	import A from '#lib/variants/history-day/A.svelte';
	import B from '#lib/variants/history-day/B.svelte';
	import C from '#lib/variants/history-day/C.svelte';
	import D from '#lib/variants/history-day/D.svelte';
	import E from '#lib/variants/history-day/E.svelte';
	import { mainDay, singleDay, stateDays, posters } from './data.ts';

	const variants = { now: Now, A, B, C, D, E } as const;
	type VariantKey = keyof typeof variants;

	const v = $derived<VariantKey>((page.url.searchParams.get('v') ?? 'now') as VariantKey);
	const Part = $derived(variants[v] ?? Now);

	const today = todayDay();
	const onchanged = () => {};
	const posterOf = (e: HistoryEntryView) => posters[e.tmdb_id] ?? '';
	// The no poster state suppresses the poster, so the placeholder shows.
	const noPoster = () => '';

	const dayProps = (day: string, entries: HistoryEntryView[], art: (e: HistoryEntryView) => string): HistoryDayProps => ({
		day,
		today,
		entries,
		posterOf: art,
		onchanged
	});

	const mainProps = dayProps(mainDay.day, mainDay.entries, posterOf);
	const singleProps = dayProps(singleDay.day, singleDay.entries, posterOf);
	const states = $derived(
		stateDays.map((s) => ({
			key: s.key,
			label: t(`mediafiles.variant.state.${s.key}`),
			props: dayProps(s.day, s.entries, s.key === 'noPoster' ? noPoster : posterOf)
		}))
	);
</script>

<svelte:head><title>{t('mediafiles.variant.partTitle')} · HolyArrs</title></svelte:head>

<div class="page">
	<nav class="picker" aria-label={t('mediafiles.variant.pickLabel')}>
		{#each ['now', 'A', 'B', 'C', 'D', 'E'] as k (k)}
			<a href="?v={k}" class="pick" class:on={v === k} aria-current={v === k ? 'true' : undefined}>{t(`mediafiles.variant.${k}`)}</a>
		{/each}
	</nav>

	<div class="box" data-part>
		<p class="label">{t('mediafiles.variant.listLabel')}</p>
		<Part {...mainProps} />
		<p class="label">{t('mediafiles.variant.singleLabel')}</p>
		<Part {...singleProps} />
		<p class="label states-label">{t('mediafiles.variant.statesLabel')}</p>
		<div class="states">
			{#each states as s (s.key)}
				<div class="state">
					<p class="state-label">{s.label}</p>
					<Part {...s.props} />
				</div>
			{/each}
		</div>
	</div>
</div>

<style>
	.page {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	.picker {
		display: flex;
		gap: var(--s-2);
		flex-wrap: wrap;
	}
	.pick {
		display: inline-flex;
		align-items: center;
		min-block-size: var(--tap);
		padding: 0 var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-pill);
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-decoration: none;
	}
	.pick.on {
		background: var(--text);
		color: var(--bg);
		border-color: var(--text);
	}
	.box {
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	/* On desktop the box is as wide as the list of days on the real page. */
	@media (min-width: 768px) {
		.box {
			inline-size: 700px;
		}
	}
	.label {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: var(--t-title3-track);
	}
	.states-label {
		margin-block-start: var(--s-2);
	}
	.states {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--s-4);
	}
	.state {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-inline-size: 0;
	}
	.state-label {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
	}
</style>
