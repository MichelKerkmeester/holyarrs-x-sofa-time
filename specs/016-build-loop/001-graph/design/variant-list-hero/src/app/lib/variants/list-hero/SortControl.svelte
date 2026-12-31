<script lang="ts">
	// The sort control of the head, shared by every variant: a menu button that
	// reads the current choice and offers the two orders.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Menu from '#lib/ui/Menu.svelte';

	let { order = 'not_watched', onorder }: { order?: 'not_watched' | 'list'; onorder?: (order: 'not_watched' | 'list') => void } = $props();

	const word = $derived(order === 'not_watched' ? t('requests.personalLists.notWatchedFirst') : t('requests.personalLists.listOrder'));
</script>

<Menu
	label={t('requests.personalLists.sortLabel')}
	variant="button"
	text={word}
	items={[
		{ label: t('requests.personalLists.notWatchedFirst'), checked: order === 'not_watched', onselect: () => onorder?.('not_watched') },
		{ label: t('requests.personalLists.listOrder'), checked: order === 'list', onselect: () => onorder?.('list') }
	]}
	width={220}
/>
