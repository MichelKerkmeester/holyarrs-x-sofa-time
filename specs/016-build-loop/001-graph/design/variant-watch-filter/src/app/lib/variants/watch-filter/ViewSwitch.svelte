<script lang="ts">
	// The view switch of the present Watch page: one segmented row with the two
	// views, their words and their icons.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import type { WatchView } from '#lib/mediafiles/watch-view.ts';

	let { view, onview }: { view: WatchView; onview: (view: WatchView) => void } = $props();

	const options = $derived([
		{ value: 'list' as WatchView, label: t('watch.viewList'), icon: 'list' as const },
		{ value: 'grid' as WatchView, label: t('watch.viewGrid'), icon: 'grid' as const }
	]);
</script>

<SegmentedControl label={t('watch.viewLabel')} {options} value={view} onchange={onview} size="sm" />
