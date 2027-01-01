<script lang="ts">
	// Samples of the modal over the Watch page, for the pictures alone: ?modal=delete, question, leave or form.
	import { onMount } from 'svelte';
	import { ask } from '#lib/ui/ask.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import DeleteSheet from '#lib/mediafiles/DeleteSheet.svelte';

	let { kind }: { kind: string } = $props();
	let open = $state(false);
	let name = $state('Rainy Sundays');
	let note = $state('');
	onMount(() => {
		if (kind === 'question') void ask("Delete the list Rainy Sundays? This can't be undone.", { yes: 'Delete list', danger: true });
		else if (kind === 'leave') void ask('Leave without saving?', { yes: 'Leave', no: 'Stay', danger: true });
		else open = true;
	});
</script>

{#if kind === 'delete'}
	<DeleteSheet bind:open titleId={1} name="Arrival" kind="movie" />
{:else if kind === 'form'}
	<Sheet bind:open title="Edit list" description="Only you can see this list." size="sm" placement="auto" keepTyped>
		<div style="display: grid; gap: 1rem">
			<Field id="sample-name" label="Name"><input id="sample-name" class="input" bind:value={name} /></Field>
			<Field id="sample-note" label="Note" hint="Shown under the name of the list."><textarea id="sample-note" class="input" rows="3" bind:value={note}></textarea></Field>
		</div>
		{#snippet footer()}
			<Button onclick={() => (open = false)}>Cancel</Button>
			<Button class="commit" onclick={() => (open = false)}>Save</Button>
		{/snippet}
	</Sheet>
{/if}
