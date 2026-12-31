<script lang="ts">
	// Every state of the new poster card on one sheet, made from the shows of the Watch page.
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import Card from '#lib/variants/poster-cell/F.svelte';
	import type { UpNextAnswer, UpNextShow } from '#lib/mediafiles/watch-view.ts';

	let shows = $state<UpNextShow[]>([]);
	onMount(async () => (shows = (await api.get<UpNextAnswer>('/my/up-next')).shows));
	const as = (i: number, state: string, more: Partial<UpNextShow> = {}): UpNextShow => ({ ...shows[i], ...more, next: { ...shows[i].next, state } });
	const noop = () => {};
</script>

<div class="sheet" data-cards>
	{#if shows.length > 6}
		<div class="list">
			<Card show={as(0, 'wanted')} canDownload ontick={noop} ondrop={noop} />
			<Card show={as(1, 'searching')} canDownload ontick={noop} ondrop={noop} />
			<Card show={as(2, 'downloading')} canDownload ontick={noop} ondrop={noop} />
			<Card show={as(3, 'held')} canDownload ontick={noop} ondrop={noop} />
			<Card show={as(4, 'stalled')} canDownload ontick={noop} ondrop={noop} />
			<Card show={as(5, 'in_library')} canDownload ontick={noop} ondrop={noop} />
			<Card show={as(7, 'in_library')} canDownload pending ontick={noop} ondrop={noop} />
			<Card show={as(6, 'in_library', { again: true })} canDownload ontick={noop} ondrop={noop} />
			<Card show={as(0, 'wanted', { name: 'The Incredibly Long Title of a Show That Keeps Going and Going' })} canDownload ontick={noop} ondrop={noop} />
			<Card show={as(2, 'wanted')} ontick={noop} ondrop={noop} />
		</div>
	{/if}
</div>

<style>
	.sheet { max-width: 62rem; padding: 1rem; }
	.list { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 2rem 1rem; }
	@media (max-width: 767px) { .sheet { padding: 0; } .list { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: .75rem; } }
</style>
