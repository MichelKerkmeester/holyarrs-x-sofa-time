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

<article class="hero" data-testid="watch-hero">
	{#if show.backdrop}
		<div class="art">
			<img class="backdrop" src={show.backdrop} alt="" />
		</div>
	{/if}
	<div class="panel" class:over={!!show.backdrop}>
		<p class="label">{f.label}</p>
		<a class="name" {href}>{#if show.logo}<img class="logo" src={show.logo} alt={show.name} />{:else}{show.name}{/if}</a>
		<p class="code">{f.code}{#if f.left > 0}<span class="left">{' '}{t('watch.left', { n: f.left })}</span>{/if}</p>
		<div class="meter">
			<p class="count">{f.count}</p>
			<div class="bar"><ProgressBar value={f.percent} label={f.count} size="sm" tone="neutral" /></div>
		</div>
		<div class="server">
			<span>{f.server}</span>
			{#if status}{@render status(show)}{/if}
		</div>
		<HeroActions {...props} {f} />
	</div>
</article>

<style>
	.hero {
		position: relative;
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-1);
	}
	.hero { container-type: inline-size; }
	.art {
		position: relative;
		height: calc(clamp(calc(var(--s-16) * 2.5), 20cqi, calc(var(--s-16) * 3.5)) + var(--s-4));
		overflow: hidden;
		background: var(--surface-2);
	}
	.backdrop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 16%; }
	/* The panel overlaps the art bottom with rounded top corners. Without art
	   it sits at the top of the card, plain. */
	.panel {
		position: relative;
		background: var(--surface-1);
		padding: var(--s-5) var(--s-6) var(--s-6);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-2);
	}
	.panel.over {
		margin-block-start: calc(-1 * var(--s-4));
		border-radius: var(--r-panel) var(--r-panel) 0 0;
		box-shadow: 0 calc(var(--s-1) * -1) var(--s-4) color-mix(in srgb, var(--shade) 8%, transparent);
	}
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
	.logo { max-width: min(100%, calc(var(--s-16) * 5)); max-height: var(--s-16); }
	.code { color: var(--text); font: var(--t-headline); font-weight: 600; }
	.left { color: var(--text-muted); font-weight: 400; }
	.meter { display: flex; align-items: center; gap: var(--s-3); width: 100%; }
	.count { flex: none; color: var(--text-muted); font: var(--t-subhead); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.bar { flex: 1; min-width: 0; max-width: calc(var(--s-16) * 5); }
	.server { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-1) var(--s-4); color: var(--text-muted); font: var(--t-subhead); }

	@media (min-width: 768px) {
		.panel {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 32%;
			gap: var(--s-1) var(--s-6);
			align-items: center;
			padding: var(--s-4) var(--s-6);
		}
		.label, .name, .code { grid-column: 1; justify-self: start; }
		.meter { grid-area: 1 / 2 / 3 / 3; flex-direction: column; align-items: stretch; gap: var(--s-2); }
		.count { white-space: normal; }
		.bar { flex: none; max-width: none; }
		.server { grid-area: 3 / 2; }
		.panel :global(.actions) { grid-column: 1 / -1; }
	}

	@media (max-width: 767px) {
		.art { height: auto; aspect-ratio: 16 / 10; }
		.panel.over { margin-block-start: calc(-1 * var(--s-5)); }
		.panel { padding: var(--s-4); }
		.meter { flex-wrap: wrap; gap: var(--s-2); }
		.bar { flex-basis: var(--s-16); }
		.count { flex-shrink: 1; white-space: normal; }
		.name { display: flex; align-items: center; min-block-size: var(--tap); }
	}
</style>
