<script lang="ts">
	// D: Status strip. The poster carries a quiet dark strip at its bottom
	// edge. The strip names the group in words, no colour shouts. Name, count
	// and next stand below. The eye sees the poster and its group word first.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import type { ShowCardProps } from './types.ts';

	let {
		name,
		poster,
		backdrop,
		href,
		group,
		watched,
		total,
		progress,
		nextText,
		serverText,
		serverOn,
		mayDownload,
		downloadHref,
		onDownload
	}: ShowCardProps = $props();

	const groupWord = $derived(
		({
			in_progress: t('profile.myShows.inProgress'),
			waiting: t('profile.myShows.waiting'),
			finished: t('profile.myShows.finished'),
			dropped: t('profile.myShows.dropped')
		})[group]
	);
	const count = $derived(total > 0 ? t('profile.shows.plain', { watched, total }) : '');
</script>

<div class="strip-card">
	<svelte:element this={href ? 'a' : 'div'} class="hit" href={href ?? undefined}>
		<span class="art">
			{#if poster}
				<img src={poster} alt="" loading="lazy" decoding="async" />
			{:else}
				<ArtPlaceholder {name} shape="poster" />
			{/if}
			<span class="strip">
				{#if group === 'finished'}<Icon name="check" size={12} />{/if}
				{groupWord}
			</span>
		</span>
		<span class="facts">
			<span class="nameline">
				<b class="name">{name}</b>
				{#if count}<span class="count">{count}</span>{/if}
			</span>
			<span class="sub">
				{#if nextText}<span class="next">{nextText}</span>{/if}
				<span class="server" class:on={serverOn}>
					{#if serverOn}<Icon name="check" size={13} />{/if}
					{serverText}
				</span>
			</span>
		</span>
	</svelte:element>
	{#if mayDownload}
		<div class="dl">
			{#if downloadHref}
				<Button size="sm" variant="secondary" href={downloadHref} aria-label={t('profile.favourites.downloadName', { name })}>
					{t('profile.favourites.download')}
				</Button>
			{:else}
				<Button size="sm" variant="secondary" onclick={onDownload} aria-label={t('profile.favourites.downloadName', { name })}>
					{t('profile.favourites.download')}
				</Button>
			{/if}
		</div>
	{/if}
</div>

<style>
	.strip-card { container: stripcard / inline-size; display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.hit { display: flex; flex-direction: column; gap: var(--s-2); color: var(--text); text-decoration: none; border-radius: var(--r-card); }
	.hit:focus-visible { outline: none; }
	.hit:focus-visible .art { box-shadow: var(--focus-ring); }
	.art {
		position: relative;
		display: block;
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-2);
		box-shadow: var(--shadow-card);
		max-width: 240px;
	}
	.art img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
	/* One quiet strip for every group: the word names the group, no colour shouts. */
	.strip {
		position: absolute;
		inset-inline: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--s-1);
		padding: var(--s-1) var(--s-2);
		font: var(--t-caption);
		color: var(--on-art);
		background: var(--on-art-scrim-mid);
		backdrop-filter: blur(8px);
	}
	.facts { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.nameline { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-2); }
	.name { min-width: 0; font: var(--t-callout); font-weight: 600; }
	.count { flex: none; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.sub { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-2); font: var(--t-footnote); }
	.next { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.server { flex: none; display: inline-flex; align-items: center; gap: var(--s-1); color: var(--text-muted); }
	.server.on { color: var(--ok-text); }
	.dl { display: flex; }
	.dl :global(.ui-btn) { align-self: flex-start; }
	/* In a narrow cell the next episode and the server state stack, so no
	   word is cut beside the other. */
	@container stripcard (max-width: 240px) {
		.sub { flex-direction: column; align-items: flex-start; gap: var(--s-1); }
		.next { white-space: normal; overflow: visible; }
	}
</style>
