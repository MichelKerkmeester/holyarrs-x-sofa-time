<script lang="ts">
	// The header for the most recently watched show, from 768 px up. The backdrop
	// stands behind a scrim in the card's own surface colour, so the words stay
	// readable in light and dark. Later phases add their lines through snippets.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import type { Snippet } from 'svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { leftAfterNext, nextKind, progressPercent, stateKey, watchCode, type UpNextShow } from './watch-view.ts';

	let {
		show,
		status,
		actions,
		more
	}: { show: UpNextShow; status?: Snippet<[UpNextShow]>; actions?: Snippet<[UpNextShow]>; more?: Snippet<[UpNextShow]> } = $props();

	const href = $derived(to(`/library/${show.title_id}`));
	const code = $derived(watchCode(show));
	const left = $derived(leftAfterNext(show));
	const pct = $derived(progressPercent(show.watched, show.total));
	const count = $derived(t('watch.hero.progress', { watched: show.watched, total: show.total }));
	const kind = $derived(nextKind(show.next.state));
	const serverLine = $derived(
		kind === 'on_server'
			? t('watch.hero.onServer', { code })
			: kind === 'missing'
				? t('watch.hero.notOnServer', { code })
				: t('watch.hero.getting', { code, state: t(stateKey(show.next.state)) })
	);
</script>

<section class="hero" data-testid="watch-hero">
	{#if show.backdrop}<img class="art" src={show.backdrop} alt="" />{/if}
	<div class="scrim" aria-hidden="true"></div>
	<div class="inner">
		<p class="label">{t('watch.hero.label')}</p>
		<a class="name" {href}>
			{#if show.logo}<img class="logo" src={show.logo} alt={show.name} />{:else}{show.name}{/if}
		</a>
		<p class="code">{code}{#if left > 0} <span class="left">{t('watch.left', { n: left })}</span>{/if}</p>
		<div class="meter">
			<span class="count">{count}</span>
			<ProgressBar value={pct} label={count} size="sm" tone="accent" />
		</div>
		<p class="server">{serverLine}</p>
		{#if status}<div class="extra">{@render status(show)}</div>{/if}
		{#if actions}<div class="extra">{@render actions(show)}</div>{/if}
		{#if more}<div class="extra">{@render more(show)}</div>{/if}
	</div>
</section>

<style>
	.hero {
		position: relative;
		display: block;
		margin-bottom: 16px;
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		overflow: hidden;
	}
	.art { position: absolute; inset: 0 0 0 auto; width: 62%; height: 100%; object-fit: cover; }
	.scrim {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			90deg,
			var(--surface-1) 36%,
			color-mix(in srgb, var(--surface-1) 60%, transparent) 60%,
			transparent 86%
		);
	}
	.inner { position: relative; display: flex; flex-direction: column; gap: 6px; max-width: 54%; padding: 20px 22px; }
	.label { color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
	.name { color: var(--text); font: var(--t-title2); font-weight: 700; letter-spacing: var(--t-title2-track); text-decoration: none; }
	.name:hover { text-decoration: underline; }
	.logo { display: block; max-width: 260px; max-height: 64px; }
	.code { color: var(--text); font: var(--t-headline); font-weight: 600; }
	.left { color: var(--text-muted); font-weight: 400; }
	.meter { display: flex; align-items: center; gap: 10px; max-width: 340px; }
	.count { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.meter :global(.ui-progress) { flex: 1; min-width: 0; }
	.server { color: var(--text-muted); font: var(--t-subhead); }
	.extra { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
</style>
