<!--
	One row of the Watched history page: poster, title, the episode code or
	Movie, watched again when the play is a rewatch, the source and the dots
	menu. A title outside the Library says Not on server and still shows its
	poster and name.
-->
<script lang="ts">
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import EntryMenu from './EntryMenu.svelte';
	import type { HistoryEntryView } from './plays.ts';

	let {
		entry,
		poster,
		onchanged
	}: {
		entry: HistoryEntryView;
		poster: string;
		onchanged: () => void;
	} = $props();

	const locale = $derived(appLocale());
	let menuOpen = $state(false);
	let broken = $state(false);

	const code = $derived(
		entry.kind === 'movie' ? t('mediafiles.history.movie') : t('mediafiles.history.episode', { season: entry.display_season, episode: entry.display_episode })
	);
	const source = $derived(t(`mediafiles.history.source.${entry.source}`));
	const href = $derived(entry.title_id > 0 ? `/library/${entry.title_id}` : `/title/${entry.kind}/${entry.tmdb_id || entry.ref}`);
</script>

<div class="row" class:menu-open={menuOpen} data-testid="history-entry" data-kind={entry.kind}>
	<a class="art" {href} tabindex="-1" aria-hidden="true">
		{#if poster && !broken}
			<img src={poster} alt="" loading="lazy" onerror={() => (broken = true)} />
		{:else}
			<ArtPlaceholder name={entry.name} shape="poster" />
		{/if}
	</a>
	<div class="body">
		<a class="name" {href}>{entry.name}</a>
		<p class="line">
			<span>{code}</span>{#if entry.rewatch}<span class="again">, {t('mediafiles.history.watchedAgain')}</span>{/if}<span class="phone-source">{' · '}{source}</span>{#if entry.title_id === 0}<span class="off-server">{' · '}{t('mediafiles.history.notOnServer')}</span>{/if}
		</p>
	</div>
	<div class="wide-source">
		<span>{source}</span>
		{#if entry.title_id === 0}<span class="off-server">{t('mediafiles.history.notOnServer')}</span>{/if}
	</div>
	<EntryMenu bind:open={menuOpen} {entry} {poster} {onchanged} />
</div>

<style>
	.row {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px 4px;
		border-radius: var(--r-btn);
	}
	.row.menu-open {
		background: var(--surface-2);
	}
	.art {
		flex: none;
		position: relative;
		width: 44px;
		aspect-ratio: 2 / 3;
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-2);
		display: block;
	}
	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.body {
		flex: 1;
		min-width: 0;
	}
	.name {
		display: block;
		color: var(--text);
		font: var(--t-headline);
		font-weight: 600;
		text-decoration: none;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.line {
		margin: 2px 0 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.again {
		color: var(--accent-text);
	}
	.off-server {
		color: var(--text-faint);
	}
	.wide-source {
		display: none;
		flex: none;
		width: 140px;
		text-align: end;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.wide-source .off-server {
		display: block;
	}
	@media (min-width: 768px) {
		.phone-source {
			display: none;
		}
		.wide-source {
			display: block;
		}
		.line .off-server {
			display: none;
		}
	}
</style>
