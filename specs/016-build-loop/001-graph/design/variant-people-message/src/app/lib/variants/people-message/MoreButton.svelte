<!-- The quiet ⋯ of a row: Dismiss sits behind it, and nothing else. The trigger
	 shows on hover, focus or an open menu, and always on touch. -->
<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let { label, ondismiss }: { label: string; ondismiss: () => void } = $props();

	const items: MenuItem[] = $derived([{ label: t('alerts.panel.dismiss'), icon: 'x' as const, destructive: true, onselect: ondismiss }]);
</script>

<span class="pm-more">
	<Menu {label} {items} width={200} align="end" panelClass="alerts-menu">
		{#snippet trigger()}<Icon name="more" size={16} stroke={2.6} />{/snippet}
	</Menu>
</span>

<style>
	.pm-more { flex: none; width: 24px; height: 24px; display: grid; place-items: center; }
	.pm-more :global(.ui-pop) { display: grid; }
	.pm-more :global(.trigger) { width: 24px; height: 24px; opacity: 0; transition: opacity var(--dur-fast, 0.15s) var(--ease-out, ease); }
	.pm-more:hover :global(.trigger), .pm-more:focus-within :global(.trigger), .pm-more :global(.trigger[aria-expanded='true']) { opacity: 1; }
	@media (pointer: coarse) { .pm-more :global(.trigger) { opacity: 1; } }
</style>
