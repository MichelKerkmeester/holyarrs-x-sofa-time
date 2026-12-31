<!--
	Form B: the sheet opens on a short list of answer rows with a tick on the
	chosen one, and the calendar replaces the list only when Pick a date is
	pressed, with a way back. A play without a date opens on the calendar
	itself. Save date and Watched again sit side by side under both screens.
-->
<script lang="ts">
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import SheetHead from './sheet-head.svelte';
	import MonthGrid from './month-grid.svelte';
	import YearMonth from './year-month.svelte';
	import Frame from './frame.svelte';
	import Rewatch from './rewatch.svelte';
	import { SheetState } from './sheet-state.svelte.ts';
	import { words } from './words.ts';
	import { EARLIEST_PLAY_DAY, monthOf, todayDay } from '#lib/mediafiles/month-picker.ts';
	import { dateChoiceToIso, type DateChoice } from '#lib/mediafiles/plays.ts';
	import type { DateSheetProps } from './types.ts';

	let {
		open = $bindable(false),
		name,
		line,
		poster,
		releaseDate,
		value,
		keptDate,
		confirmLabel,
		onpick,
		onrewatch,
		onclose,
		inline = false,
		section = 'all',
		busy: forceBusy = false
	}: DateSheetProps = $props();

	const locale = $derived(appLocale());
	const w = $derived(words(locale));
	const title = t('mediafiles.date.title');
	const sub = $derived(line ?? name);
	const today = todayDay();
	const releaseDay = $derived(releaseDate ? releaseDate.slice(0, 10) : '');

	// A play with a saved day opens on the rows; a play without a date opens on
	// the calendar, because a day must be picked either way.
	let screen = $state<'answers' | 'calendar'>('answers');
	// Named sheet, not state: a component-scope binding called state makes the
	// compiler read the $state rune above as a subscription to that binding.
	const sheet = new SheetState(
		() => ({ open: open || inline, value }),
		(v) => (screen = v === '' ? 'calendar' : 'answers')
	);
	const working = $derived(forceBusy || sheet.busy);
	const close = () => {
		if (inline) onclose?.();
		else open = false;
	};

	const noDay = $derived(sheet.choice === 'earlier' && !sheet.day);
	const answerWords = $derived(sheet.day ? w.full(sheet.day) : t('mediafiles.date.unknown'));

	function answer(c: DateChoice) {
		sheet.choose(c, today);
		if (c === 'earlier') screen = 'calendar';
	}

	const rewatchSub = $derived(keptDate ? t('mediafiles.rewatch.keeps', { date: w.tiny(keptDate.slice(0, 10)) }) : t('mediafiles.rewatch.adds'));
</script>

{#snippet head()}
	<SheetHead {poster} {title} {sub} onclose={close} closeLabel={t('ui.sheet.close')} heading={inline ? 'h2' : 'h3'} hidden={!inline} />
{/snippet}

{#snippet rows()}
	<div class="rows" role="radiogroup" aria-label={title}>
		<button type="button" class="row" class:on={sheet.choice === 'now'} role="radio" aria-checked={sheet.choice === 'now'} onclick={() => answer('now')}>
			<span class="label">{t('mediafiles.date.now')}</span>
			<span class="end">{t('mediafiles.date.nowToday', { date: w.tiny(today) })}</span>
			{#if sheet.choice === 'now'}<Icon name="check" size={18} />{/if}
		</button>
		<button type="button" class="row" class:on={sheet.choice === 'release'} role="radio" aria-checked={sheet.choice === 'release'} disabled={!releaseDay} onclick={() => answer('release')}>
			<span class="label">{t('mediafiles.date.release')}</span>
			<span class="end">{releaseDay ? w.short(releaseDay) : t('mediafiles.date.unknown')}</span>
			{#if sheet.choice === 'release'}<Icon name="check" size={18} />{/if}
		</button>
		<button type="button" class="row" class:on={sheet.choice === 'earlier'} role="radio" aria-checked={sheet.choice === 'earlier'} onclick={() => answer('earlier')}>
			<span class="label">{t('mediafiles.date.pick')}</span>
			<span class="end" class:accent={sheet.choice === 'earlier' && !!sheet.day}>{sheet.day ? w.short(sheet.day) : ''}</span>
			{#if sheet.choice === 'earlier'}<Icon name="check" size={18} />{/if}
		</button>
	</div>
{/snippet}

{#snippet calendar()}
	<div class="panel">
		<div class="ptop">
			<IconButton icon="chevronLeft" label={t('mediafiles.date.backToDays')} variant="plain" size="sm" tooltip={false} onclick={() => (screen = 'answers')} />
			<p class="words" class:muted={noDay} aria-live="polite">{answerWords}</p>
		</div>
		{#if sheet.picker}
			<YearMonth month={sheet.shown} min={EARLIEST_PLAY_DAY} max={today} onpick={(m) => { sheet.shown = m; sheet.picker = false; }} onclose={() => (sheet.picker = false)} />
		{:else}
			<MonthGrid month={sheet.shown} value={sheet.day} min={EARLIEST_PLAY_DAY} max={today} onpick={(d) => sheet.pick(d)} onheading={() => (sheet.picker = true)} onmonth={(m) => (sheet.shown = m)} />
		{/if}
	</div>
{/snippet}

{#snippet body()}
	<div class="stack">
		{@render head()}
		{#if screen === 'answers'}{@render rows()}{:else}{@render calendar()}{/if}
	</div>
{/snippet}

{#snippet foot()}
	<div class="footrow">
		{#if onrewatch}
			<Rewatch cls="grow" label={t('mediafiles.rewatch.button')} sub={rewatchSub} disabled={working} onclick={() => onrewatch(dateChoiceToIso(sheet.choice, sheet.day || today))} />
		{/if}
		<Button variant="primary" size="lg" busy={working} disabled={!sheet.canSave} onclick={() => sheet.save(onpick, close, releaseDay, today)}>
			{confirmLabel ?? t('mediafiles.date.save')}
		</Button>
	</div>
{/snippet}

{#if inline}
	{#if section === 'answers'}
		<Frame>{@render rows()}</Frame>
	{:else if section === 'footer'}
		<Frame foot={foot} />
	{:else}
		<Frame foot={foot}>{@render body()}</Frame>
	{/if}
{:else}
	<Sheet bind:open {title} size="sm" hideTitle {onclose}>
		{@render body()}
		{#snippet footer()}
			{@render foot()}
		{/snippet}
	</Sheet>
{/if}

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.rows {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		overflow: hidden;
	}
	.row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		padding: var(--s-3) var(--s-4);
		border: 0;
		border-bottom: 1px solid var(--line);
		background: none;
		color: var(--text);
		font: var(--t-headline);
		text-align: start;
		cursor: pointer;
	}
	.row:last-child {
		border-bottom: 0;
	}
	.row:hover:not(:disabled):not(.on) {
		background: var(--surface-2);
	}
	.row.on {
		background: var(--accent-soft);
		color: var(--accent-text);
	}
	.row:disabled {
		color: var(--text-faint);
		cursor: not-allowed;
	}
	.row:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.label {
		flex: 1;
		min-width: 0;
	}
	.end {
		color: var(--text-muted);
		font: var(--t-callout);
		white-space: nowrap;
	}
	.row.on .end {
		color: var(--accent-text);
	}
	.end.accent {
		font-weight: 600;
	}
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		padding: var(--s-3);
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-2);
	}
	.ptop {
		display: flex;
		align-items: center;
		gap: var(--s-2);
	}
	/* The way back points to the start side, also in right-to-left. */
	:global([dir='rtl']) .ptop :global(svg) {
		transform: scaleX(-1);
	}
	.words {
		margin: 0;
		flex: 1;
		min-width: 0;
		font: var(--t-callout);
		font-weight: 600;
		color: var(--accent-text);
	}
	.words.muted {
		color: var(--text-muted);
		font-weight: 400;
	}
	.footrow {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		width: 100%;
	}
	.footrow :global(.grow) {
		flex: 1;
		min-width: 0;
	}
</style>
