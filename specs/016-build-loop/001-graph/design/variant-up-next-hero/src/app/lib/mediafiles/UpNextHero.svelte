<script lang="ts">
	// The scene fills the page from edge to edge and carries the title, one line
	// of facts and the buttons. The page places it under its own title.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { nextKind, progressPercent, stateKey, watchCode, type UpNextShow } from './watch-view.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import { WatchLinks } from '#lib/mediaservers/index.ts';
	import ControlGroup from '#lib/ui/ControlGroup.svelte';
	import { page } from '$app/state';
	import MarkWatched from './MarkWatched.svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import type { PlayEpisode } from './plays.ts';
	import type { Snippet } from 'svelte';

	let {
		show,
		actions,
		more,
		pending = false,
		ontick,
		ondrop,
		dropping = false
	}: {
		show: UpNextShow;
		actions?: Snippet<[UpNextShow]>;
		more?: Snippet<[UpNextShow]>;
		pending?: boolean;
		ontick?: (show: UpNextShow, episodes: PlayEpisode[]) => void;
		ondrop?: (show: UpNextShow) => void;
		dropping?: boolean;
	} = $props();

	const href = $derived(to(`/library/${show.title_id}`));
	const f = $derived({
		code: watchCode(show),
		count: t('watch.hero.progress', { watched: show.watched, total: show.total }),
		percent: progressPercent(show.watched, show.total),
		kind: nextKind(show.next.state),
		label: show.again ? t('watch.again') : t('watch.hero.label')
	});
	const manage = $derived(session.can('manage_library') && !session.kid);
	// The rarer actions share one menu, so the row stays short.
	const items = $derived<MenuItem[]>([
		...(manage ? [{ label: t('watch.hero.checkReleases'), icon: 'search' as const, href: to(`/library/${show.title_id}?tab=library`) }] : []),
		...(ondrop ? [{ label: t('watch.drop.action'), icon: 'eyeOff' as const, destructive: true, disabled: dropping, testid: 'drop-show', onselect: () => ondrop?.(show) }] : [])
	]);
	// The next episode is on the server, so watching it leads and Download steps back.
	const ready = $derived(f.kind === 'on_server');
	const narrow = new MediaQuery('(max-width: 767px)');
	const phone = $derived(narrow.current);
	// ?film puts a movie behind the Watched button.
	const film = $derived(page.url.searchParams.has('film'));
	const wash = $derived(show.backdrop ?? show.poster);
</script>

<article class="hero" class:noart={!show.backdrop} data-testid="watch-hero">
	<!-- The same picture, blurred, colours the part of the stage the scene does not reach. -->
	{#if wash}<img class="wash" src={wash} alt="" />{/if}
	{#if show.backdrop}<img class="scene" src={show.backdrop} alt="" />{/if}
	<div class="shade"></div>
	<div class="words">
		<p class="label">{f.label}</p>
		<a class="name" {href}>{#if show.logo}<img class="logo" src={show.logo} alt={show.name} />{:else}{show.name}{/if}</a>
		<p class="episode">{f.code}{#if show.next.name}{' '}<span class="episode-name">{show.next.name}</span>{/if}</p>
		<ul class="facts">
			<li>{tn('watch.hero.episodesLeft', show.left)}</li>
			<li>{t(stateKey(show.next.state))}</li>
		</ul>
		<div class="progress">
			<div class="bar"><ProgressBar value={f.percent} label={f.count} size="sm" tone="neutral" on="art" /></div>
			<span>{t('watch.hero.ofTotal', { watched: show.watched, total: show.total })}</span>
		</div>
		<div class="controls">
			<ControlGroup on="art" size="xl" align={phone ? 'center' : 'start'} lead labels>
				{#if ready && manage}<WatchLinks titleId={show.title_id} watch />{/if}
				{@render actions?.(show)}
				{#if !ready && manage}<WatchLinks titleId={show.title_id} />{/if}
				{#if ontick}<MarkWatched name={film ? 'Marty Supreme' : show.name} {film} {pending} />{/if}
				{@render more?.(show)}
				{#if items.length}<Menu label={t('watch.drop.menu', { name: show.name })} title={show.name} short={t('watch.drop.more')} variant="icon" {items} width={220} />{/if}
			</ControlGroup>
		</div>
	</div>
</article>

<style>
	.hero {
		--stage: var(--on-art-ink);
		--toward-end: to right;
		position: relative;
		isolation: isolate;
		overflow: hidden;
		display: flex;
		align-items: flex-end;
		min-height: min(68svh, 52vw);
		padding: var(--s-16) var(--gutter) var(--s-12);
		background: var(--stage);
		color: var(--on-art);
	}
	:global([dir='rtl']) .hero { --toward-end: to left; }
	/* On a dark page the stage runs into the page without an edge. */
	:global(:root[data-theme='dark']) .hero { --stage: var(--bg); padding-block-end: var(--s-6); }
	.noart { min-height: min(48svh, 40vw); }

	.wash, .scene, .shade { position: absolute; inset-block: 0; pointer-events: none; }
	.wash { inset-inline: 0; z-index: -3; width: 100%; height: 100%; object-fit: cover; filter: blur(var(--s-16)) saturate(1.3) brightness(.45); transform: scale(1.3); }
	.scene {
		inset-inline-end: 0; z-index: -2; width: 80%; height: 100%;
		object-fit: cover; object-position: 20% 20%;
		mask-image: linear-gradient(var(--toward-end), transparent, black 45%);
	}
	.shade {
		inset-inline: 0; z-index: -1;
		background:
			linear-gradient(to top, var(--stage), transparent 45%),
			linear-gradient(var(--toward-end), var(--on-art-scrim-mid), transparent 55%);
	}

	.words { display: flex; flex-direction: column; align-items: flex-start; gap: var(--s-3); width: 100%; min-width: 0; }
	.label { color: var(--on-art-soft); font: var(--t-headline); }
	.name {
		color: var(--on-art); font: var(--t-large-title); font-size: clamp(var(--s-10), 4.6vw, var(--s-16)); line-height: 1;
		letter-spacing: -0.03em; overflow-wrap: anywhere; max-inline-size: min(calc(var(--s-16) * 10), 100%); text-decoration: none; text-wrap: balance;
	}
	.name:hover { text-decoration: underline; text-decoration-thickness: from-font; }
	.name:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	.logo { max-width: min(100%, calc(var(--s-16) * 7)); max-height: calc(var(--s-16) * 2.5); }
	.episode { font: var(--t-title3); letter-spacing: var(--t-title3-track); margin-block-start: var(--s-2); }
	.episode-name { margin-inline-start: var(--s-1); font-weight: 400; color: var(--on-art-soft); }
	.facts { display: flex; flex-wrap: wrap; margin: 0; padding: 0; list-style: none; color: var(--on-art-soft); font: var(--t-body); }
	.facts li + li::before { content: '·'; margin-inline: var(--s-2); }
	.progress { display: flex; align-items: center; gap: var(--s-3); width: min(calc(var(--s-16) * 6), 100%); color: var(--on-art-soft); font: var(--t-body); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.bar { flex: 1; min-width: 0; }

	.controls { width: 100%; margin-block-start: var(--s-3); }

	/* The phone: a tall scene with everything centred at its foot. */
	@media (max-width: 767px) {
		.hero { min-height: 80svh; padding: var(--s-16) var(--gutter) var(--s-6); }
		.noart { min-height: 52svh; }
		.scene { width: 100%; height: 84%; inset-block-end: auto; object-position: 50% 0; mask-image: linear-gradient(to bottom, black 55%, transparent); }
		.shade { background: linear-gradient(to top, var(--stage) 12%, transparent 65%), linear-gradient(to bottom, var(--on-art-scrim-mid), transparent 22%); }
		.words { align-items: center; gap: var(--s-2); width: 100%; text-align: center; }
		.facts { justify-content: center; }
		.episode { margin-block-start: var(--s-1); }
		.progress { width: 100%; }
		.controls { margin-block-start: var(--s-1); }
	}
</style>
