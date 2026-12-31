<script lang="ts">
	// The reading state every form shares: placeholder shapes for the label,
	// the ten places of the scale, the note line and the field, so the form
	// keeps its shape while the rows read is out.
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let { phone }: { phone: boolean } = $props();
</script>

<div class="wait" role="status" aria-label={t('ui.pageLoader.loading')}>
	<Skeleton shape="line" width="42%" />
	<div class="scale" class:phone aria-hidden="true">
		{#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as n (n)}<Skeleton shape="line" height="var(--tap)" />{/each}
	</div>
	<Skeleton shape="line" width="28%" />
	<Skeleton shape="block" height="var(--s-16)" />
</div>

<style>
	.wait { display: grid; gap: var(--s-3); }
	.scale { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: var(--s-2); }
	.scale.phone { grid-template-columns: repeat(5, minmax(0, 1fr)); }
</style>
