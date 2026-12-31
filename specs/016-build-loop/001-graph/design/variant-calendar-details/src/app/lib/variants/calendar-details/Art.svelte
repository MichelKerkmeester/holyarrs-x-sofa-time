<script lang="ts">
	// The picture of a date: the 16:9 still of a show or movie, the cover of an
	// album. Shared by the forms that show the art large.
	import { entryArt } from '#lib/discover/calendar.ts';
	import type { CalendarEntry } from '#lib/core/types.ts';
	import { sized } from '#lib/core/tmdb-image.ts';

	let { e, class: cls = '' }: { e: CalendarEntry; class?: string } = $props();

	const src = $derived(e.kind === 'album' ? (e.poster ?? null) : entryArt(e));
	let failed = $state(false);
</script>

{#if (e.still || src) && !failed}
	<div class="art {cls}" class:album={e.kind === 'album'}>
		<img src={sized(e.still || src || '', e.kind === 'album' ? 'poster' : 'backdrop', 780)} alt="" onerror={() => (failed = true)} />
	</div>
{/if}

<style>
	.art { position: relative; border-radius: var(--r-btn); overflow: hidden; }
	.art img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
	.art.album img { object-position: center 30%; }
	.art.album { box-shadow: var(--shadow-lift); }
</style>
