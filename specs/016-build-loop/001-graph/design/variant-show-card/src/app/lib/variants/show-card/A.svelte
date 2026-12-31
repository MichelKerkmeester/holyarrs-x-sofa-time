<script lang="ts">
	// A: Backdrop row. A wide 16:9 backdrop instead of a tall poster.
	// The progress bar sits on the image bottom. Name and next episode below.
	// The eye sees the wide image first.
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

	const image = $derived(backdrop ?? poster);
	const count = $derived(total > 0 ? t('profile.shows.plain', { watched, total }) : '');
	const barLabel = $derived(t('profile.shows.bar', { watched, total }));
</script>

<div class="backdrop-card">
	<svelte:element this={href ? 'a' : 'div'} class="hit" href={href ?? undefined}>
		<span class="art">
			{#if image}
				<img src={image} alt="" loading="lazy" decoding="async" />
			{:else}
				<ArtPlaceholder {name} shape="poster" />
			{/if}
			{#if progress !== null}
				<span class="prog">
					<ProgressBar value={progress} label={barLabel} size="sm" on="art" />
				</span>
			{/if}
			{#if group === 'finished'}
				<span class="fin" aria-hidden="true"><Icon name="check" size={13} /></span>
			{/if}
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
	.backdrop-card { container: backdrop / inline-size; display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.hit { display: flex; flex-direction: column; gap: var(--s-2); color: var(--text); text-decoration: none; border-radius: var(--r-card); }
	.hit:focus-visible { outline: none; }
	.hit:focus-visible .art { box-shadow: var(--focus-ring); }
	.art {
		position: relative;
		display: block;
		aspect-ratio: var(--wide-ratio);
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-2);
		box-shadow: var(--shadow-card);
	}
	.art img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
	.prog { position: absolute; inset-inline: var(--s-2); bottom: var(--s-2); }
	.fin {
		position: absolute;
		top: var(--s-2);
		inset-inline-end: var(--s-2);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: var(--ok);
		color: var(--on-art);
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
	/* Below 240px the wide backdrop is too short: switch to the poster ratio. */
	@container backdrop (max-width: 240px) {
		.art { aspect-ratio: var(--poster-ratio); }
		.sub { flex-direction: column; align-items: flex-start; gap: var(--s-1); }
		.next { white-space: normal; }
	}
</style>
