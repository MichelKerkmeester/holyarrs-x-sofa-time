<script lang="ts">
	// Variant E, "Mosaic": every fact in a tile of its own size on one screen.
	// The poster is the tall tile, the hours the red one. A missing fact closes
	// its gap, so the mosaic never shows a hole.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
	import { busiestDayLabel } from '#lib/mediaservers/month.svelte.ts';
	import Shell from './Shell.svelte';
	import type { WrappedPageProps } from './types.ts';

	let { whose, heading, summary, estimated, actions, onclose, inline = false }: WrappedPageProps = $props();

	const hid = $props.id();
	const top = $derived(summary.top_show);
	const art = $derived(top?.poster ? sized(top.poster, 'large') : '');
	let gone = $state('');
</script>

<Shell {inline} {onclose} {estimated} {actions} labelledby={hid}>
	<div class="mosaic">
		<div class="title">
			<p class="whose">{whose}</p>
			<h2 id={hid}>{heading}</h2>
		</div>
		<div class="upper" class:solo={!top}>
			{#if top}
				<div class="tile most">
					<div class="picture">
						{#if art && art !== gone}<img src={art} alt="" onerror={() => (gone = art)} />{/if}
					</div>
					<div class="caption">
						<p class="label">{t('mediaservers.month.wrapped.mostWatched')}</p>
						<p class="name">{top.title || t('mediaservers.month.noTitle')}</p>
						<p class="label">{tn('mediaservers.month.wrapped.topShowPlays', top.plays)}</p>
						{#if top.title_id === 0}<p class="label">{t('mediaservers.month.notOnServer')}</p>{/if}
					</div>
				</div>
			{/if}
			<div class="tile hours">
				<p class="huge">{t('mediaservers.month.wrapped.hours', { n: summary.about_hours })}</p>
				<p class="label">{t('mediaservers.month.wrapped.watched')}</p>
			</div>
			<div class="tile">
				<p class="huge">{summary.episodes}</p>
				<p class="label">{tn('mediaservers.month.wrapped.episodes', summary.episodes)}</p>
			</div>
			<div class="tile">
				<p class="huge">{summary.movies}</p>
				<p class="label">{tn('mediaservers.month.wrapped.movies', summary.movies)}</p>
			</div>
		</div>
		{#if summary.busiest_day || summary.top_genre}
			<div class="lower">
				{#if summary.busiest_day}
					<div class="tile">
						<p class="label">{t('mediaservers.month.wrapped.busiestDay')}</p>
						<p class="name">{busiestDayLabel(summary.busiest_day.date)}</p>
						<p class="label">{tn('mediaservers.month.wrapped.busiestPlays', summary.busiest_day.plays)}</p>
					</div>
				{/if}
				{#if summary.top_genre}
					<div class="tile">
						<p class="label">{t('mediaservers.month.wrapped.topGenre')}</p>
						<p class="name">{summary.top_genre}</p>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</Shell>

<style>
	p,
	h2 {
		margin: 0;
	}
	.mosaic {
		flex: 1 0 auto;
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		padding-inline: var(--s-4);
	}
	.title {
		padding-bottom: var(--s-2);
	}
	.whose {
		color: var(--accent-text);
		font: var(--t-headline);
	}
	h2 {
		font: var(--t-large-title);
		letter-spacing: var(--t-large-title-track);
	}
	.upper {
		flex: 1;
		display: grid;
		grid-template-columns: 3fr 2fr;
		grid-template-rows: repeat(3, minmax(calc(var(--s-16) + var(--s-6)), 1fr));
		gap: var(--s-2);
	}
	.upper.solo {
		flex: 0;
		grid-template-columns: repeat(3, 1fr);
		grid-template-rows: auto;
	}
	.lower {
		display: flex;
		gap: var(--s-2);
	}
	.lower .tile {
		flex: 1;
	}
	.tile {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		min-width: 0;
		padding: var(--s-3);
		border-radius: var(--r-card);
		background: var(--surface-2);
	}
	.most {
		grid-row: 1 / -1;
		padding: 0;
		overflow: hidden;
	}
	.picture {
		position: relative;
		flex: 1;
		min-height: calc(var(--s-16) * 2);
		background: var(--surface-3);
	}
	.picture img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.caption {
		padding: var(--s-3);
	}
	.hours {
		background: var(--accent-fill);
		color: var(--text-on-red);
	}
	.huge {
		font: var(--t-large-title);
		letter-spacing: var(--t-large-title-track);
		font-variant-numeric: tabular-nums;
	}
	.label {
		font: var(--t-subhead);
		color: var(--text-muted);
	}
	.hours .label {
		color: var(--text-on-red);
	}
	.name {
		font: var(--t-title3);
		text-wrap-style: balance;
		overflow-wrap: anywhere;
	}
</style>
