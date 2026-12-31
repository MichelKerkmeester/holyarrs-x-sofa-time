<script lang="ts">
	// E: Split card. A horizontal card. A small poster on the left, all text
	// on the right: name, count, progress bar, next episode, server state,
	// download. The eye sees the whole fact set at once. In a narrow place the
	// card stacks: the poster fills the width on top, the facts stand below.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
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

	const barLabel = $derived(t('profile.shows.bar', { watched, total }));
	const count = $derived(total > 0 ? t('profile.shows.plain', { watched, total }) : '');
</script>

<div class="split-card">
	<div class="card">
		<svelte:element this={href ? 'a' : 'div'} class="hit" href={href ?? undefined}>
			<span class="thumb">
				{#if poster}
					<img src={poster} alt="" loading="lazy" decoding="async" />
				{:else}
					<ArtPlaceholder {name} shape="poster" />
				{/if}
				{#if group === 'finished'}
					<span class="fin" aria-hidden="true"><Icon name="check" size={12} /></span>
				{/if}
			</span>
			<span class="mid">
				<span class="top">
					<b class="name">{name}</b>
					{#if count}<span class="count">{count}</span>{/if}
				</span>
				{#if progress !== null}
					<ProgressBar value={progress} label={barLabel} size="sm" />
				{/if}
				<span class="bot">
					{#if nextText}<span class="next">{nextText}</span>{/if}
					<span class="server" class:on={serverOn}>
						{#if serverOn}<Icon name="check" size={13} />{/if}
						{serverText}
					</span>
				</span>
			</span>
		</svelte:element>
		{#if mayDownload}
			<span class="dl">
				{#if downloadHref}
					<Button size="sm" variant="secondary" href={downloadHref} aria-label={t('profile.favourites.downloadName', { name })}>
						{t('profile.favourites.download')}
					</Button>
				{:else}
					<Button size="sm" variant="secondary" onclick={onDownload} aria-label={t('profile.favourites.downloadName', { name })}>
						{t('profile.favourites.download')}
					</Button>
				{/if}
			</span>
		{/if}
	</div>
</div>

<style>
	/* The outer box is only the query container. The card inside it can answer
	   the query, which a container can never do to itself. */
	.split-card { container: split / inline-size; min-width: 0; }
	.card {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-3);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		box-shadow: var(--theme-card, 0 0 0 1px var(--line));
		min-width: 0;
	}
	.hit { flex: 1; min-width: 0; display: flex; align-items: center; gap: var(--s-3); color: var(--text); text-decoration: none; border-radius: var(--r-btn); }
	.hit:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.thumb {
		position: relative;
		flex: none;
		width: 56px;
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-2);
	}
	.thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
	.fin {
		position: absolute;
		top: var(--s-1);
		inset-inline-end: var(--s-1);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: var(--ok);
		color: var(--on-art);
	}
	.mid { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.top { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-2); }
	.name { min-width: 0; font: var(--t-callout); font-weight: 600; }
	.count { flex: none; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.bot { display: flex; align-items: center; justify-content: space-between; gap: var(--s-2); }
	.next { min-width: 0; font: var(--t-footnote); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.server { flex: none; display: inline-flex; align-items: center; gap: var(--s-1); color: var(--text-muted); font: var(--t-footnote); }
	.server.on { color: var(--ok-text); }
	.dl { flex: none; }
	/* Below 280px the horizontal split is too tight: stack the poster above the
	   text, full width, so no picture stands alone beside an empty half. The
	   fact lines stack too, so no word is cut beside another. */
	@container split (max-width: 280px) {
		.card { flex-direction: column; align-items: stretch; }
		.hit { flex-direction: column; align-items: stretch; }
		.thumb { width: 100%; }
		.top { flex-direction: column; align-items: flex-start; gap: var(--s-1); }
		.bot { flex-direction: column; align-items: flex-start; gap: var(--s-1); }
		.next { white-space: normal; overflow: visible; }
		.dl { width: 100%; }
		.dl :global(.ui-btn) { width: 100%; }
	}
</style>
