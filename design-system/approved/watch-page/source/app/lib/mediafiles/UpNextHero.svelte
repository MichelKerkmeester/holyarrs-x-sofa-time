<script lang="ts">
	// The header of the Watch page for the most recently watched show: the
	// backdrop, the name, the next episode, the progress, the server line and
	// the action row. A show watched again reads Watching again as its label.
	// The status snippet stands under the progress line, the actions before the
	// tick, the more snippet and the dots menu after it. Shown from 768 px up.
	import type { Snippet } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import DropMenu from './DropMenu.svelte';
	import PlayTick from './PlayTick.svelte';
	import type { PlayEpisode, PlayTarget } from './plays.ts';
	import { leftAfterNext, nextKind, progressPercent, rawEpisode, stateKey, watchCode, type UpNextShow } from './watch-view.ts';

	let {
		show,
		status,
		actions,
		more,
		pending = false,
		ontick,
		ondrop,
		dropping = false
	}: {
		show: UpNextShow;
		status?: Snippet<[UpNextShow]>;
		actions?: Snippet<[UpNextShow]>;
		more?: Snippet<[UpNextShow]>;
		pending?: boolean;
		ontick?: (show: UpNextShow, episodes: PlayEpisode[]) => void;
		ondrop?: (show: UpNextShow) => void;
		dropping?: boolean;
	} = $props();

	const href = $derived(to(`/library/${show.title_id}`));
	const code = $derived(watchCode(show));
	const left = $derived(leftAfterNext(show));
	const count = $derived(t('watch.hero.progress', { watched: show.watched, total: show.total }));
	const percent = $derived(progressPercent(show.watched, show.total));
	const kind = $derived(nextKind(show.next.state));
	const server = $derived(
		kind === 'on_server'
			? t('watch.hero.onServer', { code })
			: kind === 'missing'
				? t('watch.hero.notOnServer', { code })
				: t('watch.hero.getting', { code, state: t(stateKey(show.next.state)) })
	);
	const target = $derived<PlayTarget>({ kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref });
	const raw = $derived(rawEpisode(show.next));
</script>

<article class="hero" data-testid="watch-hero">
	{#if show.backdrop}<img class="backdrop" src={show.backdrop} alt="" />{/if}
	<div class="content">
		<p class="label">{show.again ? t('watch.again') : t('watch.hero.label')}</p>
		<a class="name" {href}>{#if show.logo}<img class="logo" src={show.logo} alt={show.name} />{:else}{show.name}{/if}</a>
		<p class="code">{code}{#if left > 0}<span class="left">{' '}{t('watch.left', { n: left })}</span>{/if}</p>
		<p class="count">{count}</p>
		<ProgressBar value={percent} label={count} size="sm" tone="neutral" />
		<div class="server">
			<span>{server}</span>
			{#if status}{@render status(show)}{/if}
		</div>
		<div class="actions">
			{#if actions}{@render actions(show)}{/if}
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
			{#if more}{@render more(show)}{/if}
			{#if ondrop}
				<DropMenu name={show.name} busy={dropping} ondrop={() => ondrop(show)} />
			{/if}
		</div>
	</div>
</article>

<style>
	.hero { position: relative; overflow: hidden; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); }
	.backdrop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 30%; }
	/* The fade keeps the words readable over the art in both themes. */
	.hero::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, var(--surface-1) 0%, color-mix(in srgb, var(--surface-1) 88%, transparent) 42%, color-mix(in srgb, var(--surface-1) 30%, transparent) 78%, transparent 100%); }
	:global([dir='rtl']) .hero::after { background: linear-gradient(270deg, var(--surface-1) 0%, color-mix(in srgb, var(--surface-1) 88%, transparent) 42%, color-mix(in srgb, var(--surface-1) 30%, transparent) 78%, transparent 100%); }
	.content { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: flex-start; gap: .375rem; max-width: 35rem; padding: 1.5rem; }
	.label { display: flex; align-items: center; gap: .5rem; color: var(--text-muted); font: var(--t-footnote); font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }
	.label::before { content: ''; width: .5rem; height: .5rem; border-radius: 50%; background: var(--accent); }
	.name { color: var(--text); font: var(--t-title1); font-weight: 700; letter-spacing: var(--t-title1-track); text-decoration: none; }
	.name:hover { text-decoration: underline; }
	.logo { max-width: 17.5rem; max-height: 6rem; }
	.code { color: var(--text); font: var(--t-headline); font-weight: 600; }
	.left { color: var(--text-muted); font-weight: 400; }
	.count { color: var(--text-muted); font: var(--t-subhead); font-variant-numeric: tabular-nums; }
	.content :global(.ui-progress) { width: min(20rem, 100%); }
	.server { display: flex; flex-wrap: wrap; align-items: center; gap: .25rem 1rem; color: var(--text-muted); font: var(--t-subhead); }
	.actions { display: flex; flex-wrap: wrap; align-items: center; gap: .625rem; margin-top: .5rem; }
</style>
