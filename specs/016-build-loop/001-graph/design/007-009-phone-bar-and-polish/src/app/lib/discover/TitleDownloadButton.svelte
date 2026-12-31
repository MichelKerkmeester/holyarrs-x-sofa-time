<script lang="ts">
	// The first button of an owned show: Download naming the missing seasons,
	// or today's state button when no season is missing.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api, message } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import ActionButton from '#lib/ui/ActionButton.svelte';
	import { missingSeasons, downloadSeasonsWord } from './title-download-words.ts';
	import type { TitleView } from '#lib/core/types.ts';

	let {
		owned,
		manage,
		neverAdd,
		ownState,
		getMissing,
		onclick,
		onreload,
		percent = null,
		testid = 'hero-library'
	}: {
		owned: TitleView;
		manage: boolean;
		neverAdd: boolean;
		ownState: { kind: 'have' | 'downloading' | 'failed' | 'missing'; label: string; guarded?: boolean };
		getMissing: boolean;
		onclick: () => void;
		onreload: () => void;
		percent?: number | null;
		testid?: string;
	} = $props();

	// The missing seasons, also while another season is already downloading.
	const missing = $derived(missingSeasons(owned.show?.seasons));
	const word = $derived(downloadSeasonsWord(missing));
	// Download names the seasons for a manager, unless the title is never-add
	// or a search failed; every other state keeps today's words and click.
	const download = $derived(manage && !neverAdd && ownState.kind !== 'failed' && missing.length > 0);
	// With no season left to download, the same read gives the fill and then
	// the finished word. A season still missing keeps its Download label.
	const downloading = $derived(ownState.kind === 'downloading' && missing.length === 0 && percent !== null);
	const onServer = $derived(ownState.kind === 'have' && missing.length === 0 && !getMissing);
	const stateLabel = $derived(onServer ? t('discover.titlePage.onServer') : ownState.label);
	const percentWord = $derived(t('discover.titleOwned.downloadingPercent', { percent: percent ?? 0 }));

	let busy = $state(false);
	// One season at a time, in ascending order: keep it up to date, then search
	// it. A failed call stops the run and names that season.
	async function run() {
		if (busy) return;
		busy = true;
		let current = missing[0];
		try {
			for (const n of missing) {
				current = n;
				await api.put(`/titles/${owned.id}/seasons/${n}`, { keep_up_to_date: true });
				await api.post(`/titles/${owned.id}/search`, { season: n });
			}
			onreload();
		} catch (e) {
			toasts.push(t('discover.titleDownload.failedSeason', { n: current }), 'fail', { body: message(e) });
		} finally {
			busy = false;
		}
	}
</script>

{#if download}
	<ActionButton icon="download" pill label={word} caption={word} class="title-download" {busy} onclick={run} data-testid={testid} />
{:else if downloading}
	<ActionButton icon="download" pill label={percentWord} caption={percentWord} class="title-download dl-progress" style="--p: {percent ?? 0}%" {onclick} data-testid={testid} />
{:else}
	<ActionButton
		icon={getMissing ? 'search' : ownState.kind === 'have' ? 'check' : ownState.kind === 'failed' ? 'refresh' : ownState.kind === 'downloading' ? 'download' : 'search'}
		label={stateLabel}
		caption={getMissing ? t('discover.titlePage.getMissing') : ownState.kind === 'failed' && manage ? t('discover.titlePage.retry') : ownState.kind === 'missing' && manage && !ownState.guarded ? t('discover.titlePage.searchNow') : stateLabel}
		primary={ownState.kind !== 'have' || getMissing}
		pill={onServer}
		{onclick}
		data-testid={testid}
	/>
{/if}

<style>
	/* The one filled button of the row: the accent, as the pictures show. */
	:global(button.ui-act.title-download, a.ui-act.title-download) {
		background: var(--accent-fill);
		border-color: var(--accent-fill);
		color: var(--text-on-red);
		-webkit-backdrop-filter: none;
		backdrop-filter: none;
	}
	:global(button.ui-act.title-download:hover, a.ui-act.title-download:hover) {
		background: var(--accent-fill-hover);
		border-color: var(--accent-fill-hover);
	}
	/* The fill grows from the start side, so it mirrors in right-to-left. */
	:global(button.ui-act.title-download.dl-progress) {
		background: linear-gradient(to right, var(--accent-fill-hover) var(--p, 0%), var(--accent-fill) var(--p, 0%));
	}
	:global(a.ui-act.title-download.dl-progress) {
		background: linear-gradient(to right, var(--accent-fill-hover) var(--p, 0%), var(--accent-fill) var(--p, 0%));
	}
	:global([dir='rtl']) :global(button.ui-act.title-download.dl-progress) {
		background: linear-gradient(to left, var(--accent-fill-hover) var(--p, 0%), var(--accent-fill) var(--p, 0%));
	}
	:global([dir='rtl']) :global(a.ui-act.title-download.dl-progress) {
		background: linear-gradient(to left, var(--accent-fill-hover) var(--p, 0%), var(--accent-fill) var(--p, 0%));
	}
</style>
