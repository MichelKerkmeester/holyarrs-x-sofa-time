<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import HeroActions from './HeroActions.svelte';
	import { heroFacts } from './hero-facts.ts';
	import type { UpNextHeroVariantProps } from './types.ts';

	let props: UpNextHeroVariantProps = $props();
	const show = $derived(props.show);
	const status = $derived(props.status);

	const href = $derived(to(`/library/${show.title_id}`));
	const f = $derived(heroFacts(show));
</script>

<article class="hero" data-testid="watch-hero">
	<a class="pic" {href} tabindex="-1" aria-hidden="true">
		<Poster src={show.poster} name={show.name} />
	</a>
	<div class="content">
		<p class="label">{f.label}</p>
		<a class="name" {href}>{show.name}</a>
		<p class="code">{f.code}{#if f.left > 0}<span class="left">{' '}{t('watch.left', { n: f.left })}</span>{/if}</p>
		<p class="count">{f.count}</p>
		<div class="bar"><ProgressBar value={f.percent} label={f.count} size="sm" tone="neutral" /></div>
		<div class="server">
			<span>{f.server}</span>
			{#if status}{@render status(show)}{/if}
		</div>
		<HeroActions {...props} {f} />
	</div>
</article>

<style>
	.hero {
		display: flex;
		align-items: center;
		gap: var(--s-5);
		padding: var(--s-5);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.pic { flex: none; display: block; width: calc(var(--s-16) * 2); }
	.content { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: var(--s-2); }
	.label {
		display: flex; align-items: center; gap: var(--s-2);
		color: var(--text-muted); font: var(--t-footnote); font-weight: 600;
		letter-spacing: 0.08em; text-transform: uppercase;
	}
	.label::before { content: ''; width: var(--s-2); height: var(--s-2); border-radius: 50%; background: var(--accent); }
	.name {
		color: var(--text); font: var(--t-title1); font-weight: 700;
		letter-spacing: var(--t-title1-track);
		text-wrap: balance;
		overflow-wrap: anywhere;
		max-inline-size: 100%;
		text-decoration: none;
	}
	.name:hover { text-decoration: underline; }
	.name:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	.code { color: var(--text); font: var(--t-headline); font-weight: 600; }
	.left { color: var(--text-muted); font-weight: 400; }
	.count { color: var(--text-muted); font: var(--t-subhead); font-variant-numeric: tabular-nums; }
	.bar { width: min(calc(var(--s-16) * 10), 100%); }
	.server { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-1) var(--s-4); color: var(--text-muted); font: var(--t-subhead); }

	@media (max-width: 767px) {
		.hero {
			display: grid;
			align-items: start;
			grid-template-columns: min(32%, calc(var(--s-16) * 2)) minmax(0, 1fr);
			gap: var(--s-2) var(--s-3);
			padding: var(--s-4);
		}
		.content { display: contents; }
		.pic { grid-area: 1 / 1 / 4 / 2; width: 100%; align-self: center; }
		.label, .name, .code { grid-column: 2; }
		.label { align-self: end; }
		.name { font: var(--t-title3); letter-spacing: var(--t-title3-track); align-self: center; }
		.code { font: var(--t-subhead); font-weight: 600; }
		.count, .bar, .server, .hero :global(.actions) { grid-column: 1 / -1; }
		.count { margin-block-start: var(--s-2); }
		.bar { width: 100%; }
		.name { display: flex; align-items: center; min-block-size: var(--tap); }
	}
</style>
