<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import type { FavouriteCard } from './profile-favourites.ts';
	import { showHref, type MyShow } from './profile-shows.ts';
	import './shelves.css';

	let { title, shows = [], items = [] }: { title: string; shows?: MyShow[]; items?: FavouriteCard[] } = $props();
	let expanded = $state(false);
	const cards = $derived(shows.length
		? shows.map(show => ({ title: show.name, poster: show.poster, href: showHref(show), show }))
		: items.map(item => ({ ...item, show: undefined })));
</script>

{#if cards.length}
	<section class="shelf">
		<h2>
			<button class="heading" aria-expanded={expanded} onclick={() => expanded = !expanded}>
				{title}<span>{cards.length}</span>
				<Icon name={expanded ? 'chevronUp' : 'chevronRight'} size={16} />
			</button>
		</h2>
		<div class="rail" class:expanded>
			{#each cards as card}
				{@const show = card.show}
				<svelte:element this={card.href ? 'a' : 'div'} href={card.href ? to(card.href) : undefined}>
					{#key card.poster}<Poster name={card.title} src={card.poster} />{/key}
					{#if show && show.total > 0}
						<ProgressBar tone="neutral" size="sm" label={card.title} value={100 * show.watched / show.total} />
					{/if}
					<strong dir="auto">{card.title}</strong>
					{#if show && show.total > 0}<small>{t('profile.shows.plain', { watched: show.watched, total: show.total })}</small>{/if}
				</svelte:element>
			{/each}
		</div>
	</section>
{/if}

<style>
	.rail > :global(*) { flex: 0 0 var(--profile-poster, clamp(6.375rem, 27vw, 9.5rem)); min-width: 0; }
	.rail :global(.ui-progress) { margin-block-start: .375rem; min-height: 1.125rem; }
	.expanded { display: grid; grid-template-columns: repeat(auto-fit, minmax(6rem, 1fr)); row-gap: 1.25rem; }
</style>
