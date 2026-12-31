<script lang="ts">
	// The yes as a tinted accent button: easy to find, but quiet enough that a
	// list of requests does not shout. Shared by the forms that keep the page calm.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';

	let { busy = false, onpress }: { busy?: boolean; onpress: () => void } = $props();
</script>

<Button variant="plain" size="sm" class="fr-yes" {busy} onclick={onpress}>{t('profiles.requests.accept')}</Button>

<style>
	:global(.ui-btn.fr-yes) {
		background: var(--accent-soft);
		color: var(--accent-text);
		font-weight: 600;
	}
	:global(.ui-btn.fr-yes:hover:not(:disabled)) {
		background: color-mix(in srgb, var(--accent) 18%, transparent);
	}
</style>
