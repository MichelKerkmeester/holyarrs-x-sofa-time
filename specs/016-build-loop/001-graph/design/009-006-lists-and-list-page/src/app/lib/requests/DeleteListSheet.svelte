<script lang="ts">
	// The Delete list question: it names the list and everyone who loses it,
	// says that watched marks stay and that nothing leaves the server, and puts
	// one clear main action beside Keep list. A list already gone counts as
	// deleted. There is no Undo, which is why the question comes first.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { ApiError } from '#lib/core/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { deleteList, deleteListText, type PersonalList } from './personal-lists.ts';

	let {
		open = $bindable(false),
		list,
		ondeleted,
		onclose
	}: {
		open?: boolean;
		list: PersonalList;
		ondeleted?: () => void;
		onclose?: () => void;
	} = $props();

	let error = $state('');
	let sending = $state(false);

	const words = $derived(deleteListText(list));

	$effect(() => {
		if (open) {
			error = '';
			sending = false;
		}
	});

	async function remove() {
		if (sending) return;
		sending = true;
		error = '';
		try {
			await deleteList(list.id);
			open = false;
			ondeleted?.();
		} catch (err) {
			// A 404 means the list was already deleted elsewhere: that counts.
			if (err instanceof ApiError && err.status === 404) {
				open = false;
				ondeleted?.();
				return;
			}
			error = t('requests.personalLists.deleteFailed');
		} finally {
			sending = false;
		}
	}
</script>

<Sheet bind:open title={words.title} size="sm" onclose={onclose}>
	<p class="words">{words.body}</p>
	{#if error}<p class="form-error" role="alert">{error}</p>{/if}
	{#snippet footer()}
		<Button variant="secondary" disabled={sending} onclick={() => (open = false)}>{t('requests.personalLists.keepList')}</Button>
		<Button variant="destructive" busy={sending} disabled={sending} onclick={remove} data-testid="list-delete">{t('requests.personalLists.deleteList')}</Button>
	{/snippet}
</Sheet>

<style>
	.words { margin: 0; color: var(--text-muted); font: var(--t-body); }
</style>
