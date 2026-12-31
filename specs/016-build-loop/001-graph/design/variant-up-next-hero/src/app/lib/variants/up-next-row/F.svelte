<script lang="ts">
	// One show in the Up next list. The poster and the words stand on one side and
	// the actions on the other. The bar fills the space between them, so no row
	// has an empty middle. The row writes nothing itself: the page saves and answers.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import StateButton from '#lib/ui/StateButton.svelte';
	import type { MenuItem } from '#lib/ui/Menu.svelte';
	import type { IconName as MenuItemIcon } from '#lib/ui/Icon.svelte';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import type { PlayEpisode, PlayTarget } from '#lib/mediafiles/plays.ts';
	import { nextKind, pillKind, progressPercent, rawEpisode, stateKey, watchCode, type UpNextShow } from '#lib/mediafiles/watch-view.ts';

	type RowAct = 'now' | 'pause' | 'other' | 'cancel';

	let {
		show,
		canDownload = false,
		searching = false,
		ondownload,
		pending = false,
		ontick,
		ondrop,
		dropping = false,
		watchHref,
		onact
	}: {
		show: UpNextShow;
		canDownload?: boolean;
		searching?: boolean;
		ondownload?: (show: UpNextShow) => Promise<void> | void;
		pending?: boolean;
		ontick?: (show: UpNextShow, episodes: PlayEpisode[]) => void;
		ondrop?: (show: UpNextShow) => void;
		dropping?: boolean;
		/** The address of the show on the media server. */
		watchHref?: string;
		onact?: (show: UpNextShow, act: RowAct) => void;
	} = $props();

	// Busy while this row's own search call runs; searching means a queued search waits for the next read.
	let busy = $state(false);
	const href = $derived(to(`/library/${show.title_id}`));
	const code = $derived(watchCode(show));
	const count = $derived(t('watch.hero.progress', { watched: show.watched, total: show.total }));
	const missing = $derived(nextKind(show.next.state) === 'missing');
	const download = $derived(missing && canDownload);
	// A missing kept episode without the right to download reads as kept.
	const word = $derived(download ? '' : missing && show.next.keep_up_to_date && !canDownload ? t('watch.state.kept') : t(stateKey(show.next.state)));
	const shown = $derived(searching ? 'searching' : show.next.state);
	const label = $derived(shown === 'stalled' ? t('watch.state.stalledShort') : t(stateKey(shown)));
	const aria = $derived(t('watch.act.menu', { name: show.name, code, state: word || label }));
	const act = (label: string, icon: MenuItemIcon, a: RowAct): MenuItem => ({ label, icon, destructive: a === 'cancel', onselect: () => onact?.(show, a) });
	// What a person with the right to download can do about a state that runs or waits. Cancelling also
	// turns off looking for this episode, or the next search would bring the same download back.
	const items = $derived.by<MenuItem[]>(() => {
		if (!canDownload) return [];
		if (shown === 'searching') return [act(t('watch.act.cancelSearch'), 'x', 'cancel')];
		if (shown === 'held' || shown === 'chosen') return [act(t('watch.act.now'), 'download', 'now'), { kind: 'separator' }, act(t('watch.act.cancelWait'), 'x', 'cancel')];
		if (shown === 'downloading') return [act(t('watch.act.pause'), 'pause', 'pause'), { kind: 'separator' }, act(t('watch.act.cancelDownload'), 'x', 'cancel')];
		if (shown === 'stalled') return [act(t('watch.act.other'), 'search', 'other'), { kind: 'separator' }, act(t('watch.act.cancelDownload'), 'x', 'cancel')];
		return [];
	});
	const target = $derived<PlayTarget>({ kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref });
	const raw = $derived(rawEpisode(show.next));

	async function press() {
		if (busy || searching) return;
		busy = true;
		try {
			await ondownload?.(show);
		} finally {
			busy = false;
		}
	}
</script>

<article class="row" data-testid="up-next-row">
	<a class="pic" {href} tabindex="-1" aria-hidden="true">
		<Poster src={show.poster} name={show.name} />
	</a>
	<div class="main">
		<a class="name" {href}>{show.name}</a>
		<p class="episode"><b>{code}</b>{#if show.next.name}{' '}<span>{show.next.name}</span>{/if}</p>
		{#if show.again}<p class="again">{t('watch.again')}</p>{/if}
	</div>
	<div class="progress">
		<p class="facts"><span>{tn('watch.hero.episodesLeft', show.left)}</span><span>{t('watch.hero.ofTotal', { watched: show.watched, total: show.total })}</span></p>
		<ProgressBar value={progressPercent(show.watched, show.total)} label={count} size="sm" tone="neutral" />
	</div>
	<div class="end">
		<div class="lead">
		{#if download && !searching}
			<Button
				size="sm"
				variant="primary"
				{busy}
				aria-label={t('watch.action.downloadAria', { name: show.name, code })}
				onclick={press}
			>
				{t('watch.action.download')}
			</Button>
		{:else}
			{@const ready = pillKind(shown) === 'in_library'}
			<StateButton
				kind={pillKind(shown)}
				label={ready ? t('watch.act.watch') : missing && show.next.keep_up_to_date && !searching ? t('watch.state.auto') : label}
				aria={ready ? t('watch.act.watchAria', { name: show.name, code }) : aria}
				watch={ready}
				{items}
				href={ready && watchHref ? watchHref : href}
				target={ready && watchHref ? '_blank' : undefined}
			/>
		{/if}
		</div>
		{#if ontick}
			<PlayTick
				kind="show"
				{target}
				season={raw.season}
				episode={raw.episode}
				displaySeason={show.next.season}
				displayEpisode={show.next.episode}
				name={show.name}
				pressed={false}
				{pending}
				ontick={(episodes) => ontick(show, episodes)}
			/>
		{/if}
		{#if ondrop}
			<DropMenu raised name={show.name} busy={dropping} ondrop={() => ondrop(show)} />
		{/if}
	</div>
</article>

<style>
	.row {
		display: grid;
		grid-template-columns: 3.5rem minmax(0, 1.35fr) minmax(8rem, 1fr) auto;
		grid-template-areas: 'pic main progress end';
		align-items: center;
		/* The first button has one width in every state, so all bars and buttons stand in line. */
		column-gap: 1rem;
		padding: .75rem 1rem;
		content-visibility: auto;
	}
	.pic { grid-area: pic; display: block; }
	.main { grid-area: main; min-width: 0; display: flex; flex-direction: column; gap: .25rem; }
	/* The tap area of the name reaches 44px on a phone without moving the lines apart. */
	.name {
		align-self: flex-start;
		max-width: 100%;
		padding-block: .75rem;
		margin-block: -.75rem;
		color: var(--text);
		font: var(--t-headline);
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.name:hover { text-decoration: underline; }
	.name:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	.episode { color: var(--text-muted); font: var(--t-subhead); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.episode b { margin-inline-end: .25rem; color: var(--text); font-weight: 600; }
	.again { color: var(--text-muted); font: var(--t-footnote); }
	.progress { grid-area: progress; min-width: 0; display: flex; flex-direction: column; gap: .5rem; }
	.facts { display: flex; justify-content: space-between; gap: .75rem; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.end { grid-area: end; display: flex; align-items: center; justify-content: flex-end; gap: .5rem; }
	.lead { display: grid; min-width: 9rem; }
	.lead :global(.ui-pop > .trigger) { width: 100%; }
	/* In a narrow list, as on a phone, the poster stands beside everything, with the actions on the last line. */
	@container (max-width: 40rem) {
		.row {
			grid-template-columns: 5rem minmax(0, 1fr);
			grid-template-areas: 'pic main' 'pic progress' 'pic end';
			grid-template-rows: auto auto 1fr;
			align-items: start;
			gap: .75rem;
		}
		/* There is room for a long name on two lines. */
		.name { white-space: normal; }
		.end { align-self: end; justify-content: flex-start; gap: .375rem; }
		/* The state leads, the two round buttons close the line. */
		.lead { margin-inline-end: auto; }
	}
</style>
