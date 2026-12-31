<!--
	Form A: one row of answer pills over a calendar that is always open. The
	grid mirrors the answer, so its month and filled day follow the chosen
	pill, and the words line under the month heading says the answer in words.
	Watched again sits as a quiet row above the full-width Save date.
-->
<script lang="ts">
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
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
	const state = new SheetState(() => ({ open: open || inline, value }));
	const working = $derived(forceBusy || state.busy);
	const close = () => {
		// A real sheet fires onclose itself when it closes; a drawing has no sheet.
		if (inline) onclose?.();
		else open = false;
	};

	// The grid mirrors the answer: its filled day follows the choice.
	const filled = $derived(state.choice === 'now' ? today : state.choice === 'release' ? releaseDay : state.day);
	const noDay = $derived(state.choice === 'earlier' && !state.day);
	const answerWords = $derived(
		state.choice === 'now'
			? t('mediafiles.date.nowToday', { date: w.tiny(today) })
			: state.choice === 'release'
				? w.full(releaseDay)
				: state.day
					? w.full(state.day)
					: t('mediafiles.date.unknown')
	);

	function answer(c: DateChoice) {
		state.choose(c, today);
		// The grid jumps to the month of the answer the pill names.
		if (c === 'now') state.shown = monthOf(today);
		else if (c === 'release' && releaseDay) state.shown = monthOf(releaseDay);
		else if (c === 'earlier' && state.day) state.shown = monthOf(state.day);
	}

	const rewatchSub = $derived(keptDate ? t('mediafiles.rewatch.keeps', { date: w.tiny(keptDate.slice(0, 10)) }) : t('mediafiles.rewatch.adds'));
</script>

{#snippet head()}
	<SheetHead {poster} {title} {sub} onclose={close} closeLabel={t('ui.sheet.close')} heading={inline ? 'h2' : 'h3'} hidden={!inline} />
{/snippet}

{#snippet pills()}
	<div class="pills" role="radiogroup" aria-label={title}>
		<button type="button" class="pill" class:on={state.choice === 'now'} role="radio" aria-checked={state.choice === 'now'} onclick={() => answer('now')}>
			<span class="plabel">{t('mediafiles.date.now')}</span>
			<span class="pdate">{w.tiny(today)}</span>
		</button>
		<button type="button" class="pill" class:on={state.choice === 'release'} role="radio" aria-checked={state.choice === 'release'} disabled={!releaseDay} onclick={() => answer('release')}>
			<span class="plabel">{t('mediafiles.date.release')}</span>
			<span class="pdate">{releaseDay ? w.tiny(releaseDay) : t('mediafiles.date.unknown')}</span>
		</button>
		<button type="button" class="pill" class:on={state.choice === 'earlier'} role="radio" aria-checked={state.choice === 'earlier'} onclick={() => answer('earlier')}>
			<span class="plabel">{t('mediafiles.date.pick')}</span>
			<span class="pdate">{state.day ? w.tiny(state.day) : t('mediafiles.date.unknown')}</span>
		</button>
	</div>
{/snippet}

{#snippet calendar()}
	{#if state.picker}
		<YearMonth month={state.shown} min={EARLIEST_PLAY_DAY} max={today} onpick={(m) => { state.shown = m; state.picker = false; }} onclose={() => (state.picker = false)} />
	{:else}
		<div class="panel">
			<MonthGrid month={state.shown} value={filled} min={EARLIEST_PLAY_DAY} max={today} onpick={(d) => state.pick(d)} onheading={() => (state.picker = true)} onmonth={(m) => (state.shown = m)}>
				{#snippet sub()}
					<p class="words" class:muted={noDay} aria-live="polite">{answerWords}</p>
				{/snippet}
			</MonthGrid>
		</div>
	{/if}
{/snippet}

{#snippet body()}
	<div class="stack">
		{@render head()}
		{@render pills()}
		{@render calendar()}
	</div>
{/snippet}

{#snippet foot()}
	<div class="footcol">
		{#if onrewatch}
			<Rewatch label={t('mediafiles.rewatch.button')} sub={rewatchSub} disabled={working} tone="plain" onclick={() => onrewatch(dateChoiceToIso(state.choice, state.day || today))} />
		{/if}
		<Button variant="primary" size="lg" full busy={working} disabled={!state.canSave} onclick={() => state.save(onpick, close, releaseDay, today)}>
			{confirmLabel ?? t('mediafiles.date.save')}
		</Button>
	</div>
{/snippet}

{#if inline}
	{#if section === 'answers'}
		<Frame>{@render pills()}</Frame>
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
	.pills {
		display: flex;
		gap: var(--s-2);
	}
	.pill {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-1);
		padding: var(--s-2) var(--s-2);
		border: 0;
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text);
		cursor: pointer;
	}
	.pill:hover:not(:disabled):not(.on) {
		background: var(--surface-3);
	}
	.pill.on {
		background: var(--text);
		color: var(--bg);
	}
	.pill:disabled {
		opacity: var(--disabled-opacity);
		cursor: not-allowed;
	}
	.pill:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.plabel {
		font: var(--t-subhead);
		font-weight: 600;
		text-align: center;
	}
	.pdate {
		font: var(--t-footnote);
		opacity: 0.8;
		text-align: center;
	}
	.panel {
		padding: var(--s-3);
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-2);
	}
	.words {
		margin: 0;
		padding: 0 var(--s-1) var(--s-1);
		font: var(--t-callout);
		font-weight: 600;
		color: var(--accent-text);
	}
	.words.muted {
		color: var(--text-muted);
		font-weight: 400;
	}
	.footcol {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		width: 100%;
	}
</style>
