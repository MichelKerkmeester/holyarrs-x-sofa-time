<script lang="ts">
	// Now: the present show card, drawn as ProfileShowCard draws it today.
	// A row on desktop, a card on a phone. The whole row or card is one link.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import PosterCard from '#lib/ui/PosterCard.svelte';
	import Button from '#lib/ui/Button.svelte';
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

	const plain = $derived(total > 0 ? t('profile.shows.plain', { watched, total }) : '');
	const barLabel = $derived(t('profile.shows.bar', { watched, total }));

	let phone = $state(false);
	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		phone = mq.matches;
		const change = () => (phone = mq.matches);
		mq.addEventListener('change', change);
		return () => mq.removeEventListener('change', change);
	});
</script>

{#if phone}
	<div class="cell">
		<svelte:element this={href ? 'a' : 'div'} class="scard" href={href ?? undefined}>
			<PosterCard title={name} image={poster} kind="show" progress={progress ?? undefined} />
			<span class="facts">
				<span class="next">{nextText}</span>
				{#if plain}<span class="plain">{plain}</span>{/if}
			</span>
			<span class="server" class:on={serverOn}>
				{#if serverOn}<Icon name="check" size={13} />{/if}
				{serverText}
			</span>
		</svelte:element>
		{#if mayDownload}
			{#if downloadHref}
				<Button size="sm" variant="secondary" href={downloadHref} aria-label={t('profile.favourites.downloadName', { name })}>
					{t('profile.favourites.download')}
				</Button>
			{:else}
				<Button size="sm" variant="secondary" onclick={onDownload} aria-label={t('profile.favourites.downloadName', { name })}>
					{t('profile.favourites.download')}
				</Button>
			{/if}
		{/if}
	</div>
{:else}
	<div class="row-wrap">
		<svelte:element this={href ? 'a' : 'div'} class="srow" href={href ?? undefined}>
			{#if poster}<img class="thumb" src={poster} alt="" loading="lazy" decoding="async" />{/if}
			<span class="mid">
				<span class="top">
					<b class="name">{name}</b>
					{#if plain}<span class="plain">{plain}</span>{/if}
				</span>
				{#if progress !== null}<ProgressBar value={progress} label={barLabel} size="sm" />{/if}
				<span class="bot">
					<span class="next">{nextText}</span>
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
{/if}

<style>
	/* Phone card */
	.cell { flex: none; width: var(--show-cell, calc(150px * 0.78)); display: flex; flex-direction: column; gap: var(--s-2); scroll-snap-align: start; }
	.scard { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; color: var(--text); text-decoration: none; }
	.facts { display: flex; align-items: baseline; gap: var(--s-2); font: var(--t-footnote); }
	.facts .next { flex: 0 1 auto; }
	.facts .plain { margin-inline-start: auto; }
	/* Desktop row */
	.row-wrap { display: flex; align-items: center; gap: var(--s-2); }
	.srow { flex: 1; min-width: 0; display: flex; align-items: center; gap: var(--s-3); padding: var(--s-3) var(--s-4); color: var(--text); text-decoration: none; border-radius: var(--r-btn); }
	.srow:hover { background: var(--surface-2); }
	.thumb { flex: none; width: var(--tap); aspect-ratio: 2 / 3; object-fit: cover; border-radius: var(--r-sm); background: color-mix(in srgb, var(--text) 8%, transparent); }
	.mid { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.top { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-2); }
	.name { font: var(--t-callout); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.plain { flex: none; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.bot { display: flex; align-items: center; justify-content: space-between; gap: var(--s-2); }
	.next { min-width: 0; font: var(--t-footnote); }
	.bot .next { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.server { flex: none; display: inline-flex; align-items: center; gap: var(--s-1); color: var(--text-muted); font: var(--t-footnote); }
	.server.on { color: var(--ok-text); }
	.dl { flex: none; }
</style>
