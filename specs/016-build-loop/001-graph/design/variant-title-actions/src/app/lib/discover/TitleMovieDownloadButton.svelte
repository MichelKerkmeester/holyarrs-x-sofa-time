<script lang="ts" module>
	// The state of the movie button, from the owned record and the movie's dates.
	export type MovieButtonState = 'download' | 'downloadWhenReleased' | 'looking' | 'downloading' | 'onServer' | 'other';

	export function movieButtonState(input: {
		owned: boolean;
		ownState?: { kind: 'have' | 'downloading' | 'failed' | 'missing'; gone?: boolean };
		movie?: { digital_date?: string | null; physical_date?: string | null } | null;
		now: number;
	}): MovieButtonState {
		if (!input.owned) return movieDownloadKey(input.movie ?? null, input.now);
		const kind = input.ownState?.kind;
		if (kind === 'have') return 'onServer';
		if (kind === 'downloading') return 'downloading';
		// Looking for a release is only true while no file is gone: a failed,
		// gone or hands-off copy keeps its own words.
		if (kind === 'missing' && !input.ownState?.gone) return 'looking';
		return 'other';
	}
</script>

<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ActionButton from '#lib/ui/ActionButton.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { saveHref } from '#lib/mediafiles/index.ts';
	import { movieDownloadKey } from './title-download-words.ts';
	import type { LookupMovie, TitleView } from '#lib/core/types.ts';

	// One labelled button for a movie: Download or Download when released
	// outside the Library, and On server, Downloading, Looking for a release
	// or the owned state's own words inside it. Save to device rides along on
	// On server, built only through saveHref.
	let {
		owned = null,
		manage,
		neverAdd = false,
		ownState = null,
		ownFile = null,
		movie = null,
		now,
		progress = 0,
		onclick,
		onadd,
		testSuffix = ''
	}: {
		owned?: TitleView | null;
		manage: boolean;
		neverAdd?: boolean;
		ownState?: { kind: 'have' | 'downloading' | 'failed' | 'missing'; label: string; reason?: string; gone?: boolean; guarded?: boolean } | null;
		ownFile?: { file?: { ID?: number } | null } | null;
		movie?: LookupMovie | null;
		now: number;
		/** The download's progress, 0 to 1, for the fill of the Downloading button. */
		progress?: number;
		onclick?: () => void;
		/** The press outside the Library: the gate the add must send, if one is forced. */
		onadd?: (gate?: string) => void;
		/** The bar copy keeps its own test ids. */
		testSuffix?: string;
	} = $props();

	const buttonState = $derived(movieButtonState({ owned: !!owned, ownState: ownState ?? undefined, movie, now }));
	// Save to device follows saveHref alone: no file, no permission or a Kid
	// account means no link.
	const save = $derived(owned ? saveHref(owned.id, ownFile?.file?.ID) : '');
	const percent = $derived(Math.round(Math.min(Math.max(progress, 0), 1) * 100));
	const looking = $derived(t('discover.titlePage.lookingForRelease'));
	// The reason of the owned state rides in the hint and the accessible name.
	const hint = $derived(buttonState === 'looking' ? (ownState?.reason ?? '') : '');
</script>

{#if owned && ownState}
	{#if buttonState === 'onServer'}
		<span class="mv-btn">
			<ActionButton icon="owned" pill primary label={t('discover.titlePage.onServer')} caption={t('discover.titlePage.onServer')} {onclick} data-testid={`hero-library${testSuffix}`} />
			{#if save}<a class="mv-save" href={save} download data-testid={`hero-save${testSuffix}`}><Icon name="download" size={15} />{t('discover.titlePage.saveToDevice')}</a>{/if}
		</span>
	{:else if buttonState === 'downloading'}
		<ActionButton icon="download" pill class="title-download mv-progress" style="--fill: {percent}%" label={ownState.label} caption={ownState.label} {onclick} data-testid={`hero-library${testSuffix}`} />
	{:else if buttonState === 'looking'}
		<span class="mv-col">
			<ActionButton icon="search" pill primary label={looking} caption={looking} aria-label={hint ? `${looking}. ${hint}` : undefined} {onclick} data-testid={`hero-library${testSuffix}`} />
			{#if hint}<span class="mv-hint">{hint}</span>{/if}
		</span>
	{:else}
		<ActionButton icon={ownState.kind === 'failed' ? 'refresh' : ownState.kind === 'have' ? 'check' : 'search'} pill primary label={ownState.label} caption={ownState.label} {onclick} data-testid={`hero-library${testSuffix}`} />
	{/if}
{:else if manage && !neverAdd && movie}
	{#if buttonState === 'download'}
		<ActionButton icon="download" pill label={t('discover.titleDownload.download')} caption={t('discover.titleDownload.download')} class="title-download" onclick={() => onadd?.()} data-testid={`hero-download${testSuffix}`} />
	{:else}
		<ActionButton icon="download" pill label={t('discover.titleDownload.downloadWhenReleased')} caption={t('discover.titleDownload.downloadWhenReleased')} class="title-download" onclick={() => onadd?.('released')} data-testid={`hero-download${testSuffix}`} />
	{/if}
{/if}

<style>
	/* The button and its Save to device link sit side by side in the row. */
	.mv-btn { display: inline-flex; align-items: center; flex-wrap: wrap; gap: clamp(10px, 0.6vw, 14px); }
	/* A quiet link on the art, next to the label, not inside the button. */
	.mv-save { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 var(--s-1); color: var(--on-art-soft); font: 600 14px/1 var(--font-ui); text-decoration: underline; text-underline-offset: 3px; }
	.mv-save:hover { color: var(--on-art); }
	/* The looking state may carry the owned state's reason under the button. */
	.mv-col { display: inline-flex; flex-direction: column; align-items: flex-start; gap: var(--s-2); }
	.mv-hint { max-width: 34ch; color: var(--on-art-muted); font: var(--t-callout); text-shadow: 0 1px 3px rgb(0 0 0 / 55%); }
	/* The Downloading button fills from its start side by the percentage. The
	   button keeps the accent and the white words of the Download button, and
	   the part still to come carries a dark scrim, so the label stays readable
	   on both parts. */
	:global(button.ui-act.mv-progress) { position: relative; overflow: hidden; }
	:global(button.ui-act.mv-progress::before) { content: ''; position: absolute; inset-block: 0; inset-inline-end: 0; width: calc(100% - var(--fill, 0%)); background: rgb(0 0 0 / 28%); }
	:global(button.ui-act.mv-progress > *) { position: relative; z-index: 1; }
	/* The one filled button of the row outside the Library: the accent, as the
	   pictures show. Same rule as the show button of phase 002 carries. */
	:global(button.ui-act.title-download, a.ui-act.title-download) { background: var(--accent-fill); border-color: var(--accent-fill); color: var(--text-on-red); -webkit-backdrop-filter: none; backdrop-filter: none; }
	:global(button.ui-act.title-download:hover, a.ui-act.title-download:hover) { background: var(--accent-fill-hover); border-color: var(--accent-fill-hover); }
</style>
