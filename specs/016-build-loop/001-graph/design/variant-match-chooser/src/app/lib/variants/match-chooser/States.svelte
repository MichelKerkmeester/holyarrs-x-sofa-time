<script lang="ts">
	// The states around the list, drawn the same way in every variant: a gone
	// run, a failed read and the loading marks.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import SettingsCard from '#lib/ui/SettingsCard.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';

	let { gone, loadError, loading, onback, onretry }: { gone: boolean; loadError: string; loading: boolean; onback: () => void; onretry: () => void } = $props();
</script>

{#if gone}
	<SettingsCard id="hi-matches-gone" title={t('historyimport.match.runGone')}>
		<Button variant="secondary" onclick={onback}>{t('historyimport.match.back')}</Button>
	</SettingsCard>
{:else if loadError}
	<LoadError hasData={false} message={loadError} onretry={onretry} />
{:else if loading}
	<div class="loading" aria-busy="true">
		<Skeleton shape="line" lines={2} />
		<Skeleton shape="block" height="180px" />
	</div>
{/if}

<style>
	.loading { display: grid; gap: var(--s-3); padding: var(--s-4) 0; }
</style>
