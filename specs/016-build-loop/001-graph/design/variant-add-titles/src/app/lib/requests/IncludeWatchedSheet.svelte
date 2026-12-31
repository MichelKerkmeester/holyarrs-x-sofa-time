<script lang="ts">
	// The question before the one press: watched movies that are missing stay out by default.
	// One main action (Only not watched), one second choice, and Cancel.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';

	let {
		open = $bindable(false),
		count,
		allWatched = false,
		onchoice
	}: {
		open?: boolean;
		/** Missing movies the person has watched. */
		count: number;
		/** True when every missing movie is watched, so the main choice has nothing to send. */
		allWatched?: boolean;
		onchoice?: (choice: 'only' | 'too') => void;
	} = $props();

	const close = () => (open = false);
	const pick = (choice: 'only' | 'too') => {
		close();
		onchoice?.(choice);
	};
</script>

<Sheet bind:open title={t('requests.personalLists.includeWatched')} size="md" onclose={close}>
	<div class="body">
		<p class="count">{t('requests.personalLists.watchedMissing', { n: count })}</p>
		{#if allWatched}
			<p class="note">{t('requests.personalLists.allWatched')}</p>
		{/if}
	</div>
	{#snippet footer()}
		<div class="choices">
			<Button variant="plain" onclick={close}>{t('requests.add.cancel')}</Button>
			<Button variant="secondary" onclick={() => pick('too')}>{t('requests.personalLists.watchedToo')}</Button>
			<Button variant="primary" disabled={allWatched} onclick={() => pick('only')}>{t('requests.personalLists.onlyNotWatched')}</Button>
		</div>
	{/snippet}
</Sheet>

<style>
	.body {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	/* One line on desktop. Phones stack the choices in one column, main action last. */
	.choices {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 8px;
		width: 100%;
	}
	@media (max-width: 600px) {
		.choices {
			flex-direction: column;
		}
		.choices :global(.ui-btn) {
			width: 100%;
		}
	}
	.count {
		margin: 0;
		font: var(--t-body);
		color: var(--text);
	}
	.note {
		margin: 0;
		font: var(--t-footnote);
		color: var(--text-muted);
	}
</style>
