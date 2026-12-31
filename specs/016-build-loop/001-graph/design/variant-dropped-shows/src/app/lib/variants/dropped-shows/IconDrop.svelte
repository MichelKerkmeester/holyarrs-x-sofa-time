<script lang="ts">
	// The one-press drop control two variants share: a quiet eyeOff button at
	// the row or card end. The action keeps its words, Drop show; the label
	// names the show for screen readers and for the tooltip. IconButton grows
	// to the tap size on touch screens by itself.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';

	let { name, dropping = false, ondrop }: { name: string; dropping?: boolean; ondrop: () => void } = $props();
</script>

<IconButton
	icon="eyeOff"
	size="sm"
	variant="plain"
	label={t('watch.drop.actionAria', { name })}
	disabled={dropping}
	onclick={ondrop}
	data-testid="drop-show"
/>
