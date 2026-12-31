<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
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

<article class="hero" class:noart={!show.backdrop} data-testid="watch-hero">
	<div class="panel">
		<p class="label">{f.label}</p>
		<a class="name" {href}>{#if show.logo}<img class="logo" src={show.logo} alt={show.name} />{:else}{show.name}{/if}</a>
		<p class="code">{f.code}{#if f.left > 0}<span class="left">{' '}{t('watch.left', { n: f.left })}</span>{/if}</p>
		<p class="count">{f.count}</p>
		<div class="bar"><ProgressBar value={f.percent} label={f.count} size="sm" tone="neutral" /></div>
		<div class="server">
			<span>{f.server}</span>
			{#if status}{@render status(show)}{/if}
		</div>
		<HeroActions {...props} {f} />
	</div>
	{#if show.backdrop}
		<div class="art">
			<img class="backdrop" src={show.backdrop} alt="" />
		</div>
	{/if}
</article>

<style>
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 3fr);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-1);
		min-height: calc(var(--s-16) * 4);
	}
	/* Without art the panel takes the whole card. */
	.hero.noart { grid-template-columns: minmax(0, 1fr); }
	.panel {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		gap: var(--s-2);
		padding: var(--s-6);
		min-width: 0;
	}
	.art { position: relative; overflow: hidden; background: var(--surface-2); }
	.backdrop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 30%; }
	.label {
		display: flex; align-items: center; gap: var(--s-2);
		color: var(--text-muted); font: var(--t-footnote); font-weight: 600;
		letter-spacing: 0.08em; text-transform: uppercase;
	}
	.label::before { content: ''; width: var(--s-2); height: var(--s-2); border-radius: 50%; background: var(--accent); }
	.name {
		color: var(--text); font: var(--t-title2); font-weight: 700;
		letter-spacing: var(--t-title2-track);
		text-wrap: balance;
		overflow-wrap: anywhere;
		max-inline-size: 100%;
		text-decoration: none;
	}
	.name:hover { text-decoration: underline; }
	.name:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	.logo { max-width: min(100%, calc(var(--s-16) * 4)); max-height: var(--s-16); }
	.code { color: var(--text); font: var(--t-headline); font-weight: 600; }
	.left { color: var(--text-muted); font-weight: 400; }
	.count { color: var(--text-muted); font: var(--t-subhead); font-variant-numeric: tabular-nums; }
	.bar { width: min(calc(var(--s-16) * 4), 100%); }
	.server { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-1) var(--s-4); color: var(--text-muted); font: var(--t-subhead); }

	@media (max-width: 1023px) {
		.hero { grid-template-columns: minmax(0, 1fr) 40%; gap: var(--s-2) var(--s-3); padding: var(--s-4); }
		.panel { display: contents; }
		.art { grid-area: 1 / 2 / 3 / 3; align-self: stretch; border-radius: var(--r-card); }
		.label { grid-area: 1 / 1; align-self: end; }
		.code { grid-area: 2 / 1; font: var(--t-title1); letter-spacing: var(--t-title1-track); }
		.left { display: block; font: var(--t-subhead); letter-spacing: normal; margin-block-start: var(--s-1); }
		.name, .count, .bar, .server, .hero :global(.actions) { grid-column: 1 / -1; }
		.name { margin-block-start: var(--s-2); font: var(--t-title3); letter-spacing: var(--t-title3-track); }
		.bar { width: 100%; }
	}

	@media (max-width: 767px) {
		.name { display: flex; align-items: center; min-block-size: var(--tap); }
	}
</style>
