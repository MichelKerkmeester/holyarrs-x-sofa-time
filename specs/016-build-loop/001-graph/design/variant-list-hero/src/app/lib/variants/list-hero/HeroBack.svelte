<script lang="ts">
	// The way back of the head, shared by every variant. The desktop top bar
	// already carries it, so the round button shows on a phone only.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import IconButton from '#lib/ui/IconButton.svelte';

	let { tone = 'surface' }: { tone?: 'surface' | 'art' } = $props();
</script>

<span class="back">
	<IconButton icon="back" label={t('frame.top.back')} href={to('/lists')} variant={tone === 'art' ? 'glass' : 'tinted'} />
</span>

<style>
	.back {
		display: inline-flex;
	}
	/* The desktop top bar already carries the way back. */
	@media (min-width: 768px) {
		.back {
			display: none;
		}
	}
</style>
