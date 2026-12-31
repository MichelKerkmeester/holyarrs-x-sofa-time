<script lang="ts">
	// Variant B: every action stands as a word. The state word, Block and
	// Report profile sit as plain text in one wrapping line, with no fill, no
	// border and no menu. The state word itself is the follow control, so
	// following takes one press and nothing is hidden behind another press.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { press } from '#lib/core/motion.ts';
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
		<span data-testid="person-actions">
			<Button variant="plain" size="sm" {busy} onclick={() => (isBlocked = false)}>{t('profiles.requests.unblock')}</Button>
		</span>
	{:else}
		<span class="words" data-testid="person-actions">
			<button
				type="button"
				class="word state"
				class:main={place === 'header' && follow === 'none'}
				class:dim={follow === 'declined'}
				disabled={follow === 'declined' || busy}
				use:press={'button'}
				onclick={act}
			>
				{#if busy}<span class="spin" aria-hidden="true"></span>{:else}<span class="glyph" class:wait={follow === 'pending' || follow === 'declined'} class:on={follow === 'approved'}><Icon name={stateIcon(follow)} size={15} /></span>{/if}
				<span>{stateWord(follow)}</span>
			</button>
			<button type="button" class="word quiet" use:press={'button'} onclick={() => (blockOpen = true)}>{t('profiles.menu.block')}</button>
			<button type="button" class="word quiet" use:press={'button'} onclick={() => (reportOpen = true)}>{t('profiles.menu.report')}</button>
		</span>
	{/if}
{/if}

<BlockSheet {person} bind:open={blockOpen} onblock={() => (isBlocked = true)} />
<ReportSheet {person} bind:open={reportOpen} onblockname={() => { reportOpen = false; blockOpen = true; }} />
<UnfollowSheet {person} bind:open={unfollowOpen} onconfirm={() => (follow = 'none')} />

<style>
	.words { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--s-1) var(--s-4); }
	.word {
		display: inline-flex;
		align-items: center;
		gap: var(--s-1);
		border: 0;
		background: none;
		padding: var(--s-1) var(--s-1);
		border-radius: var(--r-sm);
		color: var(--text);
		font: var(--t-callout);
		font-weight: 600;
		cursor: pointer;
	}
	.word:hover:not(:disabled) { background: var(--surface-2); }
	.word.quiet { color: var(--text-muted); font-weight: 400; }
	.word.quiet:hover:not(:disabled) { color: var(--text); }
	.word.main { color: var(--accent-text); }
	.word.main .glyph { color: var(--accent-text); }
	.word.dim { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.word:disabled { cursor: not-allowed; }
	.glyph { display: inline-flex; color: var(--text-muted); }
	.glyph.wait { color: var(--wait-text); }
	.glyph.on { color: var(--ok-text); }
	.spin { width: 14px; height: 14px; border-radius: 50%; border: calc(var(--border-w) * 2) solid currentColor; border-inline-end-color: transparent; animation: spin .8s linear infinite; }
	@keyframes spin { to { transform: rotate(1turn); } }
	@media (max-width: 767px) {
		.word { min-height: var(--tap); padding-inline: var(--s-2); }
	}
</style>
