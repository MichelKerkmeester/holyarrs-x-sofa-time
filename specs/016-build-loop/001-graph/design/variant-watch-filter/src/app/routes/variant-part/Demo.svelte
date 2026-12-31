<script lang="ts">
	// One interactive instance of a variant for the part page: it holds the
	// filter, sort, view and days state and passes them down, so the box and
	// each state below it can be tried by hand.
	import type { Component } from 'svelte';
	import type { WatchSort, WatchView } from '#lib/mediafiles/watch-view.ts';
	import type { WatchFilterProps } from '#lib/variants/watch-filter/types.ts';

	let {
		Form,
		genres,
		lists,
		initial = {}
	}: {
		Form: Component<WatchFilterProps>;
		genres: string[];
		lists: string[];
		initial?: {
			server?: string;
			genre?: string;
			list?: string;
			sort?: WatchSort;
			view?: WatchView;
			days?: number;
			canEditDays?: boolean;
		};
	} = $props();

	let server = $state(initial.server ?? 'all');
	let genre = $state(initial.genre ?? '');
	let list = $state(initial.list ?? '');
	let sort = $state<WatchSort>(initial.sort ?? 'last');
	let view = $state<WatchView>(initial.view ?? 'list');
	let days = $state(initial.days ?? 7);
	const canEditDays = initial.canEditDays ?? true;

	function onfilter(patch: { server?: string; genre?: string; list?: string }) {
		if (patch.server !== undefined) server = patch.server;
		if (patch.genre !== undefined) genre = patch.genre;
		if (patch.list !== undefined) list = patch.list;
	}
</script>

<Form
	{server}
	{genre}
	{genres}
	{lists}
	{list}
	{onfilter}
	{sort}
	onsort={(s) => (sort = s)}
	{view}
	onview={(v) => (view = v)}
	{days}
	{canEditDays}
	ondays={(d) => (days = d)}
/>
