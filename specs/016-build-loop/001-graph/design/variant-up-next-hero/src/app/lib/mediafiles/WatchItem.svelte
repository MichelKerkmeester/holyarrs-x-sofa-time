<script lang="ts">
	// One show in an extra view of the Watch page. All views say and do the same as the list row: where
	// there is no room for the Download button, its work stands first in the menu under the dots.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { tones } from '#lib/ui/StatusPill.svelte';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import NextAction from '#lib/mediafiles/NextAction.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import type { PlayEpisode } from '#lib/mediafiles/plays.ts';
	import { nextKind, pillKind, progressPercent, rawEpisode, stateKey, watchCode, type UpNextShow } from '#lib/mediafiles/watch-view.ts';
	import type { ExtraView } from './watch-views.ts';

	let {
		kind,
		show,
		canDownload = false,
		searching = false,
		ondownload,
		pending = false,
		ontick,
		ondrop,
		dropping = false
	}: {
		kind: Exclude<ExtraView, 'shelves'>;
		show: UpNextShow;
		canDownload?: boolean;
		searching?: boolean;
		ondownload?: (show: UpNextShow) => Promise<void> | void;
		pending?: boolean;
		ontick?: (show: UpNextShow, episodes: PlayEpisode[]) => void;
		ondrop?: (show: UpNextShow) => void;
		dropping?: boolean;
	} = $props();

	const href = $derived(to(`/library/${show.title_id}`));
	const code = $derived(watchCode(show));
	const raw = $derived(rawEpisode(show.next));
	const left = $derived(tn('watch.hero.episodesLeft', show.left));
	const of = $derived(t('watch.hero.ofTotal', { watched: show.watched, total: show.total }));
	const missing = $derived(nextKind(show.next.state) === 'missing' && !searching);
	const word = $derived(searching ? t('watch.state.searching') : t(stateKey(show.next.state)));
	const hue = $derived(missing ? 'get' : tones[pillKind(show.next.state)]);
	const small = $derived(kind === 'compact' || kind === 'small');
	const first = $derived<MenuItem[]>(missing && canDownload ? [{ label: `${t('watch.action.download')} ${code}`, icon: 'download', onselect: () => void ondownload?.(show) }] : []);
</script>

{#snippet check()}
	{#if ontick}
		<PlayTick kind="show" target={{ kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref }} season={raw.season} episode={raw.episode} displaySeason={show.next.season} displayEpisode={show.next.episode} name={show.name} pressed={false} {pending} ontick={(episodes) => ontick(show, episodes)} />
	{/if}
{/snippet}
{#snippet dots(raised: boolean)}
	{#if ondrop}<DropMenu {raised} name={show.name} busy={dropping} first={small ? first : []} ondrop={() => ondrop(show)} />{/if}
{/snippet}
{#snippet bar()}<ProgressBar value={progressPercent(show.watched, show.total)} label={t('watch.hero.progress', { watched: show.watched, total: show.total })} size="sm" tone="neutral" />{/snippet}
{#snippet state()}<span class="state" data-hue={hue}>{word}</span>{/snippet}
{#snippet episode()}<p class="line"><b>{code}</b>{#if show.next.name}{' '}{show.next.name}{/if}</p>{/snippet}
{#snippet scene()}
	<a class="scene" {href} tabindex="-1" aria-hidden="true">{#if show.backdrop}<img src={show.backdrop} alt="" />{:else}<img class="high" src={show.poster} alt="" />{/if}</a>
{/snippet}
{#snippet lead()}<NextAction {show} {canDownload} {searching} {ondownload} />{/snippet}

<article class={kind} data-testid="extra-{kind}">
	{#if kind === 'compact'}
		<a class="pic" {href} tabindex="-1" aria-hidden="true"><Poster src={show.poster} name={show.name} /></a>
		<div class="words">
			<a class="name" {href}>{show.name}</a>
			<p class="line"><b>{code}</b> {@render state()}</p>
		</div>
		<div class="progress"><span class="of">{of}</span>{@render bar()}</div>
		<div class="end">{@render check()}{@render dots(true)}</div>
	{:else if kind === 'small'}
		<div class="art"><a {href} tabindex="-1" aria-hidden="true"><Poster src={show.poster} name={show.name} /></a><span class="check">{@render check()}</span></div>
		<a class="name" {href}>{show.name}</a>
		<div class="foot"><p class="line"><b>{code}</b></p>{@render dots(false)}</div>
		{@render bar()}
		{@render state()}
	{:else}
		<div class="art">{@render scene()}<span class="check">{@render check()}</span></div>
		<div class="words"><a class="name" {href}>{show.name}</a>{@render episode()}</div>
		<div class="progress"><p class="facts"><span>{left}</span><span>{of}</span></p>{@render bar()}</div>
		<div class="end"><div class="lead">{@render lead()}</div>{@render dots(true)}</div>
	{/if}
</article>

<style>
	article { min-width: 0; }
	.name { display: block; min-width: 0; max-width: 100%; color: var(--text); font: var(--t-headline); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.name:hover { text-decoration: underline; }
	.name:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	.line { margin: 0; min-width: 0; color: var(--text-muted); font: var(--t-subhead); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.line b { margin-inline-end: .25rem; color: var(--text); font-weight: 600; }
	.words { min-width: 0; display: flex; flex-direction: column; gap: .125rem; }
	.progress { min-width: 0; }
	.facts { display: flex; justify-content: space-between; gap: .5rem; margin: 0 0 .5rem; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.of { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.end { display: flex; align-items: center; gap: .5rem; }
	.lead { display: grid; flex: 1; min-width: 0; }
	/* The word of the state in its own colour, without a field, because it is no button here. */
	.state { color: var(--tone-text); font: var(--t-footnote); font-weight: 600; white-space: nowrap; }
	.art { position: relative; }
	.scene { position: relative; display: block; aspect-ratio: 16 / 9; overflow: hidden; border-radius: var(--r-sm); background: var(--surface-2); }
	.scene::after { content: ''; position: absolute; inset: 0; border: 1px solid var(--line); border-radius: inherit; }
	.scene img { display: block; width: 100%; height: 100%; object-fit: cover; }
	/* Without a wide picture the top of the poster stands in. */
	.scene img.high { object-position: 50% 25%; }
	/* The check of the approved poster card. */
	.check { position: absolute; inset-block-start: .625rem; inset-inline-end: .625rem; }
	.check :global(.tick) { position: relative; width: 2.25rem; height: 2.25rem; border: 1px solid color-mix(in srgb, var(--on-art) 50%, transparent); background: var(--on-art-scrim-mid); background-clip: padding-box; color: var(--on-art); box-shadow: 0 .125rem .5rem var(--on-art-scrim-mid); -webkit-backdrop-filter: blur(.375rem); backdrop-filter: blur(.375rem); }
	.check :global(.tick svg) { position: absolute; inset: 50% auto auto 50%; translate: -50% -50%; width: 1.25rem; height: 1.25rem; }
	.check :global(.tick)::before { content: ''; position: absolute; inset-block: -.625rem -.5rem; inset-inline: -.5rem -.625rem; }

	.compact { display: grid; grid-template-columns: 2.25rem minmax(0, 1.2fr) minmax(8rem, 1fr) auto; align-items: center; gap: .875rem; padding: .5rem 1rem; }
	.compact .progress { display: flex; align-items: center; gap: .875rem; }
	.compact .of { min-width: 5rem; text-align: end; }
	.compact .progress :global(.ui-progress) { flex: 1; min-width: 0; }

	.small { display: flex; flex-direction: column; gap: .25rem; }
	.small .name { margin-block-start: .375rem; font: var(--t-subhead); font-weight: 600; }
	.small .foot { display: flex; align-items: center; justify-content: space-between; }
	.small .foot :global(.trigger) { position: relative; z-index: 1; margin-block: -.5rem; margin-inline-end: -.5rem; }
	.small .state { margin-block-start: .125rem; white-space: normal; overflow-wrap: anywhere; }

	.pictures { display: flex; flex-direction: column; gap: .75rem; }
	.pictures .scene { border-radius: var(--r-card); }

	@container (max-width: 40rem) {
		.compact { grid-template-columns: 2.25rem minmax(0, 1fr) auto; gap: .75rem; padding-block: .4375rem; }
		.compact .progress { display: none; }
		.compact .end { gap: .375rem; }
		.check { inset-block-start: .5rem; inset-inline-end: .5rem; }
		.pictures .name { white-space: normal; }
	}
</style>
