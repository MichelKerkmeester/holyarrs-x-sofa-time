<!-- The New list sheet of phase 008: a name field and two buttons. No state of this mockup opens it. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	let name = $state('');
</script>

<Sheet bind:open title={t('requests.personalLists.newListTitle')} size="sm" placement="center">
	<form
		class="form"
		onsubmit={(e) => {
			e.preventDefault();
			open = false;
			name = '';
		}}
	>
		<label class="field">
			<span>{t('requests.personalLists.nameLabel')}</span>
			<input type="text" bind:value={name} maxlength="100" />
		</label>
		<div class="actions">
			<Button variant="primary" type="submit" disabled={!name.trim()}>{t('requests.personalLists.createList')}</Button>
			<Button variant="secondary" type="button" onclick={() => (open = false)}>{t('requests.personalLists.cancel')}</Button>
		</div>
	</form>
</Sheet>

<style>
	.form { display: flex; flex-direction: column; gap: 16px; }
	.field { display: flex; flex-direction: column; gap: 4px; font: var(--t-subhead); color: var(--text-muted); }
	.field input { min-height: 44px; padding: 0 12px; border-radius: var(--r-btn); border: 1px solid var(--line-strong); background: var(--surface-2); color: var(--text); font: var(--t-callout); }
	.actions { display: flex; gap: 8px; justify-content: flex-end; }
</style>
