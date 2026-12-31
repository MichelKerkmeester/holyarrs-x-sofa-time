<script lang="ts">
	// The dots menu of a Watch surface: one item that drops the show. The page
	// owns the write, the toast and the Undo; the menu only asks. The item
	// carries the eyeOff icon of the app, so its label keeps the icon column.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';

	let { name, busy = false, raised = false, ondrop }: { name: string; busy?: boolean; raised?: boolean; ondrop: () => void } = $props();

	const items = $derived<MenuItem[]>([{ label: t('watch.drop.action'), icon: 'eyeOff', disabled: busy, testid: 'drop-show', onselect: () => ondrop() }]);
</script>

<Menu label={t('watch.drop.menu', { name })} variant="icon" {raised} {items} width={200} />
