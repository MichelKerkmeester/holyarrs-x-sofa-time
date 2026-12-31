<script lang="ts">
	// Variant A: one joined control holds the whole relation. The word segment
	// performs the follow action of the state in one press. The chevron segment
	// opens a sheet that shows the person and every action as large rows, each
	// with its second line. On a list row it is one small control; on the
	// profile header the same control beside the counts.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { press } from '#lib/core/motion.ts';
	import { personName, stateIcon, stateWord, type PersonActionsProps } from './types.ts';
	import PersonRow from './PersonRow.svelte';
	import BlockSheet from './BlockSheet.svelte';
	import ReportSheet from './ReportSheet.svelte';
	import UnfollowSheet from './UnfollowSheet.svelte';

	let { person, state: initial, blocked = false, canAct = true, busy = false, place = 'row' }: PersonActionsProps = $props();

	let follow = $state(initial);
	let isBlocked = $state(blocked);
	let sheetOpen = $state(false);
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
		<span class="split" data-testid="person-actions">
			<button
				type="button"
				class="word"
				class:main={place === 'header' && follow === 'none'}
				class:dim={follow === 'declined'}
				disabled={follow === 'declined' || busy}
				use:press={'button'}
				onclick={act}
			>
				{#if busy}<span class="spin" aria-hidden="true"></span>{:else}<span class="glyph" class:wait={follow === 'pending' || follow === 'declined'} class:on={follow === 'approved'}><Icon name={stateIcon(follow)} size={16} /></span>{/if}
				<span>{stateWord(follow)}</span>
			</button>
			<span class="div" aria-hidden="true"></span>
			<button type="button" class="chev" aria-label={t('profiles.requests.options', { name })} aria-expanded={sheetOpen} use:press={'button'} onclick={() => (sheetOpen = true)}>
				<Icon name="chevronDown" size={16} />
			</button>
		</span>
	{/if}
{/if}

<Sheet bind:open={sheetOpen} title={name} hideTitle size="sm">
	<PersonRow {person} size={44} />
	<div class="opts">
		{#if follow !== 'declined'}
			<button type="button" class="opt" use:press={'row'} onclick={() => { sheetOpen = false; act(); }}>
				<span class="glyph" class:wait={follow === 'pending' || follow === 'declined'} class:on={follow === 'approved'}><Icon name={stateIcon(follow)} size={18} /></span>
				<span class="text"><b>{stateWord(follow)}</b></span>
			</button>
		{/if}
		<button type="button" class="opt" use:press={'row'} onclick={() => { sheetOpen = false; blockOpen = true; }}>
			<Icon name="declined" size={18} />
			<span class="text"><b>{t('profiles.menu.block')}</b><span class="sub">{t('profiles.menu.blockDesc')}</span></span>
		</button>
		<button type="button" class="opt danger" use:press={'row'} onclick={() => { sheetOpen = false; reportOpen = true; }}>
			<Icon name="alert" size={18} />
			<span class="text"><b>{t('profiles.menu.report')}</b><span class="sub">{t('profiles.menu.reportDesc')}</span></span>
		</button>
	</div>
</Sheet>

<BlockSheet {person} bind:open={blockOpen} onblock={() => (isBlocked = true)} />
<ReportSheet {person} bind:open={reportOpen} onblockname={() => { reportOpen = false; blockOpen = true; }} />
<UnfollowSheet {person} bind:open={unfollowOpen} onconfirm={() => (follow = 'none')} />

<style>
	.split {
		display: inline-flex;
		align-items: stretch;
		background: var(--surface-2);
		border-radius: var(--r-btn);
		box-shadow: inset 0 0 0 var(--border-w) var(--line);
	}
	.word, .chev {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--s-2);
		border: 0;
		background: none;
		color: var(--text);
		font: var(--t-callout);
		font-weight: 600;
		padding: var(--s-2) var(--s-3);
		cursor: pointer;
	}
	.word { border-start-start-radius: var(--r-btn); border-end-start-radius: var(--r-btn); }
	.chev { border-start-end-radius: var(--r-btn); border-end-end-radius: var(--r-btn); color: var(--text-muted); padding-inline: var(--s-2); }
	.word:hover:not(:disabled), .chev:hover:not(:disabled) { background: var(--surface-3); }
	.word.main { background: var(--accent-fill); color: var(--text-on-red); }
	.word.main:hover:not(:disabled) { background: var(--accent-fill-hover); }
	.word.main .glyph { color: var(--text-on-red); }
	.glyph { display: inline-flex; color: var(--text-muted); }
	.glyph.wait { color: var(--wait-text); }
	.glyph.on { color: var(--ok-text); }
	.word.dim { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.word:disabled { cursor: not-allowed; }
	.div { width: var(--border-w); background: var(--line-strong); margin-block: var(--s-2); }
	.spin { width: 16px; height: 16px; border-radius: 50%; border: calc(var(--border-w) * 2) solid currentColor; border-inline-end-color: transparent; animation: spin .8s linear infinite; }
	@keyframes spin { to { transform: rotate(1turn); } }
	.opts { display: grid; gap: var(--s-1); padding-top: var(--s-3); }
	.opt {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border: 0;
		border-radius: var(--r-btn);
		background: none;
		color: var(--text);
		font: var(--t-callout);
		text-align: start;
		cursor: pointer;
	}
	.opt:hover { background: var(--surface-2); }
	.opt.danger { color: var(--fail-text); }
	.text { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.sub { color: var(--text-muted); font: var(--t-footnote); }
	@media (max-width: 767px) {
		.word, .chev { min-height: var(--tap); }
	}
</style>
