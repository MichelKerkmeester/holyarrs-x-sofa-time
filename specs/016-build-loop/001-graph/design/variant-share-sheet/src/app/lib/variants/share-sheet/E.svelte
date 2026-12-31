<!--
	Form E: the choice is one labeled field. Its value button shows the current
	answer with its sentence and a chevron; a press opens the two choices under
	it as radio rows, each with its sentence, and a pick folds them back. The
	field keeps the sheet to one line when the answer already stands. When
	Shared is the answer, the people follow in a bordered group of check rows.
	Kid rows stay dimmed with their own line.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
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
		failed: forceFailed = false,
		expanded: forceExpanded = false
	}: ShareSheetProps = $props();

	const uid = $props.id();
	const title = t('requests.personalLists.sharing');
	const sheet = new ShareState(
		() => open || inline,
		() => list
	);
	const working = $derived(forceBusy || sheet.busy);
	const showFailed = $derived(forceFailed || sheet.failed);
	// The part page can draw the field open; a press or a pick folds it back.
	// Only the first value is wanted, so the read stays untracked.
	let expanded = $state(untrack(() => forceExpanded));
	const close = () => {
		if (!inline) open = false;
	};

	function choose(shared: boolean) {
		sheet.choose(shared);
		expanded = false;
	}
</script>

{#snippet body()}
	<p class="intro">{t('requests.personalLists.shareBody')}</p>

	<p class="flabel" id="{uid}-flabel">{t('requests.personalLists.whoCanSee')}</p>
	<button
		type="button"
		class="fbtn"
		aria-expanded={expanded}
		aria-controls="{uid}-choices"
		aria-labelledby="{uid}-flabel {uid}-fvalue"
		onclick={() => (expanded = !expanded)}
	>
		<span class="ficto" aria-hidden="true"><Icon name={sheet.shared ? 'people' : 'eyeOff'} size={18} /></span>
		<span class="ftext">
			<span class="fvalue" id="{uid}-fvalue">{sheet.shared ? t('requests.personalLists.shared') : t('requests.personalLists.private')}</span>
			<span class="fsub">{sheet.shared ? t('requests.personalLists.withPicked') : t('requests.personalLists.onlyYou')}</span>
		</span>
		<span class="chev" class:up={expanded} aria-hidden="true"><Icon name="chevronDown" size={16} /></span>
	</button>

	{#if expanded}
		<div class="choices" role="radiogroup" aria-labelledby="{uid}-flabel" id="{uid}-choices">
			<button
				type="button"
				class="crow"
				role="radio"
				aria-checked={!sheet.shared}
				onclick={() => choose(false)}
			>
				<span class="circle" class:on={!sheet.shared} aria-hidden="true">
					{#if !sheet.shared}<span class="dot"></span>{/if}
				</span>
				<span class="ctext">
					<span class="clabel">{t('requests.personalLists.private')}</span>
					<span class="csub">{t('requests.personalLists.onlyYou')}</span>
				</span>
			</button>
			<button
				type="button"
				class="crow"
				role="radio"
				aria-checked={sheet.shared}
				onclick={() => choose(true)}
			>
				<span class="circle" class:on={sheet.shared} aria-hidden="true">
					{#if sheet.shared}<span class="dot"></span>{/if}
				</span>
				<span class="ctext">
					<span class="clabel">{t('requests.personalLists.shared')}</span>
					<span class="csub">{t('requests.personalLists.withPicked')}</span>
				</span>
			</button>
		</div>
	{/if}

	{#if sheet.shared}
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
	.flabel {
		margin: 0 0 var(--s-2);
		font: var(--t-footnote);
		font-weight: 600;
		color: var(--text-muted);
	}
	.fbtn {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border: var(--border-w) solid var(--line-strong);
		border-radius: var(--r-btn);
		background: var(--surface-1);
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.fbtn:hover {
		border-color: var(--text-muted);
	}
	.fbtn:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.ficto {
		flex: none;
		display: grid;
		place-items: center;
		width: var(--s-8);
		height: var(--s-8);
		border-radius: 50%;
		background: var(--surface-2);
		color: var(--text-muted);
	}
	.ftext {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.fvalue {
		font: var(--t-subhead);
		font-weight: 600;
	}
	.fsub {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.chev {
		flex: none;
		display: grid;
		place-items: center;
		color: var(--text-muted);
		transition: transform var(--dur-fast) var(--ease-out);
	}
	.chev.up {
		transform: rotate(180deg);
	}
	.choices {
		margin-top: var(--s-2);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-btn);
		overflow: hidden;
	}
	.crow {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border: 0;
		background: none;
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.crow + .crow {
		border-top: var(--border-w) solid var(--line);
	}
	.crow:hover {
		background: var(--surface-2);
	}
	.crow:focus-visible {
		outline: none;
		box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--text) 35%, transparent);
	}
	.circle {
		flex: none;
		display: grid;
		place-items: center;
		width: 20px;
		height: 20px;
		border: var(--border-w) solid var(--line-strong);
		border-radius: 50%;
		transition: border-color var(--dur-fast) var(--ease-out);
	}
	.circle.on {
		border-color: var(--accent-fill);
	}
	.dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--accent-fill);
	}
	.ctext {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.clabel {
		font: var(--t-subhead);
		font-weight: 600;
	}
	.csub {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.gcard {
		margin-top: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		overflow: hidden;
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
