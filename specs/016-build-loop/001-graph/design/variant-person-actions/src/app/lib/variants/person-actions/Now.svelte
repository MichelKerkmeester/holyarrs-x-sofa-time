<script lang="ts">
	// The present form, drawn with the same props as the variants: a state
	// button beside a dots menu that holds Block and Report profile, with the
	// same sheets. No network calls; the drawings only.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Menu from '#lib/ui/Menu.svelte';
	import { personName, type PersonActionsProps } from './types.ts';
	import BlockSheet from './BlockSheet.svelte';
	import ReportSheet from './ReportSheet.svelte';
	import UnfollowSheet from './UnfollowSheet.svelte';

	let { person, state: initial, blocked = false, canAct = true, busy = false }: PersonActionsProps = $props();

	let follow = $state(initial);
	let isBlocked = $state(blocked);
	let blockOpen = $state(false);
	let reportOpen = $state(false);
	let unfollowOpen = $state(false);

	const name = $derived(personName(person));
	const items = $derived([
		{ label: t('profiles.menu.block'), icon: 'declined' as const, sub: t('profiles.menu.blockDesc'), onselect: () => (blockOpen = true) },
		{ label: t('profiles.menu.report'), icon: 'alert' as const, sub: t('profiles.menu.reportDesc'), destructive: true, onselect: () => (reportOpen = true) }
	]);

	function act() {
		if (follow === 'none') follow = 'pending';
		else if (follow === 'pending') follow = 'none';
		else if (follow === 'approved') unfollowOpen = true;
	}
</script>

{#if canAct}
	{#if isBlocked}
		<span data-testid="person-actions">
			<Button variant="secondary" size="sm" {busy} onclick={() => (isBlocked = false)}>{t('profiles.requests.unblock')}</Button>
		</span>
	{:else}
		<span class="now" data-testid="person-actions">
			{#if follow === 'none'}
				<Button variant="primary" size="sm" icon="plus" {busy} onclick={act}>{t('profiles.follow.follow')}</Button>
			{:else if follow === 'pending'}
				<Button variant="secondary" size="sm" {busy} onclick={act}>{t('profiles.follow.requested')}</Button>
			{:else if follow === 'approved'}
				<Button variant="secondary" size="sm" icon="check" onclick={act}>{t('profiles.follow.following')}</Button>
			{:else}
				<Button variant="secondary" size="sm" disabled>{t('profiles.follow.requested')}</Button>
			{/if}
			<Menu label={t('profiles.requests.options', { name })} icon="more" {items} width={280} />
		</span>
	{/if}
{/if}

<BlockSheet {person} bind:open={blockOpen} onblock={() => (isBlocked = true)} />
<ReportSheet {person} bind:open={reportOpen} onblockname={() => { reportOpen = false; blockOpen = true; }} />
<UnfollowSheet {person} bind:open={unfollowOpen} onconfirm={() => (follow = 'none')} />

<style>
	.now { display: inline-flex; align-items: center; gap: var(--s-2); }
</style>
