<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import { rowFacts } from './row-facts.ts';
	import type { UpNextRowVariantProps } from './types.ts';

	let {
		form,
		show,
		canDownload = false,
		searching = false,
		ondownload,
		pending = false,
		ontick,
		ondrop,
		dropping = false
	}: UpNextRowVariantProps & { form: 'A' | 'B' | 'C' | 'D' | 'E' } = $props();

	let busy = $state(false);
	const href = $derived(to(`/library/${show.title_id}`));
	const f = $derived(rowFacts(show, canDownload));

	async function press() {
		if (busy || searching) return;
		busy = true;
		try {
			await ondownload?.(show);
		} finally {
			busy = false;
		}
	}
</script>


<div class="frame">
	<article class={form} data-testid="up-next-row">
		{#if form === 'A' && (show.backdrop || show.poster)}
			<img class="scene" src={show.backdrop || show.poster || undefined} alt="" />
		{/if}
		<a class="pic" {href} tabindex="-1" aria-hidden="true">
			<Poster src={show.poster} name={show.name} />
		</a>
		<a class="name" {href}>{show.name}</a>
		{#if form === 'D'}
			<div class="dial">
				<svg viewBox="0 0 48 48" aria-hidden="true">
					<circle cx="24" cy="24" r="22" />
					<circle cx="24" cy="24" r="22" pathLength="100" stroke-dasharray="{f.percent} 100" transform="rotate(-90 24 24)" />
				</svg>
				<bdi>{f.code}</bdi>
			</div>
		{/if}
		<div class="episode">
			{#if form !== 'D'}<bdi>{f.code}</bdi>{/if}
			{#if f.left > 0}<span>{t('watch.left', { n: f.left })}</span>{/if}
			{#if show.again}<span class="again">{t('watch.again')}</span>{/if}
		</div>
		<div class="meter">
			{#if form !== 'D'}
				<ProgressBar value={f.percent} label={f.count} size="sm" tone="neutral" on={form === 'A' ? 'art' : 'surface'} />
			{/if}
			<span>{f.count}</span>
		</div>
		<div class="state" class:downloading={show.next.state === 'downloading'}>
			{#if f.download}
				<Button
					size="sm"
					variant={form === 'C' || form === 'D' ? 'plain' : 'secondary'}
					icon="download"
					{busy}
					aria-disabled={searching || undefined}
					aria-label={t('watch.action.downloadAria', { name: show.name, code: f.code })}
					onclick={press}
				>
					{searching ? t('watch.state.searching') : t('watch.action.download')}
				</Button>
			{:else}
				<span>{f.word}</span>
			{/if}
		</div>
		{#if ontick}
			<div class="mark">
				<PlayTick
					kind="show"
					target={f.target}
					season={f.raw.season}
					episode={f.raw.episode}
					displaySeason={show.next.season}
					displayEpisode={show.next.episode}
					name={show.name}
					pressed={false}
					{pending}
					ontick={(episodes) => ontick(show, episodes)}
				/>
			</div>
		{/if}
		{#if ondrop}
			<div class="more"><DropMenu name={show.name} busy={dropping} ondrop={() => ondrop(show)} /></div>
		{/if}
	</article>
</div>

<style>
	.frame { container-type: inline-size; }
	.frame:not(:first-child) article:not(.A, .B) { border-block-start: var(--border-w) solid var(--line); }
	article {
		position: relative;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto auto auto;
		grid-template-areas: 'pic name state mark more' 'pic episode state mark more' 'pic meter state mark more';
		align-items: center;
		gap: var(--s-1) var(--s-2);
		padding: var(--s-3) var(--s-4);
		color: var(--text-muted);
		font: var(--t-subhead);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.pic { grid-area: pic; width: var(--s-12); margin-inline-end: var(--s-1); }
	.name {
		grid-area: name;
		position: relative;
		color: var(--text);
		font: var(--t-headline);
		text-decoration: none;
		border-radius: var(--r-sm);
	}
	.name:hover { text-decoration: underline; }
	.name:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.episode { grid-area: episode; display: flex; flex-wrap: wrap; gap: var(--s-1) var(--s-2); align-items: baseline; }
	bdi { color: var(--text); font-weight: 600; }
	.again { color: var(--info-text); }
	.meter { grid-area: meter; display: flex; align-items: center; gap: var(--s-2); font: var(--t-footnote); }
	.meter :global(.ui-progress) { flex: 1; }
	.state { grid-area: state; display: flex; align-items: center; min-width: 0; }
	.mark { grid-area: mark; display: grid; place-items: center; }
	.more { grid-area: more; }
	.A, .B { border-radius: var(--r-card); border: var(--border-w) solid var(--line); overflow: hidden; }

	.A {
		isolation: isolate;
		background: var(--on-art-scrim);
		color: var(--on-art-soft);
		padding: var(--s-4);
		grid-template-areas: 'pic name state mark more' 'pic episode state mark more' 'meter meter meter meter meter';
	}
	.scene, .A::before {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center 38%;
		z-index: -2;
	}
	.A::before {
		content: '';
		z-index: -1;
		background: linear-gradient(to top, var(--on-art-scrim), var(--on-art-scrim-none) 75%),
			linear-gradient(90deg, var(--on-art-scrim), var(--on-art-scrim-mid) 55%, var(--on-art-scrim-none));
	}
	.A:dir(rtl)::before, .dial:dir(rtl) svg { transform: scaleX(-1); }
	.A .name { align-self: end; font: var(--t-title3); }
	.A .episode { align-self: start; }
	.A :is(.name, bdi, .again, .state) { color: var(--on-art); }
	.A :is(.state, .mark, .more) :global(:is(.ui-btn, .tick, .trigger.icon):focus-visible) {
		outline: var(--s-1) solid var(--on-art);
		outline-offset: var(--border-w);
	}
	.A .meter { margin-block-start: var(--s-2); }
	.A .meter :global(i.neutral) { background: var(--on-art); }
	.A .state span { background: var(--on-art-scrim); padding: var(--s-2); border-radius: var(--r-btn); }
	.A :is(.state, .mark, .more) :global(:is(.ui-btn, .tick, .trigger.icon)) {
		color: var(--on-art);
		background: var(--on-art-scrim-mid);
		box-shadow: inset 0 0 0 var(--border-w) var(--on-art-ring);
	}
	.A :is(.state, .mark, .more) :global(:is(.ui-btn, .tick, .trigger.icon):hover) { background: var(--on-art-scrim); }

	.B { background: var(--surface-1); padding-inline-start: 0; column-gap: var(--s-3); }
	.B .pic {
		position: relative;
		align-self: stretch;
		width: calc(var(--s-16) + var(--s-2));
		margin: calc(-1 * var(--s-3)) 0;
	}
	.B .pic :global(.poster) { position: absolute; inset: 0; width: 100%; height: 100%; border: none; border-radius: 0; }
	.B .meter { flex-direction: row-reverse; }
	.B .meter :global(i.neutral) { background: var(--text-muted); }
	:is(.B, .D) .state.downloading span { color: var(--info-text); }

	.C {
		grid-template-columns: auto minmax(0, 1fr) minmax(0, 22%) auto auto auto;
		grid-template-areas: 'pic name meter state mark more' 'pic episode meter state mark more';
		padding-block: var(--s-2);
	}
	.C .pic { width: var(--s-8); }
	.C .name { font: var(--t-callout); font-weight: 600; }
	.C .episode, .C .state { font: var(--t-footnote); }
	.C .meter { flex-direction: column-reverse; align-items: start; gap: var(--s-1); }
	.C .meter :global(.ui-progress) { width: 100%; flex: auto; }
	.C .state { width: calc(var(--s-16) + var(--s-12)); justify-content: center; }
	.C .state span { background: var(--surface-2); padding: var(--s-1) var(--s-2); border-radius: var(--r-pill); }

	.D {
		grid-template-columns: auto auto minmax(0, 1fr) auto auto auto;
		grid-template-areas: 'dial pic name state mark more' 'dial pic episode state mark more' 'dial pic meter state mark more';
	}
	.D .pic { width: var(--s-10); margin: 0; }
	.dial {
		grid-area: dial;
		position: relative;
		display: grid;
		place-items: center;
		width: var(--s-16);
		aspect-ratio: 1;
		padding: var(--s-2);
		text-align: center;
		font: var(--t-footnote);
	}
	.dial svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: none;
		stroke: var(--surface-3);
		stroke-width: 3;
	}
	.dial circle + circle { stroke: var(--text-muted); }

	.E {
		grid-template-columns: auto auto minmax(0, 1fr) auto auto auto;
		grid-template-areas: 'episode pic name state mark more' 'episode pic meter state mark more';
	}
	.E .episode {
		width: calc(var(--s-16) + var(--s-5));
		align-self: stretch;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		border-inline-end: var(--border-w) dashed var(--line);
		padding-inline-end: var(--s-2);
		font: var(--t-footnote);
	}
	.E bdi { font: var(--t-headline); }
	.E .pic { width: var(--s-10); }
	.E .meter :global(.track) {
		mask-image: repeating-linear-gradient(90deg, currentColor 0 calc(10% - var(--border-w)), transparent 0 10%);
	}

	@container (max-width: 580px) {
		article {
			padding: var(--s-3);
			grid-template-columns: auto minmax(0, 1fr) auto auto;
			grid-template-areas: 'pic name name name' 'pic episode episode episode' 'pic meter meter meter' 'state state mark more';
		}
		.name::after { content: ''; position: absolute; inset: 0; min-height: var(--tap); }
		.state, .mark, .more { margin-block-start: var(--s-1); }
		article .state :global(.ui-btn) { min-height: var(--tap); padding-inline: var(--s-2); max-width: 100%; white-space: normal; }
		.mark :global(.tick), .more :global(.trigger.icon) { width: var(--tap); height: var(--tap); }
		.A {
			grid-template-areas: 'pic name name name' 'pic episode episode episode' 'state state mark more' 'meter meter meter meter';
			padding: var(--s-3);
		}
		.A .meter { margin: 0; }
		.B {
			grid-template-areas: 'pic name name name' 'pic episode episode episode' 'pic meter meter meter' 'pic state mark more';
			column-gap: var(--s-1);
			padding-inline-end: var(--s-1);
		}
		.B .pic { width: min(22cqi, calc(var(--s-16) + var(--s-6))); margin-inline-end: var(--s-2); }
		.B :is(.meter, .name) { margin-inline-end: var(--s-2); }
		.B .state :global(.ui-btn) { padding-inline: var(--s-1); font: var(--t-subhead); }
		.C {
			grid-template-columns: auto minmax(0, 1fr) auto auto;
			grid-template-areas: 'pic name name name' 'pic episode episode episode' 'pic meter meter meter' 'state state mark more';
			row-gap: 0;
		}
		.C .meter { flex-direction: row; align-items: center; gap: var(--s-2); margin-block-start: var(--s-1); }
		.C .meter :global(.ui-progress) { flex: 1; width: auto; }
		.C .state { width: auto; justify-content: start; }
		.D {
			grid-template-columns: auto minmax(0, 1fr) auto auto;
			grid-template-areas: 'dial name name pic' 'dial episode episode pic' 'dial meter meter pic' 'state state mark more';
			row-gap: 0;
		}
		.D .pic { justify-self: center; }
		.D .state :global(.ui-btn), .C .state :global(.ui-btn) { padding-inline-start: 0; }
		.E {
			grid-template-columns: auto auto minmax(0, 1fr) auto auto;
			grid-template-areas: 'episode pic name name name' 'episode meter meter meter meter' 'episode state state mark more';
			column-gap: var(--s-1);
			padding-inline: var(--s-1);
		}
		.E .episode { width: calc(var(--s-16) + var(--s-3)); margin-inline-end: var(--s-1); }
		.E bdi { font: var(--t-callout); font-weight: 600; text-align: center; }
		.E :is(.meter, .name) { margin-inline-end: var(--s-2); }
		.E .pic { width: var(--s-8); }
		.E .name { font: var(--t-callout); font-weight: 600; }
		.E .state :global(.ui-btn) { font: var(--t-subhead); padding-inline: var(--s-1); }
	}
	@container (max-width: 295px) {
		.B .state :global(.ui-btn), .E .state :global(.ui-btn) { gap: var(--s-1); font: var(--t-footnote); }
	}
	@container (max-width: 255px) {
		.B { grid-template-areas: 'pic name name name' 'pic episode episode episode' 'pic meter meter meter' 'state state mark more'; }
		.B .pic { margin-block-end: 0; }
		.B .state { padding-inline-start: var(--s-1); }
	}
	@container (max-width: 280px) {
		.E { grid-template-areas: 'episode pic name name name' 'episode meter meter meter meter' 'state state state mark more'; }
		.E .state { padding-inline-start: var(--s-2); }
	}
</style>
