<!--
	Form B: the choice is two settings rows in one grouped card, Private and
	Shared, each with its sentence and a switch at the end. The switches turn
	each other off, so the pair reads as one state. When Shared is on, a second
	card lists the people as check rows that toggle whole. Kid rows stay dimmed
	with their own line and no circle.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Frame from './Frame.svelte';
	import Head from './Head.svelte';
	import CheckRows from './CheckRows.svelte';
	import { ShareState } from './share-state.svelte.ts';
	import type { ShareSheetProps } from './types.ts';

	let {
		open = $bindable(false),
		list,
		people,
		kids,
		onsaved,
		inline = false,
		busy: forceBusy = false,
		failed: forceFailed = false
	}: ShareSheetProps = $props();

	const title = t('requests.personalLists.sharing');
	const sheet = new ShareState(
		() => open || inline,
		() => list
	);
	const working = $derived(forceBusy || sheet.busy);
	const showFailed = $derived(forceFailed || sheet.failed);
	const close = () => {
		if (!inline) open = false;
	};
</script>

{#snippet body()}
	<p class="intro">{t('requests.personalLists.shareBody')}</p>

	<div class="gcard">
		<button type="button" class="srow" role="switch" aria-checked={!sheet.shared} onclick={() => sheet.choose(false)}>
			<span class="stext">
				<span class="slabel">{t('requests.personalLists.private')}</span>
				<span class="ssub">{t('requests.personalLists.onlyYou')}</span>
			</span>
			<span class="track" class:on={!sheet.shared} aria-hidden="true"><span class="knob"></span></span>
		</button>
		<button type="button" class="srow" role="switch" aria-checked={sheet.shared} onclick={() => sheet.choose(true)}>
			<span class="stext">
				<span class="slabel">{t('requests.personalLists.shared')}</span>
				<span class="ssub">{t('requests.personalLists.withPicked')}</span>
			</span>
			<span class="track" class:on={sheet.shared} aria-hidden="true"><span class="knob"></span></span>
		</button>
	</div>

	{#if sheet.shared}
		<p class="group">{t('requests.personalLists.whoCanSee')}</p>
		<div class="gcard">
			<CheckRows {people} {kids} picked={sheet.picked} ontoggle={(id) => sheet.toggle(id)} />
		</div>
		{#if sheet.cannotSave}<p class="hint">{t('requests.personalLists.pickOne')}</p>{/if}
	{/if}
	{#if showFailed}<p class="failed" role="alert">{t('requests.personalLists.shareFailed')}</p>{/if}
{/snippet}

{#snippet foot()}
	<Button variant="primary" size="lg" full busy={working} disabled={sheet.cannotSave} onclick={() => void sheet.save(list, close, onsaved, inline)}>
		{t('requests.personalLists.save')}
	</Button>
{/snippet}

{#if inline}
	<Frame foot={foot}>
		<Head {title} onclose={close} closeLabel={t('ui.sheet.close')} />
		{@render body()}
	</Frame>
{:else}
	<Sheet bind:open {title} size="sm" onclose={() => (open = false)}>
		{@render body()}
		{#snippet footer()}
			{@render foot()}
		{/snippet}
	</Sheet>
{/if}

<style>
	.intro {
		margin: 0 0 var(--s-4);
		font: var(--t-body);
		color: var(--text-muted);
	}
	.gcard {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		overflow: hidden;
	}
	.srow {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-3) var(--s-4);
		border: 0;
		background: none;
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.srow:not(:first-child) {
		border-top: var(--border-w) solid var(--line);
	}
	.srow:hover {
		background: var(--surface-2);
	}
	.srow:focus-visible {
		outline: none;
		box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--text) 35%, transparent);
	}
	.stext {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.slabel {
		font: var(--t-subhead);
		font-weight: 600;
	}
	.ssub {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	/* The track and knob are control geometry; the app's own switch draws them
	   at the same sizes. */
	.track {
		position: relative;
		flex: none;
		width: 40px;
		height: 24px;
		border-radius: var(--r-pill);
		background: var(--line-strong);
		transition: background var(--dur-fast) var(--ease-out);
	}
	.knob {
		position: absolute;
		top: 3px;
		inset-inline-start: 3px;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: var(--text-on-red);
		transition: inset-inline-start var(--dur-fast) var(--ease-out);
	}
	.track.on {
		background: var(--accent-fill);
	}
	.track.on .knob {
		inset-inline-start: 19px;
	}
	.group {
		margin: var(--s-4) 0 var(--s-2);
		font: var(--t-footnote);
		font-weight: 600;
		color: var(--text-muted);
	}
	.hint {
		margin: var(--s-3) 0 0;
		font: var(--t-footnote);
		color: var(--wait-text);
	}
	.failed {
		margin: var(--s-3) 0 0;
		font: var(--t-footnote);
		font-weight: 600;
		color: var(--fail-text);
	}
</style>
