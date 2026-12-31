<script lang="ts">
	// The header buttons of the Watch page hero: Download for the seasons whose
	// aired episodes are missing, Check releases, and after the tick the lists
	// button and the heart of feature 2, used as they are. The hero stands from
	// 768 px up, so the buttons do too.
	import { onMount } from 'svelte';
	import type { Snippet } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { api, message } from '#lib/core/api.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import ActionButton from '#lib/ui/ActionButton.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ControlGroup from '#lib/ui/ControlGroup.svelte';
	import TitleListButton from './TitleListButton.svelte';
	import TitleFavouriteButton from './TitleFavouriteButton.svelte';
	import { createTitleMarks } from './title-marks.svelte.ts';
	import { createFavourites } from '#lib/mediafiles/favourites.svelte.ts';
	import { missingSeasons, missingSeasonLabel, type SeasonFacts } from './title-download-words.ts';
	import type { UpNextShow } from '#lib/mediafiles/watch-view.ts';
	import type { TitleView } from '#lib/core/types.ts';

	let {
		show,
		part,
		downloadingSeasons,
		lead = true,
		releases = true,
		fallback
	}: {
		show: UpNextShow;
		part: 'actions' | 'more';
		downloadingSeasons: number[];
		/** False when the title can be watched now: Download then steps back. */
		lead?: boolean;
		/** False when the page offers Check releases elsewhere. */
		releases?: boolean;
		/** The single episode Download of the downloads phase, shown when no season is missing. */
		fallback?: Snippet;
	} = $props();

	const allowed = $derived(session.can('manage_library') && !session.kid);
	// null while the title read runs or after it failed; a failed read shows
	// neither button.
	let seasons = $state<SeasonFacts[] | null>(null);
	let busy = $state(false);
	const missing = $derived(seasons === null ? [] : missingSeasons(seasons).filter((n) => !downloadingSeasons.includes(n)));
	const label = $derived(missingSeasonLabel(missing));

	const marks = createTitleMarks();
	const favourites = createFavourites();

	onMount(() => {
		if (part === 'actions') {
			if (allowed) void readTitle();
		} else {
			void marks.load('show', show.tmdb_id ?? '');
			void favourites.load();
		}
	});

	async function readTitle() {
		try {
			const r = await api.get<TitleView>(`/titles/${show.title_id}`);
			seasons = r.show?.seasons ?? [];
		} catch {
			seasons = null;
		}
	}

	// One press keeps each missing season up to date and starts its search,
	// ascending. A failed step stops the run, says so and reads the title
	// again, so the label names what is left.
	async function run() {
		if (busy || !missing.length) return;
		busy = true;
		try {
			for (const n of missing) {
				await api.put(`/titles/${show.title_id}/seasons/${n}`, { keep_up_to_date: true });
				await api.post(`/titles/${show.title_id}/search`, { season: n });
			}
		} catch (e) {
			toasts.push(t('watch.hero.searchFailed'), 'fail', { body: message(e) });
		} finally {
			busy = false;
			await readTitle();
		}
	}
</script>

{#if part === 'actions'}
	{#if allowed && seasons !== null}
		{#if label}
			{#if lead}<Button variant="primary" icon="download" {busy} onclick={() => void run()}>{label}</Button>
			{:else}<ActionButton icon="download" {label} short={t('watch.action.download')} {busy} onclick={() => void run()} />{/if}
		{:else if fallback}
			{@render fallback()}
		{/if}
		{#if releases}<Button variant="secondary" href={to(`/library/${show.title_id}?tab=library`)}>{t('watch.hero.checkReleases')}</Button>{/if}
	{/if}
{:else}
	<ControlGroup>
		<TitleListButton {marks} kind="show" tmdb={show.tmdb_id ?? ''} name={show.name} poster={show.poster} phone compact />
		<TitleFavouriteButton {favourites} kind="show" tmdb={show.tmdb_id ?? ''} />
	</ControlGroup>
{/if}
