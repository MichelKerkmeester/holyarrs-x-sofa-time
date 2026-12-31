<script lang="ts">
	// Variant D: a framed data card. The poster sits inset on a visible surface,
	// and every fact below it is a labeled cell in a two-column grid, like a spec
	// sheet. The eye sees the poster, then reads the facts by their labels. No
	// fact hides inside the artwork; all of them stand on the card surface.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import { cellFacts, type PosterCellProps } from './types.ts';

	let { show, canDownload = false, ondownload, pending = false, ontick, ondrop, dropping = false }: PosterCellProps = $props();

	const f = $derived(cellFacts(show, canDownload));
</script>

<article class="cell" data-testid="poster-cell">
	<a class="link" href={f.href} tabindex="-1" aria-hidden="true">
		<Poster src={show.poster} name={show.name} />
	</a>
	<div class="body">
		<div class="name-line">
			<a class="name" href={f.href} aria-label={f.aria}>{show.name}</a>
			{#if ondrop}
				<DropMenu name={show.name} busy={dropping} ondrop={() => ondrop(show)} />
			{/if}
		</div>
		{#if f.again}<p class="again">{t('watch.again')}</p>{/if}
		<dl class="facts">
			<div class="fact">
				<dt>{t('watch.cell.next')}</dt>
				<dd>{f.code}</dd>
			</div>
			<div class="fact">
				<dt>{t('watch.cell.left')}</dt>
				<dd>{f.left > 0 ? t('watch.left', { n: f.left }) : f.left}</dd>
			</div>
			<div class="fact">
				<dt>{t('watch.cell.aired')}</dt>
				<dd>{f.count}</dd>
			</div>
			<div class="fact">
				<dt>{t('watch.cell.state')}</dt>
				<dd>{f.download ? t('watch.state.missing') : f.word}</dd>
			</div>
		</dl>
		<div class="foot">
			<ProgressBar value={f.percent} label={f.count} size="sm" tone="neutral" />
			{#if f.download}
				<Button
					size="sm"
					variant="secondary"
					icon="download"
					aria-label={t('watch.action.downloadAria', { name: show.name, code: f.code })}
					onclick={() => ondownload?.(show)}
				>
					{t('watch.action.download')}
				</Button>
			{/if}
			{#if ontick}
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
			{/if}
		</div>
	</div>
</article>

<style>
	.cell {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		padding: var(--s-3);
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		min-width: 0;
		content-visibility: auto;
	}
	.link {
		display: block;
		color: inherit;
		text-decoration: none;
		min-width: 0;
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.name-line {
		display: flex;
		align-items: center;
		gap: var(--s-1);
		min-width: 0;
	}
	.name {
		flex: 1;
		min-width: 0;
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.name:hover {
		text-decoration: underline;
	}
	.again {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.facts {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--s-1);
		margin: 0;
	}
	.fact {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		padding: var(--s-1) var(--s-2);
		border-radius: var(--r-sm);
		background: var(--surface-2);
	}
	.fact dt {
		color: var(--text-faint);
		font: var(--t-footnote);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
	}
	.fact dd {
		margin: 0;
		color: var(--text);
		font: var(--t-footnote);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		overflow-wrap: normal;
	}
	.foot {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		min-width: 0;
	}
	.foot :global(.ui-progress) {
		flex: 1;
		min-width: 0;
	}
	@media (max-width: 767px) {
		.cell {
			padding: var(--s-2);
			gap: var(--s-2);
		}
	}
</style>
