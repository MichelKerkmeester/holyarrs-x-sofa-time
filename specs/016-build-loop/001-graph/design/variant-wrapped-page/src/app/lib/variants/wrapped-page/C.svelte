<script lang="ts">
	// Variant C, "Full screen art": the most watched title's poster fills the
	// whole view and fades into the ground, and the facts stand at the foot of
	// it like the end credits of a film.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
	import { busiestDayLabel } from '#lib/mediaservers/month.svelte.ts';
	import Shell from './Shell.svelte';
	import { backdropOf } from './parts.ts';
	import type { WrappedPageProps } from './types.ts';

	let { whose, heading, summary, estimated, actions, onclose, inline = false }: WrappedPageProps = $props();

	const hid = $props.id();
	const top = $derived(summary.top_show);
	const art = $derived(top?.poster ? sized(top.poster, 'large') : backdropOf(summary));
	let gone = $state('');
</script>

{#snippet picture()}
	<div class="ground" aria-hidden="true">
		{#if art && art !== gone}<img src={art} alt="" onerror={() => (gone = art)} />{/if}
		<span></span>
	</div>
{/snippet}

<Shell {inline} {onclose} {estimated} {actions} labelledby={hid} backdrop={picture}>
	<div class="credits">
		<p class="whose">{whose}</p>
		<h2 id={hid}>{heading}</h2>
		<dl class="numbers">
			<div><dt>{tn('mediaservers.month.wrapped.episodes', summary.episodes)}</dt><dd>{summary.episodes}</dd></div>
			<div><dt>{tn('mediaservers.month.wrapped.movies', summary.movies)}</dt><dd>{summary.movies}</dd></div>
			<div><dt>{t('mediaservers.month.wrapped.watched')}</dt><dd>{t('mediaservers.month.wrapped.hours', { n: summary.about_hours })}</dd></div>
		</dl>
		<dl class="rows">
			{#if top}
				<div>
					<dt>{t('mediaservers.month.wrapped.mostWatched')}</dt>
					<dd>
						<strong>{top.title || t('mediaservers.month.noTitle')}</strong>
						<span>{tn('mediaservers.month.wrapped.topShowPlays', top.plays)}</span>
						{#if top.title_id === 0}<span>{t('mediaservers.month.notOnServer')}</span>{/if}
					</dd>
				</div>
			{/if}
			{#if summary.busiest_day}
				<div>
					<dt>{t('mediaservers.month.wrapped.busiestDay')}</dt>
					<dd>
						<strong>{busiestDayLabel(summary.busiest_day.date)}</strong>
						<span>{tn('mediaservers.month.wrapped.busiestPlays', summary.busiest_day.plays)}</span>
					</dd>
				</div>
			{/if}
			{#if summary.top_genre}
				<div>
					<dt>{t('mediaservers.month.wrapped.topGenre')}</dt>
					<dd><strong>{summary.top_genre}</strong></dd>
				</div>
			{/if}
		</dl>
	</div>
</Shell>

<style>
	.ground {
		position: absolute;
		inset: 0;
		z-index: -1;
		background: var(--surface-2);
	}
	.ground img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top;
	}
	.ground span {
		position: absolute;
		inset: 0;
		background:
			linear-gradient(to bottom, color-mix(in oklab, var(--surface-1) 92%, transparent), transparent 18%),
			linear-gradient(
				to top,
				var(--surface-1) 34%,
				color-mix(in oklab, var(--surface-1) 90%, transparent) 50%,
				transparent 72%
			);
	}
	.credits {
		flex: 1 0 auto;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding: calc(var(--s-16) * 2) var(--s-5) 0;
		text-align: center;
	}
	p,
	h2,
	dl,
	dd {
		margin: 0;
	}
	dt,
	dd span {
		font: var(--t-subhead);
		color: var(--text-muted);
	}
	.whose {
		color: var(--accent-text);
		font: var(--t-headline);
	}
	h2 {
		font: var(--t-large-title);
		letter-spacing: var(--t-large-title-track);
	}
	.numbers {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		margin-block: var(--s-4);
	}
	.numbers > div {
		display: flex;
		flex-direction: column-reverse;
	}
	.numbers > div + div {
		border-inline-start: var(--border-w) solid var(--line-strong);
	}
	.numbers dd {
		font: var(--t-title1);
	}
	.rows > div {
		display: grid;
		grid-template-columns: 1fr 2fr;
		gap: var(--s-4);
		align-items: baseline;
		padding-block: var(--s-2);
		border-top: var(--border-w) solid var(--line);
	}
	.rows dt {
		text-align: end;
	}
	.rows dd {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--s-2);
		text-align: start;
	}
	.rows strong {
		font: var(--t-headline);
	}
</style>
