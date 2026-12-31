<script lang="ts">
	import EntryMenu from '#lib/mediafiles/EntryMenu.svelte';
	import EntryArt from './EntryArt.svelte';
	import EntryLine from './EntryLine.svelte';
	import { entryHref, entryKey } from './day-text.ts';
	import type { HistoryDayProps } from './types.ts';

	type Props = Pick<HistoryDayProps, 'entries' | 'posterOf' | 'onchanged'> & {
		layout: 'card' | 'diary' | 'gallery' | 'timeline' | 'fold';
	};
	let { entries, posterOf, onchanged, layout }: Props = $props();
	let openKey = $state('');
</script>

<div class="plays" data-layout={layout} class:single={entries.length === 1}>
	{#each entries as entry (entryKey(entry))}
		{@const key = entryKey(entry)}
		{@const poster = posterOf(entry)}
		<div class="play" class:active={openKey === key} data-testid="history-entry" data-kind={entry.kind}>
			<a href={entryHref(entry)}>
				<span class="art"><EntryArt src={poster} name={entry.name} /></span>
				<span class="copy">
					<bdi>{entry.name}</bdi>
					<EntryLine {entry} />
				</span>
			</a>
			<div class="actions">
				<EntryMenu {entry} {poster} {onchanged} bind:open={() => openKey === key, (v) => (openKey = v ? key : '')} />
			</div>
		</div>
	{/each}
</div>

<style>
	.play, a {
		display: flex;
		align-items: center;
		min-inline-size: 0;
		border-radius: var(--r-btn);
	}
	a {
		flex: 1;
		gap: var(--s-3);
		padding-block: var(--s-2);
		color: var(--text);
		text-decoration: none;
		font: var(--t-headline);
	}
	.copy {
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	.art {
		position: relative;
		flex: none;
		inline-size: var(--tap);
		aspect-ratio: 2 / 3;
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-2);
	}
	.actions {
		display: flex;
	}
	.play:focus-within, .play.active {
		background: var(--surface-2);
	}
	@media (hover: hover) {
		.play:hover { background: var(--surface-2); }
		a:hover bdi { text-decoration: underline; }
	}
	a:focus-visible {
		outline: calc(2 * var(--border-w)) solid var(--accent);
		outline-offset: calc(-2 * var(--border-w));
		box-shadow: var(--focus-ring);
	}
	[data-layout="card"] .play, [data-layout="fold"] .play {
		border-radius: 0;
		border-block-start: var(--border-w) solid var(--line);
		padding-inline: var(--s-3) var(--s-1);
	}
	[data-layout="card"].single .art {
		inline-size: var(--s-10);
	}
	[data-layout="diary"] .play + .play {
		border-block-start: var(--border-w) solid var(--line);
		border-start-start-radius: 0;
		border-start-end-radius: 0;
	}
	[data-layout="gallery"] {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, calc(2 * var(--s-16))), 1fr));
		gap: var(--s-5) var(--s-3);
	}
	[data-layout="gallery"].single {
		grid-template-columns: minmax(0, 1fr);
	}
	[data-layout="gallery"] .art {
		inline-size: 100%;
		border-radius: var(--r-btn);
	}
	/* Share the title row with the menu while keeping the whole caption linked. */
	[data-layout="gallery"]:not(.single) .play {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto auto auto;
		align-self: start;
	}
	[data-layout="gallery"]:not(.single) a {
		display: grid;
		grid-area: 1 / 1 / 4 / 2;
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		padding: 0;
		gap: 0;
	}
	[data-layout="gallery"]:not(.single) .copy { display: contents; }
	[data-layout="gallery"]:not(.single) bdi {
		padding-inline-end: var(--tap);
		padding-block: var(--s-1);
		overflow-wrap: anywhere;
		text-wrap: pretty;
	}
	[data-layout="gallery"]:not(.single) .actions {
		grid-area: 2 / 1;
		justify-self: end;
		position: relative;
	}
	[data-layout="gallery"].single a {
		padding: 0;
		gap: var(--s-4);
		font: var(--t-title3);
	}
	[data-layout="gallery"].single .art {
		inline-size: calc(var(--s-16) + var(--s-6));
	}
	[data-layout="timeline"] .art {
		inline-size: var(--s-8);
	}
	[data-layout="timeline"] a {
		flex-direction: row-reverse;
		justify-content: space-between;
	}
	[data-layout="timeline"] .play + .play {
		border-block-start: var(--border-w) solid var(--line);
		border-radius: 0;
	}
</style>
