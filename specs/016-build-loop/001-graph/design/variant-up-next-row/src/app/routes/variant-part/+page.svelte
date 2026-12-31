<script lang="ts">
	// The variant part page: one form of the Up next row alone, picked with
	// ?v=now or ?v=A to ?v=E. The box holds the row as a list of three shows,
	// then the states that matter, each with a small label. The shows come
	// from GET /api/v1/my/up-next, which the states file answers with the same
	// data the Watch page pictures use, so every picture agrees.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import UpNextRow from '#lib/mediafiles/UpNextRow.svelte';
	import A from '#lib/variants/up-next-row/A.svelte';
	import B from '#lib/variants/up-next-row/B.svelte';
	import C from '#lib/variants/up-next-row/C.svelte';
	import D from '#lib/variants/up-next-row/D.svelte';
	import E from '#lib/variants/up-next-row/E.svelte';
	import type { UpNextAnswer, UpNextShow } from '#lib/mediafiles/watch-view.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const forms: Record<string, typeof UpNextRow> = { now: UpNextRow, A, B, C, D, E };
	const Form = $derived(forms[v] ?? UpNextRow);
	// Card forms draw their own edge, so the list wrapper steps off for them.
	const isCard = $derived(v === 'A' || v === 'B');

	let shows = $state<UpNextShow[]>([]);
	let loading = $state(true);

	onMount(async () => {
		try {
			const a = await api.get<UpNextAnswer>('/my/up-next');
			shows = a.shows.slice(0, 3);
		} catch {
			shows = [];
		} finally {
			loading = false;
		}
	});

	// The states below the list derive from the first shows, so the facts agree.
	const longName = $derived<UpNextShow | null>(
		shows[0] ? { ...shows[0], title_id: 30, name: 'The Incredibly Long Title of a Show That Keeps Going and Going', next: { ...shows[0].next, state: 'in_library' } } : null
	);
	const again = $derived<UpNextShow | null>(
		shows[2] ? { ...shows[2], title_id: 31, again: true, next: { ...shows[2].next, state: 'in_library' } } : null
	);
	const member = $derived<UpNextShow | null>(
		shows[0] ? { ...shows[0], title_id: 32, next: { ...shows[0].next, state: 'wanted' } } : null
	);
	const busyTick = $derived<UpNextShow | null>(
		shows[1] ? { ...shows[1], title_id: 33, pending: true } : null
	);

	const noop = () => {};
</script>

<div class="page">
	{#if loading}
		<p class="loading">{t('watch.variant.state.busy')}</p>
	{:else if shows.length === 0}
		<p class="loading">{t('watch.emptyTitle')}</p>
	{:else}
		<div class="box" data-part>
			<div class="list" class:cards={isCard}>
				{#each shows as show (show.title_id)}
					<Form {show} canDownload={true} ondownload={noop} ontick={noop} ondrop={noop} />
				{/each}
			</div>
		</div>

		<div class="states">
			{#if longName}
				<div class="state">
					<p class="label">{t('watch.variant.state.longName')}</p>
					<div class="list" class:cards={isCard}>
						<Form show={longName} canDownload={true} ondownload={noop} ontick={noop} ondrop={noop} />
					</div>
				</div>
			{/if}
			{#if again}
				<div class="state">
					<p class="label">{t('watch.variant.state.again')}</p>
					<div class="list" class:cards={isCard}>
						<Form show={again} canDownload={true} ondownload={noop} ontick={noop} ondrop={noop} />
					</div>
				</div>
			{/if}
			{#if member}
				<div class="state">
					<p class="label">{t('watch.variant.state.member')}</p>
					<div class="list" class:cards={isCard}>
						<Form show={member} canDownload={false} ontick={noop} ondrop={noop} />
					</div>
				</div>
			{/if}
			{#if busyTick}
				<div class="state">
					<p class="label">{t('watch.variant.state.busy')}</p>
					<div class="list" class:cards={isCard}>
						<Form show={busyTick} canDownload={true} ondownload={noop} ontick={noop} ondrop={noop} pending={true} />
					</div>
				</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		padding: var(--s-4);
		max-width: calc(var(--s-16) * 10 + var(--s-10));
		margin-inline: auto;
	}
	.box {
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--bg);
	}
	.list {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		overflow: hidden;
	}
	.list.cards {
		border: 0;
		background: none;
		overflow: visible;
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.states { display: flex; flex-direction: column; gap: var(--s-5); }
	.state { display: flex; flex-direction: column; gap: var(--s-2); }
	.label { color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; }
	.loading { color: var(--text-muted); font: var(--t-body); padding: var(--s-6); text-align: center; }
</style>
