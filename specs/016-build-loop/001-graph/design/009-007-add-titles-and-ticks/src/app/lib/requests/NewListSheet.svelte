<script lang="ts">
	// The New list sheet: one name field and the create button. Who can see the list join here in the sharing phase.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';

	let { open = $bindable(false), oncreated }: { open?: boolean; oncreated?: (id: number) => void } = $props();

	let name = $state('');
	let busy = $state(false);

	async function create() {
		if (!name.trim() || busy) return;
		busy = true;
		try {
			const a = await api.post<{ id: number }>('/my/lists', { name: name.trim() });
			open = false;
			name = '';
			oncreated?.(a.id);
		} catch {
			toasts.push(t('requests.personalLists.addFailed'), 'fail');
		} finally {
			busy = false;
		}
	}
</script>

<Sheet bind:open title={t('requests.personalLists.newList')} size="sm" onclose={() => (open = false)}>
	<Field id="new-list-name" label={t('requests.personalLists.nameLabel')}>
		<input id="new-list-name" bind:value={name} type="text" autocomplete="off" data-testid="new-list-name" />
	</Field>
	{#snippet footer()}
		<Button variant="primary" busy={busy} onclick={() => void create()} data-testid="new-list-create">{t('requests.personalLists.createList')}</Button>
	{/snippet}
</Sheet>

<style>
	input {
		width: 100%;
		box-sizing: border-box;
		height: var(--tap);
		padding: 0 var(--s-3);
		border: 1px solid var(--line-strong);
		border-radius: var(--r-btn);
		background: var(--surface-1);
		color: var(--text);
		font: var(--t-callout);
	}
	input:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
</style>
