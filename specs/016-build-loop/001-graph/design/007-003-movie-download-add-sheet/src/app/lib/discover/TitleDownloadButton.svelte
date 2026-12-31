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
		onreload
	}: {
		owned: TitleView;
		manage: boolean;
		neverAdd: boolean;
		ownState: { kind: 'have' | 'downloading' | 'failed' | 'missing'; label: string; guarded?: boolean };
		getMissing: boolean;
		onclick: () => void;
		onreload: () => void;
	} = $props();

	// The missing seasons, also while another season is already downloading.
	const missing = $derived(missingSeasons(owned.show?.seasons));
	const word = $derived(downloadSeasonsWord(missing));
	// Download names the seasons for a manager, unless the title is never-add
	// or a search failed; every other state keeps today's words and click.
	const download = $derived(manage && !neverAdd && ownState.kind !== 'failed' && missing.length > 0);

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
	<ActionButton icon="download" pill label={word} caption={word} class="title-download" {busy} onclick={run} data-testid="hero-library" />
{:else}
	<ActionButton
		icon={getMissing ? 'search' : ownState.kind === 'have' ? 'check' : ownState.kind === 'failed' ? 'refresh' : ownState.kind === 'downloading' ? 'download' : 'search'}
		label={ownState.label}
		caption={getMissing ? t('discover.titlePage.getMissing') : ownState.kind === 'failed' && manage ? t('discover.titlePage.retry') : ownState.kind === 'missing' && manage && !ownState.guarded ? t('discover.titlePage.searchNow') : ownState.label}
		primary={ownState.kind !== 'have' || getMissing}
		{onclick}
		data-testid="hero-library"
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
</style>
