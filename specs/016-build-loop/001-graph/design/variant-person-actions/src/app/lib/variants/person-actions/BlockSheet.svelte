<script lang="ts">
	// The block confirm, shared by every variant. Inline draws the same words
	// as a still panel on the variant page, in the flow and never over it.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { personName, type Person } from './types.ts';

	let {
		person,
		open = $bindable(false),
		inline = false,
		busy = false,
		onblock
	}: {
		person: Person;
		open?: boolean;
		inline?: boolean;
		busy?: boolean;
		onblock?: () => void;
	} = $props();

	const name = $derived(personName(person));

	function confirm() {
		open = false;
		onblock?.();
	}
</script>

{#snippet actions()}
	<div class="actions">
		<Button variant="secondary" onclick={() => (open = false)}>{t('profiles.follow.cancel')}</Button>
		<Button variant="destructive" {busy} onclick={confirm}>{t('profiles.block.action')}</Button>
	</div>
{/snippet}

{#if inline}
	<div class="panel">
		<h3>{t('profiles.block.title', { name })}</h3>
		<p class="desc">{t('profiles.block.desc')}</p>
		{@render actions()}
	</div>
{:else}
	<Sheet bind:open title={t('profiles.block.title', { name })} description={t('profiles.block.desc')} size="sm">
		{@render actions()}
	</Sheet>
{/if}

<style>
	.panel {
		max-width: 44ch;
		padding: var(--s-5);
		border-radius: var(--r-modal);
		background: var(--surface-1);
		box-shadow: var(--shadow-lift), 0 0 0 var(--border-w) var(--line);
	}
	h3 { font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.desc { margin-top: var(--s-2); color: var(--text-muted); font: var(--t-callout); }
	.actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--s-2); padding-top: var(--s-4); }
</style>
