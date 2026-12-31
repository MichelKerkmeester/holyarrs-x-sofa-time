<script lang="ts">
	// The no as a quiet word: a plain button in the muted text colour, shared by
	// the forms that let the yes carry the weight.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';

	let { size = 'sm', held = false, onpress }: { size?: 'sm' | 'md'; held?: boolean; onpress: () => void } = $props();
</script>

<Button variant="plain" {size} class="fr-no" disabled={held} onclick={onpress}>{t('profiles.requests.decline')}</Button>

<style>
	:global(.ui-btn.fr-no) {
		color: var(--text-muted);
	}
	:global(.ui-btn.fr-no:hover:not(:disabled)) {
		background: var(--surface-2);
		color: var(--text);
	}
</style>
