<script lang="ts">
	// Variant E: a bar of equals. Three buttons with icon and word sit in one
	// row, each with the same weight: the state word, Block and Report profile.
	// On the profile header the bar stretches full width under the counts; on a
	// list row it stays a compact trio at the row end.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import { personName, stateIcon, stateWord, type PersonActionsProps } from './types.ts';
	import BlockSheet from './BlockSheet.svelte';
	import ReportSheet from './ReportSheet.svelte';
	import UnfollowSheet from './UnfollowSheet.svelte';

	let { person, state: initial, blocked = false, canAct = true, busy = false, place = 'row' }: PersonActionsProps = $props();

	let follow = $state(initial);
	let isBlocked = $state(blocked);
	let blockOpen = $state(false);
	let reportOpen = $state(false);
	let unfollowOpen = $state(false);

	const name = $derived(personName(person));

	function act() {
		if (busy || follow === 'declined') return;
		if (follow === 'none') follow = 'pending';
		else if (follow === 'pending') follow = 'none';
		else if (follow === 'approved') unfollowOpen = true;
	}
</script>

{#if canAct}
	{#if isBlocked}
		<span class="trio" data-testid="person-actions">
			<Button variant={place === 'header' ? 'primary' : 'secondary'} size="sm" {busy} onclick={() => (isBlocked = false)}>{t('profiles.requests.unblock')}</Button>
		</span>
	{:else}
		<span class="trio" class:wide={place === 'header'} data-testid="person-actions">
			<Button
				variant={place === 'header' && follow === 'none' ? 'primary' : 'secondary'}
				size="sm"
				icon={busy ? undefined : stateIcon(follow)}
				class={follow === 'pending' || follow === 'declined' ? 'wait' : follow === 'approved' ? 'on' : ''}
				{busy}
				disabled={follow === 'declined'}
				onclick={act}
			>
				{stateWord(follow)}
			</Button>
			<Button variant="secondary" size="sm" icon="declined" onclick={() => (blockOpen = true)}>{t('profiles.menu.block')}</Button>
			<Button variant="secondary" size="sm" icon="alert" onclick={() => (reportOpen = true)}>{t('profiles.menu.report')}</Button>
		</span>
	{/if}
{/if}

<BlockSheet {person} bind:open={blockOpen} onblock={() => (isBlocked = true)} />
<ReportSheet {person} bind:open={reportOpen} onblockname={() => { reportOpen = false; blockOpen = true; }} />
<UnfollowSheet {person} bind:open={unfollowOpen} onconfirm={() => (follow = 'none')} />

<style>
	.trio { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--s-2); max-width: 100%; }
	.trio.wide { display: flex; width: 100%; }
	.trio.wide :global(.ui-btn) { flex: 1 1 auto; }
	.trio :global(.ui-btn.wait .icon) { color: var(--wait-text); }
	.trio :global(.ui-btn.on .icon) { color: var(--ok-text); }
</style>
