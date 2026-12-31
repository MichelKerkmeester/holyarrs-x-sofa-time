<script lang="ts">
	// B: Text on picture. The wide picture fills the whole card and a dark fade
	// at its bottom carries the name, the count, the progress bar and the next
	// episode, so every fact stands on the art. The download action sits in the
	// top corner on the picture, not below the card. In a narrow place the
	// picture turns to the poster shape and the facts stay on it.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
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

<div class="art-card">
	<svelte:element this={href ? 'a' : 'div'} class="hit" href={href ?? undefined}>
		<span class="art">
			{#if image}
				<img src={image} alt="" loading="lazy" decoding="async" />
			{:else}
				<ArtPlaceholder {name} shape="wide" />
			{/if}
			<span class="scrim" aria-hidden="true"></span>
			{#if group === 'finished'}
				<span class="fin" aria-hidden="true"><Icon name="check" size={13} /></span>
			{/if}
			<span class="fade">
				<span class="nameline">
					<b class="name">{name}</b>
					{#if count}<span class="count">{count}</span>{/if}
				</span>
				{#if progress !== null}
					<ProgressBar value={progress} label={barLabel} size="sm" on="art" />
				{/if}
				<span class="sub">
					{#if nextText}<span class="next">{nextText}</span>{/if}
					<span class="server" class:on={serverOn}>
						{#if serverOn}<Icon name="check" size={12} />{/if}
						{serverText}
					</span>
				</span>
			</span>
		</span>
	</svelte:element>
	{#if mayDownload}
		<span class="dl">
			{#if downloadHref}
				<IconButton icon="download" label={t('profile.favourites.downloadName', { name })} size="lg" variant="glass" href={downloadHref} />
			{:else}
				<IconButton icon="download" label={t('profile.favourites.downloadName', { name })} size="lg" variant="glass" onclick={onDownload} />
			{/if}
		</span>
	{/if}
</div>

<style>
	.art-card { container: artcard / inline-size; position: relative; min-width: 0; }
	.hit { display: block; color: var(--text); text-decoration: none; border-radius: var(--r-card); }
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
	/* The fade darkens only the bottom, so the name and the facts stay readable. */
	.scrim { position: absolute; inset: 0; background: linear-gradient(to bottom, var(--on-art-scrim-none) 25%, var(--on-art-scrim-mid) 60%, var(--on-art-scrim) 100%); }
	.fin {
		position: absolute;
		top: var(--s-2);
		inset-inline-start: var(--s-2);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: var(--ok);
		color: var(--on-art);
	}
	.fade { position: absolute; inset-inline: var(--s-3); bottom: var(--s-2); display: flex; flex-direction: column; gap: var(--s-1); }
	.nameline { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-2); }
	.name { min-width: 0; font: var(--t-callout); font-weight: 600; color: var(--on-art); }
	.count { flex: none; color: var(--on-art-muted); font: var(--t-caption); font-variant-numeric: tabular-nums; }
	.sub { display: flex; align-items: center; flex-wrap: wrap; gap: var(--s-1) var(--s-3); font: var(--t-caption); color: var(--on-art-muted); }
	.next { min-width: 0; }
	.server { display: inline-flex; align-items: center; gap: var(--s-1); }
	.server.on { color: var(--ok-on-art); }
	.dl { position: absolute; top: var(--s-2); inset-inline-end: var(--s-2); }
	@container artcard (max-width: 260px) {
		.art { aspect-ratio: var(--poster-ratio); }
	}
</style>
