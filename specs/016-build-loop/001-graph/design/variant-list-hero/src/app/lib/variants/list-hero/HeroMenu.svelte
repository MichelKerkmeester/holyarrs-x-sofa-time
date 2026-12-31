<script lang="ts">
	// The round "..." button of the head, shared by every variant. It opens the
	// list menu, the one door to the rest of the list's actions.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';

	let { tone = 'surface', onmenu }: { tone?: 'surface' | 'art'; onmenu?: () => void } = $props();
</script>

<IconButton icon="more" label={t('requests.personalLists.listMenu')} variant={tone === 'art' ? 'glass' : 'tinted'} onclick={onmenu} />
