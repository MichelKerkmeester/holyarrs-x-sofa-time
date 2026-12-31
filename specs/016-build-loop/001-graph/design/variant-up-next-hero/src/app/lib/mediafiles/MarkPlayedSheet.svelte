<script lang="ts">
	// The earlier-episode question of feature 1, in episode mode: one clear main
	// action that marks the earlier episodes with the ticked one, and a second
	// that marks only the ticked one. Closing marks nothing.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';

	let {
		open = $bindable(false),
		title,
		who = '',
		list,
		onmark,
		ononly,
		onclose
	}: {
		open?: boolean;
		title: string;
		who?: string;
		list: string;
		onmark: () => void;
		ononly: () => void;
		onclose?: () => void;
	} = $props();
</script>

<Sheet bind:open {title} size="sm" onclose={onclose}>
	{#if who}<p class="who">{who}</p>{/if}
	<div class="choices">
		<Button variant="primary" onclick={onmark}>{t('mediafiles.mark.markList', { list })}</Button>
		<Button variant="secondary" onclick={ononly}>{t('mediafiles.mark.onlyThis')}</Button>
	</div>
</Sheet>

<style>
	.who { margin: 0; color: var(--text-muted); font: var(--t-footnote); }
	.choices { display: flex; flex-direction: column; gap: .625rem; padding-top: .375rem; }
	.choices :global(.ui-btn) { justify-content: center; }
	@media (pointer: coarse), (max-width: 600px) {
		.choices :global(.ui-btn) { min-height: 2.75rem; }
	}
</style>
