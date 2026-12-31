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
	{#if show.backdrop}<img class="backdrop" src={show.backdrop} alt="" />{/if}
	<div class="scrim" aria-hidden="true"></div>
	<div class="content">
		<div class="top">
			<div class="facts">
				<p class="label">{f.label}</p>
				<a class="name" {href}>{#if show.logo}<img class="logo" src={show.logo} alt={show.name} />{:else}{show.name}{/if}</a>
				<p class="code">{f.code}{#if f.left > 0}<span class="left">{' '}{t('watch.left', { n: f.left })}</span>{/if}</p>
			</div>
			<div class="meter">
				<p class="count">{f.count}</p>
				<div class="bar"><ProgressBar value={f.percent} label={f.count} size="sm" tone="accent" /></div>
				<div class="server">
					<span>{f.server}</span>
					{#if status}{@render status(show)}{/if}
				</div>
			</div>
		</div>
		<HeroActions {...props} {f} />
	</div>
</article>

<style>
	.hero {
		position: relative;
		overflow: hidden;
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.backdrop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 30%; }
	.scrim { position: absolute; inset: 0; }
	@media (min-width: 768px) {
		.backdrop { inset-inline: auto 0; width: 48%; object-position: center 16%; }
		.scrim {
			background: linear-gradient(to right, var(--surface-1) 52%, transparent 76%);
		}
		.scrim:dir(rtl) {
			background: linear-gradient(to left, var(--surface-1) 52%, transparent 76%);
		}
		.backdrop ~ .content { width: 66%; box-sizing: border-box; }
	}
	.content {
		position: relative; z-index: 1;
		display: flex; flex-direction: column; gap: var(--s-3);
		padding: var(--s-5);
	}
	.top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-3); }
	.facts, .meter { display: contents; }
	.label, .name { flex-basis: 100%; }
	.name { width: fit-content; }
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
	.logo { max-width: min(100%, calc(var(--s-16) * 4)); max-height: calc(var(--s-16) * 0.75); }
	.code { color: var(--text); font: var(--t-subhead); font-weight: 600; }
	.left { color: var(--text-muted); font-weight: 400; }
	.count { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	@media (min-width: 768px) {
		.bar { flex: 1 1 var(--s-12); max-width: calc(var(--s-16) * 2); }
	}
	.server { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-1) var(--s-3); color: var(--text-muted); font: var(--t-footnote); }

	@media (max-width: 767px) {
		.content { padding: var(--s-4); gap: var(--s-2); }
		.top { flex-direction: column; align-items: stretch; gap: var(--s-2); }
		.label, .name { flex-basis: auto; }
		.count { order: -2; color: var(--text); font: var(--t-headline); }
		.bar { width: 100%; order: -1; margin-block-end: var(--s-3); }
		.server { font: var(--t-subhead); }
		.scrim, :global([dir='rtl']) .scrim {
			background: linear-gradient(var(--surface-1), color-mix(in srgb, var(--surface-1) 84%, transparent), var(--surface-1));
		}
		.name { display: flex; align-items: center; min-block-size: var(--tap); }
	}
</style>
