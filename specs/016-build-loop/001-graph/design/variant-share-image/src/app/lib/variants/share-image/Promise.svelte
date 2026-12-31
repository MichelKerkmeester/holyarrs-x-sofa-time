<script lang="ts">
	// The owner's promise beside the actions, with its lock. Every form carries
	// the same words; the form decides where the line stands.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';

	let { class: cls = '' }: { class?: string } = $props();
</script>

<p class="si-promise {cls}">
	<Icon name="lock" size={14} />
	<span>{t('mediaservers.month.wrapped.actions.nameOff')}</span>
</p>

<style>
	.si-promise {
		display: flex;
		align-items: flex-start;
		gap: var(--s-1);
		margin: 0;
		font: var(--t-footnote);
		color: var(--text-muted);
		text-align: start;
	}
	.si-promise :global(svg) {
		flex: none;
		margin-top: var(--s-1);
	}
</style>
