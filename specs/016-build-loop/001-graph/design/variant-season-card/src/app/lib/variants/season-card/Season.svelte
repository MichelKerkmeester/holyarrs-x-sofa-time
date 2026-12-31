<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';
	import Menu from '#lib/ui/Menu.svelte';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import { date } from '#lib/core/format.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { SeasonCardProps } from './types.ts';
	import { seasonStateLine, seasonDateLine, showDownload, canMarkSeason, hasDots, seasonMenuItems, watchedLine } from './shared.ts';
	import TickCircle from '#lib/shows/TickCircle.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';

	let {
		form,
		season,
		open = false,
		manage = false,
		canMark = false,
		canSave = false,
		titleId,
		busy = false,
		watched = 0,
		nextUp = null,
		percent = null,
		ontoggle,
		ondownload,
		oncheck,
		onsave,
		onmark,
		children
	}: SeasonCardProps & { form: 'A' | 'B' | 'C' | 'D' | 'E' } = $props();

	const st = $derived(seasonStateLine(season.facts, percent));
	const dateLine = $derived(seasonDateLine(season, open, nextUp, (d) => date(d)));
	const showDl = $derived(showDownload(season, manage));
	const markable = $derived(canMarkSeason(canMark, watched, season.episodes));
	const dots = $derived(hasDots(titleId, manage, markable));
	const dotsLabel = $derived(t('shows.seasonCard.actions', { season: season.label }));
	const menuItems = $derived(
		seasonMenuItems({ season, manage, canMark: markable, canSave, busy, inLibrary: season.facts?.in_library ?? 0, ondownload, oncheck, onsave, onmark })
	);
	let broken = $state<string>();
	const picture = $derived(season.art && season.art !== broken ? season.art : null);
	const segments = $derived(Math.min(24, Math.max(0, season.episodes)));
</script>

<article class="sc-wrap sc-{form}" class:expanded={open} data-testid="season-card">
	<div class="sc-layout">
		<div class="sc-summary">
			{#if form === 'A' || form === 'C' || form === 'E'}
				<div class="sc-picture" aria-hidden="true">
					{#if picture}
						<img src={picture} alt="" loading="lazy" decoding="async" onerror={() => broken = picture ?? undefined} />
					{:else}
						<ArtPlaceholder name={season.label} shape="wide" />
					{/if}
				</div>
			{/if}
			<button
				type="button"
				class="sc-title"
				data-testid="season-head"
				aria-expanded={open}
				aria-controls={open && children ? 'season-body-' + season.number : undefined}
				onclick={() => ontoggle(season.number)}
			>
				<span>{season.label}</span>
				<Icon name={open ? 'chevronUp' : 'chevronDown'} size={16} />
			</button>
			<span class="sc-date">
				{#each dateLine.split(' · ') as fact, i}
					{i ? ' ' : ''}<span>{fact}{i < dateLine.split(' · ').length - 1 ? ' ·' : ''}</span>
				{/each}
			</span>
			{#if st.word}
				<div class="sc-state sc-{st.key}">
					<span>{#if st.icon}<Icon name={st.icon} size={14} />{/if}{st.word}</span>
					{#if st.percent != null}
						<ProgressBar value={st.percent} label={st.word} tone="info" size="sm" on={form === 'A' ? 'art' : 'surface'} />
					{/if}
				</div>
			{/if}
			<div class="sc-tick">
				<TickCircle {watched} total={season.episodes} />
				{#if form === 'D'}<span aria-hidden="true">{watchedLine(watched, season.episodes)}</span>{/if}
			</div>
			{#if form === 'D' && segments}
				<div class="sc-meter" aria-hidden="true">
					{#each Array(segments) as _, i}
						<span style:--fill={Math.min(100, Math.max(0, (watched / season.episodes * segments - i) * 100)) + '%'}></span>
					{/each}
				</div>
			{/if}
			{#if dots || showDl}
				<div class="sc-tools">
					{#if dots}<Menu label={dotsLabel} icon="more" items={menuItems} width={240} />{/if}
					{#if showDl}
						<IconButton
							icon="download"
							size="sm"
							label={t('shows.seasonCard.downloadSeason', { season: season.label.toLowerCase() })}
							disabled={busy}
							onclick={() => ondownload(season.number)}
						/>
					{/if}
				</div>
			{/if}
		</div>
		{#if open && children}
			<div class="sc-list">{@render children()}</div>
		{/if}
	</div>
</article>

<style>
	.sc-wrap { container: season / inline-size; min-inline-size: 0; color: var(--text); }
	.sc-layout { background: var(--surface-1); border-radius: var(--r-panel); border: var(--border-w) solid var(--line); }
	.sc-summary {
		position: relative;
		display: grid;
		align-items: center;
		grid-template-columns: minmax(0, 1fr) auto auto;
		grid-template-areas: "title tick tools" "date date tools" "state state tools";
		padding: var(--s-4);
		padding-inline-end: var(--s-2);
		border-radius: inherit;
	}
	.expanded .sc-summary { border-end-start-radius: 0; border-end-end-radius: 0; }
	.sc-title {
		grid-area: title; position: static;
		display: flex;
		align-items: center;
		gap: var(--s-2);
		min-inline-size: 0;
		text-align: start;
		background: transparent;
		border: 0;
		padding: 0;
		font: var(--t-title3);
		color: inherit;
		cursor: pointer;
		overflow-wrap: anywhere;
	}
	.sc-title :global(svg) { flex: none; }
	/* The whole summary opens, with independent controls above its hit area. */
	.sc-title::after { content: ''; position: absolute; inset: 0; z-index: 1; border-radius: var(--r-panel); }
	.sc-title:focus-visible { outline: none; }
	.sc-title:focus-visible::after { box-shadow: var(--focus-ring); }
	.sc-title:hover::after { background: color-mix(in srgb, currentColor 5%, transparent); }
	.sc-date { grid-area: date; margin-block-start: var(--s-1); font: var(--t-footnote); color: var(--text-muted); text-wrap: pretty; }
	.sc-date > span { display: inline-block; }
	.sc-state { grid-area: state; min-inline-size: 0; overflow-wrap: anywhere; justify-self: start; margin-block-start: var(--s-2); font: var(--t-footnote); color: var(--text-muted); }
	.sc-state > span, .sc-tick { display: flex; align-items: center; gap: var(--s-1); }
	.sc-state :global(.ui-progress) { margin-block-start: var(--s-1); }
	.sc-onServer { color: var(--ok-text); }
	.sc-failed { color: var(--fail-text); }
	.sc-missing { color: var(--wait-text); }
	.sc-downloading { color: var(--info-text); }
	.sc-tick { grid-area: tick; justify-self: start; min-inline-size: 0; overflow-wrap: anywhere; }
	.sc-tools { position: relative; z-index: 2; grid-area: tools; display: flex; flex-direction: column; align-items: center; margin-block: calc(-1 * var(--s-2)); }
	.sc-tools :global(.trigger.icon), .sc-tools :global(.ui-ibtn) { inline-size: var(--tap); block-size: var(--tap); }
	.sc-tools :global(.ui-ibtn) { color: var(--text-muted); background: transparent; }
	.sc-tools :global(.ui-ibtn:hover) { background: var(--surface-3); }
	.sc-picture { grid-area: art; position: relative; overflow: hidden; background: var(--surface-2); }
	.sc-picture img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }

	/* A keeps the faces at the far end of a shallow panorama. */
	.sc-A .sc-summary {
		isolation: isolate;
		color: var(--on-art);
		background: var(--on-art-ink);
		min-block-size: calc(var(--s-16) * 2 + var(--s-4));
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-areas: "tick . tools" "title title tools" "date date tools" "state state tools";
		grid-template-rows: 1fr auto auto auto;
	}
	.sc-A .sc-picture { position: absolute; inset: 0; grid-area: auto; z-index: -1; border-radius: inherit; background: inherit; }
	.sc-A .sc-picture img { width: 85%; inset-inline-start: auto; object-position: center 32%; }
	.sc-A .sc-picture::after {
		content: ''; position: absolute; inset: 0;
		background: linear-gradient(90deg, var(--on-art-ink) 15%, var(--on-art-scrim-none) 82%),
			linear-gradient(0deg, var(--on-art-scrim), var(--on-art-scrim-none) 80%);
	}
	.sc-A:dir(rtl) .sc-picture::after { transform: scaleX(-1); }
	.sc-A .sc-tools { align-self: start; gap: var(--s-1); }
	.sc-A .sc-tools :global(button.trigger), .sc-A .sc-tools :global(button.ui-ibtn) { background: var(--on-art-scrim-mid); color: var(--on-art); }
	.sc-A .sc-tools :global(button.trigger:hover), .sc-A .sc-tools :global(button.ui-ibtn:hover) { background: var(--on-art-scrim); }
	.sc-A .sc-tick { align-self: start; margin-block-end: var(--s-3); }
	.sc-A .sc-tick :global(.tick:not(.full, .partial)) { border-color: var(--on-art-muted); }
	.sc-A .sc-tick :global(.tick.partial) { background: conic-gradient(var(--ok-on-art) calc(var(--p) * 1%), var(--on-art-ring) 0); }
	.sc-A .sc-title { font: var(--t-title2); }
	.sc-A .sc-date, .sc-A .sc-state { color: var(--on-art-soft); }
	.sc-A .sc-onServer { color: var(--ok-on-art); }
	.sc-A .sc-failed { color: var(--fail-on-art); }

	/* B aligns watched circles down the leading edge. */
	.sc-B .sc-layout { background: transparent; border: 0; border-block-end: var(--border-w) solid var(--line); border-radius: 0; }
	.sc-B .sc-summary {
		padding: var(--s-2) 0 var(--s-4);
		grid-template-columns: var(--s-10) minmax(0, 1fr) auto;
		grid-template-areas: "tick title tools" "tick date tools" "tick state tools";
	}
	.sc-B .sc-title { font: var(--t-headline); }
	.sc-B .sc-state { margin-block-start: var(--s-1); }
	.sc-B .sc-tools { flex-direction: row; margin: 0; }

	/* C uses a still as the index to the list. */
	.sc-C .sc-summary {
		grid-template-columns: 30% minmax(0, 1fr) auto;
		grid-template-areas: "art title tools" "art date tools" "art state tools";
		padding-block: var(--s-3); padding-inline: var(--s-3) var(--s-1);
	}
	.sc-C .sc-picture { align-self: stretch; min-block-size: var(--s-16); border-radius: var(--r-btn); margin-inline-end: var(--s-3); }
	.sc-C .sc-tick { grid-area: art; position: relative; align-self: end; padding: var(--border-w); margin: var(--s-1); background: var(--surface-1); border-radius: 50%; }
	.sc-C .sc-title { font: var(--t-headline); }
	.sc-C .sc-state { margin-block-start: var(--s-1); }

	/* D separates viewing progress from the server's download bar. */
	.sc-D .sc-summary {
		grid-template-areas: "title title tools" "date date tools" "meter meter meter" "tick state state";
		grid-template-columns: minmax(0, 1fr) auto auto;
		padding: var(--s-4);
	}
	.sc-D .sc-tools { flex-direction: row; grid-row: 1 / 3; }
	.sc-D .sc-meter { grid-area: meter; display: flex; gap: var(--s-1); margin-block: var(--s-4) var(--s-3); }
	.sc-meter span { flex: 1; block-size: var(--s-2); border-radius: var(--r-sm); background: linear-gradient(90deg, var(--ok) var(--fill), var(--surface-3) var(--fill)); }
	.sc-meter:dir(rtl) span { transform: scaleX(-1); }
	.sc-D .sc-tick { font: var(--t-footnote); gap: var(--s-2); margin-inline-end: var(--s-2); }
	.sc-D .sc-state { justify-self: end; margin: 0; }

	/* E opens into a guide with the season cover beside the episodes. */
	.sc-E .sc-summary {
		padding: 0;
		grid-template-columns: minmax(0, 1fr) auto auto;
		grid-template-areas: "art art art" "title tick tools" "date date date" "state state state";
		padding-block-end: var(--s-4);
	}
	.sc-E .sc-picture { aspect-ratio: 3 / 1; width: 100%; border-start-start-radius: inherit; border-start-end-radius: inherit; margin-block-end: var(--s-4); }
	.sc-E img { object-position: center 32%; }
	.sc-E .sc-title, .sc-E .sc-date, .sc-E .sc-state { margin-inline-start: var(--s-4); }
	.sc-E .sc-tools { margin-inline: var(--s-1); flex-direction: row; }
	.sc-E .sc-tick { margin-inline-start: var(--s-2); }
	.sc-E .sc-date { margin-inline-end: var(--s-4); }

	.sc-list { container: episodes / inline-size; padding: var(--s-2) var(--s-4); border-block-start: var(--border-w) solid var(--line); min-inline-size: 0; }
	.sc-list :global(.c-st)::before { content: none; }
	.sc-list :global(.c-after:empty), .sc-list :global(.c-act:empty) { display: none; }
	.sc-list :global(.ep.compact .c-tick) { justify-content: center; min-inline-size: var(--tap); }
	.sc-list :global(.ep.compact .num) { font: var(--t-subhead); font-variant-numeric: tabular-nums; }
	.sc-B .sc-list { padding-inline: 0; }
	.sc-D .sc-list :global(.ep.compact .num) {
		display: grid; place-items: center; min-block-size: var(--s-8);
		background: var(--surface-2); border-radius: var(--r-sm); color: var(--text);
	}
	@container episodes (max-width: 42rem) {
		.sc-list :global(.ep.compact) {
			grid-template-columns: var(--s-6) minmax(0, 1fr) auto auto;
			gap: var(--s-1) var(--s-2);
			padding-block: var(--s-3);
		}
		.sc-list :global(.ep.compact .num) { display: block; grid-column: 1; grid-row: 1; align-self: start; }
		.sc-list :global(.ep.compact .c-name) { grid-column: 2 / 4; grid-row: 1; }
		.sc-list :global(.ep.compact .c-meta) { grid-column: 2 / 4; grid-row: 2; white-space: normal; }
		.sc-list :global(.ep.compact .c-st) { display: inline; white-space: nowrap; }
		.sc-list :global(.ep.compact .c-note) { display: block; white-space: normal; text-wrap: balance; }
		.sc-list :global(.ep.compact .note-sep) { display: none; }
		.sc-list :global(.ep.compact .c-tick) { grid-column: 4; grid-row: 1 / 3; }
		.sc-list :global(.ep.compact .c-act) { grid-column: 2 / 5; grid-row: 3; }
		.sc-list :global(.ep.compact .c-act:has(.save)) { grid-column: 3; grid-row: 1; align-self: start; margin-block: calc(-1 * var(--s-3)); }
		.sc-list :global(.ep.compact:has(.save) .c-name) { grid-column: 2; }
		.sc-list :global(.ep.compact .save) { min-inline-size: var(--tap); }
	}
	@container season (max-width: 19rem) {
		.sc-B .sc-tools, .sc-D .sc-tools { flex-direction: column; }
		.sc-D .sc-summary { grid-template-areas: "title title tools" "date date tools" "meter meter meter" "tick tick tick" "state state state"; }
		.sc-D .sc-state { margin-block-start: var(--s-2); justify-self: start; }
	}
	@container season (min-width: 34rem) {
		.sc-tools { flex-direction: row; }
		.sc-A .sc-summary {
			padding: var(--s-5);
			background: var(--surface-1);
			color: var(--text);
			min-block-size: clamp(calc(2 * var(--s-16)), 20cqi, calc(3 * var(--s-16)));
			grid-template-areas: "tick title tools" "date date tools" "state state tools";
			grid-template-rows: auto auto auto;
			align-content: center;
			column-gap: var(--s-3);
		}
		.sc-A .sc-title { font: var(--t-title1); }
		.sc-A .sc-tick { margin: 0; align-self: center; }
		.sc-A .sc-picture img { width: 68%; object-position: center 27%; }
		.sc-A .sc-picture::after {
			background: linear-gradient(90deg, var(--surface-1) 32%, transparent 62%);
		}
		.sc-A .sc-date, .sc-A .sc-state { color: var(--text-muted); }
		.sc-A .sc-onServer { color: var(--ok-text); }
		.sc-A .sc-failed { color: var(--fail-text); }
		.sc-A .sc-downloading { color: var(--info-text); }
		.sc-A .sc-missing { color: var(--wait-text); }
		.sc-A .sc-state :global(.ui-progress .track) { background: var(--surface-3); }
		.sc-A .sc-tick :global(.tick:not(.full, .partial)) { border-color: var(--line-strong); }
		.sc-A .sc-tick :global(.tick.partial) { background: conic-gradient(var(--ok) calc(var(--p) * 1%), var(--line-strong) 0); }
		.sc-A .sc-tools { align-self: center; }
		.sc-B .sc-summary {
			grid-template-columns: var(--s-10) minmax(0, 1fr) auto auto;
			grid-template-areas: "tick title state tools" "tick date state tools";
		}
		.sc-B .sc-state, .sc-C .sc-state { margin: 0; margin-inline: var(--s-4); }
		.sc-C .sc-summary {
			grid-template-columns: calc(var(--s-16) * 2) minmax(0, 1fr) auto auto;
			grid-template-areas: "art title state tools" "art date state tools";
			grid-template-rows: 1fr 1fr;
			min-block-size: calc(var(--s-16) + var(--s-6));
		}
		.sc-C .sc-title { align-self: end; font: var(--t-title3); }
		.sc-C .sc-date { align-self: start; }
		.sc-D .sc-summary {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto auto;
			grid-template-areas: "title tick state tools" "date meter state tools";
			column-gap: var(--s-4);
		}
		.sc-D .sc-meter { margin: 0; }
		.sc-E:not(.expanded) .sc-summary {
			grid-template-columns: 35% minmax(0, 1fr) auto auto;
			grid-template-areas: "art title tick tools" "art date date date" "art state state state";
			padding-block: 0;
		}
		.sc-E:not(.expanded) .sc-picture { aspect-ratio: auto; margin: 0; align-self: stretch; min-block-size: calc(2 * var(--s-16)); border-start-end-radius: 0; border-end-start-radius: inherit; }
		.sc-E:not(.expanded) .sc-title, .sc-E:not(.expanded) .sc-tick { margin-block-start: var(--s-4); }
		.sc-E:not(.expanded) .sc-tools { margin-block-start: var(--s-2); }
		.sc-E:not(.expanded) .sc-state { margin-block-end: var(--s-4); }
		.sc-E.expanded .sc-picture { max-block-size: calc(3 * var(--s-16)); }
	}
	@container season (min-width: 56rem) {
		.sc-E.expanded .sc-layout { display: grid; grid-template-columns: 30% minmax(0, 1fr); }
		.sc-E.expanded .sc-summary { align-self: start; position: sticky; inset-block-start: var(--s-16); }
		.sc-E.expanded .sc-picture { aspect-ratio: 16 / 9; border-start-end-radius: 0; }
		.sc-E.expanded .sc-list { border-block-start: none; border-inline-start: var(--border-w) solid var(--line); }
	}
</style>
