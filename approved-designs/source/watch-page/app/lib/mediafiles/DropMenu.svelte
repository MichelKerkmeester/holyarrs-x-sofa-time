<script lang="ts">
	// The dots menu of a Watch surface. It holds the actions of the title, and the last entry takes
	// the title away: a show is dropped, a movie leaves the Watchlist. The page
	// owns the write, the toast and the Undo; the menu only asks. The item
	// carries the eyeOff icon of the app, so its label keeps the icon column.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';

	let { name, busy = false, raised = false, kind = 'show', ondrop }: { name: string; busy?: boolean; raised?: boolean; kind?: 'show' | 'movie'; ondrop?: () => void } = $props();

	const last = $derived<MenuItem>({ label: t(kind === 'movie' ? 'watch.movies.remove' : 'watch.drop.action'), icon: kind === 'movie' ? 'trash' : 'eyeOff', disabled: busy, destructive: true, testid: 'drop-show', onselect: () => ondrop?.() });
	const items = $derived<MenuItem[]>([{ label: t('watch.hero.checkReleases'), icon: 'search' }, { label: t('watch.more.list'), icon: 'plus' }, { label: t('watch.more.favourite'), icon: 'heart' }, { kind: 'separator' }, last]);
</script>

<Menu label={t('watch.drop.menu', { name })} title={name} variant="icon" {raised} {items} width={224} />
