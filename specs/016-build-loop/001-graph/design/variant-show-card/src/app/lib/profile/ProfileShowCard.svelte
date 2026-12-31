<script lang="ts">
	// One show of My TV shows: a row on desktop, a card on a phone. The whole row or
	// card is one link. Download stands beside the link, never inside it.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import PosterCard from '#lib/ui/PosterCard.svelte';
	import Button from '#lib/ui/Button.svelte';
	import type QuickAsk from '#lib/requests/QuickAsk.svelte';
	import { nextWords, serverLine, serverWords, showHref, type MyShow } from './profile-shows.ts';
	import { airWords, leftWords } from './profile-shows-view.ts';
	import ProfileDownload from './ProfileDownload.svelte';
	import { page } from '$app/state';
	import VariantA from '#lib/variants/show-card/A.svelte';
	import VariantB from '#lib/variants/show-card/B.svelte';
	import VariantC from '#lib/variants/show-card/C.svelte';
	import VariantD from '#lib/variants/show-card/D.svelte';
	import VariantE from '#lib/variants/show-card/E.svelte';
	import type { ShowCardProps } from '#lib/variants/show-card/types.ts';

	let {
		show,
		layout,
		quick,
		act,
		mayAct
	}: {
		show: MyShow;
		layout: 'row' | 'card' | 'tile';
		quick: ReturnType<typeof QuickAsk> | undefined;
		act: 'add' | 'ask';
		mayAct: boolean;
	} = $props();

	const href = $derived(showHref(show));
	const pct = $derived(show.total > 0 ? Math.round((show.watched / show.total) * 100) : null);
	const line = $derived(serverLine(show));
	// A phone card trades the server words for Download when the person may add or ask.
	// On the My TV shows page only an in progress tile offers Download.
	const download = $derived(mayAct && line !== 'on' && (layout === 'card' || (layout === 'tile' && show.group === 'in_progress')));
	const plain = $derived(show.total > 0 ? t('profile.shows.plain', { watched: show.watched, total: show.total }) : '');
	const barLabel = $derived(t('profile.shows.bar', { watched: show.watched, total: show.total }));

	// Variant switch: ?variant=A to E puts a variant card in place of the present one.
	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const cardVariants = { A: VariantA, B: VariantB, C: VariantC, D: VariantD, E: VariantE } as const;
	const CardVariant = $derived(cardVariants[variant as keyof typeof cardVariants] ?? null);
	const variantProps = $derived<ShowCardProps>({
		name: show.name,
		poster: show.poster ?? null,
		backdrop: null,
		href: href ? to(href) : null,
		group: show.group,
		watched: show.watched,
		total: show.total,
		progress: pct,
		// A dropped tile carries no next episode: the count already says the
		// watched words, so the card does not repeat them.
		nextText: layout === 'tile' ? (show.group === 'in_progress' ? leftWords(show) : show.group === 'waiting' ? airWords(show) : show.group === 'finished' ? t('profile.myShows.finishedOf', { watched: show.watched, total: show.total }) : '') : nextWords(show, layout === 'card'),
		serverText: serverWords(show),
		serverOn: line === 'on',
		mayDownload: download,
		downloadHref: download && show.title_id ? to(`/library/${show.title_id}`) : null,
		onDownload: () => {}
	});
</script>

{#if CardVariant}
	<CardVariant {...variantProps} />
{:else if layout === 'row'}
	<svelte:element this={href ? 'a' : 'div'} class="srow" href={href ? to(href) : undefined}>
		{#if show.poster}<img class="thumb" src={show.poster} alt="" loading="lazy" decoding="async" />{/if}
		<span class="mid">
			<span class="top">
				<b class="name">{show.name}</b>
				{#if plain}<span class="plain">{plain}</span>{/if}
			</span>
			{#if pct !== null}<ProgressBar value={pct} label={barLabel} size="sm" />{/if}
			<span class="bot">
				<span class="next">{nextWords(show, false)}</span>
				<span class="server" class:on={line === 'on'}>
					{#if line === 'on'}<Icon name="check" size={13} />{/if}
					{serverWords(show)}
				</span>
			</span>
		</span>
	</svelte:element>
{:else if layout === 'card'}
	<div class="cell">
		<svelte:element this={href ? 'a' : 'div'} class="scard" href={href ? to(href) : undefined}>
			<PosterCard title={show.name} image={show.poster ?? null} kind="show" progress={pct ?? undefined} />
			<span class="facts">
				<span class="next">{nextWords(show, true)}</span>
				{#if plain}<span class="plain">{plain}</span>{/if}
			</span>
			{#if !download}
				<span class="server" class:on={line === 'on'}>
					{#if line === 'on'}<Icon name="check" size={13} />{/if}
					{serverWords(show)}
				</span>
			{/if}
		</svelte:element>
		{#if download}
			{#if show.title_id}
				<!-- A Library show opens its title page, where the Download button stands. -->
				<Button size="sm" variant="secondary" href={to(`/library/${show.title_id}`)} aria-label={t('profile.favourites.downloadName', { name: show.name })}>
					{t('profile.favourites.download')}
				</Button>
			{:else}
				<ProfileDownload kind="show" tmdbId={show.tmdb_id} name={show.name} year={show.year} poster={show.poster ?? null} {quick} {act} />
			{/if}
		{/if}
	</div>
{:else}
	<!-- A tile of the My TV shows page. The words follow the group of the show. -->
	<div class="tile">
		<svelte:element this={href ? 'a' : 'div'} class="scard" href={href ? to(href) : undefined}>
			{#if show.group === 'finished'}
				<PosterCard title={show.name} image={show.poster ?? null} kind="show">
					{#snippet action()}<span class="fin" aria-hidden="true"><Icon name="check" size={13} /></span>{/snippet}
				</PosterCard>
			{:else}
				<PosterCard title={show.name} image={show.poster ?? null} kind="show" progress={show.group === 'in_progress' ? (pct ?? undefined) : undefined} />
			{/if}
			{#if show.group === 'dropped' && pct !== null}
				<ProgressBar value={pct} label={barLabel} size="sm" tone="neutral" />
			{/if}
			<span class="facts">
				{#if show.group === 'in_progress'}
					<span class="next">{leftWords(show)}</span>
					<span class="plain">{t('profile.myShows.watchedOf', { watched: show.watched, total: show.total })}</span>
				{:else if show.group === 'waiting'}
					<span class="next">{airWords(show)}</span>
				{:else if show.group === 'finished'}
					<span class="next">{t('profile.myShows.finishedOf', { watched: show.watched, total: show.total })}</span>
				{:else}
					<span class="plain">{t('profile.myShows.watchedOf', { watched: show.watched, total: show.total })}</span>
				{/if}
			</span>
			{#if show.group === 'in_progress' && !download}
				<span class="server" class:on={line === 'on'}>
					{#if line === 'on'}<Icon name="check" size={13} />{/if}
					{serverWords(show)}
				</span>
			{/if}
		</svelte:element>
		{#if download}
			{#if show.title_id}
				<Button size="sm" variant="secondary" href={to(`/library/${show.title_id}`)} aria-label={t('profile.favourites.downloadName', { name: show.name })}>
					{t('profile.favourites.download')}
				</Button>
			{:else}
				<ProfileDownload kind="show" tmdbId={show.tmdb_id} name={show.name} year={show.year} poster={show.poster ?? null} {quick} {act} />
			{/if}
		{/if}
	</div>
{/if}

<style>
	/* The class names avoid the global .card and .row of app.css. */
	.srow { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-3) var(--s-4); color: var(--text); text-decoration: none; border-radius: var(--r-btn); }
	.srow:hover { background: var(--surface-2); }
	.thumb { flex: none; width: 44px; aspect-ratio: 2 / 3; object-fit: cover; border-radius: var(--r-sm); background: color-mix(in srgb, var(--text) 8%, transparent); }
	.mid { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.top { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-2); }
	.name { font: var(--t-callout); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.plain { flex: none; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.bot { display: flex; align-items: center; justify-content: space-between; gap: var(--s-2); }
	.next { min-width: 0; font: var(--t-footnote); }
	.bot .next { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.server { flex: none; display: inline-flex; align-items: center; gap: var(--s-1); color: var(--text-muted); font: var(--t-footnote); }
	.server.on { color: var(--ok-text); }
	/* The same width the shelves give their items on a phone. */
	.cell { flex: none; width: var(--show-cell, calc(150px * 0.78)); display: flex; flex-direction: column; gap: var(--s-2); scroll-snap-align: start; }
	.scard { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; color: var(--text); text-decoration: none; }
	.facts { display: flex; align-items: baseline; gap: var(--s-2); font: var(--t-footnote); }
	/* Short words keep their own width; long ones wrap inside, and the count stays right. */
	.facts .next { flex: 0 1 auto; }
	.facts .plain { margin-left: auto; }
	/* A tile fills its grid column, so it has no fixed width like the phone card. */
	.tile { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	/* The Download pill hugs its word instead of stretching over the column. */
	.tile > :global(.ui-btn) { align-self: flex-start; }
	/* The finished check sits on the art corner, the same spot the card action uses. */
	.fin { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: var(--ok); color: var(--on-art); }
</style>
