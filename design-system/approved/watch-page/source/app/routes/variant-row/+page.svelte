<script lang="ts">
	// Every state of the new list row on one sheet, made from the shows of the Watch page.
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import Row from '#lib/variants/up-next-row/F.svelte';
	import type { UpNextAnswer, UpNextShow } from '#lib/mediafiles/watch-view.ts';

	let shows = $state<UpNextShow[]>([]);
	onMount(async () => (shows = (await api.get<UpNextAnswer>('/my/up-next')).shows));
	const as = (i: number, state: string, more: Partial<UpNextShow> = {}): UpNextShow => ({ ...shows[i], ...more, next: { ...shows[i].next, state } });
	const noop = () => {};
</script>

<div class="sheet" data-rows>
	{#if shows.length > 6}
		<div class="list">
			<Row show={as(0, 'wanted')} canDownload ontick={noop} ondrop={noop} />
			<Row show={as(1, 'searching')} canDownload ontick={noop} ondrop={noop} />
			<Row show={as(2, 'downloading')} canDownload ontick={noop} ondrop={noop} />
			<Row show={as(3, 'held')} canDownload ontick={noop} ondrop={noop} />
			<Row show={as(4, 'stalled')} canDownload ontick={noop} ondrop={noop} />
			<Row show={as(5, 'in_library')} canDownload ontick={noop} ondrop={noop} />
			<Row show={as(7, 'in_library')} canDownload pending ontick={noop} ondrop={noop} />
			<Row show={as(6, 'in_library', { again: true })} canDownload ontick={noop} ondrop={noop} />
			<Row show={as(0, 'wanted', { name: 'The Incredibly Long Title of a Show That Keeps Going and Going' })} canDownload ontick={noop} ondrop={noop} />
			<Row show={as(2, 'wanted')} ontick={noop} ondrop={noop} />
		</div>
	{/if}
</div>

<style>
	.sheet { max-width: 60rem; padding: 1rem; }
	.list { container-type: inline-size; padding-block: .25rem; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); overflow: hidden; }
	@media (max-width: 767px) { .sheet { padding: 0; } }
</style>
