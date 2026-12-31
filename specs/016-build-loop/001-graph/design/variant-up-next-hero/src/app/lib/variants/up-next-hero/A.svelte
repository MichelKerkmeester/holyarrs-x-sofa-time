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
		<p class="label">{f.label}</p>
		<a class="name" {href}>{#if show.logo}<img class="logo" src={show.logo} alt={show.name} />{:else}{show.name}{/if}</a>
		<p class="code">{f.code}{#if f.left > 0}<span class="left">{' '}{t('watch.left', { n: f.left })}</span>{/if}</p>
		<p class="count">{f.count}</p>
		<div class="bar"><ProgressBar value={f.percent} label={f.count} size="sm" tone="neutral" /></div>
		<div class="server">
			<span>{f.server}</span>
			{#if status}{@render status(show)}{/if}
		</div>
		<HeroActions {...props} {f} cinema />
	</div>
</article>

<style>
	.hero {
		position: relative;
		overflow: hidden;
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--on-art-ink);
		min-height: calc(var(--s-16) * 4);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.backdrop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 30%; }
	.scrim { position: absolute; inset: 0; }
	@media (min-width: 768px) {
		.backdrop {
			width: 54%;
			inset-inline: 0 auto;
			object-position: center 16%;
		}
		.scrim {
			background: linear-gradient(to right, var(--on-art-scrim-none) 26%, var(--on-art-ink) 54%);
		}
		.scrim:dir(rtl) {
			background: linear-gradient(to left, var(--on-art-scrim-none) 26%, var(--on-art-ink) 54%);
		}
		.backdrop ~ .content {
			margin-inline-start: auto;
			max-width: max(62%, calc(var(--s-16) * 7));
		}
		.backdrop ~ .content:has(:global(.marks)) {
			max-width: max(62%, calc(var(--s-16) * 10));
		}
		.hero { container-type: inline-size; }
		@container (width < 900px) {
			.backdrop:has(~ .content :global(.marks)) { width: 44%; }
			.scrim:has(~ .content :global(.marks)) { background: var(--on-art-scrim); }
		}
	}
	.content {
		position: relative; z-index: 1;
		display: flex; flex-direction: column; align-items: center;
		gap: var(--s-2);
		padding: var(--s-6);
		box-sizing: border-box;
		width: 100%;
		text-align: center;
	}
	.label {
		display: flex; align-items: center; gap: var(--s-2);
		color: var(--on-art-muted); font: var(--t-footnote); font-weight: 600;
		letter-spacing: 0.08em; text-transform: uppercase;
	}
	.label::before { content: ''; width: var(--s-2); height: var(--s-2); border-radius: 50%; background: var(--accent); }
	.name {
		color: var(--on-art); font: var(--t-title1); font-weight: 700;
		letter-spacing: var(--t-title1-track);
		text-wrap: balance;
		overflow-wrap: anywhere;
		max-inline-size: 100%;
		text-decoration: none;
	}
	.name:hover { text-decoration: underline; }
	.name:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	.logo { max-width: min(100%, calc(var(--s-16) * 5)); max-height: var(--s-16); }
	.code { color: var(--on-art-soft); font: var(--t-headline); font-weight: 600; }
	.left { color: var(--on-art-muted); font-weight: 400; }
	.count { color: var(--on-art-muted); font: var(--t-subhead); font-variant-numeric: tabular-nums; }
	.bar { width: min(calc(var(--s-16) * 5), 100%); }
	.bar :global(.ui-progress .track) { background: var(--on-art-fill); }
	.bar :global(.ui-progress i) { background: var(--on-art); }
	.server { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--s-1) var(--s-4); color: var(--on-art-soft); font: var(--t-subhead); }

	@media (max-width: 767px) {
		.content { padding: var(--s-4); }
		.backdrop { height: calc(var(--s-16) * 5); object-position: center top; }
		.backdrop ~ .content { padding-block-start: calc(var(--s-16) * 2 + var(--s-4)); }
		.scrim {
			background: linear-gradient(var(--on-art-scrim-none) var(--s-16),
				var(--on-art-scrim) calc(var(--s-16) * 2.5), var(--on-art-ink) calc(var(--s-16) * 5));
		}
		.name { display: flex; align-items: center; min-block-size: var(--tap); }
	}
</style>
