<script lang="ts">
	// The own scores, newest rated first, in a sheet over the still list.
	// A row opens the score sheet on its own season. Closing after a change refreshes the still list.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import { message } from '#lib/core/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import PageLoader from '#lib/ui/PageLoader.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import RatingSheet from './RatingSheet.svelte';
	import { loadHistory, type HistoryRow, type RatingKind } from './ratings.ts';
	import { ratings } from './ratings.svelte.ts';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	let rows = $state<HistoryRow[]>([]);
	let total = $state(0);
	let loading = $state(false);
	let error = $state('');
	let moreBusy = $state(false);
	let changed = $state(false);
	let sheetRow = $state<HistoryRow | null>(null);
	let sheetOpen = $state(false);

	// Each open reads the first page again.
	$effect(() => {
		if (!open) return;
		void read();
	});

	async function read() {
		loading = true;
		error = '';
		try {
			const r = await loadHistory(20);
			rows = r.ratings;
			total = r.total;
		} catch (e) {
			error = message(e);
		} finally {
			loading = false;
		}
	}

	async function more() {
		if (moreBusy) return;
		moreBusy = true;
		try {
			const r = await loadHistory(20, rows.length);
			rows = [...rows, ...r.ratings];
			total = r.total;
		} catch (e) {
			error = message(e);
		} finally {
			moreBusy = false;
		}
	}

	// A season row carries its season number beside the show name.
	const nameOf = (r: HistoryRow) => (r.season > 0 ? t('requests.ratings.stillSeasonName', { name: r.name, n: r.season }) : r.name);
	const kindOf = (r: HistoryRow): RatingKind => (r.kind === 'show' ? 'show' : 'movie');

	// A changed score refreshes the still list when the history closes.
	function closed() {
		if (!changed) return;
		changed = false;
		void ratings.refreshStill();
	}
</script>

<Sheet bind:open title={t('requests.ratings.history')} size="lg" onclose={closed}>
	{#if loading && rows.length === 0}
		<PageLoader loading={true} immediate label={t('requests.ratings.history')} />
	{:else if error && rows.length === 0}
		<LoadError hasData={false} message={t('requests.ratings.historyError')} onretry={() => void read()} busy={loading} />
	{:else if rows.length === 0}
		<EmptyState icon="heart" title={t('requests.ratings.historyEmptyTitle')} text={t('requests.ratings.historyEmptyBody')} />
	{:else}
		<ul class="hrows">
			{#each rows as r (`${r.kind}:${r.tmdb_id}:${r.season}`)}
				<li>
					<button type="button" class="hrow" onclick={() => { sheetRow = r; sheetOpen = true; }}>
						<span class="art"><Poster src={r.poster} name={r.name} /></span>
						<span class="text">
							<span class="nm">{nameOf(r)}</span>
							<span class="line">{t('requests.ratings.historyLine', { score: r.score, date: date(r.created_at) })}</span>
							{#if !r.on_server}<span class="off">{t('requests.ratings.notOnServer')}</span>{/if}
						</span>
					</button>
				</li>
			{/each}
		</ul>
		{#if rows.length < total}
			<div class="more">
				<Button variant="secondary" onclick={() => void more()} busy={moreBusy}>{t('requests.ratings.historyMore')}</Button>
			</div>
		{/if}
	{/if}
</Sheet>

{#if sheetRow}
	<RatingSheet bind:open={sheetOpen} kind={kindOf(sheetRow)} tmdb={sheetRow.tmdb_id} season={sheetRow.season} onchanged={() => (changed = true)} />
{/if}

<style>
	.hrows { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--s-2); }
	.hrow {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		padding: var(--s-2);
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.hrow:hover { border-color: var(--accent); }
	.art { width: var(--s-12); flex: none; }
	.text { display: grid; gap: var(--s-1); min-width: 0; }
	.nm { font: 600 15px/1.3 var(--font-ui); overflow-wrap: anywhere; }
	.line { color: var(--text-muted); font: var(--t-footnote); }
	.off { color: var(--text-muted); font: var(--t-footnote); }
	.more { display: flex; justify-content: center; margin-top: var(--s-3); }
</style>
