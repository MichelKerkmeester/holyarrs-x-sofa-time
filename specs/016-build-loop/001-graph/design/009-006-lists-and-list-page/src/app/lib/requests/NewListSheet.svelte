<script lang="ts">
	// The name sheet for New list and Rename list: one field, a trim check, an
	// error line and one main button. The field has focus when the sheet opens
	// and Enter saves. Escape and close discard.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { goto } from '$app/navigation';
	import { ApiError } from '#lib/core/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { createList, renameList, trimListName, type PersonalList } from './personal-lists.ts';

	let {
		open = $bindable(false),
		mode = 'new',
		list = null,
		oncreated,
		onrenamed,
		onclose
	}: {
		open?: boolean;
		mode?: 'new' | 'rename';
		list?: PersonalList | null;
		oncreated?: (list: PersonalList) => void;
		onrenamed?: (list: PersonalList) => void;
		onclose?: () => void;
	} = $props();

	let name = $state('');
	let error = $state('');
	let sending = $state(false);
	let field = $state<HTMLInputElement>();

	const title = $derived(mode === 'new' ? t('requests.personalLists.newListTitle') : t('requests.personalLists.renameTitle'));
	const submitLabel = $derived(mode === 'new' ? t('requests.personalLists.createList') : t('requests.personalLists.save'));

	// A fresh field every time the sheet opens, with the focus in it.
	$effect(() => {
		if (open) {
			name = mode === 'rename' ? (list?.name ?? '') : '';
			error = '';
			sending = false;
			field?.focus();
		}
	});

	async function save() {
		if (sending) return;
		const trimmed = trimListName(name);
		if (!trimmed.valid) {
			error = t('requests.personalLists.nameRequired');
			field?.focus();
			return;
		}
		sending = true;
		error = '';
		try {
			if (mode === 'new') {
				const made = await createList(trimmed.name);
				open = false;
				oncreated?.(made);
			} else if (list) {
				const seen = await renameList(list.id, trimmed.name);
				open = false;
				onrenamed?.(seen);
			}
		} catch (err) {
			// A rename of a list that is gone closes the sheet and says so.
			if (mode === 'rename' && err instanceof ApiError && err.status === 404) {
				open = false;
				toasts.push(t('requests.personalLists.listNotFound'), 'fail');
				goto(to('/lists'));
				return;
			}
			error = t(mode === 'new' ? 'requests.personalLists.createFailed' : 'requests.personalLists.renameFailed');
		} finally {
			sending = false;
		}
	}

	function keyed(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			void save();
		}
	}
</script>

<Sheet bind:open {title} size="sm" onclose={onclose}>
	<Field id="list-name" label={t('requests.personalLists.nameLabel')} {error}>
		<input
			id="list-name"
			class="input"
			bind:this={field}
			bind:value={name}
			maxlength="80"
			onkeydown={keyed}
			aria-invalid={error ? true : undefined}
			autocomplete="off"
			data-testid="list-name-input"
		/>
	</Field>
	{#snippet footer()}
		<Button variant="secondary" onclick={() => (open = false)}>{t('requests.personalLists.cancel')}</Button>
		<!-- The main button stays off while the name is empty. -->
		<Button variant="primary" busy={sending} disabled={sending || !name.trim()} onclick={save} data-testid="list-save">{submitLabel}</Button>
	{/snippet}
</Sheet>
