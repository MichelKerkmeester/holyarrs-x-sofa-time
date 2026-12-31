<script lang="ts">
	// Variant C: the row opens inline. The state word acts in one press, and a
	// chevron beside it unfolds a strip inside the component itself. The strip
	// holds Block and Report profile as two large halves, each with its second
	// line, so the consequence is read before the press. Nothing floats over
	// the page and no menu covers the rows around it.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { press } from '#lib/core/motion.ts';
	import { personName, stateIcon, stateWord, type PersonActionsProps } from './types.ts';
	import BlockSheet from './BlockSheet.svelte';
	import ReportSheet from './ReportSheet.svelte';
	import UnfollowSheet from './UnfollowSheet.svelte';

	let { person, state: initial, blocked = false, canAct = true, busy = false, place = 'row', expanded = false }: PersonActionsProps = $props();

	let follow = $state(initial);
	let isBlocked = $state(blocked);
	let open = $state(expanded);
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
		<span class="c" data-testid="person-actions">
			<span class="top">
				<Button variant="secondary" size="sm" {busy} onclick={() => (isBlocked = false)}>{t('profiles.requests.unblock')}</Button>
			</span>
		</span>
	{:else}
		<span class="c" data-testid="person-actions">
			<span class="top">
				<button
					type="button"
					class="word"
					class:main={place === 'header' && follow === 'none'}
					class:dim={follow === 'declined'}
					disabled={follow === 'declined' || busy}
					use:press={'button'}
					onclick={act}
				>
					{#if busy}<span class="spin" aria-hidden="true"></span>{:else}<span class="glyph" class:wait={follow === 'pending' || follow === 'declined'} class:on={follow === 'approved'}><Icon name={stateIcon(follow)} size={15} /></span>{/if}
					<span>{stateWord(follow)}</span>
				</button>
				<IconButton
					icon={open ? 'chevronUp' : 'chevronDown'}
					label={t('profiles.requests.options', { name })}
					variant="plain"
					size="sm"
					aria-expanded={open}
					onclick={() => (open = !open)}
				/>
			</span>
			{#if open}
				<span class="strip">
					<button type="button" class="half" use:press={'card'} onclick={() => (blockOpen = true)}>
						<Icon name="declined" size={18} />
						<span class="text"><b>{t('profiles.menu.block')}</b><span class="sub">{t('profiles.menu.blockDesc')}</span></span>
					</button>
					<button type="button" class="half" use:press={'card'} onclick={() => (reportOpen = true)}>
						<Icon name="alert" size={18} />
						<span class="text"><b>{t('profiles.menu.report')}</b><span class="sub">{t('profiles.menu.reportDesc')}</span></span>
					</button>
				</span>
			{/if}
		</span>
	{/if}
{/if}

<BlockSheet {person} bind:open={blockOpen} onblock={() => { isBlocked = true; open = false; }} />
<ReportSheet {person} bind:open={reportOpen} onblockname={() => { reportOpen = false; blockOpen = true; }} />
<UnfollowSheet {person} bind:open={unfollowOpen} onconfirm={() => (follow = 'none')} />

<style>
	.c { display: flex; flex-direction: column; width: 100%; min-width: 0; }
	.top { display: flex; align-items: center; justify-content: flex-end; gap: var(--s-1); }
	.word {
		display: inline-flex;
		align-items: center;
		gap: var(--s-1);
		border: 0;
		background: none;
		padding: var(--s-1) var(--s-2);
		border-radius: var(--r-sm);
		color: var(--text);
		font: var(--t-callout);
		font-weight: 600;
		cursor: pointer;
	}
	.word:hover:not(:disabled) { background: var(--surface-2); }
	.word.main { color: var(--accent-text); }
	.word.main .glyph { color: var(--accent-text); }
	.word.dim { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.word:disabled { cursor: not-allowed; }
	.glyph { display: inline-flex; color: var(--text-muted); }
	.glyph.wait { color: var(--wait-text); }
	.glyph.on { color: var(--ok-text); }
	.spin { width: 14px; height: 14px; border-radius: 50%; border: calc(var(--border-w) * 2) solid currentColor; border-inline-end-color: transparent; animation: spin .8s linear infinite; }
	@keyframes spin { to { transform: rotate(1turn); } }
	.strip {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--s-2);
		padding-top: var(--s-2);
		animation: strip-in var(--dur) var(--ease-out);
	}
	@keyframes strip-in { from { opacity: 0; transform: translateY(calc(var(--rise) * -1)); } }
	.half {
		display: flex;
		align-items: flex-start;
		gap: var(--s-3);
		padding: var(--s-3);
		border: 0;
		border-radius: var(--r-btn);
		background: var(--surface-2);
		box-shadow: inset 0 0 0 var(--border-w) var(--line);
		color: var(--text);
		font: var(--t-callout);
		text-align: start;
		cursor: pointer;
	}
	.half:hover { background: var(--surface-3); }
	.text { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.sub { color: var(--text-muted); font: var(--t-footnote); }
	@media (max-width: 767px) {
		.word { min-height: var(--tap); }
		.strip { grid-template-columns: 1fr; }
		.half { min-height: var(--tap); }
	}
</style>
