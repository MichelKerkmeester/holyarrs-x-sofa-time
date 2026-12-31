<script lang="ts">
	// The actions every form shares, in one row so no button falls alone onto
	// its own line: Skip leaves at once, Save score stays off until a score is
	// picked, and a failed read offers Try again beside Skip.
	import Button from '#lib/ui/Button.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let {
		reading,
		readFailed,
		score,
		busy,
		onsave,
		onretry,
		onclose
	}: {
		reading: boolean;
		readFailed: boolean;
		score: number | undefined;
		busy: boolean;
		onsave: () => void;
		onretry: () => void;
		onclose: () => void;
	} = $props();
</script>

<div class="acts">
	{#if readFailed}
		<Button variant="secondary" onclick={onclose}>{t('requests.ratings.promptSkip')}</Button>
		<Button variant="primary" onclick={onretry}>{t('requests.ratingSheet.retry')}</Button>
	{:else if reading}
		<Button variant="secondary" onclick={onclose}>{t('requests.ratings.promptSkip')}</Button>
	{:else}
		<Button variant="secondary" onclick={onclose}>{t('requests.ratings.promptSkip')}</Button>
		<Button variant="primary" onclick={onsave} disabled={!score || busy} {busy}>{t('requests.ratingSheet.save')}</Button>
	{/if}
</div>

<style>
	.acts { display: flex; align-items: center; justify-content: flex-end; gap: var(--s-2); flex-wrap: wrap; }
</style>
