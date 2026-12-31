<script lang="ts">
	// Variant D: one pill with three faces. The state word, Block and Report
	// profile are three segments of a single joined pill, divided by hairlines.
	// The whole relation reads as one object at the row end, and each segment
	// is one press. On the profile header the follow segment takes the accent
	// while it is the one main action.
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
			<Button variant={place === 'header' ? 'primary' : 'secondary'} size="sm" {busy} onclick={() => (isBlocked = false)}>{t('profiles.requests.unblock')}</Button>
		</span>
	{:else}
		<span class="pill" data-testid="person-actions" role="group" aria-label={t('profiles.requests.options', { name })}>
			<button
				type="button"
				class="seg state"
				class:main={place === 'header' && follow === 'none'}
				class:dim={follow === 'declined'}
				disabled={follow === 'declined' || busy}
				use:press={'button'}
				onclick={act}
			>
				{#if busy}<span class="spin" aria-hidden="true"></span>{:else}<span class="glyph" class:wait={follow === 'pending' || follow === 'declined'} class:on={follow === 'approved'}><Icon name={stateIcon(follow)} size={14} /></span>{/if}
				<span>{stateWord(follow)}</span>
			</button>
			<span class="div" aria-hidden="true"></span>
			<button type="button" class="seg quiet" use:press={'button'} onclick={() => (blockOpen = true)}>{t('profiles.menu.block')}</button>
			<span class="div" aria-hidden="true"></span>
			<button type="button" class="seg quiet" use:press={'button'} onclick={() => (reportOpen = true)}>{t('profiles.menu.report')}</button>
		</span>
	{/if}
{/if}

<BlockSheet {person} bind:open={blockOpen} onblock={() => (isBlocked = true)} />
<ReportSheet {person} bind:open={reportOpen} onblockname={() => { reportOpen = false; blockOpen = true; }} />
<UnfollowSheet {person} bind:open={unfollowOpen} onconfirm={() => (follow = 'none')} />

<style>
	.pill {
		display: inline-flex;
		align-items: stretch;
		max-width: 100%;
		background: var(--surface-2);
		border-radius: var(--r-pill);
		box-shadow: inset 0 0 0 var(--border-w) var(--line);
	}
	.seg {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--s-1);
		border: 0;
		background: none;
		padding: var(--s-2) var(--s-3);
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
		white-space: nowrap;
		cursor: pointer;
	}
	.seg:first-child { border-start-start-radius: var(--r-pill); border-end-start-radius: var(--r-pill); }
	.seg:last-child { border-start-end-radius: var(--r-pill); border-end-end-radius: var(--r-pill); }
	.seg:hover:not(:disabled) { background: var(--surface-3); }
	.seg.state.main { background: var(--accent-fill); color: var(--text-on-red); }
	.seg.state.main:hover:not(:disabled) { background: var(--accent-fill-hover); }
	.seg.quiet { color: var(--text-muted); font-weight: 400; }
	.seg.quiet:hover:not(:disabled) { color: var(--text); }
	.seg.dim { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.seg:disabled { cursor: not-allowed; }
	.glyph { display: inline-flex; color: var(--text-muted); }
	.glyph.wait { color: var(--wait-text); }
	.glyph.on { color: var(--ok-text); }
	.seg.main .glyph { color: var(--text-on-red); }
	.div { width: var(--border-w); background: var(--line-strong); margin-block: var(--s-2); flex: none; }
	.spin { width: 14px; height: 14px; border-radius: 50%; border: calc(var(--border-w) * 2) solid currentColor; border-inline-end-color: transparent; animation: spin .8s linear infinite; }
	@keyframes spin { to { transform: rotate(1turn); } }
	@media (max-width: 767px) {
		.seg { min-height: var(--tap); }
	}
</style>
