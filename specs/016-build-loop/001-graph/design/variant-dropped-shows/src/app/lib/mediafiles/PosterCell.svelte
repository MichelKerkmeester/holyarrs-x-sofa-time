<script lang="ts">
	// One show as a poster card: the poster with a thin progress line on its
	// bottom edge, the name and next episode lines with the dots menu at their
	// end (never inside the link), the aired count with its bar and the server
	// word or the Download action. A show watched again reads Watching again
	// under its code. From 768 px up the tick sits over the poster corner. A
	// phone card keeps the name line and the menu, and shows the short code.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import type { Snippet } from 'svelte';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import DropMenu from './DropMenu.svelte';
	import PlayTick from './PlayTick.svelte';
	import type { PlayEpisode, PlayTarget } from './plays.ts';
	import { leftAfterNext, nextKind, progressPercent, rawEpisode, stateKey, watchCode, type UpNextShow } from './watch-view.ts';

	let {
		show,
		canDownload = false,
		ondownload,
		pending = false,
		ontick,
		ondrop,
		dropping = false,
		drop
	}: {
		show: UpNextShow;
		canDownload?: boolean;
		ondownload?: (show: UpNextShow) => void;
		pending?: boolean;
		ontick?: (show: UpNextShow, episodes: PlayEpisode[]) => void;
		ondrop?: (show: UpNextShow) => void;
		dropping?: boolean;
		/** A design variant's drop control; the dots menu stands without it. */
		drop?: Snippet<[UpNextShow]>;
	} = $props();

	const href = $derived(to(`/library/${show.title_id}`));
	const code = $derived(watchCode(show));
	const left = $derived(leftAfterNext(show));
	const count = $derived(t('watch.progress', { watched: show.watched, total: show.total }));
	const percent = $derived(progressPercent(show.watched, show.total));
	const missing = $derived(nextKind(show.next.state) === 'missing');
	const download = $derived(missing && canDownload);
	// A missing kept episode without the right to download reads as kept.
	const word = $derived(download ? '' : missing && show.next.keep_up_to_date && !canDownload ? t('watch.state.kept') : t(stateKey(show.next.state)));
	const aria = $derived(left > 0 ? t('watch.cardAria', { name: show.name, code, n: left }) : t('watch.cardAriaLast', { name: show.name, code }));
	const target = $derived<PlayTarget>({ kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref });
	const raw = $derived(rawEpisode(show.next));
</script>

<article class="cell" data-testid="poster-cell">
	<div class="art">
		<a class="link" {href} tabindex="-1" aria-hidden="true">
			<span class="pic">
				<Poster src={show.poster} name={show.name} />
				<span class="line" aria-hidden="true"><i style="transform: translateX({percent - 100}%)"></i></span>
			</span>
		</a>
		{#if ontick}
			<span class="tick">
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
			</span>
		{/if}
	</div>
	<div class="name-line">
		<span class="titles">
			<a class="name" {href} aria-label={aria}>{show.name}</a>
			<p class="code">
				<span class="wide">{code}{#if left > 0}{' '}{t('watch.left', { n: left })}{/if}</span>
				<span class="narrow">{#if left > 0}{t('watch.cardNext', { code, n: left })}{:else}{code}{/if}</span>
			</p>
		</span>
		{#if drop}
			{@render drop(show)}
		{:else if ondrop}
			<DropMenu name={show.name} busy={dropping} ondrop={() => ondrop(show)} />
		{/if}
		{#if show.again}<p class="again">{t('watch.again')}</p>{/if}
	</div>
	<div class="text">
		<p class="count">{count}</p>
		<ProgressBar value={percent} label={count} size="sm" tone="neutral" />
		{#if download}
			<Button size="sm" variant="primary" icon="download" aria-label={t('watch.action.downloadAria', { name: show.name, code })} onclick={() => ondownload?.(show)}>
				{t('watch.action.download')}
			</Button>
		{:else}
			<p class="word">{word}</p>
		{/if}
	</div>
</article>

<style>
	.cell { display: flex; flex-direction: column; gap: 6px; min-width: 0; content-visibility: auto; }
	.art { position: relative; }
	.link { display: block; color: inherit; text-decoration: none; min-width: 0; }
	.pic { position: relative; display: block; }
	/* The thin line sits on the poster's bottom edge, inside the rounded corner. */
	.line { position: absolute; inset-inline: 1px; bottom: 1px; height: 3px; border-radius: 0 0 var(--r-sm) var(--r-sm); background: var(--surface-3); overflow: hidden; }
	.line i { position: absolute; inset: 0; background: var(--accent); }
	.tick { position: absolute; top: 6px; inset-inline-end: 6px; }
	/* The menu stands at the end of the name and episode lines, beside the link
	   and never inside it. It centers on both lines, so its touch area never
	   pushes the episode line away from the name. The again line wraps below
	   them at the full card width, so a narrow phone card never breaks it. */
	.name-line { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 4px; min-width: 0; }
	.titles { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
	.name { min-width: 0; color: var(--text); font: var(--t-subhead); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.name:hover { text-decoration: underline; }
	.name-line :global(.trigger) { flex: none; }
	.text { display: flex; flex-direction: column; gap: 4px; align-items: flex-start; min-width: 0; }
	.code { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.narrow { display: none; }
	.again { flex-basis: 100%; color: var(--text-muted); font: var(--t-footnote); }
	.count { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.text :global(.ui-progress) { width: 100%; }
	.word { color: var(--text-muted); font: var(--t-footnote); }
	/* A phone card keeps the name line with its menu and shows the short code. */
	@media (max-width: 767px) {
		.tick, .count, .word, .text :global(.ui-progress), .text :global(.ui-btn) { display: none; }
		.wide { display: none; }
		.narrow { display: inline; }
	}
</style>
